// Playable character catalog. Character and secret role are separate.
export const chars=Object.freeze({
 bart:['Bart Cassidy',4,'Roba una carta per cada vida perduda.'],jack:['Black Jack',4,'Si la segona carta que robes a l’inici és vermella, en robes una més.'],
 janet:['Calamity Janet',4,'Pots fer servir Bang! com a Fallat!, o a l’inrevés.'],gringo:['El Gringo',4,'Roba una carta a qui et faci perdre una vida.'],
 jesse:['Jesse Jones',4,'Pots robar la primera carta del torn a un rival.'],jour:['Jourdonnais',4,'Una prova de Barril extra contra Bang! i Gatling.'],
 kit:['Kit Carlson',4,'Tria dues de les tres cartes de dalt de la pila.'],lucky:['Lucky Duke',4,'En cada prova es revelen dues cartes; s’aplica la que et beneficia.'],
 paul:['Paul Regret',4,'Els rivals et veuen una posició més lluny.'],pedro:['Pedro Ramirez',4,'Pots agafar la primera carta del torn dels descarts.'],
 rose:['Rose Doolan',4,'Veus els rivals una posició més a prop.'],sid:['Sid Ketchum',4,'Descarta dues cartes per recuperar una vida.'],
 slab:['Slab the Killer',4,'Calen dues defenses contra els teus Bang!.'],suzy:['Suzy Lafayette',4,'Quan et quedes sense cartes, en robes una.'],
 sam:['Vulture Sam',4,'Recupera les cartes dels personatges eliminats.'],willy:['Willy the Kid',4,'Pots jugar diversos Bang! per torn.']
});

export function characterName(key){return Object.hasOwn(chars,key)?chars[key][0]:'A l’atzar'}

// Keep the offered cards stable; only fill openings from unavailable picks.
export function makeCharacterOffer(previous=[],taken=[],random=Math.random){
 const blocked=new Set(taken);
 const keys=[...new Set(previous)].filter(k=>Object.hasOwn(chars,k)&&!blocked.has(k)).slice(0,3);
 const bag=Object.keys(chars).filter(k=>!blocked.has(k)&&!keys.includes(k));
 while(keys.length<3&&bag.length)keys.push(bag.splice(Math.floor(random()*bag.length),1)[0]);
 return keys;
}

export function characterPicker({onChange}={}){
 const make=(tag,text,cl)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cl)e.className=cl;return e};
 const panel=make('fieldset','','bang-character-picker');
 const legend=make('legend','Tria 1 de 3 personatges');
 const cards=make('div','','bang-character-offer');
 const note=make('p','Tots tenen 4 vides base. El rol secret és aleatori i el xèrif té una vida extra.','bang-character-rule');
 panel.append(legend,cards,note);
 let current=null,shown=[],buttons=new Map();
 function sync(value,options,disabled=false){
  const next=[...new Set(options)].filter(k=>Object.hasOwn(chars,k)).slice(0,3);
  current=next.includes(value)?value:null;
  if(next.join(',')!==shown.join(',')){
   shown=next;buttons=new Map();
   for(const key of shown){
    const [name,hp,ability]=chars[key];
    const b=make('button','','bang-character-option');
    b.type='button';b.dataset.character=key;
    b.append(make('strong',name),make('span','♥ '+hp+' vides','bang-character-life'),make('span',ability,'bang-character-ability'));
    b.addEventListener('click',()=>{sync(key,shown);onChange?.(key)});
    buttons.set(key,b);
   }
   cards.replaceChildren(...buttons.values());
  }
  for(const [key,button] of buttons)button.setAttribute('aria-pressed',String(key===current));
  panel.disabled=disabled;
 }
 return {panel,sync,get value(){return current},get options(){return [...shown]}};
}
