const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawn} = require('node:child_process');
const Office = require('./sessions');
const models = require('./models.cjs');
function startOffice(desktop) {
  const host = '127.0.0.1';
  const demo = process.argv.includes('--demo');
  const noOpen = !!desktop || process.argv.includes('--no-open');
  let port = desktop ? 0 : Number(process.env.AGENT_OFFICE_PORT || (demo ? 47861 : 47860));
  if (!desktop && (!Number.isInteger(port) || port<1 || port>65535)) throw Error('Invalid AGENT_OFFICE_PORT');
  let url = 'http://' + host + ':' + port;
  const prefs = path.join(desktop?.directory || __dirname, 'settings.json');
  const clients = new Set();
  const manual = !process.argv.includes('--watch');
  let threshold = 2, above = false, opened = 0, office;
  let seats = Array(6).fill(null);
  try {
    const {threshold:n,seats:saved} = demo ? {} : JSON.parse(fs.readFileSync(prefs,'utf8'));
    if ([0,1,2].includes(n)) threshold = n;
    if (Array.isArray(saved)) seats = seats.map((_,i) => {
      const slot = saved[i];
      if (!/^[a-f0-9]{24}$/.test(slot?.key) || typeof slot.name !== 'string') return null;
      if(slot.service) {
        try {
          const verified=models.binding(slot);
          return verified.key===slot.key?{...verified,name:slot.name.slice(0,24)}:null;
        } catch {return null;}
      }
      const model = Office.modelName(slot.model);
      if (slot.model && (!model || Office.modelKey(model)!==slot.key)) return null;
      return {key:slot.key,name:slot.name.slice(0,24),...(model ? {model} : {})};
    });
  } catch {}

  function save(next, limit) {
    fs.writeFileSync(prefs,JSON.stringify({threshold:limit,seats:next}),{mode:0o600});
    seats = next;
    threshold = limit;
    office.seats = seats;
  }

  function show() {
    if (noOpen || Date.now()-opened < 4000) return;
    opened = Date.now();
    const browser = process.platform === 'win32' && [
      process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe'),
      process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe')
    ].find(p => p && fs.existsSync(p));
    const opener = process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open';
    const proc = spawn(browser || opener,browser ?
      ['--app='+url+'/', '--window-size=1250,820','--no-first-run'] : [url],
      {detached:true,stdio:'ignore'});
    proc.on('error', () => {opened = 0; console.log('Open '+url+' in your browser.');});
    proc.unref();
  }

  function send(state) {
    const active = state.seats.filter(s=>s?.busy).length;
    const meets = threshold > 0 && active >= threshold;
    if (!demo && meets && !above && !clients.size) show();
    if (!demo && desktop) desktop.onState(state, meets && !above);
    above = meets;
    for (const r of clients) r.write('data: '+JSON.stringify({...state,threshold})+'\n\n');
  }
  const types = {
    '/':'text/html','/styles.css':'text/css','/app.js':'text/javascript',
    '/art.js':'text/javascript','/assets/icon.svg':'image/svg+xml'
  };
  const server = http.createServer((req,res) => {
    const p = req.url;
    const fail = () => {res.writeHead(404); res.end();};
    if (desktop?.secret && req.headers['x-office-secret'] !== desktop.secret) return fail();
    if (req.headers.host !== host+':'+port || (req.headers.origin && req.headers.origin !== url) ||
        req.headers['sec-fetch-site'] === 'cross-site') return fail();
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
    res.setHeader('X-Content-Type-Options','nosniff');
    if (req.method === 'POST' && req.headers['x-office'] === '1') {
      if(!demo && (p==='/catalog' || /^\/run\/[0-5]$/.test(p)))return models.handle(req,res,office,p);
      if (p === '/open') show();
      else if (!demo && /^\/seat\/[0-5]$/.test(p)) {
        const i = Number(p.at(-1));
        let body = '';
        req.setEncoding('utf8');
        req.on('data',chunk=>{if(body.length<=1024) body+=chunk;});
        req.on('end',()=>{
          if (body.length>1024) return fail();
          try {
            const {key,name,remove,model,service,base} = JSON.parse(body);
            const next = seats.slice();
            if (remove === true && seats[i]?.key === key && seats[i] && !office.jobs.get(key)?.busy) next[i] = null;
            else if (!remove && !seats[i] && typeof name==='string' && name.trim() && name.length<=24) {
              if(service!==undefined){
                const api=models.binding({service,base,model});
                if(seats.some(slot=>slot?.key===api.key))return fail();
                next[i]={...api,name:name.trim()};
              } else if (model!==undefined) {
                if (!Office.modelName(model)) return fail();
                const id=Office.modelKey(model);
                if (seats.some(slot=>slot?.key===id)) return fail();
                next[i]={key:id,name:name.trim(),model};
              } else {
                if (!office.available().some(s=>s.key===key)) return fail();
                next[i]={key,name:name.trim()};
              }
            } else return fail();
            save(next,threshold);
            if(remove)office.jobs.delete(key);
            office.update();
            if (!remove && service) {
              res.writeHead(200,{'Content-Type':'application/json'});
              res.end(JSON.stringify({key:next[i].key}));
            } else {res.writeHead(204);res.end();}
          } catch {fail();}
        });
        return;
      } else if (!demo && /^\/threshold\/[012]$/.test(p)) {
        const n = Number(p.at(-1));
        try { save(seats,n); } catch {return fail();}
        send(office.state);
      } else return fail();
      res.writeHead(204);res.end();return;
    }
    if (req.method !== 'GET') return fail();
    if (!demo && p==='/services' && req.headers['x-office']==='1') {
      res.writeHead(200,{'Content-Type':'application/json'});
      res.end(JSON.stringify(models.services));
    } else if (!demo && (p === '/available' || p === '/models') && req.headers['x-office']==='1') {
      res.writeHead(200,{'Content-Type':'application/json'});
      res.end(JSON.stringify(p==='/models' ? office.availableModels() : office.available()));
    } else if (p === '/events') {
      res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'});
      res.write('retry: 1500\ndata: '+JSON.stringify({...office.state,threshold})+'\n\n');
      clients.add(res);
      res.on('close',()=>clients.delete(res));
    } else if (Object.hasOwn(types,p)) {
      fs.readFile(path.join(__dirname,p==='/'?'index.html':p.slice(1)),(err,data)=>{
        if (err) return fail();
        res.writeHead(200,{'Content-Type':types[p]+'; charset=utf-8'});
        res.end(data);
      });
    } else fail();
  });
  server.on('error',err=>{
    if (err.code !== 'EADDRINUSE') throw err;
    console.log('Port in use. Check '+url+' or set AGENT_OFFICE_PORT.');
    if (manual && !noOpen) http.request(url+'/open',{method:'POST', headers:{'x-office':'1'}},
      res=>res.resume()).on('error',()=>{}).end();
  });
  let demoTimer, heartbeat;
  server.listen(port,host,()=>{
    port = server.address().port;
    url = 'http://' + host + ':' + port;
    console.log((demo?'Demo':'Codex')+' · '+url+' · Ctrl+C to stop');
    if (demo) {
      office = {state:{connected:true, demo:true, extra:0, seats:Array(6).fill(null)}};
      const frames = [[0,2,4],[0,1,2,3,4,5],[1,3,5],[]];
      let index = 0;
      function step() {
        const busy = frames[index++ % frames.length];
        office.state.seats = office.state.seats.map((old,i) => {
          if (busy.includes(i)) return old?.busy ? old : {kind:'Demo',busy:true,start:Date.now()};
          return old?.busy ? {...old,busy:false,end:Date.now()} : old;
        });
        send(office.state);
      }
      step();
      demoTimer = setInterval(step,11000);
    } else {
      office = new Office(process.env.CODEX_HOME || path.join(os.homedir(),'.codex'),send,seats);
    }
    desktop?.ready(url);
    if (manual) show();
    heartbeat = setInterval(()=>{for (const r of clients) r.write(': keep-alive\n\n');},15000);
  });
  return () => {
    clearInterval(demoTimer);
    clearInterval(heartbeat);
    office?.close?.();
    for (const r of clients) r.end();
    server.close();
  };
}

module.exports = startOffice;
if (require.main === module) startOffice();
