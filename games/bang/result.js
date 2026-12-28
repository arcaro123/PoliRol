const outcomes={
 law:{title:'Guanya el bàndol del xèrif',badge:'✯',roles:['Xèrif','Ajudant']},
 outlaw:{title:'Guanyen els bandolers',badge:'◆',roles:['Bandoler']},
 renegade:{title:'Guanya el renegat',badge:'♠',roles:['Renegat']}
};
const signs={'Xèrif':'✯','Ajudant':'✦','Bandoler':'◆','Renegat':'♠'};

export function resultSummary(view,seat){
 const outcome=Object.hasOwn(outcomes,view.winner)?outcomes[view.winner]:null;
 if(!outcome)return null;
 const roster=view.p.map(person=>({
  ...person, own:person.seat===seat, mark:signs[person.role]??'?',
  won:outcome.roles.includes(person.role)
 }));
 return {...outcome,winners:roster.filter(person=>person.won),others:roster.filter(person=>!person.won),
  personal:roster.find(person=>person.own)?.won};
}

export function buildResult(view,seat,{E,B,portrait}){
 const summary=resultSummary(view,seat);
 if(!summary)return null;
 const panel=E('dialog','','bang-result');
 panel.dataset.outcome=view.winner;
 panel.setAttribute('aria-labelledby','bang-result-title');
 const inner=E('div','','bang-result-sheet');
 const header=E('header','','bang-result-header');
 const stamp=E('span',summary.badge,'bang-result-stamp');
 stamp.setAttribute('aria-hidden','true');
 const headline=E('div','','bang-result-headline');
 const verdict=summary.personal===undefined?'Partida acabada':summary.personal?'Victòria':'Derrota';
 const title=E('h2',summary.title);title.id='bang-result-title';title.tabIndex=-1;title.autofocus=true;
 headline.append(E('p',verdict,'bang-result-verdict'),title,E('p','Torn '+view.turnNumber+' · '+view.p.length+' participants','bang-result-meta'));
 header.append(stamp,headline);inner.append(header);
 for(const [label,people,style] of [
  ['Bàndol guanyador',summary.winners,'bang-result-winning'],
  ['Altres participants',summary.others,'bang-result-others']
 ]){
  if(!people.length)continue;
  const section=E('section','','bang-result-section '+style);
  const group=E('ul','','bang-result-roster');
  section.append(E('h3',label),group);
  for(const person of people){
   const item=E('li','','bang-result-person');
   if(person.own)item.classList.add('bang-result-own');
   const pic=E('span','','bang-result-portrait');pic.append(portrait(person.character,person.dead));
   const bio=E('div','','bang-result-bio');
   const name=E('strong',person.name+(person.own?' · Tu':''));
   const role=E('span','','bang-result-role');
   const mark=E('span',person.mark);mark.setAttribute('aria-hidden','true');
   role.append(mark,E('span',person.role??'Rol desconegut'));
   const status=person.dead?'Eliminat':'En peu';
   bio.append(name,role,E('span',person.character+' · '+status,'bang-result-character'));
   item.append(pic,bio);group.append(item);
  }
  inner.append(section);
 }
 const footer=E('footer','','bang-result-actions');
 const close=B('Torna a la taula',()=>panel.close(),'bang-primary');
 footer.append(close);inner.append(footer);panel.append(inner);
 const reopen=B('Veure el resultat',()=>{if(!panel.open)panel.showModal()},'bang-primary bang-result-reopen');
 panel.addEventListener('close',()=>reopen.focus({preventScroll:true}));
 return {panel,reopen};
}
