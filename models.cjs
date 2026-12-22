const {createHash} = require('node:crypto');
const {modelName} = require('./hooks.cjs');

const services = {
  OpenAI: 'https://api.openai.com/v1',
  Claude: 'https://api.anthropic.com/v1',
  Gemini: 'https://generativelanguage.googleapis.com/v1beta/openai',
  OpenRouter: 'https://openrouter.ai/api/v1',
  DeepSeek: 'https://api.deepseek.com/v1',
  Groq: 'https://api.groq.com/openai/v1',
  'Qwen (xalqaro)': 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
  Ollama: 'http://127.0.0.1:11434/v1',
  'LM Studio': 'http://127.0.0.1:1234/v1',
  'Boshqa API': ''
};

function connection({service,base}) {
  if (!Object.hasOwn(services,service) || typeof service!=='string') throw Error('service');
  const input=services[service] || base;
  if (typeof input!=='string' || input.length>300 || /[?#\\\s]/.test(input)) throw Error('address');
  const url=new URL(input);
  const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if (url.username || url.password || !(url.protocol==='https:' || (local && url.protocol==='http:'))) throw Error('address');
  const root=url.href.replace(/\/+$/,'').replace(/\/chat\/completions$/,'');
  return {service,base:root};
}

function binding(data) {
  const model=modelName(data.model);
  if (!model) throw Error('model');
  const api=connection(data);
  const key=createHash('sha256').update('api\0'+api.base+'\0'+model).digest('hex').slice(0,24);
  return {key,model,...api};
}

class ProviderError extends Error {}
async function call(api,token,prompt,signal) {
  const listing=prompt===undefined;
  if (typeof token!=='string' || token.length>4096 || /[^\x21-\x7e]/.test(token))
    throw new ProviderError('API kalitini tekshiring.');
  const headers={'Content-Type':'application/json'};
  if (token)headers.Authorization='Bearer '+token;
  const body=listing ? undefined : JSON.stringify({
    model:api.model,messages:[{role:'user',content:prompt}],
    ...(api.service==='Claude'?{max_tokens:4096}:{})
  });
  const res=await fetch(api.base+(listing?'/models':'/chat/completions'),{
    method:listing?'GET':'POST',headers,body,redirect:'error',signal
  });
  if (!res.ok) {
    await res.body?.cancel();
    const errors={401:'API kalitini tekshiring.',403:'Bu modelga ruxsat yo‘q.',404:'Model yoki API manzili topilmadi.',429:'Provayder limitiga yetildi. Keyinroq urinib ko‘ring.'};
    throw new ProviderError(errors[res.status] || 'Provayder so‘rovni qabul qilmadi (HTTP '+res.status+').');
  }
  const parts=[];
  let length=0;
  for await(const chunk of res.body) {
    length+=chunk.length;
    if(length>6*1024*1024)throw new ProviderError('Javob hajmi juda katta.');
    parts.push(chunk);
  }
  const data=JSON.parse(Buffer.concat(parts).toString('utf8'));
  if (listing) {
    const ids=[...new Set((data.data || []).map(m=>modelName(m.id)).filter(Boolean))].sort();
    if (!ids.length)throw new ProviderError('Ro‘yxat bo‘sh. Model nomini qo‘lda kiriting.');
    return {models:ids};
  }
  const text=data.choices?.[0]?.message?.content;
  if (typeof text!=='string' || !text.trim())throw new ProviderError('Matnli javob olinmadi. Boshqa matn modelini tanlang.');
  return {text};
}

async function handle(req,res,office,route) {
  const reply=(data,status=200)=>{
    if (res.destroyed) return;
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
    res.end(JSON.stringify(data));
  };
  const abort=new AbortController();
  res.once('close',()=>abort.abort());
  let key;
  try {
    let raw='';
    req.setEncoding('utf8');
    for await(const part of req){
      if(raw.length+part.length>60000)return reply({error:'So‘rov juda katta.'},413);
      raw+=part;
    }
    const data=JSON.parse(raw);
    const listing=route==='/catalog';
    const slot=listing ? connection(data) : office.seats[Number(route.at(-1))];
    if(!listing){
      if(!slot?.service || slot.key!==data.key || typeof data.prompt!=='string' ||
         !data.prompt.trim() || data.prompt.length>16000)return reply({error:'Model yoki vazifani tekshiring.'},400);
      if(office.jobs.get(slot.key)?.busy)return reply({error:'Agent hozir band.'},409);
      key=slot.key;
      office.jobs.set(key,{busy:true,start:Date.now()});
      office.update();
    }
    const signal=AbortSignal.any([abort.signal,AbortSignal.timeout(listing?20000:180000)]);
    reply(await call(slot,data.token||'',listing?undefined:data.prompt,signal));
  } catch(e) {
    reply({error:e instanceof ProviderError?e.message:e.name==='TimeoutError'?'Kutish vaqti tugadi.':'Ulanib bo‘lmadi. API manzili, kalit va serverni tekshiring.'},502);
  } finally {
    if(key){
      office.jobs.set(key,{busy:false,start:office.jobs.get(key).start,end:Date.now()});
      office.update();
    }
  }
}
module.exports={services,connection,binding,handle};
