const root=new URL('./',location.href);
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const endpoint=local?new URL('/polirol/group/v1',location.href).href:'https://corona-cega.onrender.com/polirol/group/v1';
const key='polirol.group.v1';
const nickKey='polirol.nickname.v1';
const codeRE=/^[0-9A-F]{10}$/;
const $=id=>document.getElementById(id);
const cards=[...document.querySelectorAll('#group-games .pr-card')];
const picker=$('group-picker'),seatList=$('group-seat-list');
let auth=null,state=null,selectedGame=null,seatChoices=new Set(),busy=false,epoch=0;
let retry=0,pollTimer,copyTimer,closed=false,rosterKey='',pickerKey='';
const inviteCode=normalizeCode(new URLSearchParams(location.search).get('grup'));
if(codeRE.test(inviteCode)){
 $('group-code').value=inviteCode;
 $('group-form').dataset.invite='true';
}
try{
 $('group-name').value=localStorage.getItem(nickKey)||'';
 const saved=JSON.parse(sessionStorage.getItem(key)||'null');
 if(saved&&codeRE.test(saved.code)&&typeof saved.ticket==='string'&&(!inviteCode||inviteCode===saved.code))auth=saved;
}catch{}

function normalizeCode(raw){return String(raw??'').trim().toUpperCase()}
function inviteURL(code){const url=new URL(root);url.searchParams.set('grup',code);return url}
function save(){
 try{if(auth)sessionStorage.setItem(key,JSON.stringify(auth));else sessionStorage.removeItem(key)}catch{}
}
function show(message='',bad=false){
 const el=$('group-message');el.textContent=message;el.hidden=!message;el.dataset.tone=bad?'error':'info';
 if(picker.open){const pick=$('group-pick-message');pick.dataset.error=String(bad);if(bad)pick.textContent=message;}
}
function make(tag,text,cls=''){
 const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;
}
async function request(m){
 const response=await fetch(endpoint,{
  method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',
  signal:AbortSignal.timeout(45000),body:JSON.stringify(m)
 });
 let data;try{data=await response.json()}catch{throw Error('El servidor no ha respost correctament.')}
 if(!response.ok||!data?.ok)throw Object.assign(Error(data?.message||'No s’ha pogut completar l’acció.'),{status:response.status,reason:data?.code});
 return data;
}
function metadata(card){
 const options=state?.games??[];
 return options.find(g=>g.id===card.dataset.game)||options.find(g=>typeof g.href==='string'&&g.href.replace(/^\.\//,'')===card.dataset.path);
}
function getGame(id){
 return state?.games.find(g=>g.id===id);
}
function safeGameURL(g,match){
 if(!g||typeof g.href!=='string')return null;
 let uri;try{uri=new URL(g.href,root)}catch{return null}
 if(uri.origin!==root.origin||!uri.pathname.startsWith(root.pathname))return null;
 uri.searchParams.set('grup',state.code);uri.searchParams.set('partida',match.id);
 return uri;
}
const canLaunch=()=>state?.host&&state.match?.status!=='playing';
const onlinePlayers=()=>state?.players.filter(p=>p.online)??[];
function isGameAvailable(g){return Boolean(g)&&onlinePlayers().length>=g.min}
function render(){
 const hasGroup=Boolean(state);
 $('group-entry').hidden=hasGroup;
 $('group-team').hidden=!hasGroup;
 $('group-games').hidden=!hasGroup;
 $('solo-games').hidden=hasGroup;
 const form=$('group-form');form.setAttribute('aria-busy',String(busy));
 for(const b of form.querySelectorAll('button'))b.disabled=busy;
 if(!state)return;
 $('group-team').setAttribute('aria-busy',String(busy));
 const people=onlinePlayers(),me=state.seat;
 $('group-team-label').textContent=people.length+' en línia · Grup '+state.code+(state.host?' · Ets l’amfitrió':' · Espera que l’amfitrió triï un joc');
 $('group-leave').disabled=busy;
 const link=$('group-link');const url=inviteURL(state.code).href;if(link.value!==url)link.value=url;
 const observed=JSON.stringify([me,state.host,state.players]);
 if(rosterKey!==observed){
  rosterKey=observed;
  $('group-players').replaceChildren(...state.players.map(p=>{
   const li=make('li','','pr-group-person');li.dataset.online=String(Boolean(p.online));
   const annotations=[p.seat===me?'Tu':null,p.online?'En línia':'Desconnectat'].filter(Boolean);
   li.append(make('strong',p.name),make('small',annotations.join(' · ')));
   return li;
  }));
 }
 const m=state.match;
 const active=m?.status==='playing';
 $('group-match').hidden=!m;
 $('group-play').hidden=true;
 $('group-cancel-match').hidden=!active||!state.host;
 $('group-cancel-match').disabled=busy;
 if(m){
  const g=getGame(m.game);
  $('group-match-title').textContent=g?.title??'Partida del grup';
  $('group-match-phase').textContent=active?'Partida en curs':'Última partida';
  const uri=active&&m.joined?safeGameURL(g,m):null;
  $('group-match-detail').textContent=active?
   (m.joined?'Tens una plaça en aquesta ronda.': 'Aquesta ronda hi juguen altres membres del grup.')+(m.count?' · '+m.count+' jugadors':''):
   (m.message||'La ronda s’ha tancat. Ara podeu triar un altre joc.');
  if(uri){
   $('group-play').href=uri.href;$('group-play').hidden=false;
  }else $('group-play').removeAttribute('href');
 }
 for(const card of cards){
  const g=metadata(card),available=isGameAvailable(g),enabled=available&&canLaunch()&&!busy;
  card.setAttribute('aria-disabled',String(!enabled));
  const label=card.querySelector('.pr-card-cta');
  const next=active?'Partida en curs':!g?'No disponible al grup':!available?
   'Calen '+g.min+' jugadors':state.host?'Tria les places →':g.min===g.max?g.min+' places':g.min+'–'+g.max+' places';
  if(label.textContent!==next)label.textContent=next;
 }
 if(picker.open){
  if(!canLaunch()){
   picker.close();selectedGame=null;
  }else updatePicker();
 }
}
function adopt(next){
 if(!codeRE.test(next.code)||!Array.isArray(next.players)||!Array.isArray(next.games)||!Number.isInteger(next.seat))throw Error('No s’han pogut llegir les dades del grup.');
 if(next.ticket&&typeof next.ticket==='string'){
  auth={code:next.code,ticket:next.ticket};save();
  try{localStorage.setItem(nickKey,$('group-name').value.trim())}catch{}
 }
 state=next;
 const target=inviteURL(next.code);
 if(location.href!==target.href)history.replaceState(null,'',target);
 render();
}
function reset(){
 if(picker.open)picker.close();
 auth=state=selectedGame=null;rosterKey=pickerKey='';seatChoices.clear();save();clearTimeout(pollTimer);
 $('group-code').value='';delete $('group-form').dataset.invite;
 if(location.href!==root.href)history.replaceState(null,'',root);
 render();
}
async function mutate(op,data={}){
 if(busy||closed)return false;
 const before=state,version=++epoch;
 busy=true;clearTimeout(pollTimer);show(op==='create'?'Creant el grup…':op==='join'?'Entrant al grup…':'');render();
 try{
  const result=await request({op,...auth,...data});
  if(closed||version!==epoch)return false;
  if(op==='leave'){reset();show('Has sortit del grup.');$('group-name').focus();return true}
  adopt(result);retry=0;
  if(!before){$('team-title').focus();show('Ja ets dins del grup. Comparteix l’enllaç amb els amics.')}
  else if(op==='launch'){picker.close();selectedGame=null;show('Partida preparada. Els jugadors seleccionats ja la poden obrir.');$('group-play').focus()}
  else if(op==='cancel')show('Partida tancada. El grup continua obert.');
  else show();
  return true;
 }catch(e){if(!closed&&version===epoch)show(e?.message||'No s’ha pogut connectar.',true);return false}
 finally{if(version===epoch){busy=false;render();schedule()}}
}
function schedule(){
 clearTimeout(pollTimer);
 if(!auth||closed)return;
 pollTimer=setTimeout(refresh,document.hidden?10000:retry?Math.min(12000,1600*(2**retry)):1500);
}
async function refresh(){
 if(!auth||closed)return;
 if(busy){schedule();return}
 const snapshot=auth,version=++epoch;
 try{
  const next=await request({op:'state',...snapshot});
  if(snapshot!==auth||closed||busy||version!==epoch)return;
  adopt(next);
  if(retry>0||$('group-message').textContent==='Recuperant el teu grup…')show();
  retry=0;
 }catch(e){
  if(snapshot!==auth||closed||busy||version!==epoch)return;
  if([401,403,404,410].includes(e.status)){
   reset();show('Aquest accés ja no és vàlid. Pots tornar-hi amb l’enllaç d’invitació si el grup continua obert.',true);
  }else if(!retry++)show('S’ha perdut la connexió. Intentant recuperar el grup…',true);
  else retry=Math.min(retry,5);
 }finally{if(version===epoch)schedule()}
}
function validName(){
 const field=$('group-name'),name=field.value.trim();
 if(!name){field.setCustomValidity('Escriu el teu sobrenom.');field.reportValidity();return null}
 field.setCustomValidity('');return name;
}
function updatePicker(){
 const g=getGame(selectedGame);
 if(!g)return;
 const people=onlinePlayers();
 const signature=JSON.stringify(people.map(p=>[p.seat,p.name]));
 const active=document.activeElement?.dataset.seat;
 if(pickerKey!==signature){
  pickerKey=signature;
  const onlineSet=new Set(people.map(p=>p.seat));
  seatChoices=new Set([...seatChoices].filter(s=>onlineSet.has(s)));
  seatList.replaceChildren(make('legend','Qui juga?'));
  for(const p of people){
   const label=make('label'),input=make('input');
   input.type='checkbox';input.dataset.seat=String(p.seat);
   input.addEventListener('change',()=>{if(input.checked)seatChoices.add(p.seat);else seatChoices.delete(p.seat);$('group-pick-message').dataset.error='false';updatePicker()});
   label.append(input,document.createTextNode(p.name+(p.seat===state.seat?' (tu)':'')));seatList.append(label);
  }
  if(active)seatList.querySelector('[data-seat="'+active+'"]')?.focus();
 }
 const over=seatChoices.size>=g.max;
 for(const i of seatList.querySelectorAll('input')){
  i.checked=seatChoices.has(Number(i.dataset.seat));
  i.disabled=busy||(over&&!i.checked);
 }
 $('group-pick-help').textContent=g.min===g.max?'Tria '+g.min+' persones que estiguin en línia.':'Tria de '+g.min+' a '+g.max+' persones que estiguin en línia.';
 const stat=$('group-pick-message');
 if(!stat.textContent||stat.dataset.error!=='true')stat.textContent=seatChoices.size+' places seleccionades.';
 $('group-pick-start').disabled=busy||!canLaunch()||seatChoices.size<g.min||seatChoices.size>g.max;
}
for(const card of cards)card.addEventListener('click',e=>{
 e.preventDefault();
 const g=metadata(card);
 if(!canLaunch()||!isGameAvailable(g)||busy)return;
 selectedGame=g.id;pickerKey='';$('group-pick-title').textContent=g.title;$('group-pick-message').textContent='';
 const people=onlinePlayers();
 seatChoices=new Set(people.length<=g.max?people.map(p=>p.seat):people.some(p=>p.seat===state.seat)?[state.seat]:[]);
 picker.showModal();updatePicker();
});
$('group-name').addEventListener('input',e=>e.target.setCustomValidity(''));
$('group-create').addEventListener('click',()=>{const name=validName();if(name)mutate('create',{name})});
$('group-form').addEventListener('submit',e=>{
 e.preventDefault();const name=validName(),field=$('group-code'),code=normalizeCode(field.value);
 if(!name)return;
 if(!codeRE.test(code)){show('El codi ha de tenir deu caràcters (0–9 i A–F).',true);field.focus();return}
 mutate('join',{code,name});
});
$('group-leave').addEventListener('click',()=>{
 if(window.confirm('Vols sortir del grup? Necessitaràs l’enllaç o el codi per tornar-hi.'))mutate('leave');
});
$('group-cancel-match').addEventListener('click',()=>{
 if(state?.host&&state.match?.status==='playing'&&window.confirm('Vols tancar la partida activa per a tothom? El grup continuarà obert.'))mutate('cancel',{matchId:state.match.id});
});
$('group-copy').addEventListener('click',async()=>{
 const input=$('group-link'),button=$('group-copy');clearTimeout(copyTimer);
 try{await navigator.clipboard.writeText(input.value);button.textContent='Enllaç copiat'}
 catch{input.focus();input.select();button.textContent='Copia l’enllaç seleccionat'}
 copyTimer=setTimeout(()=>{button.textContent='Copia l’enllaç'},2400);
});
$('group-pick-cancel').addEventListener('click',()=>picker.close());
$('group-pick-form').addEventListener('submit',e=>{
 e.preventDefault();const g=getGame(selectedGame);
 if(!g||busy||!canLaunch()||seatChoices.size<g.min||seatChoices.size>g.max)return;
 mutate('launch',{game:g.id,seats:[...seatChoices].sort((a,b)=>a-b)});
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){clearTimeout(pollTimer);refresh()}});
window.addEventListener('pagehide',()=>{closed=true;epoch++;clearTimeout(pollTimer)});
window.addEventListener('pageshow',e=>{if(e.persisted){closed=false;busy=false;refresh()}});
render();
if(auth){show('Recuperant el teu grup…');refresh()}
else if(codeRE.test(inviteCode))show('Invitació preparada. Escriu el sobrenom per entrar.');
