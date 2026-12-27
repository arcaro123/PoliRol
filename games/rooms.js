const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const BASE=local?new URL('/polirol/v1',location.href):'https://corona-cega.onrender.com/polirol/v1';
const game=document.body.dataset.game;
const uiVersion=game==='bang'?'6':'2';
const $=id=>document.getElementById(id);
const lobby=$('lobby');
const board=$('game-board');
const stage=$('game-stage');
const roster=$('roster');
const status=$('room-status');
const seats=$('room-players');
const nameInput=$('player-name');
const capacity=$('capacity');
const codeInput=$('room-code');
const invite=$('invite-url');
const connectBtn=$('copy-invite');
const startBtn=$('start-room');
const readyBtn=$('toggle-ready');
const leaveBtn=$('leave-room');
const idle=$('online-notes');
const params=new URLSearchParams(location.search);
const joinCode=(params.get('sala')||'').trim().toUpperCase();
const grouped=params.has('grup');
const KEY='polirol.room.v1:'+game;
let ticket=null,room=null,revision=-1,pollTimer,wait=1700,busy=false,closed=false,stamp='',renderGame=null;
let copyingTimer=0,netError=false,epoch=0,lastOnline=0;
const prefix='Tria un sobrenom i convida els altres jugadors.';
const sendStatus=(text,bad=false)=>{status.textContent=text;status.classList.toggle('is-error',bad)};

try{
 const saved=JSON.parse(sessionStorage.getItem(KEY)||'null');
 if(!grouped&&saved&&/^[A-F0-9]{10}$/.test(saved.code)&&/^[A-Za-z0-9_-]{32}$/.test(saved.ticket)&&(!joinCode||joinCode===saved.code))ticket=saved;
 nameInput.value=localStorage.getItem('polirol.nickname.v1')||'';
}catch{/* The game still works if browser storage is blocked. */}
if(/^[A-F0-9]{10}$/.test(joinCode)){
 codeInput.value=joinCode;
 $('create-room').classList.remove('primary');$('join-room').classList.add('primary');
}
const form=$('lobby-form');
const cleanedCode=()=>codeInput.value.trim().toUpperCase().replace(/[-\s]/g,'');
const validCode=value=>/^[A-F0-9]{10}$/.test(value);
for(const field of [nameInput,codeInput])field.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing||e.defaultPrevented)return;
 if(field===codeInput||validCode(joinCode)||validCode(cleanedCode())){
  e.preventDefault();if(!busy)form.requestSubmit($('join-room'));
 }
});
function saveTicket(){if(grouped)return;try{if(ticket)sessionStorage.setItem(KEY,JSON.stringify(ticket));else sessionStorage.removeItem(KEY)}catch{}}
function rememberName(){try{localStorage.setItem('polirol.nickname.v1',nameInput.value.trim())}catch{}}
function setButtons(){
 lobby.querySelectorAll('button').forEach(b=>b.disabled=busy);
 if(room){
  readyBtn.disabled=busy;
  startBtn.hidden=room.started||!room.host;
  startBtn.disabled=busy||!room.players.every(p=>p.ready&&p.online)||room.players.length<Number(capacity.dataset.min);
  leaveBtn.disabled=busy;
 }
 stage.setAttribute('aria-busy',String(busy));
}
async function warmServer(){
 if(Date.now()-lastOnline<30000)return;
 sendStatus('Connectant al servidor. Si està adormit, pot trigar prop d’un minut.');
 const check=await fetch(BASE,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(75000)});
 if(!check.ok||!(await check.json()).ok)throw new Error('El servidor no està disponible. Torna-ho a provar.');
 lastOnline=Date.now();
}
async function request(m){
 if(m.op==='create'||m.op==='join')await warmServer();
 const response=await fetch(BASE,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
  credentials:'omit',signal:AbortSignal.timeout(m.op==='state'?75000:32000),body:JSON.stringify(m)});
 let data;try{data=await response.json()}catch{throw new Error('El servidor no ha respost correctament.')}
 if(!response.ok||!data?.ok)throw Object.assign(new Error(data?.message||'No s’ha pogut connectar a la sala.'),{code:data?.code});
 lastOnline=Date.now();
 return data;
}
function reset(){
 clearTimeout(pollTimer);ticket=null;room=null;revision=-1;stamp='';saveTicket();
 stage.hidden=true;board.replaceChildren();roster.hidden=true;lobby.hidden=grouped;idle.hidden=grouped;
}
function renderRoster(){
 const own=room.players[room.seat];const current=JSON.stringify(room.players);
 if(current!==stamp){
  stamp=current;
  seats.replaceChildren(...room.players.map((p,index)=>{
   const li=document.createElement('li'),n=document.createElement('strong'),meta=document.createElement('span');
   n.textContent=p.name+(index===room.seat?' (tu)':'');
   meta.textContent=(index===0?'Amfitrió · ':'')+(!p.online?'Desconnectat':room.started?'Connectat':p.ready?'Preparat':'Pendent');
   if(p.online)meta.classList.add('present');
   li.append(n,meta);return li;
  }));
 }
 if(readyBtn.getAttribute('aria-pressed')!==String(own.ready)){
  readyBtn.textContent=own.ready?'Treure «A punt»':'Estic a punt';
  readyBtn.setAttribute('aria-pressed',String(own.ready));
 }
 roster.querySelector('[data-room-code]').textContent=room.code;
 const link=new URL(location.pathname,location.origin);link.searchParams.set('sala',room.code);invite.value=link.href;
 $('lobby-controls').hidden=room.started;
 $('board-menu').hidden=!room.started;
 const idleNotice=$('idle-notice');
 const timing=room.idle,ending=room.termination;
 const info=ending?.message??(timing
  ?(timing.seat===room.seat?'Et toca actuar':'Esperant '+timing.name)+' · '+timing.seconds+' s abans de quedar fora per inactivitat.'
  :'');
 idleNotice.hidden=!info;idleNotice.textContent=info;
 if(room.grouped&&!room.started)leaveBtn.hidden=true;
 if(room.grouped)$('lobby-controls').hidden=true;
 stage.inert=Boolean(ending);
 $('room-progress').textContent=room.termination?'Partida tancada':room.started?'Partida en curs':room.grouped?'Esperant que tothom obri la partida':`${room.players.length} de ${room.capacity} places · mínim ${capacity.dataset.min} per començar`;
}
function apply(next){
 if(!next?.players||!Number.isInteger(next.revision))throw new Error('Dades de sala no vàlides.');
 if(next.revision<revision)return;
 if(next.ticket){ticket={code:next.code,ticket:next.ticket};saveTicket()}
 lobby.hidden=true;idle.hidden=true;roster.hidden=false;
 room=next;
 renderRoster();
 if(next.started&&!closed){
  const entering=stage.hidden;
  stage.hidden=false;
  if(Object.hasOwn(next,'view')&&next.revision!==revision){
   if(typeof renderGame!=='function')throw new Error('No s’ha pogut carregar el tauler.');
   renderGame(board,next.view,{seat:next.seat,send:action=>change({op:'act',action,revision})});
   revision=next.revision;
   if(entering&&game==='bang'&&next.view){
    $('game-heading').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
   }
  }
 }
 if(!next.started)revision=next.revision;
 if(netError){sendStatus('Connexió recuperada.');netError=false}
 setButtons();
}
function schedule(){
 clearTimeout(pollTimer);if(!ticket||closed)return;
 pollTimer=setTimeout(poll,document.hidden?Math.max(wait,9500):wait);
}
async function poll(){
 if(!ticket||closed)return;
 if(busy){schedule();return}
 const original=ticket, version=epoch;
 try{
  const next=await request({op:'state',...ticket,since:revision});
  if(ticket!==original||closed||busy||version!==epoch)return;
  wait=1700;apply(next);
 }catch(e){
  if(ticket!==original||closed||busy||version!==epoch)return;
  if(e.code==='missing'||e.code==='ticket'){reset();sendStatus(e.message,true)}
  else{netError=true;wait=Math.min(wait*1.65,12000);sendStatus('S’ha perdut la connexió. Intentant recuperar-la…',true)}
 }finally{schedule()}
}
async function change(m){
 if(busy||closed)return;
 busy=true;epoch++;setButtons();clearTimeout(pollTimer);
 sendStatus(m.op==='act'?'Enviant la jugada…':'Connectant amb la sala…');
 try{
  const data=await request({...ticket,...m,game});
  if(m.op==='leave'){reset();sendStatus('Has sortit de la sala.');return}
  apply(data);wait=1700;
  if(m.op==='create'||m.op==='join'){rememberName();$('room-title').focus()}
  if(m.op==='start')$('game-heading').focus();
  if(m.op==='ready')sendStatus(data.players[data.seat].ready?'Preparat per començar.':'Preparació retirada.');
  else sendStatus(m.op==='act'?'Jugada enviada.':m.op==='start'?'Partida iniciada.':'Connectat a la sala.');
 }catch(e){
  if(e.code==='missing'||e.code==='ticket')reset();
  sendStatus(e.message||'La connexió ha fallat. Torna-ho a provar.',true);
 }finally{busy=false;setButtons();schedule()}
}
connectBtn.addEventListener('click',async()=>{
 clearTimeout(copyingTimer);
 try{
  await navigator.clipboard.writeText(invite.value);
  connectBtn.textContent='Enllaç copiat';
 }catch{invite.focus();invite.select();connectBtn.textContent='Copia l’enllaç seleccionat'}
 copyingTimer=setTimeout(()=>{connectBtn.textContent='Copia la invitació'},2400);
});
form.addEventListener('submit',e=>{
 e.preventDefault();
 const create=e.submitter?.id==='create-room';
 const name=nameInput.value.trim();
 const code=cleanedCode();
 if(!name){nameInput.focus();sendStatus('Escriu un sobrenom.',true);return}
 if(!create&&!validCode(code)){codeInput.focus();sendStatus('Escriu el codi de deu caràcters.',true);return}
 change(create?{op:'create',name,capacity:Number(capacity.value)}:{op:'join',name,code});
});
readyBtn.addEventListener('click',()=>room&&change({op:'ready',ready:!room.players[room.seat].ready}));
startBtn.addEventListener('click',()=>room&&change({op:'start'}));
leaveBtn.addEventListener('click',()=>room&&change({op:'leave'}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden){clearTimeout(pollTimer);poll()}});
window.addEventListener('pagehide',()=>{
 closed=true;clearTimeout(pollTimer);
 if(ticket)fetch(BASE,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'away',...ticket}),
  credentials:'omit',keepalive:true,cache:'no-store'}).catch(()=>{});
});
window.addEventListener('pageshow',e=>{if(e.persisted){closed=false;poll()}});
try{
 const g=await import('./'+game+'/ui.js?v='+uiVersion);
 if(typeof g.render!=='function')throw Error('Missing game renderer');
 renderGame=g.render;
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='./'+game+'/styles.css?v='+uiVersion;document.head.append(sheet);
 if(grouped){
  lobby.hidden=true;idle.hidden=true;
  const {getGroup}=await import('./group-bridge.js?v=2');
  const bridge=getGroup(game,{
   onManaged:({roomTicket})=>{if(!ticket&&roomTicket){ticket=roomTicket;sendStatus('Obrint la partida amb el grup…');poll()}},
   onEnded:message=>{if(!ticket){sendStatus(message||'La partida ha acabat. Torna a la sala de grup.');}},
   onError:()=>{sendStatus('Obre primer la sala de grup amb el teu sobrenom.',true)}
  });
  if(!bridge)sendStatus('Enllaç de grup incomplet. Torna a la sala.',true);
 }else if(ticket){sendStatus('Recuperant la teva plaça…');poll()}
 else sendStatus(joinCode?'Invitació preparada. Escriu el sobrenom i entra.':prefix);
}catch{
 sendStatus('No s’ha pogut carregar el joc. Recarrega la pàgina.',true);
 lobby.querySelectorAll('button').forEach(b=>b.disabled=true);
}
