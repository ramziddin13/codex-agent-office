const fs = require('node:fs');
const path = require('node:path');
const { StringDecoder } = require('node:string_decoder');
const { createHash } = require('node:crypto');

const hour = 3600000;
const starts = new Set(['task_started', 'turn_started']);
const ends = new Set(['task_complete', 'turn_complete', 'turn_aborted', 'shutdown_complete', 'task_failed']);

const {readEvents} = require('./hooks.cjs');

class Office {
  constructor(home, onChange, seats, eventHome = require('node:os').homedir()) {
    this.eventHome = eventHome;
    this.dir = path.join(home, 'sessions');
    this.locks = path.join(home, 'thread-writer-locks');
    this.files = new Map();
    this.seats = seats;
    this.onChange = onChange;
    this.queue = new Set();
    this.watching = false;
    this.scan();
    this.update();
    try {
      this.watcher = fs.watch(this.dir, {recursive:true}, (_, name) => {
        if (name && name.endsWith('.jsonl')) this.queue.add(path.join(this.dir, name));
      });
      this.watcher.on('error', () => {this.watcher.close(); this.watcher = null;});
    } catch {}
    this.timer = setInterval(() => this.update(), 500);
  }

  scan() {
    try {
      const locked = new Set(fs.existsSync(this.locks) ?
        fs.readdirSync(this.locks).map(n => n.replace(/\.lock$/, '')) : []);
      for (const n of fs.readdirSync(this.dir, {recursive:true})) {
        if (!n.endsWith('.jsonl')) continue;
        const f = path.join(this.dir, n);
        if (!this.files.has(f) && (locked.has(n.slice(-42,-6)) ||
            Date.now()-fs.statSync(f).mtimeMs < 2*hour)) this.queue.add(f);
      }
      this.watching = true;
    } catch { this.watching = fs.existsSync(this.dir); }
    this.nextScan = Date.now() + (this.watcher ? 30000 : 4000);
  }

  consume(s, line) {
    if (!line || s.skip) return;
    const head = line.slice(0,130);
    if (!head.includes('"session_meta"') && !head.includes('"event_msg"')) return;
    let r;
    try { r = JSON.parse(line); } catch { return; }
    const p = r.payload;
    if (!p) return;
    if (r.type === 'session_meta') {
      const child = p.source?.subagent;
      if (child?.other === 'guardian' || child === 'compact' || child === 'memory_consolidation') {
        s.skip = true;
        return;
      }
      s.kind = child ? 'Yordamchi agent' : p.source === 'cli' ? 'Codex CLI' : 'Codex';
      if (p.id) s.key = createHash('sha256').update(String(p.id)).digest('hex').slice(0,24);
    }
    if (r.type !== 'event_msg') return;
    const time = Date.parse(r.timestamp) || Date.now();
    s.last = time;
    if (starts.has(p.type)) {
      s.busy = true;
      s.start = time;
      s.turn = p.turn_id;
    } else if (ends.has(p.type) && (!s.turn || !p.turn_id || p.turn_id === s.turn)) {
      s.busy = false;
      s.end = time;
    }
  }

  read(f) {
    let fd;
    try {
      const {size} = fs.statSync(f);
      let s = this.files.get(f);
      if (!s || size < s.pos) {
        s = {pos:0, decoder:new StringDecoder('utf8'), partial:'', last:Date.now()};
        this.files.set(f, s);
      }
      if (s.skip || size === s.pos) return;
      fd = fs.openSync(f, 'r');
      const buf = Buffer.allocUnsafe(Math.min(size-s.pos, 256*1024));
      while (s.pos < size && !s.skip) {
        const n = fs.readSync(fd, buf, 0, Math.min(buf.length, size-s.pos), s.pos);
        if (!n) break;
        s.pos += n;
        const lines = (s.partial + s.decoder.write(buf.subarray(0,n))).split('\n');
        s.partial = lines.pop();
        for (const line of lines) this.consume(s,line);
      }
    } catch (err) {
      if (err.code === 'ENOENT') this.files.delete(f);
    } finally { if (fd !== undefined) fs.closeSync(fd); }
  }

  update() {
    if (Date.now() >= this.nextScan) this.scan();
    for (const [f,s] of this.files) {
      if (Date.now()-s.last > 2*hour) this.files.delete(f);
      else if (!s.skip) this.queue.add(f);
    }
    for (const f of this.queue) this.read(f);
    this.queue.clear();
    const recent = [...this.files.values()].filter(s => s.kind && s.key && s.start && !s.skip);
    this.sessions = new Map(recent.map(s => [s.key,{
      key:s.key, kind:s.kind, busy:!!s.busy && Date.now()-s.last < hour,
      start:s.start, end:s.busy ? undefined : s.end
    }]));
    const external = readEvents(this.eventHome);
    for (const s of external) this.sessions.set(s.key,s);
    const state = {
      connected:this.watching || external.length>0,
      seats:this.seats.map(slot => {
        if (!slot) return null;
        const activity = this.sessions.get(slot.key);
        return {...slot,...activity,waiting:!activity || (!activity.busy && !activity.end)};
      })
    };
    const key = JSON.stringify(state);
    if (this.key !== key) {
      this.key = key;
      this.state = state;
      this.onChange(state);
    }
  }

  available() {
    return [...this.sessions.values()]
      .filter(s => !this.seats.some(slot => slot?.key === s.key))
      .sort((a,b) => Number(b.busy)-Number(a.busy) || b.start-a.start);
  }

  close() {this.watcher?.close(); clearInterval(this.timer);}
}
module.exports = Office;
