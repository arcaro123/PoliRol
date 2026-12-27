(function(root){
 'use strict';
 const best=(xs,score)=>xs.reduce((a,b)=>a===undefined||score(b)>score(a)?b:a,undefined);
 const count=(xs,v)=>xs.filter(x=>x===v).length;
 const path=(start,goals,next)=>{
  if(!goals.size||goals.has(start))return undefined;
  const seen=new Set([start]),todo=next(start).map(id=>[id,id]);
  for(let i=0;i<todo.length;i++){
   const [id,step]=todo[i];if(seen.has(id))continue;
   if(goals.has(id))return step;
   seen.add(id);for(const n of next(id))if(!seen.has(n))todo.push([n,step]);
  }
 };
 function island(I,s){
  if(s.rescue.length){
   const seat=s.rescue[0];
   const id=best(I.rescueTargets(s,seat),id=>id===0?10:-I.tile(s,id).state);
   const ok=id!==undefined&&I.rescue(s,seat,id);if(ok)I.advance(s);return ok;
  }
  const i=s.players.findIndex(p=>p.hand.length>5);
  if(i>=0){
   const h=s.players[i].hand;
   const index=best(h.map((_,j)=>j),j=>s.found.includes(h[j])?10:h[j]==='Sacs'?1:h[j]==='Helicòpter'?-4:-count(h,h[j]));
   const ok=I.discard(s,i,index);I.advance(s);return ok;
  }
  const p=I.player(s),t=I.tile(s,p.pos);
  if(I.escape(s))return true;
  if(s.actions&&I.act(s,'collect'))return true;
  const critical=t=>t.id===0||Boolean(t.treasure&&!s.found.includes(t.treasure)&&s.tiles.filter(z=>z.state<2&&z.treasure===t.treasure).length===1);
  const rescue=best(s.tiles.filter(t=>t.state===1&&critical(t)),t=>t.id===0?3:2);
  if(rescue&&p.hand.includes('Sacs')&&I.special(s,s.turn,'Sacs',rescue.id))return true;
  const shore=best([t,...I.neighbors(s,p.pos,p.role===0)].filter(t=>t.state===1),t=>Number(critical(t))*10+Number(s.players.some(q=>q.pos===t.id)));
  if(shore&&(s.engineerBonus||s.actions>=2||s.actions&&critical(shore))&&I.act(s,'shore',shore.id))return true;
  if(s.actions){
   for(const c of I.treasures){
    if(s.found.includes(c)||!p.hand.includes(c)||count(p.hand,c)>=4)continue;
    const target=s.players.findIndex((q,i)=>i!==s.turn&&count(q.hand,c)>=count(p.hand,c)&&(p.role===3||p.pos===q.pos));
    if(target>=0&&I.act(s,'give',target,c))return true;
   }
   const goals=new Set(s.found.length===4?[0]:s.tiles.filter(t=>t.state<2&&t.treasure&&!s.found.includes(t.treasure)&&count(p.hand,t.treasure)>=4).map(t=>t.id));
   if(!goals.size){
    const partner=best(s.players.filter(q=>q!==p),q=>Math.max(...I.treasures.map(c=>
     s.found.includes(c)?0:count(p.hand,c)&&count(q.hand,c)?count(p.hand,c)+count(q.hand,c):0)));
    if(partner&&partner.pos!==p.pos&&I.treasures.some(c=>!s.found.includes(c)&&count(p.hand,c)>0&&count(partner.hand,c)>=count(p.hand,c)))goals.add(partner.pos);
   }
   if(!goals.size)for(const t of s.tiles)if(t.state===1)goals.add(t.id);
   if(p.role===2&&!s.flown&&goals.size&&!goals.has(p.pos)&&I.act(s,'fly',best([...goals],id=>Number(critical(I.tile(s,id)))*10-I.tile(s,id).state)))return true;
   if(s.found.length===4&&p.pos!==0&&p.hand.includes('Helicòpter')&&s.players.some(q=>q!==p&&q.hand.includes('Helicòpter'))&&I.special(s,s.turn,'Helicòpter',0))return true;
   const step=path(p.pos,goals,pos=>I.moveTargets(s,{...p,pos}));
   if(step!==undefined&&I.act(s,'move',step))return true;
  }
  return I.end(s);
 }
 function jungle(J,s){
  if(s.rescue.length){
   const id=best(J.rescueTargets(s),id=>-J.tile(s,id).adults);
   return id!==undefined&&J.rescue(s,id);
  }
  const p=J.current(s),here=J.tile(s,p.tile),live=s.tiles.filter(t=>!t.gone);
  if(J.canEscape(s,p.tile))return J.act(s,'escape');
  for(const [i,c] of p.gear.entries()){
   if(c==='Bateria'&&s.actions<=2&&J.use(s,i))return true;
   if(c==='Escut'&&p.hp<p.max&&J.use(s,i))return true;
   if(c==='Repel·lent'&&here.adults+here.young+here.eggs>=2&&J.use(s,i,here.id))return true;
   if(c==='Farmaciola'){
    const target=J.gearTargets(s,s.turn,i).find(j=>s.players[j].hp<=1);
    if(target!==undefined&&J.use(s,i,target))return true;
   }
   if(c==='Tallador'&&here.web&&J.use(s,i,here.id))return true;
  }
  if(!s.actions)return J.end(s);
  if(p.role===5){
   const target=s.players.findIndex(q=>q.tile===p.tile&&q.hp<q.max);
   if(target>=0&&J.act(s,'heal',target))return true;
  }
  if(here.young||here.adults)if(p.role===3&&J.act(s,'clear',null,'aliens'))return true;
  for(const hazard of ['adults','young','eggs','web'])if(here[hazard]&&J.act(s,'clear',null,hazard))return true;
  if(J.targets(s,'explore').length)return J.act(s,'explore',here.id);
  const portals=live.filter(t=>J.power(s,t.id));
  const unknown=live.filter(t=>!t.open);
  const goals=portals.length?portals:unknown;
  const distance=(a,b)=>Math.abs(a.pos%J.W-b.pos%J.W)+Math.abs(Math.floor(a.pos/J.W)-Math.floor(b.pos/J.W));
  const dst=t=>Math.min(...goals.map(q=>distance(t,q)),20);
  if(portals.some(t=>t.id===here.id))return J.end(s);
  const stop=best(J.targets(s,'move'),id=>{const t=J.tile(s,id);return -dst(t)*5-t.adults*3+Number(!t.open)});
  if(stop!==undefined&&dst(J.tile(s,stop))<dst(here)&&J.act(s,'move',stop))return true;
  const slide=J.targets(s,'slide').flatMap(id=>J.slideTargets(s,id).map(pos=>({id,pos})));
  const gap=()=>Math.min(...live.filter(t=>t.open&&t.type==='portal').map(t=>live.filter(c=>c.open&&c.type==='crystal').reduce((n,c)=>n+Math.max(0,distance(t,c)-1),0)),50);
  let move=null,g=gap();
  for(const m of slide){
   const t=J.tile(s,m.id),old=t.pos;t.pos=m.pos;const d=J.connected(s)?gap():Infinity;t.pos=old;
   if(d<g){move=m;g=d}
  }
  if(move&&J.act(s,'slide',move.id,move.pos))return true;
  const web=J.webEdges(s,here.id)[0];
  if(web&&J.act(s,'clear',web.id,'web'))return true;
  return J.end(s);
 }
 function fill(first,n,total){
  if(!Number.isInteger(first)||first<0||first>=total)throw Error('Tria un explorador.');
  const other=Array.from({length:total},(_,i)=>i).filter(i=>i!==first);
  for(let i=other.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[other[i],other[j]]=[other[j],other[i]]}
  return [first,...other.slice(0,n-1)];
 }
 root.ExpeditionBots={island,jungle,fill};
})(globalThis);
