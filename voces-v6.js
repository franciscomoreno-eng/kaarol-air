/* Kaarol Air. Sofía es-MX y lector complementario Supertonic 3. */
window.createKaarolAudio = function(){
 const box=$('#voiceBox');
 const profiles=[
  {name:'Sofía',mood:'Español de México|Mexican Spanish|Mexikanisches Spanisch|Espanhol do México'},
  {name:'Lucía',mood:'Alegre y ágil|Bright and lively|Fröhlich und lebhaft|Alegre e animada'},
  {name:'Elena',mood:'Serena y pausada|Calm and measured|Ruhig und langsam|Serena e pausada'}
 ];
 const titles=['Voz de Kaarol|Kaarol’s voice|Kaarols Stimme|Voz da Kaarol','Sonidos|Sounds|Töne|Sons'];
 const tones=[
 ['tap','Selección|Selection|Auswahl|Seleção'],['ok','Acierto|Correct|Richtig|Acerto'],['bad','Error|Incorrect|Falsch|Erro'],
 ['win','Fase superada|Stage passed|Etappe bestanden|Etapa concluída'],['retry','Reintentar fase|Retry stage|Etappe wiederholen|Repetir etapa']
 ];
 const welcome=["¡Hola! Soy Kaarol. Bienvenida a bordo. ¿Lista para tu primera lección?","Hi, I’m Kaarol. Welcome aboard! Are you ready for your first lesson?","Hallo, ich bin Kaarol. Willkommen an Bord! Bist du bereit für deine erste Lektion?","Olá, sou a Kaarol. Boas-vindas a bordo! Vamos começar a primeira aula?"];
// Normalización exclusiva de la narración. Conserva las preguntas y las opciones visibles.
function pronuncia(text, lang) {
  const i = ['es','en','pt','de'].indexOf(String(lang).toLowerCase().slice(0,2));
  let t = String(text);
  if (i < 0) return t;
  const pick = (...values) => values[i];
  if (i === 0) t = t.replace(/\bKaarol\b/g, 'Cárol');
  if (!/[0-9%°]|[A-Z]{2}/.test(t)) return t;
  const small = pick(
    'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve',
    'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen',
    'zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove',
    'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'
  ).split(' ');
  const tens = pick(
    'veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa',
    'twenty thirty forty fifty sixty seventy eighty ninety',
    'vinte trinta quarenta cinquenta sessenta setenta oitenta noventa',
    'zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'
  ).split(' ');
  function number(x) {
    const n = Number(x);
    if (!Number.isInteger(n) || n < 0 || n > 100) return x;
    if (n === 100) return pick('cien','one hundred','cem','hundert');
    if (n < small.length) return small[n];
    const d = tens[Math.floor(n / 10)-2], u = n % 10;
    if (!u) return d;
    return i === 3 ? (u === 1 ? 'ein' : small[u])+'und'+d : d+pick(' y ',' ',' e ','')+small[u];
  }
  const minus = pick('menos','minus','menos','minus');
  const plus = pick('más','plus','mais','plus');
  const alphabet = pick(
    'a be ce de e efe ge hache i jota ka ele eme ene o pe cu erre ese te u uve dobleú equis ye zeta',
    'ay bee see dee ee eff gee aitch eye jay kay el em en oh pee cue ar ess tee you vee double-you ex why zee',
    'á bê cê dê é efe gê agá i jota cá ele eme ene ó pê quê erre esse tê u vê dáblio xis ípsilon zê',
    'a be ce de e ef ge ha i jot ka el em en o pe ku er es te u vau we ix Ypsilon zett'
  ).split(' ');
  const spell = code => [...code].map(c=>alphabet[c.charCodeAt(0)-65] || number(c)).join(' ');
  // No convertir siglas en definiciones ni códigos de aeropuerto en destinos. Así no se revela la solución.
  t = t.replace(/\bUTC\s*([−+\-])\s*(\d{1,2})\b(?![:.,]\d)/g,
    (_,sign,x) => 'UTC '+(sign === '+' ? plus : minus)+' '+number(x));
  function clock(h,m,z) {
    const hh = +h, mm = +m;
    const hours = hh === 1 ? pick('una','one','uma','ein') :
      hh === 2 && i === 2 ? 'duas' : hh === 21 ? pick('veintiuna','twenty one','vinte e uma','einundzwanzig') :
      hh === 22 && i === 2 ? 'vinte e duas' : number(hh);
    const minute = number(mm);
    const suffix = z ? pick(' zulú',' Zulu',' Zulu',' Zulu') : '';
    if (i === 1) return (hh < 10 && z ? 'zero ' : '')+hours+(mm ? (mm < 10 ? ' oh ' : ' ')+minute : ' hundred')+suffix;
    if (i === 3) return hours+' Uhr'+(mm ? ' '+minute : '')+suffix;
    const unit = hh === 1 ? ' hora' : ' horas';
    return hours+unit+(mm ? (i === 0 ? ' y ' : ' e ')+minute+(mm===1?' minuto':' minutos') : '')+suffix;
  }
  t = t.replace(/\b([01]\d|2[0-3]):?([0-5]\d)Z\b/g, (_,h,m)=>clock(h,m,true));
  if(i===3)t=t.replace(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\s+Uhr\b/g,(_,h,m)=>clock(h,m,false));
  t=t.replace(/\b([01]\d|2[0-3]):([0-5]\d)\b(?!:\d|\s*[ap]\.?m\.?\b)/gi,(_,h,m)=>clock(h,m,false));
  // Las temperaturas bajo cero y los porcentajes mantienen signo y unidad. No recortar decimales.
  t=t.replace(/(^|[^\w\d.,−+\-])([−+\-]?)(\d{1,3})\s*(°\s*[CF]\b|%)/g,
    (_,pre,sign,x,unit)=>{
      const prefix = sign ? (sign === '+' ? plus : minus)+' ' : '';
      if (unit === '%') return pre+prefix+number(x)+pick(' por ciento',' percent',' por cento',' Prozent');
      const one=+x===1, value=one?pick('un','one','um','ein'):number(x);
      return pre+prefix+value+pick(one?' grado ':' grados ',one?' degree ':' degrees ',one?' grau ':' graus ',' Grad ')+(unit.endsWith('C')?'Celsius':'Fahrenheit');
    });
  t=t.replace(/(^|[^\w\d.,−+\-])([−+\-]?)(\d{1,3})([.,])(\d+)\s*(°\s*[CF]\b|%)/g,
    (_,pre,sign,x,sep,frac,unit)=>{
      const prefix=sign ? (sign==='+' ? plus : minus)+' ' : '';
      const point=pick(sep==='.'?' punto ':' coma ',' point ',' vírgula ',' Komma ');
      const value=number(x)+point+[...frac].map(number).join(' ');
      return pre+prefix+value+(unit==='%' ? pick(' por ciento',' percent',' por cento',' Prozent') : pick(' grados ',' degrees ',' graus ',' Grad ')+(unit.endsWith('C')?'Celsius':'Fahrenheit'));
    });
  t=t.replace(/(\d)\s*%/g,'$1'+pick(' por ciento',' percent',' por cento',' Prozent'))
     .replace(/°\s*([CF])\b/g,(_,u)=>pick('grados ','degrees ','graus ','Grad ')+(u==='C'?'Celsius':'Fahrenheit'));
  // Solo los códigos empleados por el curso. Las letras individuales A, B y C quedan intactas.
  t=t.replace(/\b(?:(?:GDL|MEX|CUN|MMMX|MMGL|MMUN|MTY|QRO|JFK)[–—-])+(?:GDL|MEX|CUN|MMMX|MMGL|MMUN|MTY|QRO|JFK)\b/g,route=>route.split(/[–—-]/).join(', '));
  return t.replace(/\b(?:MEX|GDL|CUN|MMMX|MMGL|MMUN|CUM|CNU|BJV|SQZ|SCZ|SZQ|MTY|CVN|QRO|JFK|JFL|GFK|O7|07|O0B|0OB|OOB|UTC|PBE|ELT|RCP|CPR|AED|CRM|SMS|CB|AHA|PA|PSU|EMK|KPU|STA|ETA|ATA|OACI|ICAO|IATA|AFAC|DEA|AIP)\b/g,spell);
}

 const names=['F5','F2','F1'];
 const spokenLang=['es','en','de','pt'];
 const voiceName=(slot,index)=>slot===0&&index!==0?'Valeria':profiles[slot].name;
 const supportLabel=()=>T('Lectura de apoyo|Companion reader|Zusatzstimme|Leitura de apoio');
 const label=()=>T(titles[0]),voiceLabel=()=>T('Voces|Voices|Stimmen|Vozes');
 const ai=()=>T('Voz generada por IA|AI-generated voice|KI-generierte Stimme|Voz gerada por IA');
 let tab=0,langForVoice=0,selected=0,audition=-1,sequence=0;
 let context,source,worker,speaking,delay,notice,waiting,afterClose,idle;
 let state='unknown',percent=0,problem='',cached=false;
 const recordCache=new Map(),fileCache=new Map();
 const commentsKey='kaarol-air-sofia-mx-comments';
 let comments=true;
 try{comments=localStorage.getItem(commentsKey)!=='off'}catch{}
 // Se agota cada grupo antes de repetir. Los comentarios no se guardan con el progreso.
 const bolsas=new Map(),usadas=new Set();
 function elegir(grupo){
   const claves=window.sofiaMX?.grupos?.[grupo];
   if(!claves?.length)return null;
   let bolsa=bolsas.get(grupo);
   if(!bolsa?.resto.length){
     const anterior=bolsa?.ultima,resto=[...claves];
     for(let i=resto.length-1;i>0;i--){
       const j=Math.floor(Math.random()*(i+1));
       [resto[i],resto[j]]=[resto[j],resto[i]]
     }
     const fin=resto.length-1;
     if(fin>0&&resto[fin]===anterior)[resto[0],resto[fin]]=[resto[fin],resto[0]];
     bolsa={resto};bolsas.set(grupo,bolsa)
   }
   return bolsa.ultima=bolsa.resto.pop()
 }
 function comentario(tipo,datos){
   const {paso,aciertos,total,leccion}=datos||{};
   if(tipo==='win'&&total>1&&aciertos===total)return elegir('perfecta');
   if(tipo==='retry'&&leccion&&total===5&&aciertos===3)return elegir('cerca');
   if(!paso?.feedback||!['ok','bad'].includes(tipo))return elegir(tipo);
   const {at,ids,answers}=paso;
   // Solo cuenta respuestas confirmadas y consecutivas de esta práctica.
   if(tipo==='ok'&&at>=1&&answers[at-1]>1)return elegir('vuelta');
   if(tipo==='ok'&&at>=2&&answers[at-1]===1&&answers[at-2]===1&&(at===2||answers[at-3]!==1))return elegir('racha');
   if(tipo==='bad'&&at>=1&&answers[at-1]>1)return elegir('apoyo');
   const caso=/^0-0-([0-4])$/.exec(ids[at]);
   if(caso){
     const key=(tipo==='ok'?'acierto':'error')+caso[1];
     if(!usadas.has(key)&&window.sofiaMX?.reacciones?.[key]){usadas.add(key);return key}
   }
   return elegir(tipo)
 }
 const temporal=()=>waiting?.soloEstaVez===true;
 const nombrePanel=i=>temporal()&&i===0?'Valeria':voiceName(i,langForVoice);
 const pauses={ok:480,bad:430,win:1150,retry:670,stamp:1200,world:2180};
 function setMessage(msg){
  const el=box?.open&&$('#voiceMsg');
  if(el){el.textContent=msg;return}
  const parent=dlg.open?dlg:$('.session')||shell;
  if(!parent?.querySelector||!document.createElement)return;
  let live=parent.querySelector('.soundNotice');
  if(!live){live=document.createElement('p');live.className='soundNotice';live.setAttribute('role','status');parent.prepend(live)}
  live.textContent=msg;live.hidden=false;clearTimeout(live._delay);live._delay=setTimeout(()=>{live.hidden=true},6400)
 }
 function describe(){
  if(state==='ready'&&!cached)return T('Lector listo para esta sesión. Libera espacio para guardarlo sin conexión.|Reader ready for this session. Free up space to save it offline.|Vorlesen ist für diese Sitzung verfügbar. Für den Offline-Modus Speicherplatz freigeben.|Leitor disponível nesta sessão. Libere espaço para salvá-lo offline.');
  if(state==='stored'||state==='ready')return T('Lector complementario listo sin conexión.|Additional reader ready offline.|Zusatzstimmen offline verfügbar.|Leitor complementar disponível offline.');
  if(state==='loading')return percent<100?T('Guardando el lector|Saving the reader|Zusatzstimmen werden gespeichert|Salvando o leitor')+' · '+percent+'%':T('Preparando el lector…|Preparing the reader…|Vorlesen wird vorbereitet…|Preparando o leitor…');
  if(state==='error')return problem;
  return T('Las grabaciones están incluidas. Para escuchar todos los textos sin conexión, guarda el lector complementario por wifi.|Recordings are included. Save the additional reader over Wi-Fi to hear every text offline.|Aufnahmen sind enthalten. Für alle Texte die Zusatzstimmen per WLAN speichern.|As gravações estão incluídas. Salve o leitor complementar por Wi-Fi para ouvir todos os textos offline.');
 }
 function packText(){
  const progress=state==='loading';
  return '<div class="voiceHint voicePack '+(state==='error'?'packError':'')+'"><span>'+ic(state==='ready'||state==='stored'?'circle-check':progress?'clock':'download',18)+'</span><div>'+describe()+(progress?prog(percent,100):'')+'</div></div>'+
  (progress&&!cached?btn(T('Cancelar descarga|Cancel download|Download abbrechen|Cancelar download'),'cancelPack','cancelPack'):
    !progress&&state!=='stored'&&state!=='ready'&&!needsReader()?btn((state==='error'?T('Reintentar descarga|Retry download|Erneut laden|Tentar de novo'):T('Guardar lector complementario|Save additional reader|Zusatzstimmen speichern|Salvar leitor complementar'))+' · 219 MB','saveReader','cancelPack'):'');
 }
 function paintPack(){
   const el=box?.open&&$('#neuralPack');
   if(el)el.innerHTML=packText();
   const use=box?.open&&!tab&&box.querySelector?.('[data-do="audioConfirm"]');
   if(use)use.textContent=actionLabel()
 }
 function needsReader(){
  return !!waiting&&plan(waiting.msg,waiting.index,selected).some(p=>!p.local&&!recordCache.has(p.key))
 }
 function actionLabel(){
  if(waiting){
   if(!['ready','stored','loading'].includes(state)&&needsReader())return T('Descargar y escuchar|Download and listen|Laden und anhören|Baixar e ouvir')+' · 219 MB';
   return temporal()?T('Escuchar con |Play with |Anhören mit |Ouvir com ')+nombrePanel(selected):T('Escuchar ahora|Listen now|Jetzt anhören|Ouvir agora')
  }
  return state==='loading'&&s.voiceChoice===selected?T('Seguir estudiando|Continue studying|Weiterlernen|Continuar estudando'):T('Usar la voz de |Use |Stimme wählen · |Usar a voz de ')+voiceName(selected,langForVoice)
 }
 function bar(mode){
  if(!speaking||speaking.preview||speaking.reaction||!document.createElement||!document.body)return;
  if(!notice){
   notice=document.createElement('div');notice.className='voiceBar';notice.setAttribute('role','status');
   (dlg.open?dlg:document.body).appendChild(notice)
  }
  const loading=mode!=='play';
  const support=speaking.slot===0&&!speaking.parts[0]?.sofia;
  const title=support?supportLabel():voiceName(speaking.slot,speaking.index);
  const detail=mode==='play'?(support?'Valeria · ':'')+ai():mode==='pack'?describe():T('Preparando audio…|Preparing audio…|Audio wird vorbereitet…|Preparando áudio…');
  notice.innerHTML='<span class="signal '+(loading?'loading':'')+'"><i></i><i></i><i></i><i></i></span><div><strong>'+title+'</strong><small>'+detail+'</small></div>'+btn('<span class="stopDemo"></span>','stopVoice','barStop','aria-label="'+T('Detener lectura|Stop reading|Vorlesen stoppen|Parar leitura')+'"')
 }
 function syncPlay(){
   if(!box?.open)return;
   for(const b of box.querySelectorAll?.('[data-sample]')||[]){
    const i=Number(b.dataset.sample),active=i===audition;
    b.setAttribute('aria-label',(active?T('Detener|Stop|Stopp|Parar'):T('Escuchar|Listen to|Anhören|Ouvir'))+' '+nombrePanel(i));
    b.setAttribute('aria-pressed',String(active));
    b.innerHTML=active?'<span class="stopDemo"></span>':ic('play',17)
   }
 }
 function release(){
  clearTimeout(idle);
  if(cached&&worker&&!speaking&&state==='ready')idle=setTimeout(()=>{
    if(!speaking&&state==='ready'){worker?.terminate();worker=null;state='stored'}
  },90000)
 }
 function stop(){
  sequence++;clearTimeout(delay);
  const old=speaking;speaking=null;audition=-1;
  if(old?.remote)worker?.postMessage({type:'cancel',id:sequence});
  // Un corte brusco a mitad de palabra provoca un clic en algunos teléfonos.
  const playing=source,gain=old?.gain;
  source=null;
  if(playing){
   const clear=()=>{playing.onended=null;playing.disconnect?.();gain?.disconnect?.()};
   playing.onended=clear;
   if(context?.state==='running'&&gain?.gain?.linearRampToValueAtTime){
    try{
      const now=context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value,now);
      gain.gain.linearRampToValueAtTime(0,now+.024);
      playing.stop(now+.026)
    }catch{try{playing.stop()}catch{}clear()}
   }else{try{playing.stop()}catch{}clear()}
  }else gain?.disconnect?.();
  old?.face?.classList?.remove('talking');notice?.remove();notice=null;syncPlay();release()
 }
 const failedPlayback=()=>T('No se pudo reproducir el audio. Toca de nuevo para reintentar.|Audio could not play. Tap to retry.|Audio konnte nicht abgespielt werden. Tippe erneut.|Não foi possível reproduzir. Toque para tentar de novo.');
 const missing=()=>T('Conéctate a wifi para guardar el lector. Las grabaciones incluidas siguen disponibles.|Connect to Wi-Fi to save the reader. Included recordings are still available.|Zum Speichern der Zusatzstimmen mit WLAN verbinden. Enthaltene Aufnahmen bleiben verfügbar.|Conecte-se ao Wi-Fi para salvar o leitor. As gravações incluídas continuam disponíveis.');
 function packFail(reason){
  console.warn('Kaarol Air / Supertonic',String(reason).slice(0,135));
  worker?.terminate();worker=null;state='error';percent=0;cached=false;
  problem=!isOnline()?missing():T('No se pudo preparar el lector. Revisa tu conexión y el espacio disponible e inténtalo de nuevo.|The reader could not start. Check your connection and storage, then try again.|Vorlesen nicht verfügbar. Prüfe Verbindung und Speicherplatz und versuche es erneut.|Não foi possível preparar o leitor. Verifique a conexão e o espaço e tente de novo.');
  if(speaking?.remote){stop();setMessage(problem)}
  paintPack()
 }
 function getEngine(){
  clearTimeout(idle);
  if(worker)return worker;
  const w=new window.Worker('./motor-v2.js');
  worker=w;
  w.onerror=()=>{if(w===worker)packFail('worker')};
  w.onmessage=({data:d})=>{
   if(w!==worker)return;
   if(d.type==='status'){
    if(state==='unknown'||state==='stored'||state==='empty'){
     cached=d.saved;state=cached?'stored':'empty';paintPack();
     if(speaking?.checking){speaking.checking=false;begin(speaking)}
    }
    return
   }
   if(d.type==='progress'){
    state='loading';percent=Math.min(100,Math.floor(d.loaded*100/d.total));paintPack();if(speaking?.remote)bar('pack')
   }
   if(d.type==='ready'){
    cached=d.persisted;state='ready';percent=100;paintPack();release();
    if(speaking?.remote)bar('wait')
   }
   if(d.type==='fail')packFail(d.reason);
   if(d.type==='pcm'&&d.id===speaking?.id){
    try{
     const buf=context.createBuffer(1,d.pcm.length,44100);
     buf.getChannelData(0).set(d.pcm);arrive(speaking,d.idx,buf)
    }catch{stop();setMessage(failedPlayback())}
   }
  };
  return w
 }
 function checkPack(){
  if(state!=='unknown'||!window.Worker)return;
  try{getEngine().postMessage({type:'status'})}catch{packFail('status')}
 }
 function download(){
  if(['stored','ready','loading'].includes(state))return;
  if(!isOnline()){packFail('offline');return}
  try{
   state='loading';percent=0;paintPack();getEngine().postMessage({type:'prepare'})
  }catch{packFail('init')}
 }
 function splitText(text,code='es'){
  let rest=pronuncia(text,code).replace(/Kaarol/g,'Karol').replace(/([?!])\./g,'$1').replace(/[“”«»"„]/g,'').replace(/[‘’]/g,"'").replace(/[—–|·/\\[\]<>→]/g,', ').replace(/\s+/g,' ').replace(/ +([.,?!])/g,'$1').replace(/\.{2,}/g,'.').trim();
  const out=[];
  if(rest&&!/[.!?…]$/.test(rest))rest+='.';
  while(rest.length){
   let max=out.length?140:94;
   if(rest.length<=max+15){out.push(rest);break}
   let head=rest.slice(0,max),at=-1;
   for(const m of head.matchAll(/[.!?…](?=\s)/g))if(m.index>=17)at=m.index+1;
   if(at<0)for(const m of head.matchAll(/[,;:](?=\s)/g))if(m.index>36)at=m.index+1;
   if(at<0){at=head.lastIndexOf(' ');if(at<12)at=max}
   out.push(rest.slice(0,at));rest=rest.slice(at).trim()
  }
  return out
 }
 function validSlice(p){
  return Array.isArray(p)&&p.length===3&&typeof p[0]==='string'&&p[0].length>0&&
    Number.isSafeInteger(p[1])&&p[1]>=0&&Number.isSafeInteger(p[2])&&p[2]>0
 }
 function mxPart(local,text){
  return {local,text,sofia:true,key:'mx '+JSON.stringify(local)}
 }
 function mxReading(lines){
  const library=window.sofiaMX?.lecturas;
  if(!library)return null;
  const parts=[];
  function add(t){
   const slices=library[t];
   if(!Array.isArray(slices)||!slices.length||!slices.every(validSlice))return false;
   for(const section of slices)parts.push(mxPart(section,t));
   return true
  }
  // Las opciones se barajan. Todo el grupo debe tener la misma locutora.
  for(const t of lines){
   if(add(t))continue;
   const pair=t.match(/^([ABC])\. (.+)$/);
   if(!pair||!add('Opción '+pair[1]+'.')||!add(pair[2]))return null
  }
  return parts
 }
 function plan(msg,index,slot,apoyo=false){
  const lines=(Array.isArray(msg)?msg:[msg]).map(x=>String(x).trim()).filter(Boolean);
  if(index===0&&slot===0&&!apoyo){
   const original=mxReading(lines);
   if(original)return original
  }
  const code=spokenLang[index],clip=t=>window.lecturas?.[code+' '+t]?.[slot];
  const result=[];
  const add=t=>{
   if(clip(t)){result.push({local:clip(t),text:t});return}
   const pair=t.match(/^([ABC])\. (.+)$/);
   if(pair){
    const tag=['Opción','Option','Antwort','Opção'][index]+' '+pair[1];
    if(clip(tag+'.')&&clip(pair[2])){add(tag+'.');add(pair[2]);return}
    t=tag+', '+pair[2]
   }
   for(const text of splitText(t,code))result.push({text})
  };
  for(const part of lines)add(part);
  return result.map(item=>({...item,key:code+' '+slot+' '+item.text}))
 }
 function keep(map,k,value,max){
  if(map.has(k))map.delete(k);
  map.set(k,value);while(map.size>max)map.delete(map.keys().next().value)
 }
 const loadingPacks=new Map();
 function fetchPack(pack){
  const stored=fileCache.get(pack);
  if(stored)return stored;
  if(!loadingPacks.has(pack)){
   const pending=fetch('./voces/'+pack+'.bin',{credentials:'same-origin'})
    .then(r=>{if(!r.ok)throw Error('pack');return r.arrayBuffer()})
    .then(data=>{keep(fileCache,pack,data,4);return data})
    .finally(()=>loadingPacks.delete(pack));
   loadingPacks.set(pack,pending)
  }
  return loadingPacks.get(pack)
 }
 async function localBuffer(entry){
  const [pack,from,count]=entry;
  const file=await fetchPack(pack);
  if(from+count>file.byteLength){fileCache.delete(pack);throw Error('incomplete pack')}
  return context.decodeAudioData(file.slice(from,from+count))
 }
 // Las preguntas y explicaciones de Sofía están compuestas por 2 o 4 clips mono.
 // Preparar todo en el orden mostrado evita depender de la red o del evento
 // onended para el momento exacto en que debe sonar la siguiente palabra.
 async function prepareReading(job){
  const buffers=await Promise.all(job.parts.map(async part=>{
   const cache=recordCache.get(part.key);
   if(cache)return cache;
   const buffer=await localBuffer(part.local);
   if(speaking===job)keep(recordCache,part.key,buffer,12);
   return buffer
  }));
  if(speaking!==job)return;
  const rate=buffers[0].sampleRate;
  if(buffers.some(b=>b.sampleRate!==rate||b.numberOfChannels!==1))throw Error('formato de lectura');
  const count=buffers.reduce((total,b)=>total+b.length,0);
  const audio=context.createBuffer(1,count,rate);
  const track=audio.getChannelData(0);
  let at=0;
  for(const part of buffers){
   track.set(part.getChannelData(0),at);
   at+=part.length
  }
  // Conservar las pausas originales y guardar en caché solo los clips individuales.
  job.continuous=true;
  job.buffers[0]=audio;
  play(job)
 }
 function play(job){
  if(job!==speaking||source||job.delayed)return;
  if(job.reaction&&!canReact()){stop();return}
  const b=job.buffers[job.at];
  if(!b)return;
  const player=context.createBufferSource();
  player.buffer=b;
  if(!job.gain){
   job.gain=context.createGain();
   job.gain.gain.setValueAtTime(job.reaction?Math.max(0,Math.min(1,s.fxVolume/100)):1,context.currentTime);
   job.gain.connect(context.destination)
  }
  player.connect(job.gain);
  source=player;
  player.onended=()=>{
   if(job!==speaking||source!==player)return;
   player.disconnect();source=null;job.buffers[job.at]=null;job.at++;
   if(job.continuous||job.at===job.parts.length){stop();return}
   if(!job.buffers[job.at]){job.face?.classList?.remove('talking');bar('wait')}
   play(job);feed(job)
  };
  if(context.state!=='running')context.resume()?.catch?.(()=>playError(job));
  player.start();job.face?.classList?.add('talking');bar('play')
 }
 function playError(job){
  if(job!==speaking)return;
  stop();if(!job.reaction)setMessage(failedPlayback())
 }
 function arrive(job,i,b){
  if(job!==speaking)return;
  job.pending=false;job.buffers[i]=b;keep(recordCache,job.parts[i].key,b,12);
  play(job);feed(job)
 }
 function feed(job){
  if(job!==speaking||job.pending||job.next>=job.parts.length||job.next>job.at+1)return;
  const idx=job.next++,part=job.parts[idx];
  const known=recordCache.get(part.key);
  if(known)return arrive(job,idx,known);
  job.pending=true;
  if(part.local){
   localBuffer(part.local).then(b=>arrive(job,idx,b)).catch(()=>playError(job));return
  }
  try{
   if(!source)bar(state==='loading'?'pack':'wait');
   getEngine().postMessage({type:'say',id:job.id,idx,lang:spokenLang[job.index],voice:names[job.slot],text:part.text})
  }catch{packFail('synthesis')}
 }
 function begin(job){
  if(job!==speaking)return;
  if(job.remote&&!['ready','stored','loading'].includes(state)){
   if(state==='unknown'&&window.Worker){job.checking=true;checkPack();return}
   stop();
   if(job.preview){setMessage(failedPlayback());return}
   open(0,job.index);waiting={msg:job.msg,index:job.index};render();
   if(!isOnline())setMessage(missing());return
  }
  if(job.remote&&state==='stored'){state='loading';percent=100;paintPack()}
  if(!job.preview)bar(job.remote&&state==='loading'?'pack':'wait');
  if(job.parts.length>1&&job.parts.length<=4&&job.parts.every(part=>part.sofia&&part.local)){
   prepareReading(job).catch(()=>playError(job));
   return
  }
  feed(job)
 }
 function unlock(){
  const C=window.AudioContext||window.webkitAudioContext;
  if(!context||context.state==='closed')context=new C();
  if(context.state!=='running')context.resume()?.catch?.(()=>{});
 }
 function canReact(){
  return comments&&s.sound&&s.fxVolume>0&&lang===0&&s.voiceChoice===0&&run?.kind!=='exam'
 }
 function react(type,delayMs=pauses[type],datos){
  if(!canReact()||!Object.hasOwn(pauses,type))return;
  const key=comentario(type,datos);
  const clip=window.sofiaMX?.reacciones?.[key];
  if(!validSlice(clip))return;
  stop();
  try{
   // El gesto desbloquea Web Audio. Mientras suena el efecto se decodifica la frase.
   unlock();
   const job=speaking={id:sequence,index:0,slot:0,reaction:true,parts:[mxPart(clip,key)],
     delayed:delayMs>0,at:0,next:0,buffers:[]};
   if(job.delayed)delay=setTimeout(()=>{
    if(speaking!==job)return;
    job.delayed=false;
    try{play(job)}catch{playError(job)}
   },delayMs);
   feed(job)
  }catch{stop()}
 }
 function read(msg,index=lang,slot=s.voiceChoice,preview=false,permitido=false){
  stop();if(run?.kind==='exam')return;
  try{
   const parts=plan(msg,index,slot,preview&&temporal());
   if(!parts.length)return;
   // Sofía no cambia a otra voz en una lectura, aunque el lector ya esté instalado.
   if(!preview&&!permitido&&slot===0&&index===0&&!parts[0].sofia){
     open(0,index);waiting={msg,index,soloEstaVez:true};selected=0;render();
     if(needsReader()&&!isOnline()&&!['ready','stored'].includes(state))setMessage(missing());
     return
   }
   unlock();
   const face=(box?.open&&$('#voiceBox .talker .sprite'))||$('#modal[open] .talker .sprite')||$('.session .talker .sprite');
   if(preview){audition=slot;syncPlay();setMessage('')}
   const remote=parts.some(p=>!p.local&&!recordCache.has(p.key));
   speaking={id:sequence,msg,index,slot,preview,remote,face,parts,inDialog:dlg.open,at:0,next:0,buffers:[]};
   begin(speaking)
  }catch{stop();setMessage(failedPlayback())}
 }
 function voicesPane(){
   const cards=profiles.map((p,i)=>{
    const on=i===selected,name=nombrePanel(i);
    const mood=i===0&&(langForVoice!==0||temporal())?supportLabel():T(p.mood);
    return '<div class="voiceOption v'+i+(on?' active':'')+'">'+
    btn(ic('play',17),'demoVoice:'+i,'playDemo','data-sample="'+i+'" aria-label="'+T('Escuchar|Listen to|Anhören|Ouvir')+' '+name+'" aria-pressed="false"')+
    btn('<span class="voiceCopy"><strong>'+name+'</strong><span>'+mood+'</span></span><span class="pickMark">'+(on?ic('check',15):'')+'</span>','pickVoice:'+i,'pickVoice','aria-pressed="'+on+'"')+'</div>'
   }).join('');
   let intro=waiting?T('Elige la voz que leerá esta sección.|Choose a voice to read this section.|Wähle eine Stimme für diesen Abschnitt.|Escolha uma voz para ler esta seção.'):T('Escucha las voces y elige tu favorita.|Listen and choose your favorite voice.|Höre dir die Stimmen an und wähle deine Favoritin.|Ouça as vozes e escolha sua favorita.');
   if(temporal()){
    intro=T('Sofía aún no tiene grabada esta lectura. Elige otra voz solo para este texto. Sofía seguirá como tu guía.|This reading is not recorded by Sofía yet. Choose another voice just for this text. Sofía will remain your guide.|Für diesen Text gibt es noch keine Aufnahme von Sofía. Wähle eine Stimme nur für diesen Text. Sofía bleibt deine Begleiterin.|Sofía ainda não gravou esta leitura. Escolha outra voz só para este texto. Sofía continuará como sua guia.')
   }else if(langForVoice===0&&selected===0){
    intro=
     T('Escucha a Sofía en una situación de vuelo de 15 segundos. Si falta una grabación, tú decides si usas otra voz.|Hear Sofía in a flight scenario. She narrates lessons and gives feedback. You choose whether to use another voice for other texts.|Hör Sofía in einer Flugsituation. Sie erklärt die Theorie und gibt Feedback. Für andere Texte kannst du eine weitere Stimme wählen.|Ouça Sofía em uma situação de voo. Ela explica a teoria e comenta as respostas. Você escolhe se quer outra voz para os demais textos.')
   }
   return '<div class="voiceIntro">'+crew(1,'talker')+'<p>'+intro+'</p></div><div class="voiceList">'+cards+'</div>'+
    '<div id="neuralPack" role="status">'+packText()+'</div><p class="neuralCredit">'+T('Voces generadas por IA|AI-generated voices|KI-generierte Stimmen|Vozes geradas por IA')+' · <a href="./LICENCIA-Supertonic.txt" target="_blank" rel="noopener">'+T('Licencia de Supertonic 3|Supertonic 3 license|Supertonic-3-Lizenz|Licença Supertonic 3')+'</a></p>'+
    (['stored','ready'].includes(state)?'':'<small class="neuralTerms">'+T('El lector complementario se rige por la sección 5 y el anexo A de la licencia.|The additional reader is subject to section 5 and Attachment A of the license.|Für die Zusatzstimmen gelten Abschnitt 5 und Anhang A der Lizenz.|O leitor complementar está sujeito à seção 5 e ao anexo A da licença.')+'</small>')
 }
 function effectsPane(){
   const title=T('Sonidos de interacción|Interaction sounds|Interaktionstöne|Sons de interação');
   const on=s.sound;
   const vol=T('Volumen de efectos|Effects volume|Effektlautstärke|Volume dos efeitos');
   const withSofia=lang===0&&s.voiceChoice===0;
   const toggle=withSofia?btn(ic('volume-2',20)+'<strong>Comentarios de Sofía</strong><span class="soundKnob"></span>','toggleComments','fxToggle','role="switch" aria-checked="'+comments+'"'):'';
   const hint=withSofia?
    'Los sonidos incluyen los comentarios al responder y terminar niveles. Las lecturas siguen disponibles aunque apagues los sonidos.':
    T('Este control no cambia la voz de Kaarol. En los simulacros, el resultado solo suena al entregar.|This does not affect Kaarol’s voice. In mock exams the result plays after submission.|Kaarols Stimme bleibt unabhängig. Bei Prüfungen hörst du das Ergebnis erst nach der Abgabe.|A voz da Kaarol é independente. Nos simulados o resultado só toca após a entrega.');
   return '<div class="fxPanel">'+btn(ic(on?'volume-2':'volume-x',20)+'<strong>'+title+'</strong><span class="soundKnob"></span>','toggleFX','fxToggle','role="switch" aria-checked="'+on+'"')+
   toggle+'<p class="voiceHint">'+hint+'</p>'+
   '<label class="effectSlider">'+vol+' <b id="fxValue">'+s.fxVolume+'%</b><input type="range" min="5" max="100" step="5" value="'+s.fxVolume+'" id="fxVolume" '+(on?'':'disabled')+'></label><h3>'+T('Probar sonidos|Preview sounds|Töne testen|Testar sons')+'</h3><div class="fxList">'+
   tones.map(([id,text])=>btn('<span>'+ic('play',15)+'</span>'+T(text),'tryFX:'+id,'tryFX fx-'+id,on?'':'disabled')).join('')+'</div></div>'
 }
 function render(){
   if(!box)return;
   const y=box.scrollTop||0,wasFocus=document.activeElement?.dataset?.do;
   box.innerHTML='<div class="between"><h2 id="voiceTitle">'+T('Voz y sonidos|Voice and sounds|Stimme und Töne|Voz e sons')+'</h2>'+btn(ic('x',19),'audioClose','icon','aria-label="'+L('close')+'"')+'</div>'+
   '<div class="voiceTabs">'+[voiceLabel(),T(titles[1])].map((name,i)=>btn(name,'audioTab:'+i,tab===i?'on':'','aria-pressed="'+(tab===i)+'"')).join('')+'</div>'+
   (tab?effectsPane():voicesPane())+'<div id="voiceMsg" role="status"></div><div class="audioFoot">'+
   btn(tab?T('Listo|Done|Fertig|Pronto'):actionLabel(),'audioConfirm','primary wide')+'</div>';
   syncPlay();if(box.open){box.scrollTop=y;
    if(wasFocus)Array.from(box.querySelectorAll?.('button')||[]).find(b=>b.dataset.do===wasFocus)?.focus?.({preventScroll:true})}
 }
 function open(which=0,idx=lang){
  if(!box||run?.kind==='exam')return;
  tab=which;langForVoice=idx;selected=s.voiceChoice;waiting=null;render();if(!tab)checkPack();
  if(!box.open)box.showModal();box.scrollTop=0
 }
 function chip(idx=lang,compact=false){
  return btn(ic('volume-2',16)+(compact?'':voiceLabel()),'voiceMenu:'+idx,'voiceChip'+(compact?' voiceSlim':''),'aria-label="'+label()+'" title="'+label()+'"')
 }
 function settingsRow(){
  return btn(ic('volume-2',21)+'<div>'+T('Voz y sonidos|Voice and sounds|Stimme und Töne|Voz e sons')+'<small data-voice-name>'+settingsText()+'</small></div>'+ic('chevron-right',18),'voiceMenu:'+lang,'listrow')
 }
 function settingsText(){return voiceName(s.voiceChoice,lang)+' · '+(s.sound?T('Efectos|Effects|Effekte|Efeitos')+' '+s.fxVolume+'%':T('Efectos silenciados|Effects muted|Effekte aus|Efeitos silenciados'))}
 function paintSettings(){for(const el of document.querySelectorAll?.('[data-voice-name]')||[])el.textContent=settingsText()}
 function silence(){
   if(audioCtx&&audioCtx.state!=='closed')try{audioCtx.close()?.catch?.(()=>{})}catch{}
   audioCtx=null
 }
 function command(act,arg){
   const i=Number(arg),old=audition;
   stop();
   switch(act){
   case 'voiceMenu': return open(0,[0,1,2,3].includes(i)?i:lang);
   case 'fxMenu':return open(1);
   case 'demoVoice':if(old!==i&&profiles[i]){selected=i;render();silence();read(welcome[langForVoice],langForVoice,i,true)}return;
   case 'pickVoice':if(!profiles[i])return;selected=i;render();return;
   case 'audioTab':tab=i===1?1:0;render();if(!tab)checkPack();box.scrollTop=0;return;
   case 'stopVoice':return;
   case 'saveReader':download();return;
   case 'cancelPack':worker?.terminate();worker=null;state='empty';cached=false;percent=0;render();return;
   case 'audioConfirm':
    if(tab){box.close();return}
    if(!temporal()){s.voiceChoice=selected;save();paintSettings()}
    if(needsReader()&&!['ready','stored','loading'].includes(state)){
      download();
      if(state==='error'){render();return}
    }
    if(waiting){try{unlock()}catch{}afterClose={...waiting,slot:selected}}
    box.close();return;
   case 'audioClose':box.close();return;
   case 'toggleComments':
    comments=!comments;
    render();
    try{localStorage.setItem(commentsKey,comments?'on':'off')}
    catch{setMessage('La preferencia se conservará solo en esta sesión.')}
    return;
   case 'toggleFX':s.sound=!s.sound;save();paintSettings();if(s.sound)sound('tap');else silence();render();return;
   case 'tryFX':if(s.sound&&tones.some(a=>a[0]===arg)){sound(arg);if(arg!=='tap')react(arg)}return
   }
 }
 const commands=new Set(['stopVoice','saveReader','cancelPack','voiceMenu','fxMenu','demoVoice','pickVoice','audioTab','audioConfirm','audioClose','toggleFX','toggleComments','tryFX']);
 function handle(act,arg){if(!commands.has(act))return false;command(act,arg);return true}
 box?.addEventListener('close',()=>{
   stop();paintSettings();const saved=afterClose;afterClose=null;waiting=null;
   if(saved)read(saved.msg,saved.index,saved.slot,false,true)
 });
 box?.addEventListener('input',e=>{if(e.target.id==='fxVolume'){$('#fxValue').textContent=e.target.value+'%'}});
 box?.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='fxVolume'){s.fxVolume=Math.min(100,Math.max(5,Number(el.value)));save();paintSettings();sound('tap')}
 });
 window.addEventListener('pagehide',()=>{stop();worker?.terminate();worker=null;state='unknown';cached=false});
 window.addEventListener('pageshow',e=>{if(e.persisted&&box?.open){paintPack();checkPack()}});
 function stopDialog(){if(speaking?.inDialog&&!speaking.reaction)stop()}
 return {read,react,stop,stopDialog,settingsRow,open,chip,handle,setMessage,splitText,plan}
};
