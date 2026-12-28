import {actor,finished,nextMove} from './opponents.mjs';
const $=id=>document.getElementById(id);
const game=document.body.dataset.game;
const uiVersion=game==='bang'?'11':game==='carcassonne'?'3':'2';
const status=$('room-status'),board=$('game-board'),stage=$('game-stage');
const form=$('lobby-form'),capacity=$('capacity'),name=$('player-name');
const setText=(id,text)=>{$(id).textContent=text};
const messages={playing:'És el teu torn.',waiting:'Els bots estan jugant…',done:'Partida acabada. Pots començar-ne una altra.'};
let match,timer,epoch=0,characterPicker=null,newCharacterOffer=null;
try{
 const [{default:E},{render}]=await Promise.all([import('./'+game+'-engine.mjs'+(game==='bang'?'?v=2':'')),import('../'+game+'/ui.js?v='+uiVersion)]);
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='../games/'+game+'/styles.css?v='+uiVersion;document.head.append(sheet);
 try{name.value=localStorage.getItem('polirol.nickname.v1')||''}catch{}
 name.required=false;name.placeholder='Tu';
 if(game==='bang'){
  const catalog=await import('../bang/characters.mjs?v=2');
  characterPicker=catalog.characterPicker({onChange:()=>{$('create-room').disabled=false}});
  newCharacterOffer=()=>{characterPicker.sync(null,catalog.makeCharacterOffer());$('create-room').disabled=true};
  newCharacterOffer();
  const choice=characterPicker.panel;
  capacity.closest('label').after(choice);
 }
 document.querySelector('.pr-options .pr-kicker').textContent='Partida en solitari';
 document.querySelector('.pr-options h2').textContent='Juga amb bots';
 document.querySelector('.pr-facts li:nth-child(2)').textContent='Amb bots';
 const capLabel=form.querySelector('label[for="capacity"]');
 if(capLabel.firstChild.nodeType===Node.TEXT_NODE)capLabel.firstChild.textContent='Nombre de rivals';
 for(const option of capacity.options){const n=Number(option.value)-1;option.textContent=n+' '+(n===1?'bot':'bots')}
 capacity.value=String({bang:5,carcassonne:2,risk:3}[game]);
 const start=$('create-room');start.textContent='Comença la partida';
 for(const el of [form.querySelector('hr'),form.querySelector('label[for="room-code"]'),$('join-room'),$('online-notes')])if(el)el.hidden=true;
 const about=document.createElement('p');about.className='pr-help';about.textContent='Jugues en aquest dispositiu, sense sala. La partida no es desa si tanques la pàgina.';form.append(about);
 const button=document.createElement('button');button.type='button';button.textContent='Canvia la partida';
 const heading=$('game-heading');heading.after(button);
 button.onclick=()=>{
  if(match&&!finished(game,match)&&!confirm('Vols deixar aquesta partida amb bots?'))return;
  clearTimeout(timer);epoch++;match=null;render(board,null,{seat:0,send:()=>{}});board.replaceChildren();stage.hidden=true;$('lobby').hidden=false;
  status.removeAttribute('data-repeated-turn');status.textContent='Tria els rivals i comença la partida.';
  newCharacterOffer?.();(characterPicker?.panel.querySelector('button')??start).focus();
 };
 function botError(e){refresh('El bot no ha pogut completar la jugada. Pots començar una partida nova.');console.error(e)}
 function refresh(override){
  clearTimeout(timer);
  const end=finished(game,match),seat=actor(game,match),version=epoch;
  render(board,E.view(match,0),{seat:0,send:action=>{
   if(version!==epoch||!match||finished(game,match)||actor(game,match)!==0)return;
   try{match=E.act(match,0,action);epoch++;refresh()}catch(e){status.removeAttribute('data-repeated-turn');status.textContent=e.message}
  }});
  status.toggleAttribute('data-repeated-turn',game==='bang'&&!override);
  status.textContent=override||(end?messages.done:seat===0?messages.playing:messages.waiting);
  if(!end&&seat!==0&&!override){
   try{
    // BANG! leaves time to read each card and response. Quiet hand-offs need less time.
    const queued=game==='bang'?nextMove(game,E,match,seat):null;
    const delay=queued?(['end','pass'].includes(queued.type)?850:3000):game==='risk'&&match.phase==='setup'?200:420;
    timer=setTimeout(()=>{
     if(version!==epoch||!match)return;
     try{
      // Risk starts with many individual troop placements. Group uninterrupted bot placements.
      do{
       const bot=actor(game,match);
       match=E.act(match,bot,queued??nextMove(game,E,match,bot));
      }while(game==='risk'&&match.phase==='setup'&&actor(game,match)!==0);
      epoch++;refresh();
     }catch(e){botError(e)}
    },delay);
   }catch(e){botError(e)}
  }
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(characterPicker&&!characterPicker.value)return;
  const count=Number(capacity.value);
  const playerName=name.value.trim()||'Tu';
  match=E.create([playerName,...Array.from({length:count-1},(_,i)=>'Bot '+(i+1))],characterPicker?{characters:[characterPicker.value]}:undefined);
  epoch++;status.classList.remove('is-error');
  $('lobby').hidden=true;stage.hidden=false;refresh();heading.focus();
 });
 status.textContent='Tria els rivals i comença la partida.';
 window.addEventListener('pagehide',()=>clearTimeout(timer));
 window.addEventListener('pageshow',e=>{if(e.persisted&&match)refresh()});
}catch(e){
 status.textContent='No s’ha pogut carregar la partida amb bots. Recarrega la pàgina.';
 status.classList.add('is-error');
 form.addEventListener('submit',event=>event.preventDefault());
 console.error(e);
}
