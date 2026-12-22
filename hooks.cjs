const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {createHash,randomUUID} = require('node:crypto');
const providers = {
  claude: ['Claude Code','UserPromptSubmit','Stop'],
  qwen: ['Qwen Code','UserPromptSubmit','Stop'],
  gemini: ['Gemini CLI','BeforeAgent','AfterAgent']
};
const directory = home => path.join(home,'.agent-office','events');
const modelName = v => typeof v==='string' && /^[a-zA-Z0-9_][a-zA-Z0-9._:/+@[\]-]{0,159}$/.test(v) ? v : '';

function writeEvent(home,id,input) {
  if (id!=='custom' && !Object.hasOwn(providers,id)) return;
  const [,begin,finish] = id==='custom'?['API','start','stop']:providers[id];
  const {session_id:session,hook_event_name:event} = input;
  if (typeof session !== 'string' || !session || ![begin,finish,'SessionEnd'].includes(event)) return;
  const key = createHash('sha256').update(id+'\0'+session).digest('hex').slice(0,24);
  const dir = directory(home);
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  const file = path.join(dir,id+'-'+key+'.json');
  const now = Date.now();
  let model=modelName(input.model) || modelName(input.model_id) || modelName(input.model?.id) || modelName(input.llm_request?.model);
  let start = now;
  if (event !== begin) {
    if (!fs.existsSync(file)) return;
    const old = JSON.parse(fs.readFileSync(file,'utf8'));
    if (old.end) return;
    start = old.start;
    model = old.model || model;
  }
  const temp = file+'.'+randomUUID();
  fs.writeFileSync(temp,JSON.stringify({start,end:event===begin?0:now,model}),{flag:'wx',mode:0o600});
  fs.renameSync(temp,file);
}

function readEvents(home,now=Date.now()) {
  const dir = directory(home);
  const sessions = [];
  let files;
  try { files = fs.readdirSync(dir,{withFileTypes:true}); } catch { return sessions; }
  for (const entry of files) {
    const m = /^(claude|qwen|gemini|custom)-([a-f0-9]{24})\.json$/.exec(entry.name);
    if (!m || !entry.isFile()) continue;
    try {
      const file = path.join(dir,entry.name);
      const stat = fs.lstatSync(file);
      if (!stat.isFile() || stat.size>256 || now-stat.mtimeMs>7200000) continue;
      const {start,end,model} = JSON.parse(fs.readFileSync(file,'utf8'));
      if (![start,end].every(Number.isSafeInteger) || start<=0 || start>now+5000 ||
          (end && (end<start || end>now+5000)) || now-(end||start)>7200000) continue;
      sessions.push({key:m[2],kind:providers[m[1]]?.[0] || 'API',model:modelName(model),start,end:end||undefined,busy:!end && now-start<3600000});
    } catch {}
  }
  return sessions;
}

function configure(home,id,enable,node=process.execPath,script=__filename) {
  if (!Object.hasOwn(providers,id)) throw Error('Unknown CLI');
  const dir = path.join(home,'.'+id);
  const file = path.join(dir,'settings.json');
  if (!fs.existsSync(dir) || fs.lstatSync(dir).isSymbolicLink()) throw Error(dir+' papkasini tekshiring.');
  if (fs.existsSync(file) && !fs.lstatSync(file).isFile()) throw Error('Invalid settings file');
  const original = fs.existsSync(file) ? fs.readFileSync(file,'utf8') : '{}';
  const config = JSON.parse(original.replace(/^\uFEFF/,''));
  if (!config || typeof config!=='object' || Array.isArray(config)) throw Error('Invalid settings');
  const hooks = config.hooks ??= {};
  if (typeof hooks!=='object' || Array.isArray(hooks)) throw Error('Invalid hooks');
  const quote = value => {
    if (!path.isAbsolute(value) || /["$%!\x60\r\n&|<>^';]/.test(value)) throw Error('Unsupported path');
    return '"'+value.replaceAll('\\','/')+'"';
  };
  const marker = ' --agent-office-event '+id;
  const command = enable ? quote(node)+' '+quote(script)+marker : '';
  for (const event of [...providers[id].slice(1),'SessionEnd']) {
    const groups = hooks[event] || [];
    const keep = groups.filter(g=>!(g.hooks?.length===1 && g.hooks[0].command?.endsWith(marker)));
    if (enable) keep.push({hooks:[{type:'command',command}]});
    if (keep.length) hooks[event]=keep;
    else delete hooks[event];
  }
  const temp = file+'.'+randomUUID();
  if (fs.existsSync(file)) fs.writeFileSync(temp+'.bak',original,{flag:'wx',mode:0o600});
  fs.writeFileSync(temp,JSON.stringify(config,null,2)+'\n',{flag:'wx',mode:0o600});
  fs.renameSync(temp,file);
}

module.exports = {configure,providers,readEvents,writeEvent,modelName};
if (require.main===module) {
  const [action,id]=process.argv.slice(2);
  if (action==='--agent-office-event') {
    let data='';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data',chunk=>{if(data.length<=4194304)data+=chunk;});
    process.stdin.on('end',()=>{
      try { writeEvent(os.homedir(),id,JSON.parse(data)); } catch {}
      process.stdout.write('{}\n');
    });
  } else if (['start','stop'].includes(action)) {
    const model=modelName(id);
    const job=process.argv[4] || 'main';
    if (!model || job.length>128) throw Error('node hooks.cjs start|stop MODEL [JOB]');
    writeEvent(os.homedir(),'custom',{session_id:model+'\0'+job,model,hook_event_name:action});
  } else if (['enable','disable'].includes(action)) configure(os.homedir(),id,action==='enable');
  else console.log('node hooks.cjs enable|disable claude|qwen|gemini');
}
