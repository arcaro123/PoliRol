const params=new URLSearchParams(location.search);
if(params.get('bots')==='1'&&!params.has('grup')&&!params.has('sala')){
 await import('./solo/play.mjs?v=3');
}else{
 await import('./rooms.js?v=7');
}
