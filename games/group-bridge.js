const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const API=local?new URL('/polirol/group/v1',location.href):'https://corona-cega.onrender.com/polirol/group/v1';
const KEY='polirol.group.v1';
export function getGroup(game,handlers={}){
 const params=new URLSearchParams(location.search),code=params.get('grup'),id=params.get('partida');
 if(!code||!/^[A-F0-9]{10}$/.test(code)||!id||!/^[a-f0-9]{16}$/.test(id))return null;
 const back=new URL('../',import.meta.url);back.searchParams.set('grup',code);
 let session;
 try{session=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch{}
 const bar=document.createElement('aside'),a=document.createElement('a'),caption=document.createElement('span');
 bar.className='pr-group-bridge';bar.style.cssText='display:flex;position:sticky;top:0;z-index:10000;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:8px 16px;background:#1a3325;color:#f9efd6;font:700 .88rem/1.35 system-ui;border-bottom:1px solid #6f906d';
 a.href=back.href;a.textContent='← Tornar a la sala de grup';a.style.color='#fae1a3';
 caption.setAttribute('role','status');caption.textContent='Preparant la partida de grup…';
 bar.append(a,caption);document.body.prepend(bar);
 let issued='',closed=false,timer,attempt=0;
 const set=text=>{if(caption.textContent!==text)caption.textContent=text};
 async function send(op,extra={}){
  if(session?.code!==code||typeof session.ticket!=='string')throw Object.assign(new Error('Primer entra a la sala de grup amb la invitació.'),{permanent:true});
  const response=await fetch(API,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({op,code,ticket:session.ticket,matchId:id,...extra}),signal:AbortSignal.timeout(50000)});
  const data=await response.json();
  if(!response.ok||!data?.ok)throw Object.assign(new Error(data?.message||'No s’ha pogut connectar a la sala de grup.'),{permanent:response.status===401||response.status===404});
  return data;
 }
 async function update(){
  if(closed)return;
  try{
   const g=await send('state'),m=g.match;
   if(!m||m.id!==id||m.game!==game||m.status!=='playing'){
    const message=m?.id===id?m.message:'Aquesta no és la partida actual del grup.';
    set(message||'Partida tancada. El grup continua a la sala.');
    closed=true;handlers.onEnded?.(message);return;
   }
   if(!m.joined){set('No tens plaça en aquesta ronda. Pots tornar a la sala.');closed=true;handlers.onError?.();return}
   const context={name:g.name,count:m.count,nativeCode:m.nativeCode,roomTicket:m.roomTicket,matchId:id};
   if(m.roomTicket&&issued!=='managed'){
    issued='managed';handlers.onManaged?.(context);set('Partida de grup');
   }else if(!m.roomTicket&&m.nativeCode&&issued!=='host'&&issued!==m.nativeCode){
    issued=m.nativeCode;handlers.onJoin?.(context);set('Partida de grup');
   }else if(!m.roomTicket&&!m.nativeCode&&m.launcher&&!issued){
    issued='host';handlers.onHost?.(context);set('Obrint la partida del grup…');
   }else if(!m.roomTicket&&!m.nativeCode&&!m.launcher){
    set('Esperant que l’amfitrió obri la partida…');
   }
   attempt=0;
  }catch(e){
   if(e.permanent){closed=true;handlers.onError?.()}
   set(e.message||'Reconnectant al grup…');attempt++;
  }finally{if(!closed)timer=setTimeout(update,Math.min(1900+attempt*1200,9000))}
 }
 const api={
  publish(nativeCode){
   if(closed)return Promise.resolve();
   return send('publish',{nativeCode}).then(()=>set('Partida de grup'),err=>set(err.message));
  },
  finish(reason=''){
   if(closed)return Promise.resolve();
   return send('finish',{reason}).then(g=>{const message=g.match?.message||'Partida acabada. El grup continua a la sala.';set(message);closed=true;clearTimeout(timer)},err=>set(err.message));
  },
  backURL:back.href
 };
 window.addEventListener('pagehide',()=>{closed=true;clearTimeout(timer)});
 window.addEventListener('pageshow',e=>{if(e.persisted){closed=false;update()}});
 queueMicrotask(update);
 return api;
}
