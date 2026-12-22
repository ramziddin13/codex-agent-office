const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const {connection}=require('../models.cjs');
const {writeEvent,readEvents}=require('../hooks.cjs');
const Office=require('../sessions');

test('only local HTTP or HTTPS endpoints without credentials',()=>{
  const custom=base=>connection({service:'Boshqa API',base});
  for(const base of ['http://example.org','https://key@example.org','https://example.org?secret=test','file:///test'])assert.throws(()=>custom(base));
  assert.equal(custom('http://127.0.0.1:1234/v1/chat/completions').base,'http://127.0.0.1:1234/v1');
  assert.equal(connection({service:'OpenAI',base:'https://example.org'}).base,'https://api.openai.com/v1');
});

test('catalog, real HTTP task lifecycle, failure and privacy',async t=>{
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'office-api-'));
  process.env.CODEX_HOME=home;
  const calls=[];
  const mock=http.createServer(async(req,res)=>{
    let raw='';
    for await(const part of req)raw+=part;
    if(req.headers.authorization!=='Bearer test-only'){res.writeHead(401);res.end('sensitive-error');return;}
    if(req.url==='/v1/models')return res.end(JSON.stringify({data:[{id:'any/model:local'}]}));
    calls.push([req.url,JSON.parse(raw)]);
    res.end(JSON.stringify({choices:[{message:{content:'test output'}}]}));
  });
  await new Promise(r=>mock.listen(0,'127.0.0.1',r));
  t.after(()=>mock.close());
  const states=[];
  let stop;
  const url=await new Promise(ready=>{stop=require('../server')({directory:home,ready,onState:s=>states.push(s)});});
  t.after(()=>stop());
  const post=async(route,body)=>fetch(url+route,{method:'POST',headers:{'X-Office':'1'},body:JSON.stringify(body)});
  const api={service:'Boshqa API',base:'http://127.0.0.1:'+mock.address().port+'/v1',token:'test-only'};
  const {models}=await (await post('/catalog',api)).json();
  assert.deepEqual(models,['any/model:local']);
  const {key}=await (await post('/seat/0',{...api,model:models[0],name:'Test'})).json();
  assert.ok(key);
  const job={key,prompt:'private prompt',token:api.token};
  assert.deepEqual(await (await post('/run/0',job)).json(),{text:'test output'});
  assert.deepEqual(calls,[['/v1/chat/completions',{model:models[0],messages:[{role:'user',content:job.prompt}]}]]);
  assert.equal(states.at(-2).seats[0].busy,true);
  assert.equal(states.at(-1).seats[0].busy,false);
  const failed=await post('/run/0',{...job,token:'invalid'});
  assert.equal(failed.status,502);
  assert.doesNotMatch(await failed.text(),/sensitive-error/);
  assert.equal(states.at(-1).seats[0].busy,false);
  assert.doesNotMatch(JSON.stringify(states)+fs.readFileSync(path.join(home,'settings.json')),/test-only|private prompt|test output/);
});

test('external model events are grouped across jobs with no prompt retention',t=>{
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'office-jobs-'));
  const model='org/model:fast';
  const emit=(id,event)=>writeEvent(home,'custom',{session_id:id,model,hook_event_name:event,prompt:'private prompt'});
  emit('a','start');emit('b','start');
  const office=new Office(home,()=>{},[{key:Office.modelKey(model),model}],home);
  t.after(()=>office.close());
  assert.equal(office.state.seats[0].active,2);
  emit('a','stop');office.update();assert.equal(office.state.seats[0].active,1);
  emit('b','stop');office.update();assert.equal(office.state.seats[0].busy,false);
  assert.doesNotMatch(JSON.stringify(readEvents(home)),/private prompt/);
});
