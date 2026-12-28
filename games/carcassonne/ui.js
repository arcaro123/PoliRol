import {completedBy} from './completed.mjs?v=1';
import {cityShape} from './walls.mjs?v=1';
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
 // Illustrated map: blue-green meadows, ivory paths, and walled towns.
 svg('rect',{width:100,height:100,fill:'#69946b'},g);
 const lands=[
  'M0 17Q21 9 35 22T70 24T100 16V35Q76 40 56 33T21 31T0 36Z',
  'M0 75Q18 61 39 74T71 80T100 70V87Q83 98 62 91T27 87T0 96Z'
 ];
 for(const [i,d] of lands.entries())svg('path',{d,fill:i?'#577d5a':'#83a778',opacity:'.68'},g);
 for(const [x,y] of [[15,19],[83,18],[17,77],[83,80],[62,33],[33,62]]){
  svg('path',{d:'M'+(x-3)+' '+(y+5)+'q4-3 10 0l-2 2h-9z',fill:'#426b50',opacity:'.6'},g);
  svg('path',{d:'M'+x+' '+(y+5)+'v-5m5 5v-6',stroke:'#74583f','stroke-width':1.4},g);
  svg('path',{d:'M'+(x-4)+' '+(y+2)+'l4-8 4 8zm5 0 4-10 4 10z',fill:'#365c4d'},g);
  svg('path',{d:'M'+(x-3)+' '+y+'l3-6v6zm5 0 3-8v8z',fill:'#548367'},g);
 }
 const roads=def.fs.filter(f=>f.k==='r');
 const curves=[[50,18,44,37],[82,50,62,54],[50,82,57,63],[18,50,36,47]];
 for(const f of roads){
  const seg=f.p.map(p=>'M'+anchor[p].join(' ')+'C'+curves[p].join(' ')+' 50 50').join(' ');
  if(glows.includes(def.fs.indexOf(f)))svg('path',{d:seg,fill:'none',stroke:'#fff0a7','stroke-width':22,'stroke-linecap':'round',class:'ccn-complete-shape'},g);
  for(const [stroke,width] of [['#484c37',16],['#b28b56',12],['#f5d69c',9]])svg('path',{d:seg,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round'},g);
 }
 for(const f of def.fs.filter(f=>f.k==='c')){
  const {area,walls}=cityShape(f.p),points=seq=>seq.map(p=>p.join(',')).join(' ');
  svg('polygon',{points:points(area),fill:'#654a4e',class:'ccn-town-area'},g);
  for(const p of f.p){
   const h=svg('g',{transform:'rotate('+(p*90)+' 50 50)'},g);
   svg('path',{d:'M23 4h54l-9 13H31z',fill:'#885c50'},h);
   for(const [x,y,w] of [[22,6,13],[44,10,15],[67,7,13]]){
    svg('path',{d:'M'+x+' '+(y+4)+'h'+w+'v9h-'+w+'z',fill:'#e5b98a',stroke:'#432d36','stroke-width':1.5},h);
    svg('path',{d:'M'+(x-2)+' '+(y+5)+'l'+(w/2+2)+' -8 '+(w/2+2)+' 8z',fill:'#d77353',stroke:'#4d3037','stroke-width':1.5},h);
    svg('path',{d:'M'+(x+w/2)+' '+(y+12)+'v-4',stroke:'#554044','stroke-width':2},h);
   }
  }
  for(const wall of walls){
   const at=points(wall);
   for(const [stroke,w] of [['#343d3a',8],['#a8a398',5.5],['#e3cfaf',3]])svg('polyline',{points:at,fill:'none',stroke,'stroke-width':w,'stroke-linejoin':'round',class:'ccn-town-wall'},g);
   svg('polyline',{points:at,fill:'none',stroke:'#786f63','stroke-width':2.8,'stroke-dasharray':'1 5','stroke-linejoin':'round'},g);
   const inner=wall.slice(1,-1);
   for(const [i,[x,y]] of inner.entries()){
    if(inner.length>4&&i%2===1&&i!==inner.length-1)continue;
    svg('rect',{x:x-3.5,y:y-3.5,width:7,height:7,rx:1,fill:'#dccbae',stroke:'#3d4140','stroke-width':1.5},g);
    svg('path',{d:'M'+(x-2)+' '+(y+2)+'h4m-3-4v3m2-3v3',stroke:'#8a8174','stroke-width':.9},g);
   }
  }
  if(glows.includes(def.fs.indexOf(f))){
   svg('polygon',{points:points(area),fill:'#ffe198','fill-opacity':'.27',class:'ccn-complete-shape'},g);
   for(const wall of walls)svg('polyline',{points:points(wall),fill:'none',stroke:'#fff0a7','stroke-width':4,'stroke-linejoin':'round',class:'ccn-complete-shape'},g);
  }
  if(f.shield){const [x,y]=pAt(f);svg('path',{d:'M'+(x-6)+' '+(y-6)+'h12v8q-6 10-12 0z',fill:'#4389c0',stroke:'#fff1bc','stroke-width':2},g)}
 }
 if(roads.length>1)svg('rect',{x:42,y:42,width:16,height:16,rx:4,fill:'#b1a181',stroke:'#544a42','stroke-width':2},g);
 if(def.fs.some(f=>f.k==='m')){
  if(glows.some(i=>def.fs[i]?.k==='m'))svg('circle',{cx:50,cy:49,r:33,fill:'#ffe198','fill-opacity':'.43',stroke:'#fff0a7','stroke-width':4,class:'ccn-complete-shape'},g);
  svg('path',{d:'M22 56h55l-4 18H27z',fill:'#4e664e',opacity:'.72'},g);
  svg('path',{d:'M28 43h44v26H28z',fill:'#f2dec0',stroke:'#424340','stroke-width':2.5},g);
  svg('path',{d:'M22 46 50 23l28 23-8 3H30z',fill:'#547e88',stroke:'#36444a','stroke-width':2.5},g);
  svg('path',{d:'M50 24 65 46H50z',fill:'#8fb4af'},g);
  svg('path',{d:'M44 69V57a6 6 0 0 1 12 0v12M33 53h5v8h-5m29-8h5v8h-5',fill:'#4c5151'},g);
  svg('path',{d:'M50 12v16m-5-11h10',stroke:'#f9e1a8','stroke-width':3,'stroke-linecap':'round'},g);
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
