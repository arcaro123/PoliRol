import {isSet} from './risk-engine.mjs';
export const actor=(game,s)=>game==='bang'?(s.q?.to??s.turn):game==='risk'&&s.phase==='defend'?s.pending.defender:s.turn;
export const finished=(game,s)=>game==='bang'?Boolean(s.winner):s.phase==='finished';
const choose=xs=>xs[Math.floor(Math.random()*xs.length)];
export function nextMove(game,E,s,seat){
 const v=E.view(s,seat);
 if(game==='bang'){
  const q=v.waiting, h=v.hand, me=v.p[seat];
  if(q){
   if(q.kind==='kit')return {type:'kit',id:q.choices.find(c=>c.k==='miss')?.id??q.choices[0].id};
   if(q.kind==='jesse'||q.kind==='pedro')return {type:'draw'};
   if(q.kind==='store')return {type:'choose',id:(q.offer.find(c=>['bang','miss','beer'].includes(c.k))??q.offer[0]).id};
   if(q.barrels)return {type:'barrel'};
   const card=h.find(c=>c.canRespond);
   if(card)return {type:q.kind==='dying'?'rescue':'defend',id:card.id};
   if(q.kind==='dying'&&v.canSid)return {type:'sid',ids:h.slice(0,2).map(c=>c.id)};
   return {type:'pass'};
  }
  const priority=['wells','coach','beer','barrel','mustang','scope','winchester','carabine','remington','schofield','volcanic','bang','duel','jail','panic','cat','store','indians','gatling'];
  for(const kind of priority){
   const cards=h.filter(c=>c.canPlay&&c.mode===kind);
   for(const c of cards){
    const target=[...c.targets].filter(i=>i!==seat&&(me.role!=='Xèrif'&&me.role!=='Ajudant'||v.p[i].role!=='Xèrif')).sort((a,b)=>{
     const prefer=i=>v.p[i].hp-(me.role==='Bandoler'&&v.p[i].role==='Xèrif'?5:0);
     return prefer(a)-prefer(b);
    })[0];
    if(c.targets.length&&target===undefined)continue;
    return {type:'play',id:c.id,target,...(['panic','cat'].includes(kind)?(v.p[target].table.length?{zone:'table',card:v.p[target].table[0].id}:{zone:'hand'}):{})};
   }
  }
  if(v.canEnd)return {type:'end'};
  return {type:'discard',id:(h.find(c=>!['miss','beer','bang'].includes(c.k))??h.at(-1)).id};
 }
 if(game==='carcassonne'){
  if(v.phase==='place'){
   const occupied=new Set(v.board.map(t=>t.x+','+t.y));
   const candidates=v.options.map(p=>({p,score:[[0,1],[0,-1],[1,0],[-1,0]].filter(([x,y])=>occupied.has((p.x+x)+','+(p.y+y))).length+Math.random()*.95}));
   const {p}=candidates.sort((a,b)=>b.score-a.score)[0];
   return {type:'place',x:p.x,y:p.y,r:choose(p.rotations)};
  }
  const tile=s.board[v.last.x+','+v.last.y], features=v.tiles[tile.t].fs;
  const claim=v.claims.filter(i=>features[i].k!=='f'||v.remaining<12).sort((a,b)=>({m:3,c:2,r:1,f:0}[features[b].k]??0)-({m:3,c:2,r:1,f:0}[features[a].k]??0))[0];
  return {type:'claim',feature:v.stock[seat]>1||v.remaining<8?claim??null:null};
 }
 const own=Object.keys(v.board).filter(i=>v.board[i].owner===seat);
 const enemy=i=>v.map[i].neighbors.filter(t=>v.board[t].owner!==seat);
 const front=own.filter(i=>enemy(i).length);
 const strength=i=>v.board[i].troops-Math.min(...enemy(i).map(j=>v.board[j].troops),20)+enemy(i).length*.65;
 const reinforce=[...front].sort((a,b)=>strength(b)-strength(a))[0]??own[0];
 switch(v.phase){
 case 'setup':return {type:'setup',to:choose(front.length?front:own)};
 case 'defend':return {type:'defend',dice:Math.min(2,v.board[v.pending.to].troops)};
 case 'trade':
 case 'reinforce':{
  if(!v.tradeClosed&&v.hand.length>=3){
   for(let i=0;i<v.hand.length-2;i++)for(let j=i+1;j<v.hand.length-1;j++)for(let k=j+1;k<v.hand.length;k++){
    const set=[v.hand[i],v.hand[j],v.hand[k]], cards=set.map(c=>c.id);
    if(isSet(cards))return {type:'trade',cards,bonus:set.find(c=>own.includes(c.territory))?.territory??null};
   }
  }
  return v.reinforce?{type:'place',to:reinforce,count:v.reinforce}:{type:'attackPhase'};
 }
 case 'attack':{
  const viable=front.flatMap(from=>enemy(from).map(to=>{
   const a=v.board[from].troops-1,d=v.board[to].troops,edge=a-d;
   // At full dice, attack a comparable garrison; do not throw away thin borders.
   return {from,to,edge,viable:edge>=2||a>=5&&a>=d*.85};
  })).filter(m=>m.viable);
  if(!viable.length)return {type:'fortifyPhase'};
  const {from,to}=viable.sort((a,b)=>b.edge-a.edge)[0];
  return {type:'attack',from,to,dice:Math.min(3,v.board[from].troops-1)};
 }
 case 'occupy':{
  const {from,to}=v.pending, available=v.board[from].troops-1;
  return {type:'occupy',count:enemy(to).length?Math.max(0,available-(enemy(from).length?1:0)):0};
 }
 case 'fortify':{
  for(const from of own.filter(i=>!enemy(i).length&&v.board[i].troops>1)){
   const to=v.map[from].neighbors.find(i=>front.includes(i));
   if(to)return {type:'fortify',from,to,count:v.board[from].troops-1};
  }
  return {type:'end'};
 }
 }
}
