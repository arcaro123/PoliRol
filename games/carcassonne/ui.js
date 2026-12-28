import {completedBy} from './completed.mjs?v=1';
const NS='http://www.w3.org/2000/svg';
const COLORS=['#ff9b72','#63d2f3','#ffdb71','#d4a9ff','#a7df75'];
const describe={c:'Ciutat',r:'Camí',f:'Camp',m:'Monestir'};
const anchor=[[50,0],[100,50],[50,100],[0,50]], ports=[[24,15],[76,15],[85,24],[85,76],[76,85],[24,85],[15,76],[15,24]];
const memory=new WeakMap();
function el(tag,cl,txt){const e=document.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e}
function svg(tag,attrs={},parent){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
function button(txt,fn,cl='',disabled=false){const b=el('button',cl,txt);b.type='button';b.disabled=disabled;b.onclick=fn;return b}
function pAt(f){
 if(f.k==='m')return [50,51];
 if(f.k==='f')return ports[f.p[0]]??[26,27];
 if(f.p.length>1)return [50,50];
 const [x,y]=anchor[f.p[0]]??[50,50], factor=f.k==='c'?.77:.51;return [50+(x-50)*factor,50+(y-50)*factor];
}
function tile(def,r,meeple,marks=[],glows=[]){
 const art=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true',class:'ccn-tile'}),g=svg('g',{transform:'rotate('+(r*90)+' 50 50)'},art);
 svg('rect',{width:100,height:100,fill:'#819254'},g);
 // Details stay inside the tile; the edge geometry still matches its neighbours.
 const turf=svg('g',{opacity:'.6'},g);
 const patches=['M6 17 20 12 29 18 23 25 10 23Z','M76 12 91 9 95 19 89 26 74 21Z','M8 71 20 67 31 76 25 88 12 87Z','M65 70 82 66 94 79 86 91 70 86Z','M31 37 39 33 45 39 42 46 32 45Z','M59 57 70 56 75 62 68 70 58 65Z'];
 for(const [i,d] of patches.entries())svg('path',{d,fill:i%2?'#9aa75e':'#647c46'},turf);
 for(const [x,y] of [[11,16],[88,15],[18,82],[85,88],[31,33],[67,66],[21,64],[81,37]]){
  svg('path',{d:'M'+x+' '+y+'l2 -3 2 2 2 -3 1 4z',fill:'#456735',opacity:'.74'},g);
 }
 const roads=def.fs.filter(f=>f.k==='r');
 for(const f of roads){
  const seg=f.p.map(p=>'M'+anchor[p].join(' ')+'L50 50').join(' ');
  if(glows.includes(def.fs.indexOf(f)))svg('path',{d:seg,fill:'none',stroke:'#fff0a7','stroke-width':20,'stroke-linecap':'round',class:'ccn-complete-shape'},g);
  for(const [stroke,width] of [['#644b33',15],['#bc945f',12],['#e8c48a',8]])svg('path',{d:seg,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round'},g);
 }
 for(const f of def.fs.filter(f=>f.k==='c')){
  const poly=f.p.length>1?'0,0 100,0 91,29 72,43 63,55 37,55 28,43 9,29':'0,0 100,0 87,25 74,32 26,32 13,25';
  const rim=poly.split(' ').slice(1).reverse().slice(0,poly.split(' ').length-2).join(' ');
  for(const p of f.p){
   const h=svg('g',{transform:'rotate('+(p*90)+' 50 50)'},g);
   svg('polygon',{points:poly,fill:'#9d624c'},h);
   for(const [x,y,w] of [[20,9,13],[43,14,14],[68,9,13]]){
    svg('path',{d:'M'+x+' '+(y+6)+'h'+w+'v9h-'+w+'z',fill:'#ecd19d',stroke:'#724738','stroke-width':1},h);
    svg('path',{d:'M'+(x-2)+' '+(y+7)+'l'+(w/2+2)+' -8 '+(w/2+2)+' 8z',fill:'#a14134',stroke:'#64342c','stroke-width':1},h);
    svg('path',{d:'M'+(x+w/2-1)+' '+(y+15)+'v-5h2v5z',fill:'#62493d'},h);
   }
   svg('polyline',{points:rim,fill:'none',stroke:'#634c3b','stroke-width':6,'stroke-linejoin':'round'},h);
   svg('polyline',{points:rim,fill:'none',stroke:'#e1bc85','stroke-width':3,'stroke-linejoin':'round'},h);
   svg('polyline',{points:rim,fill:'none',stroke:'#795b42','stroke-width':3,'stroke-dasharray':'1 10'},h);
   if(glows.includes(def.fs.indexOf(f)))svg('polygon',{points:poly,fill:'#ffe198','fill-opacity':'.27',stroke:'#fff0a7','stroke-width':3,class:'ccn-complete-shape'},h);
  }
  if(f.shield){const [x,y]=pAt(f);svg('path',{d:'M'+(x-6)+' '+(y-6)+'h12v8q-6 10-12 0z',fill:'#67a5e0',stroke:'#f9df92','stroke-width':1.5},g)}
 }
 if(roads.length>1){
  svg('rect',{x:42,y:42,width:16,height:16,rx:4,fill:'#987455',stroke:'#ead6a1','stroke-width':2},g);
  svg('path',{d:'M50 45v10M45 50h10',stroke:'#d5b380','stroke-width':1.5},g);
 }
 if(def.fs.some(f=>f.k==='m')){
  if(glows.some(i=>def.fs[i]?.k==='m'))svg('circle',{cx:50,cy:49,r:25,fill:'#ffe198','fill-opacity':'.43',stroke:'#fff0a7','stroke-width':4,class:'ccn-complete-shape'},g);
  svg('path',{d:'M32 63h39l-2 4H36z',fill:'#52663f'},g);
  svg('path',{d:'M38 40h29v21H38z',fill:'#ecd6ac',stroke:'#725543','stroke-width':2},g);
  svg('path',{d:'M34 42 50 27l18 15z',fill:'#a94539',stroke:'#68372d','stroke-width':2},g);
  svg('path',{d:'M50 29 62 41H51z',fill:'#c0634c'},g);
  svg('path',{d:'M48 61v-9a4 4 0 0 1 8 0v9m-15-9v-6h3v6m16 0v-6h3v6',fill:'#674940'},g);
  svg('path',{d:'M50 20v8m-3-5h6',stroke:'#f0deaa','stroke-width':2},g);
 }
 for(const i of marks){const [x,y]=pAt(def.fs[i]);svg('circle',{cx:x,cy:y,r:6,fill:'#fff3ae',stroke:'#305b54','stroke-width':2},g)}
 if(meeple){
  const [x,y]=pAt(def.fs[meeple.i]);const color=COLORS[meeple.seat%COLORS.length],m=svg('g',{transform:'translate('+x+' '+y+')'},g);
  svg('path',{d:'M-9 10l4 -8-6 -4 3 -4 5 1a5 5 0 1 1 6 0l5 -1 3 4-6 4 4 8-7 1-2 -5-2 5z',fill:color,stroke:'#192722','stroke-width':2},m);
 }
 return art;
}
export function render(root,v,ctx){
 if(!v){memory.delete(root);return}
 const old=root.querySelector('.ccn-scroll');let m=memory.get(root);
 if(!m){
  m={rotation:0,round:null,size:58,camera:null,geometry:null,scores:null,gains:null,fitIndex:0,placement:null,feedback:null};
  memory.set(root,m);
 }
 if(old)rememberCamera(old,m);
 const lastKey=v.last?v.board.length+':'+v.last.x+','+v.last.y:null;
 if(lastKey!==m.placement){
  const fresh=!!m.scores&&!!lastKey&&v.board.length>(m.boardLength??0);
  m.placement=lastKey;m.gains=null;
  m.feedback=lastKey?{start:fresh?performance.now():null,groups:completedBy(v.board,v.tiles,v.last)}:null;
 }
 m.boardLength=v.board.length;
 if(m.round!==v.round){m.round=v.round;m.rotation=0;m.fitIndex=0}
 const updated=m.scores?v.scores.map((n,i)=>n-(m.scores[i]??n)):[];
 if(updated.some(n=>n>0))m.gains=updated;
 else if(m.scores&&v.phase==='meeple')m.gains=null;
 m.scores=[...v.scores];
 const own=v.turn===ctx.seat;
 const component=el('section','ccn'),status=el('p','ccn-status');
 status.setAttribute('role','status');
 status.textContent=v.phase==='finished'?'Partida acabada · '+v.winners.map(i=>v.players[i]).join(' i '):
 own?(v.phase==='place'?'És el teu torn: gira i col·loca la lloseta.':'Tria una zona per al meeple o passa.'):'Torn de '+v.players[v.turn];
 const roster=el('div','ccn-roster');
 for(let i=0;i<v.players.length;i++){
  const p=el('div','ccn-player'+(i===v.turn&&v.phase!=='finished'?' current':''));
  p.style.setProperty('--seat',COLORS[i]);p.append(el('strong','',v.players[i]),el('span','',v.scores[i]+' pts · '+v.stock[i]+' meeples'));roster.append(p);
 }
 const wait=v.tile!==null&&v.phase==='place'&&own;
 function draw(focus){
  root.replaceChildren(component);
  component.replaceChildren(status,roster);
  const controls=el('div','ccn-controls'),preview=el('div','ccn-preview'),col=el('div','ccn-options');
  const onClaim=own&&v.phase==='meeple';const claimTile=onClaim&&v.board.find(p=>v.last&&p.x===v.last.x&&p.y===v.last.y);
  const spots=wait?v.options.filter(p=>p.rotations.includes(m.rotation)):[];
  function rotate(amount,focusId){saveCamera();m.rotation=(m.rotation+amount+4)%4;m.fitIndex=0;draw(focusId)}
  if(wait){
   preview.append(tile(v.tiles[v.tile],m.rotation));
   const left=button('↶ Gira',()=>rotate(-1,'left')),right=button('Gira ↷',()=>rotate(1,'right'));
   left.dataset.ccnControl='left';right.dataset.ccnControl='right';
   col.append(el('strong','','Llosa nova'),left,right);
   const fitText=spots.length===1?'1 encaix amb aquest gir.':spots.length+' encaixos amb aquest gir.';
   const hint=el('p','ccn-placement-hint',spots.length?fitText+' Tria un + del tauler.':'Cap encaix amb aquest gir. Gira la llosa per trobar-ne un.');
   col.append(hint);
   if(!spots.length){
    const fits=v.options.flatMap(p=>p.rotations);
    const jump=[1,2,3].find(n=>fits.includes((m.rotation+n)%4));
    if(jump)col.append(button('Gira fins a un encaix',()=>rotate(jump,'right'),'primary'));
   }
  }
  else if(claimTile){
   const def=v.tiles[claimTile.t];
   preview.append(tile(def,claimTile.r,null,v.claims));
   col.append(el('strong','','Col·locar meeple'));
   const labels={};
   for(const i of v.claims){const f=def.fs[i],kind=describe[f.k],total=def.fs.filter(q=>q.k===f.k).length,seat=f.p.length?f.p[0]:null;
    labels[kind]=(labels[kind]??0)+1;
    const corner=f.k==='m'?'':f.k==='f'&&seat!==null?' · '+['NO','NE','NE','SE','SE','SO','SO','NO'][(seat+2*claimTile.r)%8]:
     seat!==null?' · '+['N','E','S','O'][(seat+claimTile.r)%4]:'';
    const b=button(kind+(total>1?' '+labels[kind]:'')+corner,()=>ctx.send({type:'claim',feature:i}));
    preview.dataset.feature=i;preview.onmouseenter=null;
    b.onpointerenter=()=>preview.replaceChildren(tile(def,claimTile.r,null,[i]));
    b.onpointerleave=()=>preview.replaceChildren(tile(def,claimTile.r,null,v.claims));
    b.onfocus=()=>preview.replaceChildren(tile(def,claimTile.r,null,[i]));
    b.onblur=()=>preview.replaceChildren(tile(def,claimTile.r,null,v.claims));
    col.append(b)
   }
   col.append(button('Continuar sense meeple',()=>ctx.send({type:'claim',feature:null}),'primary'));
  }else col.append(el('strong','',v.phase==='finished'?'Resultat final':'Tauler compartit'));
  col.append(el('small','ccn-muted',(v.phase==='finished'?'Puntuació final':v.remaining+' lloses al munt')+' · '+v.discarded+' descartades'));
  if(preview.childElementCount)controls.append(preview);controls.append(col);component.append(controls);
  if(m.gains?.some(n=>n>0)){
   const scoring=el('p','ccn-scoring',(v.phase==='finished'?'Punts del recompte final: ':'Punts d’aquesta jugada: ')+m.gains.flatMap((n,i)=>n>0?[v.players[i]+' +'+n]:[]).join(' · '));
   scoring.setAttribute('role','status');component.append(scoring);
  }
  const feedback=el('p','ccn-board-feedback'),stamp=m.feedback;
  feedback.setAttribute('role','status');
  feedback.append(el('span','ccn-board-key',v.last?'Última llosa':'Llosa inicial'));
  if(stamp?.groups.length){
   const names=stamp.groups.map(g=>({c:'Ciutat completada',r:'Camí completat',m:'Monestir completat'})[g.kind]);
   const summary=[...new Set(names)].map(n=>n+(names.filter(x=>x===n).length>1?' ×'+names.filter(x=>x===n).length:''));
   feedback.append(el('span','ccn-board-closed',summary.join(' · ')));
  }
  const elapsed=stamp?.start==null?Infinity:performance.now()-stamp.start;
  const lit=new Map();
  if(elapsed<1200)for(const {parts} of stamp.groups)for(const {x,y,i} of parts){
   const key=x+','+y;const indices=lit.get(key)??[];indices.push(i);lit.set(key,indices);
  }
  const scroll=el('div','ccn-scroll');scroll.setAttribute('role','region');scroll.setAttribute('aria-label','Tauler de llosetes; desplaça’t per explorar');scroll.tabIndex=0;
  const board=el('div','ccn-board'),coords=wait?[...v.board,...v.options]:v.board, nav=el('div','ccn-map-tools');
  component.append(nav,feedback,scroll);scroll.append(board);
  // Margins let the user center any tile, even one on the edge of a small board.
  const padX=Math.ceil(scroll.clientWidth/(2*m.size))+2,padY=Math.ceil(scroll.clientHeight/(2*m.size))+2;
  const minX=Math.min(...coords.map(p=>p.x))-padX,maxX=Math.max(...coords.map(p=>p.x))+padX;
  const minY=Math.min(...coords.map(p=>p.y))-padY,maxY=Math.max(...coords.map(p=>p.y))+padY;
  m.geometry={x:minX,y:minY,size:m.size};
  board.style.width=(maxX-minX+1)*m.size+'px';board.style.height=(maxY-minY+1)*m.size+'px';board.style.setProperty('--tile',m.size+'px');
  function place(n,p){n.style.left=(p.x-minX)*m.size+'px';n.style.top=(p.y-minY)*m.size+'px';board.append(n)}
  for(const p of v.board){
   const latest=v.last?.x===p.x&&v.last?.y===p.y;
   const glows=lit.get(p.x+','+p.y)??[];
   const e=el('div','ccn-cell'+(latest?' latest':'')+(latest&&elapsed<320?' ccn-new':''));
   e.setAttribute('aria-label',(latest?'Última llosa ':'Llosa ')+p.x+', '+p.y+(p.m?' · '+v.players[p.m.seat]:''));e.setAttribute('role','img');
   if(elapsed<1200)e.style.setProperty('--ccn-age',-elapsed+'ms');
   e.append(tile(v.tiles[p.t],p.r,p.m,onClaim&&claimTile===p?v.claims:[],glows));
   if(latest)e.append(el('span','ccn-latest-mark'));
   place(e,p);
  }
  if(wait)for(const p of spots){
   const b=button('+',()=>ctx.send({type:'place',x:p.x,y:p.y,r:m.rotation}),'ccn-cell ccn-place');
   b.setAttribute('aria-label','Col·loca la llosa a '+p.x+', '+p.y);place(b,p);
  }
  const out=button('− Zoom',()=>resize(-10,'out'),'',m.size<=38),into=button('+ Zoom',()=>resize(10,'in'),'',m.size>=88);
  out.dataset.ccnControl='out';into.dataset.ccnControl='in';
  const recent=v.last??{x:0,y:0};
  nav.append(out,into,button(v.last?'Centra l’última jugada':'Centra la llosa inicial',()=>{
   m.camera={x:recent.x+.5,y:recent.y+.5};setCamera(scroll,m);
  }));
  if(wait&&spots.length)nav.append(button('Mostra un encaix',()=>{
   const p=spots[m.fitIndex++%spots.length];m.camera={x:p.x+.5,y:p.y+.5};setCamera(scroll,m);
  }));
  if(!m.camera)m.camera={x:recent.x+.5,y:recent.y+.5};
  setCamera(scroll,m);
  const detail=el('details','ccn-rules'),summary=el('summary','','Com es juga');
  detail.append(summary,el('p','','Col·loca la llosa tocant una altra: ciutat amb ciutat, camí amb camí i camp amb camp. A continuació, pots posar un meeple en una zona lliure de la llosa nova.'));
  detail.append(el('p','','Els camins complets donen 1 punt per llosa; les ciutats completes, 2 per llosa i escut; els monestirs, 9 quan tenen les vuit lloses veïnes. El jugador amb més meeples en rep els punts, i si hi ha empat puntuen tots els empatats.'));
  detail.append(el('p','','Al final es puntuen les obres inacabades. Els pagesos es queden als camps fins al final i compten 3 punts per cada ciutat completa que hi toca.'));
  const log=el('details','ccn-rules'),logList=el('ul');for(const line of [...v.events].reverse())logList.append(el('li','',line));
  log.append(el('summary','','Registre de punts'),v.events.length?logList:el('p','','Encara no s’ha puntuat cap zona.'));
  component.append(detail,log);
  if(focus){
   const next=component.querySelector('[data-ccn-control="'+focus+'"]');
   if(next?.disabled)nav.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
   else next?.focus({preventScroll:true});
  }
 }
 function saveCamera(){const sc=component.querySelector('.ccn-scroll');if(sc)rememberCamera(sc,m)}
 function resize(amount,focus){saveCamera();m.size=Math.max(38,Math.min(88,m.size+amount));draw(focus)}
 draw();
}

function rememberCamera(scroll,m){
 if(!m.geometry)return;
 const g=m.geometry;
 m.camera={x:g.x+(scroll.scrollLeft+scroll.clientWidth/2)/g.size,y:g.y+(scroll.scrollTop+scroll.clientHeight/2)/g.size};
}
function setCamera(scroll,m){
 if(!m.geometry||!m.camera)return;
 scroll.scrollLeft=(m.camera.x-m.geometry.x)*m.geometry.size-scroll.clientWidth/2;
 scroll.scrollTop=(m.camera.y-m.geometry.y)*m.geometry.size-scroll.clientHeight/2;
}
