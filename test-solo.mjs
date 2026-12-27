import {actor, nextMove, finished} from './games/solo/opponents.mjs';
import './illa-prohibida/engine.js';
import './selva-prohibida/engine.js';
import './games/solo/expedition.js';
import assert from 'node:assert/strict';
for(const game of ['bang','carcassonne','risk']){
 const {default:E}=await import('./games/solo/'+game+'-engine.mjs');
 let wins=0,moves=0;
 for(let n=0;n<12;n++){
  let s=E.create(Array.from({length:E.min+n%(E.max-E.min+1)},(_,i)=>'Bot '+i));
  for(let i=0;i<1300&&!finished(game,s);i++){
   const seat=actor(game,s);
   const action=nextMove(game,E,s,seat);
   assert.ok(action);
   try{s=E.act(s,seat,action)}catch(e){console.error(game,s.phase,action);throw e}
   moves++;
  }
  wins+=Number(finished(game,s));
 }
 console.log(game,{games:12,wins,moves});
}
for(const [g,E] of [['island',globalThis.Island],['jungle',globalThis.Jungle]]){
 let wins=0,ended=0,moves=0;
 for(let n=0;n<24;n++){
  let size=2+n%(g==='island'?3:4),roles=ExpeditionBots.fill(n%6,size,6);
  let seed=n+39829;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const s=g==='island'?E.create(size,0,rng,roles):E.create(roles,0,rng);
  for(let i=0;i<700&&s.status==='playing';i++){
   if(!ExpeditionBots[g](E,s)){console.log(g,s.turn,s.round,s.phase,s.actions,s.rescue,s.players,s.log.slice(0,5));throw Error('stuck')}
   moves++;
  }
  wins+=Number(s.status==='won');ended+=Number(s.status!=='playing');
 }
 console.log(g,{games:24,wins,ended,moves});
}
