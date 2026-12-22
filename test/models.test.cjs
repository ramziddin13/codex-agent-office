const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Office = require('../sessions');
const startOffice = require('../server');

function fixture(t) {
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'agent-model-'));
  fs.mkdirSync(path.join(home,'sessions'));
  const append=(id,type,payload)=>{
    const file=path.join(home,'sessions',id+'.jsonl');
    const line=(type,payload)=>JSON.stringify({type,payload,timestamp:new Date().toISOString()})+'\n';
    if(!fs.existsSync(file))fs.writeFileSync(file,line('session_meta',{source:'cli',id}));
    fs.appendFileSync(file,line(type,payload));
  };
  const start=(id,model)=>{
    append(id,'event_msg',{type:'task_started',turn_id:id});
    append(id,'turn_context',{model,turn_id:id,instructions:'private text'});
  };
  const end=id=>append(id,'event_msg',{type:'task_complete',turn_id:id});
  return {home,start,end,append};
}

test('one model covers concurrent chats, new conversations and model changes',t=>{
  const {home,start,end,append}=fixture(t);
  const slot=model=>({name:model,model,key:Office.modelKey(model)});
  const office=new Office(home,()=>{},[slot('model-a'),slot('model-b')],home);
  t.after(()=>office.close());
  const count=()=>{
    office.scan();
    office.update();
    return office.state.seats.map(s=>s.active);
  };
  assert.deepEqual(count(),[0,0]);
  start('chat-one','model-a');
  start('chat-two','model-a');
  assert.deepEqual(count(),[2,0]);
  end('chat-one');
  assert.deepEqual(count(),[1,0]);
  start('chat-one','model-b');
  assert.deepEqual(count(),[1,1]);
  end('chat-two');
  assert.deepEqual(count(),[0,1]);
  append('chat-one','event_msg',{type:'turn_aborted',turn_id:'chat-one'});
  assert.deepEqual(count(),[0,0]);
  start('chat-three','model-a');
  assert.deepEqual(count(),[1,0]);
  assert.doesNotMatch(JSON.stringify(office.state),/chat-one|private text/);
  assert.equal(office.availableModels().length,0);
});

test('a model survives restart alongside a previously linked chat',async t=>{
  const {home,start}=fixture(t);
  start('one','model-a');
  const prior=process.env.CODEX_HOME;
  process.env.CODEX_HOME=home;
  let close;
  t.after(()=>{
    close?.();
    if(prior===undefined)delete process.env.CODEX_HOME;
    else process.env.CODEX_HOME=prior;
  });
  const boot=()=>new Promise(ready=>{
    close=startOffice({directory:home,secret:'test',onState(){},ready});
  });
  let url=await boot();
  const headers={'X-Office-Secret':'test','X-Office':'1'};
  const post=(i,data)=>fetch(url+'/seat/'+i,{method:'POST',headers,body:JSON.stringify(data)});
  const get=async route=>(await fetch(url+route,{headers})).json();
  const [entry]=await get('/available');
  assert.equal((await post(0,{name:'Chat',key:entry.key})).status,204);
  assert.equal((await get('/models'))[0].model,'model-a');
  assert.equal((await post(1,{name:'Desk',model:'model-a'})).status,204);
  assert.equal((await post(2,{name:'Duplicate',model:'model-a'})).status,404);
  assert.equal((await post(2,{name:'Bad',model:'bad input'})).status,404);
  close();
  url=await boot();
  const stream=await fetch(url+'/events',{headers});
  const reader=stream.body.getReader();
  const raw=new TextDecoder().decode((await reader.read()).value);
  await reader.cancel();
  const {seats}=JSON.parse(raw.split('data: ')[1]);
  assert.equal(seats[0].name,'Chat');
  assert.equal(seats[1].model,'model-a');
  assert.equal(seats[1].active,1);
  assert.equal((await post(1,{key:seats[1].key,remove:true})).status,204);
  assert.equal((await get('/models'))[0].active,1);
});
