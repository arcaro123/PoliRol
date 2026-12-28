import {cardArt} from './card-art.js?v=1';
import {newPublicLines,publicEvent,nextStep} from './feedback.js?v=1';

import {buildResult} from './result.js?v=1';

const preferences=new WeakMap();
function updateFeed(root,stored,node,bank,players,E){
 const {feed}=stored;
 const show=()=>{
  if(preferences.get(root)!==stored)return;
  node.classList.toggle('bang-feed-visible',!!feed.active);
  bank.classList.toggle('bang-bank-dim',!!feed.active);
  node.replaceChildren();
  if(!feed.active)return;
  const event=publicEvent(feed.active.line,players);
  const message=E('div','','bang-event bang-event-'+event.tone);
  if(event.kind)message.append(cardArt(event.kind));
  message.append(E('strong',event.text));node.append(message);
  if(event.seat!==undefined)root.querySelector('[data-bang-seat="'+event.seat+'"]')?.classList.add('bang-just-acted');
  stored.timer=setTimeout(()=>{
   root.querySelector('.bang-just-acted')?.classList.remove('bang-just-acted');
   feed.active=take();show();
  },Math.max(0,feed.active.until-Date.now()));
 };
 const take=()=>{
  const entry=feed.pending.shift();if(!entry)return null;
  entry.until=Date.now()+1500;return entry;
 };
 // Limit old messages during a rapid bot sequence or a long reconnect.
 if(feed.active&&feed.active.until<=Date.now())feed.active=null;
 if(!feed.active)feed.active=take();
 // Keep timers tied to the mounted render (never to hidden matches).
 show();
}

export function render(root,v,ctx){
 const prev=preferences.get(root);prev?.observer?.disconnect();clearTimeout(prev?.timer);
 const focusedEquip=root.contains(document.activeElement)&&document.activeElement?.closest('.bang-equip-icon,.bang-equip-close');
 if(!v){preferences.delete(root);root.replaceChildren();return}
 const E=(tag,text,classes)=>{
  const e=document.createElement(tag);if(text)e.textContent=text;if(classes)e.className=classes;return e;
 };
 const B=(label,fn,classes='')=>{const b=E('button',label,classes);b.type='button';b.addEventListener('click',fn);return b};
 const row=(...nodes)=>{const a=E('div','','bang-row');a.append(...nodes);return a};
 const {seat,send}=ctx,p=v.p[seat],q=v.waiting,who=i=>v.p[i]?.name??'—';
 const feed=prev&&v.turnNumber>=prev.turn?prev.feed:{active:null,pending:[]};
 const arrived=newPublicLines(prev?.feed===feed?prev.log:null,v.log);
 feed.pending.push(...arrived.map(line=>({line})));
 feed.pending=feed.pending.slice(-5);
 const wasResultOpen=root.querySelector('.bang-result')?.open??false;
 const stored={winner:v.winner,equipment:prev?.equipment??null,log:[...v.log],feed,choosingMarket:q?.kind==='store'&&q.to===seat,discard:!!(prev?.discard&&prev.turn===v.turnNumber&&v.inTurn&&!v.canEnd),turn:v.turnNumber};
 preferences.set(root,stored);
 const scrollLeft=root.querySelector('.bang-own-hand')?.scrollLeft??0;
 const allowedResponse=Boolean(q&&q.to===seat&&!v.winner);
 const shell=E('div','','bang-shell bang-felt-layout');
 const play=E('div','','bang-play'), side=E('div','','bang-side');
 const arena=E('section','','bang-arena');
 arena.setAttribute('aria-label','Taula de BANG!');
 arena.dataset.seats=v.p.length;
 arena.append(E('div','','bang-felt'));
 const tableStatus=E('div','','bang-table-status');
 const step=nextStep(v,seat);
 tableStatus.classList.toggle('bang-your-move',!!step.yours);
 tableStatus.append(E('strong',step.title),E('span',step.detail));
 tableStatus.title='Torn '+v.turnNumber+' · '+who(v.turn);
 arena.append(tableStatus);
 const bank=E('div','','bang-bank');
 const deckStack=E('div','','bang-pile');deckStack.append(E('span','✦','bang-deck-back'),E('span','Pila · '+v.deck));
 const trash=E('div','','bang-pile');
 const faceCard=E('span',v.top?'':'–','bang-discard-face'+(v.top?.red?' bang-red':''));
 if(v.top){faceCard.title=v.top.name;faceCard.append(E('small',v.top.face),cardArt(v.top.k));}
 trash.append(faceCard,E('span','Descarts · '+v.discard));
 if(v.top)trash.append(E('small',v.top.name,'bang-last-discard'));
 bank.append(deckStack,trash);arena.append(bank);
 const portraitSpec={
  'Bart Cassidy':[0,'#52756d','#a15d38'],'Black Jack':[1,'#75506c','#914d3b'],
  'Calamity Janet':[2,'#9b6150','#63516e'],'El Gringo':[0,'#756159','#37635c'],
  'Jesse Jones':[1,'#607b84','#446458'],'Jourdonnais':[3,'#816141','#56656c'],
  'Kit Carlson':[0,'#7d6a53','#515b83'],'Lucky Duke':[2,'#9d6947','#ad5d50'],
  'Paul Regret':[3,'#635d7e','#875846'],'Pedro Ramirez':[0,'#996a44','#9b6e52'],
  'Rose Doolan':[2,'#6a5364','#ae5b4c'],'Sid Ketchum':[1,'#64684f','#796260'],
  'Slab the Killer':[0,'#78544d','#5f6b55'],'Suzy Lafayette':[2,'#9b5b69','#5b6d84'],
  'Vulture Sam':[3,'#6c7051','#866242'],'Willy the Kid':[1,'#6b6360','#7e5141']
 };
 function portrait(character,dead){
  const [cut,bg,coat]=portraitSpec[character]??[0,'#796554','#705537'];
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
  function shape(tag,attrs){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.append(n)}
  shape('circle',{cx:16,cy:16,r:16,fill:bg});
  shape('path',{d:'M2 32 Q4 24 11 22 L12 18 L20 18 L21 22 Q28 24 30 32Z',fill:coat});
  if(cut===2)shape('path',{d:'M7 25 Q7 9 10 8 L22 8 Q27 13 25 25 L20 23 H11Z',fill:'#563426'});
  shape('ellipse',{cx:16,cy:15.5,rx:5.7,ry:7,fill:'#efd2a3'});
  shape('path',{d:'M11 21 L16 29 L21 21 L20 25 L16 32 L9 27Z',fill:'#38291f'});
  const hat=['M6 12 9 10 11 4 19 4 22 10 27 12 24 14 H7Z','M5 12 10 10 10 6 13 4 21 5 23 10 27 11 26 14 H6Z',
   'M6 13 9 11 13 5 19 4 22 10 27 10 25 13 10 15Z','M6 11 10 9 12 5 20 5 22 9 26 11 26 13 H6Z'][cut];
  shape('path',{d:hat,fill:'#2b211b',stroke:'#e9be8c','stroke-width':.45});
  shape('path',{d:'M11 10 Q16 11 22 9',fill:'none',stroke:'#ba8b5d','stroke-width':1.2});
  if(dead)shape('path',{d:'M7 7 25 25M25 7 7 25',fill:'none',stroke:'#f8ddc0','stroke-width':2.4});
  return svg;
 }
 const feedNode=E('div','','bang-live-feed');
 feedNode.setAttribute('role','status');feedNode.setAttribute('aria-atomic','true');
 arena.append(feedNode);
 const equipPanel=E('aside','','bang-equip-popover');
 equipPanel.setAttribute('aria-label','Detall de la carta equipada');
 equipPanel.hidden=true;arena.append(equipPanel);
 const equipButtons=new Map();
 function showEquipment(key,returnTo=null){
  const entry=equipButtons.get(key);
  stored.equipment=entry?key:null;
  for(const [id,{button}] of equipButtons)button.setAttribute('aria-expanded',String(id===stored.equipment));
  equipPanel.hidden=!entry;
  arena.classList.toggle('bang-inspecting',!!entry);
  equipPanel.replaceChildren();
  if(!entry){returnTo?.focus({preventScroll:true});return}
  const {card,owner,button}=entry;
  const text=E('div','','bang-equip-copy');
  text.append(E('small',owner),E('strong',card.name),E('p',card.text));
  const close=B('×',()=>showEquipment(null,button),'bang-equip-close');
  close.setAttribute('aria-label','Tanca el detall');
  equipPanel.append(cardArt(card.k),text,close);
 }
 arena.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&stored.equipment!==null){
   e.preventDefault();showEquipment(null,equipButtons.get(stored.equipment)?.button);
  }
 });
 const around={
  4:[[14,56],[50,19],[86,56]],
  5:[[14,65],[29,19],[71,19],[86,65]],
  6:[[13,67],[21,25],[50,19],[79,25],[87,67]],
  7:[[13,74],[14,33],[37,19],[63,19],[86,33],[87,74]]
 };
 const positions=around[v.p.length]??around[7],spots=new Map(),seating=E('div','','bang-table');
 for(const rival of v.p){
  const own=rival.seat===seat;
  const spot=E('article','','bang-seat'+(own?' bang-self':'')+(rival.seat===v.turn?' bang-current':'')+(q?.to===rival.seat?' bang-waiting':'')+(rival.dead?' bang-eliminated':''));
  const anchor=p?(rival.seat-seat+v.p.length)%v.p.length:rival.seat;
  spot.dataset.offset=anchor;
  const pos=anchor===0?[50,84]:positions[anchor-1];
  spot.style.setProperty('--x',pos[0]+'%');spot.style.setProperty('--y',pos[1]+'%');
  const name=E('div','','bang-seat-name');
  const mark=E('span','','bang-avatar');mark.setAttribute('aria-hidden','true');mark.append(portrait(rival.character,rival.dead));
  const playerLabel=E('strong',rival.name);playerLabel.title=rival.name+(own?' · Tu':'');
  if(own){playerLabel.setAttribute('aria-label',playerLabel.title);playerLabel.append(E('span',' · Tu','bang-self-label'));}
  name.append(mark,playerLabel);
  if(rival.role)name.append(E('small',rival.role,'bang-role-tag'));
  spot.append(name,E('p',rival.character,'bang-character'));
  const stats=rival.dead?'Fora de joc':Math.max(0,rival.hp)+'/'+rival.max+' ♥'+(rival.distance!==null&&!own?' · dist. '+rival.distance:'');
  const statNode=E('p',stats,'bang-muted bang-seat-stats');
  spot.append(statNode);
  if(!own&&!rival.dead){
   const closed=E('div','','bang-closed-hand');closed.setAttribute('aria-label',rival.count+' cartes tapades');closed.setAttribute('role','img');
   closed.style.setProperty('--fan-step',Math.min(7,40/Math.max(1,rival.count))+'px');
   for(let i=0;i<rival.count;i++){const miniature=E('span','','bang-back-mini');miniature.setAttribute('aria-hidden','true');closed.append(miniature)}
   const count=E('strong',String(rival.count),'bang-card-count');count.setAttribute('aria-hidden','true');closed.append(count);
   spot.append(closed);
  }
  if(rival.table.length){
   const tray=E('div','','bang-equipment-tray');
   tray.setAttribute('role','group');tray.setAttribute('aria-label','Equipament de '+rival.name);
   for(const card of rival.table){
    const key=rival.seat+':'+card.id;
    const icon=B('',()=>showEquipment(stored.equipment===key?null:key),'bang-equip-icon');
    icon.title=card.name;icon.dataset.equipKey=key;
    icon.setAttribute('aria-label',card.name+' · '+rival.name);
    icon.setAttribute('aria-expanded','false');
    icon.append(cardArt(card.k));
    tray.append(icon);equipButtons.set(key,{card,owner:rival.name,button:icon});
   }
   spot.append(tray);
  }
  const target=B('Tria '+rival.name,()=>chooseTarget(rival.seat),'bang-seat-target');
  target.hidden=true;spot.append(target);seating.append(spot);spots.set(rival.seat,{spot,target});
 }
 arena.append(seating);shell.append(arena);
 const layout=E('div','','bang-layout');
 layout.append(play,side);shell.append(layout);
 if(p){
  const role=E('details','','bang-role');role.open=root.querySelector('.bang-role')?.open??false;
  const label=E('summary','','bang-role-name');
  label.append(E('strong',p.role),E('span',' · '+p.character));
  const copy=E('div','','bang-role-copy');copy.append(E('p',v.goal),E('p',p.ability,'bang-muted'));
  role.append(label,copy);shell.append(role);
 }
 showEquipment(stored.equipment);
 const publicEquipment=v.p.filter(person=>person.table.length);
 if(publicEquipment.length){
  const equipment=E('details','','bang-log bang-public-equipment');equipment.open=root.querySelector('.bang-public-equipment')?.open??false;
  equipment.append(E('summary','Equipament visible'));
  for(const person of publicEquipment)equipment.append(E('p',person.name+' · '+person.table.map(c=>c.name).join(', ')));
  shell.append(equipment);
 }
 const command=E('section','','bang-command');
 const announce=E('h3','','bang-message');announce.setAttribute('role','status');
 const ctl=E('div','','bang-controls');
 const selection=E('div','','bang-selection');
 command.append(announce,ctl);side.append(command);
 let sidMode=false,sidCards=[],activeCard=null,activeTarget=null;
 const sendA=action=>send(action);
 const result=buildResult(v,seat,{E,B,portrait});
 if(result){ctl.append(result.reopen);shell.append(result.panel)}
 const winner={law:'Guanya el bàndol del xèrif!',outlaw:'Guanyen els bandolers!',renegade:'Guanya el renegat!'};
 const heres=allowedResponse;
 if(v.winner)announce.textContent=winner[v.winner]||'Partida acabada';
 else if(q){
  if(q.kind==='attack')announce.textContent=(heres?'Defensa’t':who(q.to)+' es defensa')+' · '+({bang:'Bang!',gatling:'Gatling',indians:'Indis!'}[q.attack]);
  else if(q.kind==='duel')announce.textContent='Duel: '+(heres?'Et toca respondre':who(q.to)+' ha de respondre');
  else if(q.kind==='dying')announce.textContent=heres?'Recupera vida per continuar en joc':who(q.to)+' és a punt de quedar fora de joc';
  else if(q.kind==='store')announce.textContent='Magatzem · '+(heres?'Tria una carta':who(q.to)+' està triant');
  else announce.textContent=heres?'Tria d’on robar':who(q.to)+' està robant cartes';
  if(heres){
   if(q.kind==='attack'||q.kind==='duel'||q.kind==='dying'){
    const a=row();
    if(q.barrels)a.append(B('Prova de barril ('+q.barrels+')',()=>sendA({type:'barrel'}),'bang-primary'));
    a.append(B(q.kind==='dying'?'Accepta l’eliminació':'Cedeix i perd una vida',()=>sendA({type:'pass'}),'bang-secondary'));
    ctl.append(a);
    if(q.kind==='attack')ctl.append(E('p',q.needed+' '+(q.needed===1?'defensa necessària':'defenses necessàries')+' · '+(q.attack==='indians'?'Bang!':'Fallat!'),'bang-muted'));
    if(v.hand.some(c=>c.canRespond))ctl.append(E('p','Toca una carta destacada de la teva mà per respondre.','bang-muted'));
   }
   if(q.kind==='jesse'||q.kind==='pedro'){
    const a=row(B('Roba de la pila',()=>sendA({type:'draw'}),'bang-primary'));
    if(q.kind==='pedro'&&v.top)a.append(B('Agafa '+v.top.name+' dels descarts',()=>sendA({type:'draw',trash:true})));
    if(q.kind==='jesse')for(const r of v.p)if(r.seat!==seat&&!r.dead&&r.count)a.append(B('Roba a '+r.name,()=>sendA({type:'draw',target:r.seat})));
    ctl.append(a);
   }
   if(q.kind==='kit'){announce.textContent='Tria la carta que torna a la pila';ctl.append(E('p','Les altres dues entraran a la teva mà.','bang-muted'))}
  }
 }else if(v.inTurn){
  announce.textContent='És el teu torn';
  ctl.append(E('p','Abast '+v.range+' · Límit de mà '+p.hp,'bang-muted'));
  if(v.canEnd)ctl.append(B('Acaba el torn',()=>sendA({type:'end'}),'bang-primary'));
  else{
   const excess=v.hand.length-p.hp;
   ctl.append(E('p','Abans d’acabar, juga o descarta '+excess+(excess===1?' carta.':' cartes.'),'bang-muted'));
   const discard=B(stored.discard?'Deixa de descartar':'Descarta cartes',()=>{
    stored.discard=!stored.discard;sidMode=false;sidCards=[];activeCard=null;activeTarget=null;
    discard.textContent=stored.discard?'Deixa de descartar':'Descarta cartes';
    discard.setAttribute('aria-pressed',String(stored.discard));
    refreshSelection();refreshHand();
   },'bang-discard-button');
   discard.setAttribute('aria-pressed',String(stored.discard));ctl.append(discard);
  }
 }else announce.textContent='Torn de '+who(v.turn);
 let sidButton;
 if(v.canSid){
  sidButton=B('Habilitat: canvi de dues cartes',()=>{
   sidMode=!sidMode;stored.discard=false;sidCards=[];activeCard=null;activeTarget=null;
   const discard=ctl.querySelector('.bang-discard-button');if(discard){discard.textContent='Descarta cartes';discard.setAttribute('aria-pressed','false')}
   refreshSelection();refreshHand();
  });
  ctl.append(sidButton);
 }
 function tile(c,fn,marked=false){
  const el=fn?B('',fn,'bang-card'):E('div','','bang-card');
  if(c.blue)el.classList.add('bang-blue');if(marked)el.classList.add('bang-marked');if(!fn)el.classList.add('bang-static');
  const top=E('span',c.face,'bang-card-face'+(c.red?' bang-red':''));
  top.setAttribute('aria-hidden','true');
  const art=E('span','','bang-card-illustration');art.append(cardArt(c.k));
  el.append(top,art,E('strong',c.name));
  el.title=c.text;
  if(fn)el.setAttribute('aria-label',c.name+' '+c.face+' · '+c.text);
  return el;
 }
 if(q?.kind==='store'){
  const market=E('section','','bang-store'+(heres?' bang-store-active':''));
  market.setAttribute('aria-label','Oferta del Magatzem');
  const label=E('div','','bang-store-label');
  label.append(E('strong','Magatzem'),E('span',(heres?'Tria una carta':'Tria '+who(q.to))+' · '+q.offer.length+' disponibles'));
  const offer=E('div','','bang-store-offer');
  offer.tabIndex=0;
  offer.setAttribute('aria-label','Cartes disponibles. Desplaça’t cap als costats si cal.');
  for(const c of q.offer)offer.append(tile(c,heres?()=>sendA({type:'choose',id:c.id}):null));
  market.append(label,offer);
  arena.after(market);
 }else if(heres&&q?.kind==='kit'){
  const offer=E('div','','bang-hand');
  for(const c of q.choices)offer.append(tile(c,()=>sendA({type:'kit',id:c.id})));
  ctl.append(offer);
 }
 function chooseTarget(to){
  const c=activeCard;if(!c?.canPlay||!c.targets.includes(to))return;
  if(['cat','panic'].includes(c.mode)){
   activeTarget=to;refreshSelection();
   selection.querySelector('button')?.focus({preventScroll:true});
   const bounds=selection.getBoundingClientRect();
   if(bounds.bottom>window.innerHeight)selection.scrollIntoView({block:'nearest'});
  }else sendA({type:'play',id:c.id,target:to})
 }
 function refreshSelection(){
  selection.replaceChildren();
  for(const [seat,{spot,target}] of spots){
   const legal=!!activeCard?.targets.includes(seat);
   spot.classList.toggle('bang-targetable',legal);
   spot.classList.toggle('bang-target-current',activeTarget===seat);
   target.hidden=!legal;
  }
  if(stored.discard){selection.append(E('p','Toca la carta que vols descartar. Les altres es mantenen a la mà.','bang-muted'));return}
  if(sidMode){
   selection.append(E('p','Selecciona dues cartes diferents per recuperar una vida ('+sidCards.length+'/2).'));
   const confirm=B('Descarta i recupera una vida',()=>sendA({type:'sid',ids:sidCards}),'bang-primary');
   confirm.disabled=sidCards.length!==2;selection.append(row(confirm,B('Cancel·la',()=>{sidCards=[];sidMode=false;refreshSelection();refreshHand()})));
   return;
  }
  const c=activeCard;if(!c)return;
  selection.append(E('strong',c.name+' '+c.face),E('p',c.text,'bang-muted'));
  const a=row();
  if(c.canPlay&&c.targets.length){
   if(activeTarget===null){
    selection.append(E('small','TRIA UN OBJECTIU','bang-eyebrow'));
    for(const to of c.targets)a.append(B(who(to),()=>chooseTarget(to),'bang-primary'));
   }else{
    const rival=v.p[activeTarget];
    selection.append(E('small','TRIA UNA CARTA DE '+rival.name,'bang-eyebrow'));
    if(rival.count&&activeTarget!==seat)a.append(B('Una carta oculta de '+rival.name,()=>sendA({type:'play',id:c.id,target:activeTarget,zone:'hand'}),'bang-primary'));
    for(const t of rival.table)a.append(B(t.name+' '+t.face,()=>sendA({type:'play',id:c.id,target:activeTarget,zone:'table',card:t.id}),'bang-primary'));
    a.append(B('Canvia de participant',()=>{activeTarget=null;refreshSelection()}));
   }
  }else if(c.canPlay)a.append(B(c.changed?'Juga com a Bang!':'Juga '+c.name,()=>sendA({type:'play',id:c.id}),'bang-primary'));
  if(c.canDiscard)a.append(B('Descarta la carta',()=>sendA({type:'discard',id:c.id}),'bang-discard-button'));
  if(!c.canPlay&&c.why)selection.append(E('p',c.why,'bang-muted'));
  a.append(B('Cancel·la',()=>{activeCard=null;activeTarget=null;refreshSelection();refreshHand()}));
  selection.append(a);
 }
 const handPanel=E('section','','bang-hand-section');
 const hand=E('div','','bang-hand bang-own-hand');hand.setAttribute('aria-label','Les teves cartes');hand.tabIndex=0;
 const previousArrow=B('‹',()=>hand.scrollBy({left:-Math.round(hand.clientWidth*.75),behavior:'smooth'}),'bang-hand-arrow');
 previousArrow.setAttribute('aria-label','Veure les cartes anteriors');
 const nextArrow=B('›',()=>hand.scrollBy({left:Math.round(hand.clientWidth*.75),behavior:'smooth'}),'bang-hand-arrow');
 nextArrow.setAttribute('aria-label','Veure més cartes');
 const arrows=row(previousArrow,nextArrow);arrows.classList.add('bang-arrows');
 const refreshArrows=()=>{
  arrows.hidden=hand.scrollWidth<=hand.clientWidth+2;
  previousArrow.disabled=hand.scrollLeft<2;
  nextArrow.disabled=hand.scrollLeft>=hand.scrollWidth-hand.clientWidth-2;
 };
 hand.addEventListener('scroll',refreshArrows,{passive:true});
 function refreshHand(){
  const pos=hand.scrollLeft;
  hand.replaceChildren();
  for(const c of v.hand){
   let fn=null;
   if(stored.discard&&c.canDiscard)fn=()=>sendA({type:'discard',id:c.id});
   else if(sidMode)fn=()=>{
    sidCards=sidCards.includes(c.id)?sidCards.filter(x=>x!==c.id):sidCards.length<2?[...sidCards,c.id]:sidCards;
    refreshSelection();refreshHand();hand.querySelector('[data-id="'+c.id+'"]')?.focus({preventScroll:true});
   };
   else if(c.canRespond)fn=()=>sendA({type:q.kind==='dying'?'rescue':'defend',id:c.id});
   else if(v.inTurn)fn=()=>{
    activeCard=activeCard?.id===c.id?null:c;activeTarget=null;
    refreshSelection();refreshHand();
    if(activeCard){selection.querySelector('button')?.focus({preventScroll:true});
     const bounds=selection.getBoundingClientRect();
     if(bounds.bottom>window.innerHeight)selection.scrollIntoView({block:'nearest'});
    }
    else hand.querySelector('[data-id="'+c.id+'"]')?.focus({preventScroll:true});
   };
   const playable=c.canRespond||c.canPlay||stored.discard&&c.canDiscard||sidMode;
   const node=tile(c,fn,sidCards.includes(c.id)||activeCard?.id===c.id||c.canRespond);
   node.dataset.id=c.id;
   if(playable)node.classList.add('bang-playable');
   if(c.canRespond)node.classList.add('bang-can-respond');
   if(c.canPlay&&c.changed)node.append(E('small','Com a Bang!','bang-card-mode'));
   if(fn&&!c.canRespond)node.setAttribute('aria-pressed',String(sidCards.includes(c.id)||activeCard?.id===c.id));
   hand.append(node);
  }
  if(!v.hand.length)hand.append(E('p',p.dead?'Ja no tens cartes: pots seguir la partida.':'No tens cartes a la mà.','bang-muted'));
  hand.scrollLeft=pos;
  refreshArrows();
 }
 if(p){
  const handTop=E('div','','bang-hand-top');
  handTop.append(E('h3','La teva mà · '+v.hand.length),arrows);
  const own=E('div','','bang-own-role');
  own.append(E('small','EL TEU ROL','bang-eyebrow'),E('strong',p.role),E('span',p.character,'bang-muted'));
  handPanel.append(own,handTop,hand,selection);

  play.append(handPanel);refreshHand();refreshSelection();
 }
 const notes=E('details','','bang-log');notes.classList.add('bang-record');notes.open=root.querySelector('.bang-record')?.open??false;notes.append(E('summary','Registre públic · '+v.log.length+' últims avisos'));
 const ordered=E('ol');for(const line of [...v.log].reverse().slice(0,12))ordered.append(E('li',line));notes.append(ordered);shell.append(notes);
 const help=E('details','','bang-log');help.append(E('summary','Com es juga?'),
  E('p','Cada torn robes, jugues les cartes que vulguis i descartes fins al límit de vida. Quan et toca respondre, busca les cartes ressaltades a la teva mà. Toca l’equipament sota un jugador per llegir-ne l’efecte. El teu rol i les cartes de la teva mà només els veus tu.'),
  E('p','Adaptació no oficial del joc d’Emiliano Sciarra (DV Games). Il·lustracions i interfície pròpies. Lucky Duke tria automàticament la prova que el beneficia.'));
 const rule=E('a','Reglament original de DV Games');rule.href='https://bang.dvgiochi.com/download.php?lang=en';rule.target='_blank';rule.rel='noopener';help.append(rule);shell.append(help);
 root.replaceChildren(shell);
 if(result&&(!prev?.winner||wasResultOpen))result.panel.showModal();
 if(focusedEquip){
  const next=focusedEquip.dataset.equipKey?equipButtons.get(focusedEquip.dataset.equipKey)?.button:equipPanel.querySelector('button');
  next?.focus({preventScroll:true});
 }
 if(stored.choosingMarket&&!prev?.choosingMarket&&matchMedia('(orientation: landscape) and (max-height:620px)').matches
    &&arena.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:'instant'});
 updateFeed(root,stored,feedNode,bank,v.p,E);
 if(p){
  hand.scrollLeft=scrollLeft;refreshArrows();
  if(typeof ResizeObserver==='function'){stored.observer=new ResizeObserver(refreshArrows);stored.observer.observe(hand)}
 }
}
