'use strict';
// Speech runs in a dedicated worker. Only pinned, integrity-checked resources
// are fetched. Neither lesson text nor learner progress is sent to the CDN.
importScripts('./ort-web-122.js');
const ROOT='https://huggingface.co/open-world-group/Supertonic-3-ONNX/resolve/0642207fc25f1a390cde0d7a4536de477d372b4a/';
const ASSETS={
 wasm:['https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort-wasm-simd-threaded.wasm',11210254,'71aef04959c5c1b6de461b6538e2058e306610034a85aad2742d0c7fd4533fe4'],
 lex:['tokenizer.json',184532,'d79d9c9d2d6f20c7aa24c90ed813cacb4ec357f9c2f205937c09c2a1daf0924a'],
 F5:['voices/F5.bin',51712,'c2d044f0af29f6b6e8dc4982a93faeb395a9f8e8b86125d30a8dcafa886e2f05'],
 F2:['voices/F2.bin',51712,'86e36ecdf30408950ef0dd1cc279cba59ba00dfc6dc7ecf1d32cddd5c507c8cb'],
 F1:['voices/F1.bin',51712,'019785697aca6281e17cfce81e5a2d84fd88d76a4c94b0aed68c78babeaf1583'],
 encoder:['onnx/text_encoder.onnx',40268818,'033c428baf08080ca9182ef31ff8d7f573abd4a0a2e20ff1027cfcc0cfcdeeba'],
 denoiser:['onnx/latent_denoiser_quantized.onnx',65477984,'bc483663f05719ec82f66f7b06e18e115267b182ac436d411336f2afca9f6c44'],
 decoder:['onnx/voice_decoder.onnx',101435767,'06b5f91037a6599f471b88ff458eb6db52acb0ca27caa6a6050338a7dd3c1d09']
};
const CACHE='kaarol-neural-0642207-ort122';
const keys=Object.keys(ASSETS), total=keys.reduce((a,k)=>a+ASSETS[k][1],0);
const uri=k=>new URL(ASSETS[k][0],ROOT).href;
const send=(type,other={})=>postMessage({type,...other});
const stored=async()=>{try{return await caches.open(CACHE)}catch{return null}};
let pending, engine, persisted=true, last=0, bytes={};
async function inventory(){
 const c=await stored(), records=await c?.keys().catch(()=>[])||[];
 return keys.filter(k=>records.some(r=>r.url===uri(k)));
}
function progress(k,n,force=false){
 bytes[k]=n;
 if(!force&&Date.now()-last<200)return;
 last=Date.now();send('progress',{loaded:Object.values(bytes).reduce((a,b)=>a+b,0),total})
}
async function asset(k){
 const [file,size,sha]=ASSETS[k],key=uri(k),cache=await stored();
 const cached=await cache?.match(key).catch(()=>null);
 if(cached){
  const data=await cached.arrayBuffer();
  if(data.byteLength===size){progress(k,size,true);return data}
  await cache.delete(key).catch(()=>{});
 }
 const ac=new AbortController();let timer;
 const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>ac.abort(),45000)};
 let data;
 try{
  arm();
  const r=await fetch(key,{credentials:'omit',referrerPolicy:'no-referrer',signal:ac.signal});
  if(!r.ok)throw Error(k+' '+r.status);
  if(r.body?.getReader){
   const reader=r.body.getReader(),buf=new Uint8Array(size);let off=0;
   while(true){const {done,value}=await reader.read();if(done)break;arm();buf.set(value,off);off+=value.length;progress(k,off)}
   if(off!==size)throw Error('partial '+k);
   data=buf.buffer
  }else data=await r.arrayBuffer();
 }finally{clearTimeout(timer)}
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
 if(digest!==sha||data.byteLength!==size)throw Error('integrity '+k);
 try{if(!cache)throw Error('cache');await cache.put(key,new Response(data))}catch{persisted=false}
 progress(k,size,true);
 return data
}
async function setup(){
 persisted=true;bytes={};
 for(const k of await inventory())bytes[k]=ASSETS[k][1];
 const cfg=ort.env.wasm;
 cfg.numThreads=1;cfg.proxy=false;cfg.wasmPaths=new URL('./',self.location.href).href;
 const options={executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false};
 const model=async k=>ort.InferenceSession.create(new Uint8Array(await asset(k)),options);
 const map=JSON.parse(new TextDecoder().decode(await asset('lex'))).model.vocab;
 const speakers={};
 for(const code of ['F1','F2','F5'])speakers[code]=new ort.Tensor('float32',new Float32Array(await asset(code)),[1,101,128]);
 cfg.wasmBinary=await asset('wasm');
 const enc=await model('encoder');cfg.wasmBinary=undefined;
 const den=await model('denoiser');
 const dec=await model('decoder');
 engine={map,speakers,enc,den,dec};
 send('ready',{persisted})
}
function prepare(){
 if(engine)return Promise.resolve();
 if(!pending)pending=setup().catch(e=>{pending=null;throw e});
 return pending
}
const tick=()=>new Promise(r=>setTimeout(r,0));
let latest=0;
function noise(len){
 const a=new Float32Array(len);
 for(let i=0;i<len;i+=2){const x=Math.sqrt(-2*Math.log(1-Math.random())),y=2*Math.PI*Math.random();a[i]=x*Math.cos(y);a[i+1]=x*Math.sin(y)}
 return a
}
async function render({id,idx,text,lang,voice}){
 if(id!==latest)return;
 if(!['es','en','de','pt'].includes(lang)||!['F1','F2','F5'].includes(voice)||!text||text.length>320)throw Error('text');
 const {map,speakers,enc,den,dec}=engine;
 const str='<'+lang+'>'+text.normalize('NFKD')+'</'+lang+'>',tokens=BigInt64Array.from([...str],c=>BigInt(map[c]??2));
 const style=speakers[voice],T=ort.Tensor,mask=n=>new T('int64',new BigInt64Array(n).fill(1n),[1,n]);
 const input_ids=new T('int64',tokens,[1,tokens.length]),attention_mask=mask(tokens.length);
 const {last_hidden_state:encoder_outputs,durations}=await enc.run({input_ids,attention_mask,style});
 const samples=Math.round(44100*durations.data[0]/1.04),n=Math.ceil(samples/3072);
 if(!Number.isFinite(n)||n<1||n>640)throw Error('duration');
 const steps=5,scalar=x=>new T('float32',Float32Array.of(x),[1]);
 const args={style,encoder_outputs,attention_mask,latent_mask:mask(n),num_inference_steps:scalar(steps)};
 let x=new T('float32',noise(144*n),[1,144,n]);
 for(let i=0;i<steps;i++){
   await tick();if(id!==latest)return;
   const result=await den.run({...args,noisy_latents:x,timestep:scalar(i)});
   x.dispose();x=result.denoised_latents
 }
 await tick();if(id!==latest)return;
 const {waveform}=await dec.run({latents:x});
 const pcm=waveform.data.slice(0,samples);
 waveform.dispose();x.dispose();encoder_outputs.dispose();
 let peak=0,sq=0;
 for(const v of pcm){peak=Math.max(peak,Math.abs(v));sq+=v*v}
 if(!(peak>0.005)||!Number.isFinite(sq))throw Error('empty');
 const gain=Math.min(.105/Math.sqrt(sq/samples),.89/peak);
 for(let i=0;i<pcm.length;i++)pcm[i]*=gain;
 if(id===latest)postMessage({type:'pcm',id,idx,pcm},[pcm.buffer])
}
let queue=Promise.resolve();
self.onmessage=({data:r})=>{
 if(r.type==='status'){inventory().then(list=>send('status',{saved:list.length===keys.length,size:total})).catch(()=>send('status',{saved:false}));return}
 if(r.type==='cancel'){latest=r.id;return}
 if(r.type==='prepare'){prepare().catch(err=>send('fail',{reason:String(err)}));return}
 if(r.type!=='say')return;
 latest=r.id;
 queue=queue.then(async()=>{if(r.id!==latest)return;await prepare();await render(r)}).catch(err=>send('fail',{reason:String(err),id:r.id}))
};
