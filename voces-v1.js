/* Kaarol Air: runtime voices and sound controls. No external voice service or account is required. */
window.createKaarolAudio = function(){
 const box=$('#voiceBox'), syn=window.speechSynthesis;
 const profiles=[
  {name:'Sofía',rate:.96,pitch:1.02,mood:'Cálida y natural|Warm and natural|Warm und natürlich|Acolhedora e natural'},
  {name:'Lucía',rate:1.08,pitch:1.13,mood:'Alegre y ágil|Bright and lively|Fröhlich und lebhaft|Alegre e animada'},
  {name:'Elena',rate:.85,pitch:.95,mood:'Serena y pausada|Calm and measured|Ruhig und langsam|Serena e pausada'}
 ];
 const titles=['Voz de Kaarol|Kaarol’s voice|Kaarols Stimme|Voz da Kaarol','Sonidos|Sounds|Töne|Sons'];
 const tones=[
 ['tap','Selección|Selection|Auswahl|Seleção'],['ok','Acierto|Correct|Richtig|Acerto'],['bad','Error|Incorrect|Falsch|Erro'],
 ['win','Fase superada|Stage passed|Etappe bestanden|Etapa concluída'],['retry','Reintentar fase|Retry stage|Etappe wiederholen|Repetir etapa']
 ];
 const welcome=[
 'Hola, soy Kaarol. Bienvenida a bordo. Hoy vamos a repasar las fases del vuelo.',
 'Hi, I’m Kaarol. Welcome aboard. Today we’ll review the phases of flight.',
 'Hallo, ich bin Kaarol. Willkommen an Bord. Heute wiederholen wir die Flugphasen.',
 'Olá, sou a Kaarol. Boas-vindas a bordo. Hoje vamos revisar as fases do voo.'
 ];
 const names={
 es:'paulina angelica monica marisol sabina helena elvira dalia beatriz paloma salome estrella catalina carlota laura alejandra gabriela camila ximena lupe isabella valentina esmeralda esperanza rosario veronica constanza miranda sofia florencia maria jimena lucia elena mia clara penelope conchita luisa esperanza gloria',
 en:'samantha ava allison nicky victoria kathy susan zira linda emma jenny aria michelle salli ivy joanna kimberly kendra amy stephanie tessa moira fiona serena karen kate hazel sonia libby catherine samantha matilda sara ana natasha olivia bella zoe emily jamie allison sophia isabella shelley joelle evelyn samantha',
 de:'anna petra helena katja hedda amalie klara marlene vicki gisela elke steffi Amala seraphina sophie',
 pt:'luciana fernanda francisca maria heloisa leticia raquel vitoria camila isabela thalita leila ines joana yasmin antonia bruna carolina'
 };
 const regions={es:['es-mx','es-us','es-es','es-co','es-ar'],en:['en-us','en-gb','en-au','en-ca'],de:['de-de','de-at','de-ch'],pt:['pt-br','pt-pt']};
 const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const localeKey=v=>String(v.lang||'').replace(/_/g,'-').toLowerCase();
 const keyFor=v=>v.voiceURI||v.name+' '+v.lang;
 const isLocal=v=>v.localService!==false;
 function identity(v,code){
   const n=norm(v.name),tokens=n.split(/[^a-z]+/),name=names[code].toLowerCase().split(' ').find(k=>tokens.includes(k));
   if(name)return {id:name,female:true};
   const known=(n+' '+norm(v.voiceURI)).match(/(?:es-es-x-(?:eea|eec|eee)|en-us-x-(?:tpc|iob|iog)|de-de-x-(?:dea|nfh)|pt-br-x-(?:afs|pte))\b/);
   const id=known?.[0]||n.replace(/\s*\([^)]*(?:enhanced|premium|compact|mejorada|verbessert|aprimorada)[^)]*\)/g,'').replace(/-(local|network)$/,'').trim();
   const female=!!known||/\b(female|femenina|feminina|weiblich)\b/.test(n);
   const male=/\b(male|masculin[oa]|mannlich|jorge|juan|pablo|raul|diego|enrique|carlos|miguel|alvaro|andres|felipe|antonio|daniel|david|mark|george|fred|alex|tom|albert|rishi|aaron|stefan|markus|martin|hans|conrad|viktor|yannick|ricardo|felipe|joaquim|thiago|luciano|christoph|thomas|guy|ryan)\b/.test(n);
   return {id,female,male}
 }
 function available(index){
   const code=lc[index].slice(0,2);
   let voices=[];try{voices=syn?.getVoices?.()||[]}catch{}
   const rank=v=>{const i=regions[code].indexOf(localeKey(v));
     return (isLocal(v)?0:80)+(i<0?9:i)*4+(/enhanced|premium|mejorada/i.test(v.name)?0:1)};
   return voices.filter(v=>localeKey(v).split('-')[0]===code&&(isOnline()||isLocal(v))).sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name)).map(v=>({v,...identity(v,code)}))
 }
 function voicePlan(index){
   const list=available(index),seen=new Set(),female=[];
   for(const entry of list)if(entry.female&&!seen.has(entry.id)){seen.add(entry.id);female.push(entry)}
   const generic=list.filter(x=>!x.male&&!x.female);
   const choices=female.length?female:generic;
   const chosen=profiles.map((style,i)=>list.find(o=>keyFor(o.v)===s.voicePicks[index+'-'+i])||choices[i%choices.length]||null);
   return {list,chosen,female}
 }
 const label=()=>T(titles[0]);
 const voiceLabel=()=>T('Voces|Voices|Stimmen|Vozes');
 const system=()=>T('Voz del dispositivo|Device voice|Gerätestimme|Voz do dispositivo');
 let tab=0,langForVoice=-1,selected=0,audition=-1,sequence=0,current=null,stream=[],section=0;
 const source=entry=>entry?safe(entry.v.name)+' · '+safe(entry.v.lang)+(isLocal(entry.v)?'':' · '+T('En línea|Online|Online|Online')):system();
 function setMessage(msg){
   const node=box?.open?$('#voiceMsg'):null;
   if(node){node.textContent=msg;return}
   let parent=dlg.open?dlg:$('.session')||shell;
   if(!parent?.querySelector||!document.createElement)return;
   let live=parent.querySelector('.soundNotice');
   if(!live){live=document.createElement('p');live.className='soundNotice';live.setAttribute('role','status');parent.prepend(live)}
   live.textContent=msg;live.hidden=false;clearTimeout(live._delay);live._delay=setTimeout(()=>{live.hidden=true},4900)
 }
 const unavailable=()=>T('Activa una voz de lectura para este idioma en los ajustes del dispositivo.|Enable a reading voice for this language in device settings.|Aktiviere in den Geräteeinstellungen eine Stimme für diese Sprache.|Ative uma voz de leitura neste idioma nos ajustes do dispositivo.');
 const speakingError=()=>T('No se pudo reproducir. Comprueba el volumen o prueba otra voz.|Playback failed. Check volume or try another voice.|Prüfe die Lautstärke oder versuche eine andere Stimme.|Confira o volume ou tente outra voz.');
 function splitText(text){
   const pieces=[];
   let rest=text.replace(/\s+/g,' ').trim();
   while(rest.length>155){
     const piece=rest.slice(0,155),brk=Math.max(piece.lastIndexOf('. '),piece.lastIndexOf('! '),piece.lastIndexOf('? '),piece.lastIndexOf('。'));
     let cut=brk>=60?brk+1:piece.lastIndexOf(' ');
     if(cut<25)cut=155;pieces.push(rest.slice(0,cut));rest=rest.slice(cut).trim()
   }
   if(rest)pieces.push(rest);return pieces
 }
 function syncPlay(){
   if(!box?.open)return;
   for(const b of box.querySelectorAll?.('[data-sample]')||[]){
    const i=Number(b.dataset.sample),active=i===audition;
    b.setAttribute('aria-label',(active?T('Detener|Stop|Stopp|Parar'):T('Escuchar|Listen to|Anhören|Ouvir'))+' '+profiles[i].name);
    b.setAttribute('aria-pressed',String(active));
    b.innerHTML=active?'<span class="stopDemo"></span>':ic('play',17)
   }
 }
 function clearSpeech(cancel=true){
   sequence++;current=null;stream=[];section=0;audition=-1;
   if(cancel)try{syn?.cancel()}catch{}
   document.querySelectorAll?.('.sprite.talking').forEach(el=>el.classList.remove('talking'));syncPlay()
 }
 function stop(){clearSpeech(!!current||syn?.speaking||syn?.pending)}
 function read(msg,index=lang,slot=s.voiceChoice,preview=false,vocab=false){
   stop();
   if(!syn||!window.SpeechSynthesisUtterance)return setMessage(unavailable());
   const {list,chosen}=voicePlan(index),target=chosen[slot],profile=profiles[slot];
   if(!target&&list.length)return setMessage(unavailable());
   if(!isOnline()&&!list.length&&syn.getVoices?.()?.length)return setMessage(unavailable());
   const ticket=sequence,face=(box?.open&&$('#voiceBox .talker .sprite'))||$('#modal[open] .talker .sprite')||$('.session .talker .sprite');
   stream=splitText(String(msg));if(!stream.length)return;
   if(preview){audition=slot;syncPlay();setMessage('')}
   const play=()=>{
     if(ticket!==sequence)return;
     const line=new window.SpeechSynthesisUtterance(stream[section]);current=line;
     line.lang=target?.v.lang||lc[index];if(target)line.voice=target.v;
     line.rate=profile.rate*(vocab?.875:1);line.pitch=profile.pitch;line.volume=1;
     line.onstart=()=>{if(ticket===sequence&&current===line)face?.classList?.add('talking')};
     line.onend=()=>{if(ticket!==sequence||current!==line)return;
       if(++section<stream.length)play();else clearSpeech(false)};
     line.onerror=e=>{if(ticket!==sequence||current!==line)return;clearSpeech(false);
       if(!['canceled','interrupted'].includes(e.error))setMessage(speakingError())};
     try{if(syn.paused)syn.resume();syn.speak(line)}catch{clearSpeech(false);setMessage(speakingError())}
   };
   play()
 }

 function voicesPane(){
   const {list,chosen,female}=voicePlan(langForVoice),base=selected;
   let note='';
   if(!syn||!window.SpeechSynthesisUtterance)note=unavailable();
   else if(!list.length)note=T('El navegador elige la voz. Prueba los tres estilos o activa voces en el dispositivo.|The browser chooses the voice. Preview the three styles or enable device voices.|Der Browser wählt die Stimme. Probiere die drei Stile aus oder aktiviere Stimmen am Gerät.|O navegador escolhe a voz. Teste os três estilos ou ative vozes no aparelho.');
   else if(!female.length)note=T('El navegador no identifica voces femeninas para este idioma. Escucha los estilos y elige una voz del dispositivo.|The browser does not identify female voices here. Preview the styles and pick a device voice.|Der Browser benennt hier keine Frauenstimmen. Probiere die Stile und wähle eine Gerätestimme.|O navegador não identifica vozes femininas aqui. Ouça os estilos e escolha uma voz do dispositivo.');
   else if(new Set(chosen.map(o=>o?.id)).size<3)note=T('Algunos estilos comparten la misma voz del dispositivo. Cambian el tono y la velocidad.|Some styles use the same device voice at different pitches and speeds.|Einige Stile nutzen dieselbe Gerätestimme mit anderer Tonhöhe und Geschwindigkeit.|Alguns estilos usam a mesma voz do aparelho com tom e velocidade diferentes.');
   const cards=profiles.map((p,i)=>{
    const on=i===base;
    return '<div class="voiceOption v'+i+(on?' active':'')+'">'+
    btn(ic('play',17),'demoVoice:'+i,'playDemo','data-sample="'+i+'" aria-label="'+T('Escuchar|Listen to|Anhören|Ouvir')+' '+p.name+'" aria-pressed="false"')+
    btn('<span class="voiceCopy"><strong>'+p.name+'</strong><span>'+T(p.mood)+'</span><small>'+source(chosen[i])+'</small></span><span class="pickMark">'+(on?ic('check',15):'')+'</span>','pickVoice:'+i,'pickVoice','aria-pressed="'+on+'"')+'</div>'
   }).join('');
   const manual=list.length?'<details class="nativeOptions"><summary>'+T('Voz del dispositivo para |Device voice for |Gerätestimme für |Voz do dispositivo para ')+profiles[base].name+'</summary><label><select id="nativeVoice" aria-label="'+system()+'"><option value="">'+T('Automática|Automatic|Automatisch|Automática')+'</option>'+
   list.map((o,i)=>'<option value="'+i+'" '+(keyFor(o.v)===s.voicePicks[langForVoice+'-'+base]?'selected':'')+'>'+source(o)+'</option>').join('')+'</select></label></details>':'';
   return '<div class="voiceIntro">'+crew(1,'talker')+'<p>'+T('Escucha las tres opciones y elige cómo quieres que te acompañe.|Preview each voice and choose your guide.|Hör dir alle drei an und wähle deine Stimme.|Ouça as três opções e escolha sua guia.')+'</p></div><div class="voiceList">'+cards+'</div>'+
    (note?'<p class="voiceHint">'+note+'</p>':'')+manual
 }
 function effectsPane(){
   const title=T('Sonidos de interacción|Interaction sounds|Interaktionstöne|Sons de interação');
   const on=s.sound;
   const vol=T('Volumen de efectos|Effects volume|Effektlautstärke|Volume dos efeitos');
   return '<div class="fxPanel">'+btn(ic(on?'volume-2':'volume-x',20)+'<strong>'+title+'</strong><span class="soundKnob"></span>','toggleFX','fxToggle','role="switch" aria-checked="'+on+'"')+
   '<p class="voiceHint">'+T('Este control no cambia la voz de Kaarol. En los simulacros, el resultado solo suena al entregar.|This does not affect Kaarol’s voice. In mock exams the result plays after submission.|Kaarols Stimme bleibt unabhängig. Bei Prüfungen hörst du das Ergebnis erst nach der Abgabe.|A voz da Kaarol é independente. Nos simulados o resultado só toca após a entrega.')+'</p>'+
   '<label class="effectSlider">'+vol+' <b id="fxValue">'+s.fxVolume+'%</b><input type="range" min="5" max="100" step="5" value="'+s.fxVolume+'" id="fxVolume" '+(on?'':'disabled')+'></label><h3>'+T('Probar sonidos|Preview sounds|Töne testen|Testar sons')+'</h3><div class="fxList">'+
   tones.map(([id,text])=>btn('<span>'+ic('play',15)+'</span>'+T(text),'tryFX:'+id,'tryFX fx-'+id,on?'':'disabled')).join('')+'</div></div>'
 }
 function render(){
   if(!box)return;
   const y=box.scrollTop||0,wasFocus=document.activeElement?.dataset?.do;
   box.innerHTML='<div class="between"><h2 id="voiceTitle">'+T('Voz y sonidos|Voice and sounds|Stimme und Töne|Voz e sons')+'</h2>'+btn(ic('x',19),'audioClose','icon','aria-label="'+L('close')+'"')+'</div>'+
   '<div class="voiceTabs">'+[voiceLabel(),T(titles[1])].map((name,i)=>btn(name,'audioTab:'+i,tab===i?'on':'','aria-pressed="'+(tab===i)+'"')).join('')+'</div>'+
   (tab?effectsPane():voicesPane())+'<div id="voiceMsg" role="status"></div><div class="audioFoot">'+
   btn(tab?T('Listo|Done|Fertig|Pronto'):T('Usar la voz de |Use |Stimme wählen · |Usar a voz de ')+profiles[selected].name,'audioConfirm','primary wide')+'</div>';
   syncPlay();if(box.open){box.scrollTop=y;
    if(wasFocus)Array.from(box.querySelectorAll?.('button')||[]).find(b=>b.dataset.do===wasFocus)?.focus?.({preventScroll:true})}
 }
 function open(which=0,idx=lang){
  if(!box||run?.kind==='exam')return;
  tab=which;langForVoice=idx;selected=s.voiceChoice;render();
  if(!box.open)box.showModal();box.scrollTop=0
 }
 function chip(idx=lang,compact=false){
  return btn(ic('volume-2',16)+(compact?'':voiceLabel()),'voiceMenu:'+idx,'voiceChip'+(compact?' voiceSlim':''),'aria-label="'+label()+'" title="'+label()+'"')
 }
 function settingsRow(){
  return btn(ic('volume-2',21)+'<div>'+T('Voz y sonidos|Voice and sounds|Stimme und Töne|Voz e sons')+'<small data-voice-name>'+settingsText()+'</small></div>'+ic('chevron-right',18),'voiceMenu:'+lang,'listrow')
 }
 function settingsText(){return profiles[s.voiceChoice].name+' · '+(s.sound?T('Efectos|Effects|Effekte|Efeitos')+' '+s.fxVolume+'%':T('Efectos silenciados|Effects muted|Effekte aus|Efeitos silenciados'))}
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
   case 'audioTab':tab=i===1?1:0;render();box.scrollTop=0;return;
   case 'audioConfirm':if(!tab)s.voiceChoice=selected;save();paintSettings();box.close();return;
   case 'audioClose':box.close();return;
   case 'toggleFX':s.sound=!s.sound;save();paintSettings();if(s.sound)sound('tap');else silence();render();return;
   case 'tryFX':if(s.sound&&tones.some(a=>a[0]===arg))sound(arg);return
   }
 }
 const commands=new Set(['voiceMenu','fxMenu','demoVoice','pickVoice','audioTab','audioConfirm','audioClose','toggleFX','tryFX']);
 function handle(act,arg){if(!commands.has(act))return false;command(act,arg);return true}
 box?.addEventListener('close',()=>{stop();paintSettings()});
 box?.addEventListener('input',e=>{if(e.target.id==='fxVolume'){$('#fxValue').textContent=e.target.value+'%'}});
 box?.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='fxVolume'){s.fxVolume=Math.min(100,Math.max(5,Number(el.value)));save();paintSettings();sound('tap')}
  if(el.id==='nativeVoice'){
   const list=available(langForVoice),k=langForVoice+'-'+selected;
   if(el.value==='')delete s.voicePicks[k];else if(list[+el.value])s.voicePicks[k]=keyFor(list[+el.value].v);
   save();render();const det=box.querySelector('details');if(det)det.open=true;
   read(welcome[langForVoice],langForVoice,selected,true)
  }
 });
 const update=()=>{if(box?.open&&!tab&&!box.querySelector?.('details[open]'))render()};
 syn?.addEventListener?.('voiceschanged',update);
 window.addEventListener('online',update);window.addEventListener('offline',update);
 window.addEventListener('pagehide',stop);
 try{syn?.getVoices?.()}catch{}
 return {read,stop,settingsRow,open,chip,handle,setMessage,voicePlan,splitText}
};
