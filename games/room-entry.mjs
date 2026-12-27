const params=new URLSearchParams(location.search);
if(params.get('bots')==='1'&&!params.has('grup')&&!params.has('sala')){
 await import('./solo/play.mjs');
}else{
 await import('./rooms.js?v=5');
}
