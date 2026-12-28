// Display-only: find features closed by the newly placed tile. The engine
// remains authoritative for scoring; an unclaimed feature can close too.
const D=[[0,-1],[1,0],[0,1],[-1,0]];
const key=(x,y)=>x+','+y;
const rot=n=>((n%4)+4)%4;

export function completedBy(board,tiles,last){
 if(!last)return [];
 const map=new Map(board.map(p=>[key(p.x,p.y),p]));
 const get=(x,y)=>map.get(key(x,y));
 const start=get(last.x,last.y);
 if(!start)return [];
 const done=[],seen=new Set();
 for(const [i,f] of tiles[start.t].fs.entries()){
  if(f.k!=='c'&&f.k!=='r')continue;
  const queue=[[start,i]],parts=[];
  let closed=true;
  for(let j=0;j<queue.length;j++){
   const [p,index]=queue[j],id=key(p.x,p.y)+'/'+index;
   if(seen.has(id))continue;
   seen.add(id);parts.push({x:p.x,y:p.y,i:index});
   for(const port of tiles[p.t].fs[index].p){
    const d=rot(port+p.r),[dx,dy]=D[d],n=get(p.x+dx,p.y+dy);
    if(!n){closed=false;continue}
    const incoming=rot(d+2-n.r);
    const next=tiles[n.t].fs.findIndex(g=>g.k===f.k&&g.p.includes(incoming));
    if(next<0){closed=false;continue}
    queue.push([n,next]);
   }
  }
  if(closed&&parts.length)done.push({kind:f.k,parts});
 }
 for(let x=last.x-1;x<=last.x+1;x++)for(let y=last.y-1;y<=last.y+1;y++){
  const p=get(x,y),i=p?tiles[p.t].fs.findIndex(f=>f.k==='m'):-1;
  if(i<0)continue;
  let closed=true;
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(!get(x+dx,y+dy))closed=false;
  if(closed)done.push({kind:'m',parts:[{x,y,i}]});
 }
 return done;
}
