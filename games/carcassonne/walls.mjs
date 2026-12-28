const corners=[[0,0],[100,0],[100,100],[0,100]];
const rotate=([x,y],r)=>r===0?[x,y]:r===1?[100-y,x]:r===2?[100-x,100-y]:[y,100-x];
const side=(p,n)=>p.map(v=>rotate(v,n));
const next=i=>(i+1)%4;

export function cityShape(ports){
 const open=new Set(ports);
 if(ports.length===1){
  const n=ports[0];
  const wall=side([[100,0],[85,13],[71,27],[29,27],[15,13],[0,0]],n);
  return {area:[wall.at(-1),...wall.slice(0,-1)],walls:[wall]};
 }
 const cornerStart=ports.length===2?ports.find(n=>open.has(next(n))):undefined;
 if(cornerStart!==undefined){
  const wall=side([[100,100],[82,81],[73,60],[55,42],[30,30],[14,16],[0,0]],cornerStart);
  return {area:[wall.at(-1),corners[next(cornerStart)],...wall.slice(0,-1)],walls:[wall]};
 }
 const walls=[],area=[];
 for(let n=0;n<4;n++){
  const start=corners[n],end=corners[next(n)];
  area.push(start);
  // Only an edge not occupied by this city gets a curtain wall.
  if(!open.has(n)){
   const inner=side([[18,16],[35,34],[65,34],[82,16]],n);
   walls.push([start,...inner,end]);area.push(...inner);
  }
 }
 return {area,walls};
}
