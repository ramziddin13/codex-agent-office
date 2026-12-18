const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Office = require('../sessions');
const {providers,configure,writeEvent,readEvents} = require('../hooks.cjs');

for (const [id,[label,begin,end]] of Object.entries(providers)) {
  test(label, t=>{
    const home=fs.mkdtempSync(path.join(os.tmpdir(),'office-test-'));
    const directory=path.join(home,'.'+id);
    fs.mkdirSync(directory);
    const file=path.join(directory,'settings.json');
    const original={hooks:{[begin]:[{hooks:[{command:'existing'}]}]},other:true};
    fs.writeFileSync(file,JSON.stringify(original));
    configure(home,id,true);
    configure(home,id,true);
    const hooks=JSON.parse(fs.readFileSync(file)).hooks;
    assert.equal(hooks[begin].length,2);
    assert.ok(hooks[end][0].hooks[0].command.endsWith(' --agent-office-event '+id));
    configure(home,id,false);
    assert.deepEqual(JSON.parse(fs.readFileSync(file)),original);
    const office=new Office(home,()=>{},[null],home);
    t.after(()=>office.close());
    const send=event=>writeEvent(home,id,{session_id:'private-session',hook_event_name:event,prompt:'sensitive'});
    send(begin);
    office.update();
    const [s]=office.available();
    assert.equal(s.kind,label);
    assert.equal(s.busy,true);
    office.seats[0]={key:s.key,name:'Test'};
    send(end);
    office.update();
    assert.equal(office.state.seats[0].busy,false);
    assert.ok(office.state.seats[0].end);
    assert.equal(office.available().length,0);
    const dir=path.join(home,'.agent-office/events');
    for(const file of fs.readdirSync(dir)) assert.doesNotMatch(file+fs.readFileSync(path.join(dir,file)),/private-session|sensitive/);
    assert.deepEqual(readEvents(home,Date.now()+8000000),[]);
  });
}
test('desktop requires its per-launch secret',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'office-test-'));
  process.env.CODEX_HOME=dir;
  const url=await new Promise(ready=>{
    const stop=require('../server')({directory:dir,secret:'test',ready,onState(){}});
    t.after(stop);
  });
  assert.equal((await fetch(url)).status,404);
  assert.equal((await fetch(url,{headers:{'X-Office-Secret':'test'}})).status,200);
});
