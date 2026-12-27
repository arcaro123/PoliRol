const preferences=new WeakMap();

export function render(root,v,ctx){
 const prev=preferences.get(root);prev?.observer?.disconnect();
 if(!v){preferences.delete(root);root.replaceChildren();return}
 const E=(tag,text,classes)=>{
  const e=document.createElement(tag);if(text)e.textContent=text;if(classes)e.className=classes;return e;
 };
 const B=(label,fn,classes='')=>{const b=E('button',label,classes);b.type='button';b.addEventListener('click',fn);return b};
 const row=(...nodes)=>{const a=E('div','','bang-row');a.append(...nodes);return a};
 const {seat,send}=ctx,p=v.p[seat],q=v.waiting,who=i=>v.p[i]?.name??'—';
 const stored={discard:!!(prev?.discard&&prev.turn===v.turnNumber&&v.inTurn&&!v.canEnd),turn:v.turnNumber};
 preferences.set(root,stored);
 const scrollLeft=root.querySelector('.bang-own-hand')?.scrollLeft??0;
 const allowedResponse=Boolean(q&&q.to===seat&&!v.winner);
 const shell=E('div','','bang-shell'),hero=E('div','','bang-hero');
 const k=E('div','','bang-intro');k.append(E('small','TAULA DE POLIROL','bang-eyebrow'),E('h2','BANG!'));
 hero.append(k,E('div','✦','bang-emblem'));
 const glyph=hero.lastElementChild;glyph.setAttribute('aria-hidden','true');
 shell.append(hero);
 const summary=E('div','','bang-summary');
 summary.append(E('span','Torn '+v.turnNumber+' · '+who(v.turn),'bang-pill'),E('span','Pila '+v.deck+' · Descarts '+v.discard,'bang-pill'));
 if(v.top)summary.append(E('span','Últim: '+v.top.name+' '+v.top.face,'bang-pill bang-last-discard'));
 hero.append(summary);
 const layout=E('div','','bang-layout'), play=E('div','','bang-play'), side=E('div','','bang-side');
 layout.append(play,side);shell.append(layout);
 if(p){
  const role=E('details','','bang-role');role.open=root.querySelector('.bang-role')?.open??false;
  const label=E('summary','','bang-role-name');
  label.append(E('strong',p.role),E('span',' · '+p.character));
  const copy=E('div','','bang-role-copy');copy.append(E('p',v.goal),E('p',p.ability,'bang-muted'));
  role.append(label,copy);side.append(role);
 }
 const tablePanel=E('section','','bang-table-panel');
 tablePanel.append(E('h3','Participants'));
 const table=E('div','','bang-table');
 const spots=new Map();
 for(const rival of v.p){
  const spot=E('article','','bang-seat'+(rival.seat===v.turn?' bang-current':'')+(rival.dead?' bang-eliminated':''));
  const name=E('div','','bang-seat-name');
  name.append(E('strong',rival.name+(rival.seat===seat?' (tu)':'')));
  if(rival.role)name.append(E('small',rival.role,'bang-role-tag'));
  spot.append(name,E('p',rival.character,'bang-character'));
  const health=E('meter');health.min=0;health.max=rival.max;health.value=Math.max(0,rival.hp);
  health.setAttribute('aria-label',rival.dead?'Fora de joc':rival.hp+' vides de '+rival.max);
  if(!rival.dead)spot.append(health);
  const stats=rival.dead?'Fora de joc':Math.max(0,rival.hp)+'/'+rival.max+' ♥ · '+rival.count+' cartes'+
    (rival.distance!==null&&rival.seat!==seat?' · dist. '+rival.distance:'');
  spot.append(E('p',stats,'bang-muted'));
  if(rival.table.length){
   const eq=E('ul','','bang-equipment');
   for(const c of rival.table){const item=E('li',c.icon+' '+c.name);item.title=c.text;eq.append(item)}
   spot.append(eq);
  }
  table.append(spot);spots.set(rival.seat,spot);
 }
 tablePanel.append(table);side.append(tablePanel);
 const command=E('section','','bang-command');
 const announce=E('h3','','bang-message');announce.setAttribute('role','status');
 const ctl=E('div','','bang-controls');
 const selection=E('div','','bang-selection');
 command.append(announce,ctl);play.append(command);
 let sidMode=false,sidCards=[],activeCard=null,activeTarget=null;
 const sendA=action=>send(action);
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
  el.append(top,E('span',c.icon,'bang-card-icon'),E('strong',c.name));
  el.title=c.text;
  if(fn)el.setAttribute('aria-label',c.name+' '+c.face+' · '+c.text);
  return el;
 }
 if(q?.kind==='store'||heres&&q.kind==='kit'){
  const offer=E('div','','bang-hand');
  for(const c of q.offer??q.choices)offer.append(tile(c,heres?()=>sendA({type:q.kind==='kit'?'kit':'choose',id:c.id}):null));
  ctl.append(offer);
 }
 function refreshSelection(){
  selection.replaceChildren();
  for(const [seat,spot] of spots){
   spot.classList.toggle('bang-targetable',!!activeCard?.targets.includes(seat));
   spot.classList.toggle('bang-target-current',activeTarget===seat);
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
    for(const to of c.targets)a.append(B(who(to),()=>{
     if(['cat','panic'].includes(c.mode)){activeTarget=to;refreshSelection();selection.querySelector('button')?.focus({preventScroll:true})}
     else sendA({type:'play',id:c.id,target:to})
    },'bang-primary'));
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
   const playable=c.canRespond||c.canPlay||c.canDiscard;
   const node=tile(c,fn,sidCards.includes(c.id)||activeCard?.id===c.id||c.canRespond);
   node.dataset.id=c.id;
   if(playable)node.classList.add('bang-playable');
   if(fn&&!c.canRespond)node.setAttribute('aria-pressed',String(sidCards.includes(c.id)||activeCard?.id===c.id));
   hand.append(node);
  }
  hand.scrollLeft=pos;
  refreshArrows();
 }
 if(p){
  const handTop=E('div','','bang-hand-top');
  handTop.append(E('h3','La teva mà · '+v.hand.length),arrows);
  const own=E('div','','bang-own-role');
  own.append(E('small','EL TEU ROL','bang-eyebrow'),E('strong',p.role),E('span',p.character,'bang-muted'));
  handPanel.append(own,handTop,hand,selection);
  if(!v.hand.length)hand.append(E('p',p.dead?'Ja no tens cartes: pots seguir la partida.':'No tens cartes a la mà.','bang-muted'));
  play.append(handPanel);refreshHand();refreshSelection();
 }
 const notes=E('details','','bang-log');notes.open=root.querySelector('.bang-log')?.open??false;notes.append(E('summary','Registre públic · '+v.log.length+' últims avisos'));
 const ordered=E('ol');for(const line of [...v.log].reverse().slice(0,12))ordered.append(E('li',line));notes.append(ordered);shell.append(notes);
 const help=E('details','','bang-log');help.append(E('summary','Com es juga?'),
  E('p','Cada torn robes, jugues les cartes que vulguis i descartes fins al límit de vida. Quan et toca respondre, busca les cartes ressaltades a la teva mà. Les cartes del teu rol i de la teva mà només les veus tu.'),
  E('p','Adaptació no oficial del joc d’Emiliano Sciarra (DV Games). Il·lustracions i interfície pròpies. Lucky Duke tria automàticament la prova que el beneficia.'));
 const rule=E('a','Reglament original de DV Games');rule.href='https://bang.dvgiochi.com/download.php?lang=en';rule.target='_blank';rule.rel='noopener';help.append(rule);shell.append(help);
 root.replaceChildren(shell);
 if(p){
  hand.scrollLeft=scrollLeft;refreshArrows();
  if(typeof ResizeObserver==='function'){stored.observer=new ResizeObserver(refreshArrows);stored.observer.observe(hand)}
 }
}
