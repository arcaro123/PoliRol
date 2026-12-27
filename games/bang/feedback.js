// The feed contains only public log entries; no hidden cards or roles are used.
const cardNames={
 'Bang!':'bang','Fallat!':'miss','Cervesa':'beer','Saloon':'saloon','Diligència':'coach',
 'Wells Fargo':'wells','Pànic!':'panic','Cat Balou':'cat','Duel':'duel','Gatling':'gatling',
 'Indis!':'indians','Magatzem':'store','Barril':'barrel','Dinamita':'dynamite','Presó':'jail',
 'Mustang':'mustang','Mira':'scope','Volcanic':'volcanic','Schofield':'schofield',
 'Remington':'remington','Rev. Carabine':'carabine','Winchester':'winchester'
};
export function publicEvent(line,players){
 // Longer names first, so a player called "Jo juga ..." isn't mistaken for "Jo".
 const person=[...players].sort((a,b)=>b.name.length-a.name.length).find(p=>line.startsWith(p.name+' '));
 const action=person?line.slice(person.name.length+1):line;
 const play=/^(?:juga |es defensa amb |descarta |tria )(.+?)(?: sobre | al magatzem\.|\.$)/u.exec(action);
 const kind=(play&&Object.hasOwn(cardNames,play[1])?cardNames[play[1]]:null)
  ?? (/^(?:respon al duel)/u.test(action)?'duel':null)
  ?? (/^(?:La dinamita |revela .* · dinamita)/iu.test(action)?'dynamite':null)
  ?? (/^revela .* · barril/iu.test(action)?'barrel':null)
  ?? (/^revela .* · presó/iu.test(action)?'jail':null)
  ?? (/recupera una vida amb cervesa\.$/u.test(action)?'beer':null);
 return {text:line.replace(/([!?])\.$/u,'$1'),kind,seat:person?.seat, tone:/^(?:perd (?:\d|el torn)|queda fora)/u.test(action)?'danger':/^es defensa|^recupera/u.test(action)?'good':'normal'};
}
export function newPublicLines(previous,current){
 if(!previous||!current.length)return [];
 for(let n=Math.min(previous.length,current.length);n>0;n--){
  if(previous.slice(-n).every((line,i)=>line===current[i]))return current.slice(n);
 }
 return current.slice(-5);
}
export function nextStep(v,seat){
 const q=v.waiting, who=i=>v.p[i]?.name??'—';
 if(v.winner)return {title:'Partida acabada',detail:'Consulta el resultat.'};
 if(q){
  if(q.to!==seat)return {title:who(q.to)+' ha d’actuar',detail:
    q.kind==='attack'?({bang:'Bang!',gatling:'Gatling',indians:'Indis!'}[q.attack]??'Atac')+' de '+who(q.from)
    :q.kind==='duel'?'Duel':q.kind==='dying'?'A punt de quedar fora de joc':q.kind==='store'?'Tria una carta del magatzem':'Està robant cartes'};
  const response=v.hand.some(c=>c.canRespond);
  const card=q.attack==='indians'||q.kind==='duel'?'Bang!':'Fallat!';
  const prefix=q.kind==='attack'||q.kind==='duel'?who(q.from)+' · ':'';
  if(q.kind==='attack'||q.kind==='duel'){
   const tips=response?('Juga '+card+(q.needed>1?' · en calen '+q.needed:'')):'No tens '+card;
   return {title:q.kind==='duel'?'Respon al duel':'Defensa’t ara',detail:prefix+tips+(q.barrels?' o prova el barril':!response?' · cedeix al panell':''),yours:true};
  }
  if(q.kind==='dying')return {title:'Et pots salvar?',detail:response?'Juga Cervesa':v.canSid?'Fes servir l’habilitat per recuperar vida':'Accepta l’eliminació',yours:true};
  if(q.kind==='store')return {title:'Tria una carta',detail:'Agafa’n una de l’oferta del magatzem.',yours:true};
  if(q.kind==='kit')return {title:'Tria quina carta tornes',detail:'Et quedaràs les altres dues.',yours:true};
  return {title:'Tria d’on robes',detail:'Tens les opcions al panell d’accions.',yours:true};
 }
 if(v.inTurn){
  const n=v.hand.length-(v.p[seat]?.hp??0);
  return {title:'És el teu torn',detail:v.canEnd?'Juga una carta ressaltada o acaba el torn.':n>0?'Juga o descarta '+n+(n===1?' carta.':' cartes.'):'Tria una carta ressaltada.',yours:true};
 }
 return {title:'Torn de '+who(v.turn),detail:v.p[seat]?.dead?'Segueixes la partida com a espectador.':'Espera que el rival acabi.'};
}
