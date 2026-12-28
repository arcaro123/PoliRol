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

export function characterPicker({onChange}={}){
 const make=(tag,text,cl)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cl)e.className=cl;return e};
 const panel=make('div','','bang-character-picker');
 const label=make('label','Personatge');
 const select=make('select');select.name='bang-character';
 const description=make('p','','bang-character-ability');
 const items=new Map();
 for(const key of ['',...Object.keys(chars)]){
  const option=make('option',characterName(key));option.value=key;items.set(key,option);select.append(option);
 }
 const note=make('p','El rol secret s’assigna a l’atzar. El xèrif té una vida extra.','bang-character-rule');
 label.append(select);panel.append(label,description,note);
 const describe=()=>{
  const entry=chars[select.value];
  description.textContent=entry?entry[1]+' vides · '+entry[2]:'El joc triarà un personatge lliure.';
 };
 select.addEventListener('change',()=>{describe();onChange?.(select.value||null)});
 function sync(value,taken=[],disabled=false){
  const unavailable=new Set(taken);
  for(const [key,option] of items){
   const busy=unavailable.has(key)&&key!==value;
   option.disabled=busy;option.textContent=characterName(key)+(busy?' (ocupat)':'');
  }
  select.value=items.has(value)?value:'';
  select.disabled=disabled;describe();
 }
 sync('');
 return {panel,select,sync};
}
