const bang=document.body.dataset.game==='bang';
const carcassonne=document.body.dataset.game==='carcassonne';
const params=new URLSearchParams(location.search);
if(params.get('bots')==='1'&&!params.has('grup')&&!params.has('sala')){
 await import('./solo/play.mjs?v='+(bang?'10':carcassonne?'5':'3'));
}else{
 await import('./rooms.js?v='+(bang?'14':carcassonne?'9':'7'));
}
