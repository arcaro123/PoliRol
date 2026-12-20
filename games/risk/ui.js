const palette=['#ffbe74','#8bd7ff','#b0e789','#e0a7ff','#ff9d9a','#f7e985'];
const tones={na:'#2f5663',sa:'#594863',eu:'#6e6043',af:'#7b5140',as:'#476750',oc:'#376a71'};
const names={foot:'Infanteria',horse:'Cavalleria',cannon:'Artilleria',wild:'Comodí'};
const marks={foot:'✚',horse:'♞',cannon:'◉',wild:'✦'};
const phases={setup:'Desplegament inicial',reinforce:'Reforços',trade:'Bescanvi obligatori',attack:'Atac',defend:'Defensa',occupy:'Ocupació',fortify:'Moviment final',finished:'Partida acabada'};
const summaries={
 setup:'Col·loca una tropa al territori propi que triïs.',
 reinforce:'Reparteix tots els reforços abans de passar a l’atac.',
 trade:'En eliminar un rival, has heretat cartes. Bescanvia fins que te’n quedin quatre o menys.',
 attack:'Tria un origen teu amb dues tropes o més i una destinació veïna rival. Després, tria quants daus llances.',
 defend:'Tria els teus daus de defensa. Els empats els guanya qui defensa.',
 occupy:'Ja s’hi han mogut les tropes mínimes. Pots traslladar-ne més, mantenint-ne una a l’origen.',
 fortify:'Fes un moviment opcional entre dos territoris teus adjacents, o acaba el torn.',
 finished:'Un jugador ha aconseguit els 42 territoris.'
};
const caches=new WeakMap();
const $=(tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;if(text!=='')el.textContent=text;return el};
const append=(into,...els)=>{into.append(...els);return into};
function btn(text,click,cls='',disabled=false){
 const el=$('button',text,cls);el.type='button';el.disabled=disabled;el.addEventListener('click',click);return el;
}
function heading(text,sub){
 return append($('header','', 'risk-head'),$('div',text,'risk-kicker'),$('p',sub,'risk-sub'));
}
const svgNS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},text){
 const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text!==undefined)el.textContent=text;return el;
}
function integer(parent,label,lo,hi,value){
 const field=$('label',label,'risk-field'),el=$('input');el.type='number';el.min=lo;el.max=hi;el.value=String(Math.max(lo,Math.min(hi,value??lo)));
 el.setAttribute('inputmode','numeric');field.append(el);parent.append(field);return el;
}
function chooseDice(parent,label,n,preferred){
 const field=$('label',label,'risk-field'),el=$('select');
 for(let i=1;i<=n;i++){const o=$('option',i+' '+(i===1?'dau':'daus'));o.value=i;el.append(o)}
 el.value=String(Math.min(n,Math.max(1,preferred??n)));field.append(el);parent.append(field);return el;
}
function clearSelection(ui){
 ui.from=null;ui.to=null;ui.attackDice=null;ui.repeatAttack=false;ui.announced=null;
}
function reconcileSelection(ui,view,seat){
 const {board,map,pending,phase,turn,roll}=view;
 const turnKey=view.turnNumber+':'+turn;
 const sameTurn=ui.turn===turnKey,oldPhase=ui.phase;
 const attackContinuity=sameTurn&&turn===seat&&(oldPhase==='attack'||oldPhase==='defend')&&(phase==='attack'||phase==='defend');
 if(!sameTurn||(oldPhase!==phase&&!attackContinuity))clearSelection(ui);
 ui.phase=phase;ui.turn=turnKey;
 if(phase==='defend'&&turn===seat&&pending){
  ui.from=pending.from;ui.to=pending.to;ui.attackDice=pending.dice;
  ui.repeatAttack=false;ui.announced=null;
 }else if(phase==='attack'&&turn===seat&&ui.from){
  const origin=board[ui.from],target=board[ui.to];
  if(!origin||origin.owner!==seat||origin.troops<2){clearSelection(ui);return}
  if(ui.to&&(!target||target.owner===seat||!map[ui.from]?.neighbors.includes(ui.to))){
   clearSelection(ui);return;
  }
  const route=roll?.from===ui.from&&roll?.to===ui.to;
  const a=ui.announced;
  const newResult=a&&a.from===ui.from&&a.to===ui.to&&(origin.troops!==a.originTroops||target?.troops!==a.targetTroops);
  if(route&&(oldPhase==='defend'&&sameTurn||newResult)){ui.repeatAttack=true;ui.announced=null}
 }
}
export function render(root,view,ctx){
 if(!view){caches.delete(root);root.replaceChildren();return}
 const {board,map,players,hand,pending,phase,turn,winner}=view,seat=ctx.seat;
 let ui=caches.get(root);
 if(!ui){ui={phase:null,turn:null,from:null,to:null,mode:'map',cards:[]};caches.set(root,ui)}
 reconcileSelection(ui,view,seat);
 ui.cards=ui.cards.filter(id=>hand.some(c=>c.id===id));
 const priorScroll=root.querySelector('.risk-map-scroll')?.scrollLeft??ui.mapScroll??0;
 ui.mapScroll=priorScroll;
 const draw=()=>render(root,view,ctx),send=a=>ctx.send(a);
 const myTurn=turn===seat,defending=phase==='defend'&&pending?.defender===seat;
 const own=id=>id!==null&&board[id]?.owner===seat;
 const move=phase==='attack'||phase==='fortify';
 function possible(id){
  if(!myTurn)return false;
  if(phase==='setup'||phase==='reinforce')return own(id);
  if(!move)return false;
  if(!ui.from)return own(id)&&board[id].troops>1;
  if(id===ui.from||own(id)&&board[id].troops>1)return true;
  return map[ui.from].neighbors.includes(id)&&(phase==='fortify'?own(id):!own(id));
 }
 function select(id){
  if(!possible(id))return;
  if(phase==='setup'||phase==='reinforce'){ui.to=id;draw();return}
  if(!ui.from){ui.from=id;ui.to=null;draw();return}
  if(id===ui.from){clearSelection(ui);draw();return}
  const connected=map[ui.from].neighbors.includes(id);
  const target=connected&&(phase==='fortify'?own(id):!own(id));
  if(target){
   if(ui.to!==id){ui.repeatAttack=false;ui.announced=null;ui.to=id}
  }else if(own(id)){clearSelection(ui);ui.from=id}
  draw();
 }
 const wrap=$('section','','risk-game');
 const title=heading(view.round?'Ronda '+view.round:'Preparació',winner!==null?players[winner].name+' ha guanyat.':(defending?'La teva defensa':myTurn?'El teu torn':'Torn de '+players[turn].name)+' · '+phases[phase]);
 const lineup=$('div','','risk-lineup');
 players.forEach((p,i)=>{
  const div=$('article','','risk-player'+(i===turn?' risk-current':''));
  div.style.setProperty('--seat',palette[i]);
  div.append($('strong',p.name+(i===seat?' · Tu':'')),$('small',p.count===0?'Eliminat':p.count+' terr. · '+p.troops+' tropes · '+p.cards+' cartes'));
  lineup.append(div);
 });
 const columns=$('div','','risk-columns');
 const table=$('section','','risk-map-panel');
 const toolbar=$('div','','risk-toolbar');
 toolbar.append(btn('Mapa',()=>{ui.mode='map';draw()},ui.mode==='map'?'risk-active':''),btn('Llista de territoris',()=>{ui.mode='list';draw()},ui.mode==='list'?'risk-active':''));
 if(phase!=='defend'&&(ui.from||ui.to))toolbar.append(btn('Neteja selecció',()=>{clearSelection(ui);draw()}));
 table.append(toolbar);
 if(ui.mode==='map'){
  const scroll=$('div','','risk-map-scroll');
  const chart=svg('svg',{viewBox:'0 0 1000 570',role:'group','aria-label':'Mapa esquemàtic de Risk'});
  const defs=svg('defs');
  const grid=svg('pattern',{id:'risk-grid',width:36,height:36,patternUnits:'userSpaceOnUse'});
  grid.append(svg('path',{d:'M36 0H0V36',fill:'none',stroke:'#9acebd','stroke-opacity':'.11'}));
  defs.append(grid);chart.append(defs,
   svg('rect',{width:1000,height:570,rx:14,fill:'#142b35'}),
   svg('rect',{width:1000,height:570,rx:14,fill:'url(#risk-grid)'}));
  chart.append(svg('text',{x:25,y:542,fill:'#acc1c5','font-size':15,'font-weight':700,'letter-spacing':3},'MAPA DE LA PARTIDA'));
  for(const [id,t] of Object.entries(map)){
   for(const other of t.neighbors){
    if(id.localeCompare(other)>=0)continue;
    const dest=map[other],focus=ui.from===id||ui.from===other||pending?.from===id&&pending?.to===other||pending?.from===other&&pending?.to===id;
    const cross=t.continent!==dest.continent;
    if(id==='ak'&&other==='kk'){
     chart.append(svg('path',{d:`M${t.x*10} ${t.y*6} 12 ${t.y*6} 12 23 989 23 989 ${dest.y*6} ${dest.x*10} ${dest.y*6}`,class:focus?'risk-link-focus':'risk-link-bridge',fill:'none'}));
    }else chart.append(svg('line',{x1:t.x*10,y1:t.y*6,x2:dest.x*10,y2:dest.y*6,class:focus?'risk-link-focus':cross?'risk-link-bridge':'risk-link'}));
   }
  }
  for(const [id,t] of Object.entries(map)){
   const active=id===ui.from||id===ui.to||id===pending?.from||id===pending?.to,enabled=possible(id),b=board[id],owner=players[b.owner];
   const group=svg('g',{transform:`translate(${t.x*10},${t.y*6})`,class:`risk-node${enabled?' can-use':''}${active?' picked':''}`,
    role:enabled?'button':'img',tabindex:enabled?0:-1,'aria-label':`${t.name}, ${owner.name}, ${b.troops} tropes`});
   group.append(svg('title',{},t.name+' · '+owner.name+' · '+b.troops+' tropes'),
    svg('path',{d:'M0 -23 23 -11 23 11 0 23 -23 11 -23 -11Z',fill:tones[t.continent],stroke:palette[b.owner],'stroke-width':active?5:3}),
    svg('text',{x:0,y:0,'text-anchor':'middle',class:'risk-N'},b.troops),
    svg('text',{x:0,y:13,'text-anchor':'middle',class:'risk-ID'},id.toUpperCase()));
   if(enabled){
    group.addEventListener('click',()=>select(id));
    group.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();select(id)}});
   }
   chart.append(group);
  }
  scroll.append(chart);table.append(scroll,$('p','Els colors del contorn indiquen el propietari. Les línies indiquen veïnatge; Alaska i Kamtxatka estan connectades.','risk-help'));
 }else{
  const catalog=$('div','','risk-list');
  for(const continent of view.continents){
   const region=$('section','','risk-region');
   region.append($('h3',continent.name+' · +'+continent.bonus));
   for(const t of Object.values(map).filter(t=>t.continent===continent.id)){
    const b=board[t.id],el=btn(t.name+' · '+b.troops,()=>select(t.id),ui.from===t.id||ui.to===t.id?'risk-active':'',!possible(t.id));
    el.style.setProperty('--owner',palette[b.owner]);el.title='Control: '+players[b.owner].name;region.append(el);
   }catalog.append(region)
  }table.append(catalog);
 }
 const bonuses=$('div','','risk-bonuses');
 for(const c of view.continents){
  const owned=new Set(Object.values(map).filter(t=>t.continent===c.id).map(t=>board[t.id].owner));
  const tag=$('small',c.name+' +'+c.bonus+(owned.size===1?' · '+players[owned.values().next().value].name:''));
  if(owned.size===1)tag.style.setProperty('--owner',palette[owned.values().next().value]);
  bonuses.append(tag);
 }table.append(bonuses);
 const right=$('div','','risk-side');
 const controls=$('section','','risk-panel');
 controls.append($('h3',phases[phase]));
 if(phase==='setup'){
  const pendingTotal=view.setup.reduce((sum,n)=>sum+n,0);
  controls.append($('p','Tropes inicials pendents: '+view.setup[seat]+' teves · '+pendingTotal+' en total.'));
 }
 const describe=(id)=>id?map[id].name:'Cap';
 if(winner!==null)controls.append($('p','Victòria de '+players[winner].name+'! El mapa ja és complet.'));
 else if(defending){
  controls.append($('p',map[pending.from].name+' → '+map[pending.to].name+' · '+pending.dice+' daus d’atac.'));
  const d=chooseDice(controls,'Defensa',Math.min(2,board[pending.to].troops));
  controls.append(btn('Llança els daus',()=>send({type:'defend',dice:Number(d.value)}),'primary'));
 }else if(phase==='defend'){
  controls.append($('p','Esperant la defensa de '+players[pending.defender].name+' a '+map[pending.to].name+'.'));
 }else if(!myTurn){controls.append($('p','Esperant la jugada de '+players[turn].name+'.'))}
 else{
  controls.append($('p',summaries[phase]??''));
  if(phase==='setup'){
   controls.append($('p','Al torn, posa una tropa en un territori teu. Fixa’t en els territoris que toquen una zona rival.'));
   controls.append(btn(ui.to?'Afegeix 1 a '+describe(ui.to):'Tria un territori teu',()=>send({type:'setup',to:ui.to}),'primary',!ui.to));
  }else if(phase==='reinforce'){
   controls.append($('p','Tropes pendents: '+view.reinforce+(hand.length>=5?' · Bescanvi obligatori.':'')));
   if(ui.to&&view.reinforce>0&&hand.length<5){
    const count=integer(controls,'Tropes a '+describe(ui.to),1,view.reinforce,view.reinforce);
    controls.append(btn('Col·loca reforços',()=>send({type:'place',to:ui.to,count:Number(count.value)}),'primary'));
   }
   controls.append(btn('Passa a l’atac',()=>send({type:'attackPhase'}),'',view.reinforce>0||hand.length>=5));
  }else if(phase==='attack'||phase==='fortify'){
   controls.append($('p','Origen: '+describe(ui.from)),$('p','Destinació: '+describe(ui.to)));
   if(ui.from&&ui.to){
    if(phase==='attack'){
     const d=chooseDice(controls,'Atac',Math.min(3,board[ui.from].troops-1),ui.attackDice);
     d.addEventListener('change',()=>{ui.attackDice=Number(d.value)});
     controls.append(btn(ui.repeatAttack?'Torna a tirar':'Anuncia l’atac',()=>{
      const {from,to}=ui,dice=Number(d.value);
      ui.attackDice=dice;
      ui.announced={from,to,originTroops:board[from].troops,targetTroops:board[to].troops};
      return send({type:'attack',from,to,dice});
     },'primary'));
    }else{
     const n=integer(controls,'Tropes a moure',1,board[ui.from].troops-1,1);
     controls.append(btn('Mou i acaba el torn',()=>send({type:'fortify',from:ui.from,to:ui.to,count:Number(n.value)}),'primary'));
    }
   }
   controls.append(phase==='attack'?btn('Acaba els atacs',()=>send({type:'fortifyPhase'})):btn('Acaba el torn sense moure',()=>send({type:'end'})));
  }else if(phase==='occupy'){
   controls.append($('p',describe(pending.from)+' → '+describe(pending.to)));
   const n=integer(controls,'Tropes addicionals',0,board[pending.from].troops-1,0);
   controls.append(btn('Confirma l’ocupació',()=>send({type:'occupy',count:Number(n.value)}),'primary'));
  }
 }
 right.append(controls);
 if(view.roll){
  const {attacker,defender,losses}=view.roll;
  const roll=$('section','','risk-panel risk-roll');roll.append($('h3','Última tirada'));
  const line=(label,values,loss,cls)=>{
   const row=$('div','','risk-dice-row '+cls);
   row.append($('strong',label),...values.map(n=>$('span',String(n),'risk-die')),$('small','−'+loss));return row;
  };
  roll.append(line('Atac',attacker,losses.attacker,'attacker'),line('Defensa',defender,losses.defender,'defender'));right.append(roll);
 }
 const cardbox=$('section','','risk-panel');
 cardbox.append($('h3','Les teves cartes'),$('p',hand.length?('Següent bescanvi: '+view.nextTrade+' tropes.'):'Aconsegueix una carta al final del torn si has conquerit un territori.'));
 const trading=myTurn&&!view.tradeClosed&&(phase==='reinforce'||phase==='trade');
 if(hand.length){
  const cardrow=$('div','','risk-cards');
  hand.forEach(c=>{
   const selected=ui.cards.includes(c.id);
   const item=btn(marks[c.kind]+' '+names[c.kind],()=>{
    if(selected)ui.cards=ui.cards.filter(id=>id!==c.id);else if(ui.cards.length<3)ui.cards.push(c.id);draw();
   },selected?'risk-active':'',!trading);
   item.setAttribute('aria-pressed',String(selected));item.append($('small',c.territory?map[c.territory].name:'Qualsevol símbol'));cardrow.append(item);
  });
  cardbox.append(cardrow);
  if(trading){
   const selected=hand.filter(c=>ui.cards.includes(c.id)),normal=selected.filter(c=>c.kind!=='wild').map(c=>c.kind),unique=new Set(normal);
   const valid=selected.length===3&&(unique.size<=1||unique.size===normal.length);
   const eligible=selected.map(c=>c.territory).filter(own);
   let dropdown;
   if(eligible.length){
    const label=$('label','Tria on afegir les dues tropes de bonificació','risk-field');dropdown=$('select');
    eligible.forEach(id=>{const o=$('option',map[id].name);o.value=id;dropdown.append(o)});label.append(dropdown);cardbox.append(label);
   }
   cardbox.append(btn('Bescanvia les tres cartes',()=>send({type:'trade',cards:ui.cards.slice(),bonus:dropdown?.value??null}),'primary',!valid));
  }
 }right.append(cardbox);
 const activity=$('details','','risk-panel risk-history');
 activity.append($('summary','Registre de la partida'),...view.history.slice().reverse().map(e=>$('p',e.text)));
 right.append(activity);
 columns.append(table,right);
 const rules=$('details','','risk-panel risk-rules');
 rules.append($('summary','Com es juga'),$('p','Domina els 42 territoris. Al començament del torn reps almenys tres tropes; els continents sencers en donen més. Reparteix els reforços, ataca si vols i fes un únic moviment final entre dos territoris teus veïns.'));
 rules.append($('p','El repartiment inicial de territoris és aleatori. Els jugadors col·loquen la resta de tropes inicials per torns. Aquesta versió és de domini mundial, sense missions secretes.'));
 wrap.append(title,lineup,columns,rules);root.replaceChildren(wrap);
 const carrier=root.querySelector('.risk-map-scroll');if(carrier)carrier.scrollLeft=priorScroll;
}
