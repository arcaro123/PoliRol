// Original, decorative illustrations. No downloaded images, SVG fragment IDs or external fonts.
const ink='#36241a', steel='#93a9a7', paper='#f6dcb1', brass='#d6a554', wood='#a05e39', red='#b34c37', green='#59736b';
const p=(d,f='none',s=ink,w=1.55)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const e=(x,y,a,b,f,s=ink,w=1.5)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const box=(x,y,w,h,f,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${ink}" stroke-width="1.5"/>`;
const g=(t,parts)=>`<g transform="${t}">${parts}</g>`;
const h=(d)=>p(d,'none',ink,.65);
const star=(x,y)=>g(`translate(${x} ${y})`,p('M0-6 2-2 6 0 2 2 0 6-2 2-6 0-2-2Z',brass));
const revolver=(color=steel,grip=wood,length=0)=>p(`M31 40 36 33 49 34 55 31 ${76+length} 31 ${76+length} 40 54 41 51 47 43 47 37 61 24 61 22 56 31 43Z`,color)+p('M31 44 43 47 37 61H25L22 56Z',grip)+box(36,34,14,9,color,3)+p('M47 46Q56 54 43 55L40 53M32 37l-4-5m25 3h15')+h('m27 55 8-7m-6 11 8-9m4-13v5m4-5v5');
const rifle=(lever,stock,metal=steel)=>p('M12 56 14 46 28 44 41 37 57 37 61 33 91 33 91 37 60 39 52 43 38 44 27 51 26 55Z',stock)+p('M39 36H55L59 32H89V36L59 39 53 44H38Z',metal)+p(lever?'M42 44Q46 58 56 48L54 43':'M40 43Q47 55 53 44')+h('M16 50 31 46m-15 7 11-2m33-13 25-2m-41 4 7-1');
const hat=(color=wood)=>p('M31 35 36 20 44 18 49 23 55 19 63 21 69 36Q82 35 85 43 74 50 54 47L33 44Q16 50 17 42 21 37 31 35Z',color)+p('M32 34Q48 42 69 35L72 39Q51 46 30 39Z',ink)+h('M37 24l-3 9m26-9 4 10');
const card=(x,y,angle)=>g(`translate(${x} ${y}) rotate(${angle})`,box(-8,-11,16,22,paper,2)+p('M0-5 4 0 0 5-4 0Z',red)+h('M-6-8h2m8 16h2'));
const mug=(x,y,scale)=>g(`translate(${x} ${y}) scale(${scale})`,p('M20 5H30Q40 6 35 22 33 28 23 29V24Q32 24 31 15 31 11 23 11Z',brass)+p('M0 4H24L21 34Q12 39 3 34Z',brass)+p('M0 6Q-4 3 0-2 4-6 9-3 13-9 18-3 24-5 25 0 30 7 21 8L17 7 14 12 10 7 5 9Z','#fff2cc')+h('M6 13l1 18m4-17 1 19m6-21-1 20'));
const wheel=(x,y,r)=>e(x,y,r,r,brass)+e(x,y,r-2,r-2,paper)+p(`M${x-r+2} ${y}h${r*2-4}M${x} ${y-r+2}v${r*2-4}m-${r*.55} -${r*.45} ${r*1.1} -${r*1.1}`)+e(x,y,2,2,wood);
const arrow=(x,y,r,k)=>g(`translate(${x} ${y}) rotate(${r}) scale(${k})`,
 p('M2-1.6H52V1.6H2Z','#ad6c37',ink,1.3)+p('M1-7 11-7 20 0 11 7H1L8 0Z',red,ink,1.4)+
 p('M47-7 63 0 47 7 50 0Z',steel,ink,1.65)+p('M51 0h9','none',paper,1));
const numberSeal=(x,y,n)=>e(x,y,9,9,'#694631')+
 g(`translate(${x} ${y})`,p('M-6 0h4m-2-2v4'+(n===2?'m5-4q0-2 2-2h1q2 0 2 2 0 1-5 5h5':'m5-7h4l-2 3q4 0 2 3-1 2-4 0'),
 'none','#fff0bc',1.45));
const stagecoach=wheel(30,53,10)+wheel(67,51,13)+
 p('M18 47 24 40 27 21Q46 17 70 21L73 38 86 41 83 48Z','#ad623b')+
 p('M25 22Q46 16 70 21L71 27H24Z','#367773')+
 box(30,28,34,13,paper,2)+p('M44 28v13m8-13v13m-19-9 5 5m16-5 5 5')+
 p('M18 46h65m-5-8h8','none',ink,2)+h('M10 55h8m-5 5h11');
const strongbox=p('M18 39 30 25H75L85 37 74 47H21Z','#9dab9a',ink,2)+
 p('M18 39H74V62H18Z','#416461',ink,2)+p('M74 39 85 34V54L74 62Z','#2e4a4b',ink,2)+
 p('M25 39 36 25h6L31 39v23h-6ZM61 39 72 25h6L67 39v23h-6Z',brass)+
 box(39,44,14,11,brass,2)+e(46,49,1.5,2.1,ink,ink,1)+p('M35 32h24m-26 26h5m18 0h4','none','#c7d7ad',1.25);
const tavern=p('M25 22V15H74V22H79V64H21V22Z','#a15e39',ink,2)+
 p('M25 24H75M26 31H74M24 59H77','none','#6d432e',1.3)+
 p('M34 34Q50 22 66 34V63H34Z','#4a2d23',ink,2)+
 p('M36 40q7-4 13 0v15q-6-4-13 0Zm15 0q7-4 13 0v15q-7-4-13 0Z','#e7ad5e')+
 p('M44 42v8m12-8v8','none','#7a492e',1.1)+
 p('M20 63H80M15 66H85','none',ink,1.7)+
 p('M27 32v11m45-11v11','none',ink,1.8)+
 box(24,36,6,9,brass,2)+box(69,36,6,9,brass,2)+g('translate(38 12) scale(.34)',mug(0,0,1.6));
const market=p('M16 33H84V62H16Z','#47615b',ink,2)+
 p('M22 35H78V58H22Z','#293c3b',ink,1.7)+
 p('M20 20H80L91 36Q88 42 79 38 72 43 63 38 56 43 50 38 43 43 36 38 25 43 20 38 11 42 9 36Z','#9b4e3a',ink,2)+
 p('M28 21H40L36 38Q30 42 21 38ZM45 21H55L57 38Q50 41 43 38ZM64 21H73L80 38Q74 42 64 38Z','#f3d09a',ink,1.2)+
 box(22,46,19,15,'#af7645',1)+box(57,48,21,13,'#c38b4e',1)+
 p('M23 47l17 13m0-13L23 60m36-11 17 11m0-11L59 60','none','#654631',1.55)+
 e(46,53,3.8,4.2,red)+e(52,54,3.6,4,brass)+p('M13 63H87','none',ink,1.9);
const arts={
 bang:star(83,29)+p('M81 22l1-8m5 17 7-4m-9 10 6 6','none',red,1.8)+g('rotate(-12 48 44)',revolver())+p('M12 49h10m-9 6h6','none',red,1.4),
 miss:p('M94 23Q68 17 51 30L34 44m62-15Q74 22 61 29M90 17l-15-1','none',red,1.6)+p('M66 51 75 55 68 55 73 59 63 58 58 61 31 61 45 45Z',green)+g('rotate(-23 53 36) translate(9 9) scale(.8)',hat(green))+p('M22 49l8-6m-5 13 9-5m-8 12 9-4'),
 beer:mug(34,24,1.05)+star(23,36)+star(76,29),
 saloon:tavern,
 coach:stagecoach+numberSeal(78,20,2),
 wells:strongbox+numberSeal(78,20,3),
 panic:card(39,31,-16)+card(51,32,14)+p('M78 58 68 50 60 46 56 41 52 42 52 46 40 41Q35 41 39 46L49 52 45 55 53 61 70 63Z',paper)+p('M70 52 84 54 81 66 66 63Z',red)+h('M73 56l-2 6m5-5-2 6')+p('M26 18l7 7m-14 3 9 3m40-14-4 7','none',red,1.6),
 cat:g('translate(45 0) scale(.55)',hat(red))+card(37,44,-21)+card(49,44,3)+card(61,44,24)+p('M26 59l48-15m-38 21 48-15','none',red,1.6),
 duel:g('translate(0 11) scale(.66)',revolver(steel,wood))+g('translate(100 11) scale(-.66 .66)',revolver(brass,wood))+p('M51 18l-7 11h7l-4 10 12-14h-7l5-7z',brass),
 gatling:wheel(43,54,10)+wheel(68,54,10)+p('M40 48 48 38H59L69 49Z',wood)+p('M27 31 73 24 87 27 87 35 37 44 29 40Z',steel)+box(41,24,12,17,wood)+e(85,31,4,5,brass)+h('M54 31 80 27m-26 8 26-4m-24 8 24-5m-56 2-7 2'),
 indians:p('M13 42 30 35M14 56l16-6M23 63l12-5M60 26l12-5','none','#8f6842',1.7)+
  arrow(16,36,-22,.91)+arrow(18,53,-22,1.13)+arrow(27,65,-22,.93),
 store:market,
 barrel:p('M30 25Q24 42 30 59Q48 69 68 59 75 42 68 25Z',wood)+e(49,26,20,7,brass)+p('M27 33Q50 40 71 33L72 38Q48 45 26 38ZM26 51Q49 59 72 51L70 57Q49 65 28 57Z',steel)+h('M35 29l4 4m5-7 7 5m5-5 7 4m-25 13 2 11m6-10v12m12-13-1 11m8-14-2 12'),
 dynamite:g('rotate(-16 50 45)',box(26,35,48,9,red,4)+box(25,45,48,9,red,4)+box(26,55,48,7,red,3)+box(43,34,12,30,brass,2)+p('M72 38Q86 39 82 24','none',ink,2))+star(77,14)+p('M88 17l6-3m-9 7 4 4','none',red,1.7),
 jail:box(31,24,42,38,wood)+box(36,28,32,31,steel)+p('M43 29v29m8-29v29m8-29v29M36 33h32m-32 19h32','none',ink,2)+p('M25 64h52m-51-4h4m43-4h6m-1-8h4m-60 2h7m43-15h6')+star(18,30),
 mustang:p('M29 56 33 46 26 37 32 31 39 38 47 39 57 23 60 14 64 22 69 17 70 24 77 30 77 36 68 40 62 35 55 46 53 53 61 63 57 65 47 55 44 49 36 49 35 62 29 64Z',wood)+p('M33 40Q22 38 19 51 14 57 10 54 11 63 21 59L31 49M58 25Q51 26 47 36L55 34 61 23Z',ink)+h('M63 27l2 6m6 0h2m-29 12 6-4m-24 19H17m55-6h14'),
 scope:e(50,42,23,23,green)+e(50,42,18,18,paper)+e(50,42,11,11,'none',steel,1.2)+p('M50 20v17m0 10v17M28 42h17m10 0h17','none',ink,2)+e(50,42,2,2,red)+h('M17 33h10m-9 17h10m44-20h9m-9 22h12'),
 volcanic:g('rotate(-10 48 44)',revolver(brass,wood,-5))+h('M15 31l9 3m-7-8 8 5'),
 schofield:g('rotate(-9 48 44)',revolver(steel,green,5))+h('M57 39l18-3m-17 7 20-3'),
 remington:g('rotate(-14 48 44)',revolver(brass,red,10))+h('M58 42l22-6m-18 9 19-5'),
 carabine:g('rotate(-10 50 44)',rifle(false,red,steel))+h('M21 36l7 1m-13-5 10 2'),
 winchester:g('rotate(-14 50 44)',rifle(true,wood,brass))+h('M15 35l12 1m-15-5h11')
};
const roster=Object.freeze(Object.keys(arts));
export {roster as cardArtKinds};

export function cardArt(kind) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 100 78');
  svg.setAttribute('width','100');
  svg.setAttribute('height','78');
  svg.setAttribute('role','presentation');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('focusable','false');
  svg.classList.add('bang-card-art');
  const subject=Object.prototype.hasOwnProperty.call(arts,kind)?arts[kind]:card(50,39,0);
  svg.innerHTML=`<g stroke-linecap="round" stroke-linejoin="round"><path fill="#efd4a3" d="M4 13 15 5H85l11 8v52l-11 8H15L4 65Z"/><path fill="none" stroke="#997746" stroke-width=".8" d="M7 15l10-7h66l10 7v48l-10 7H17L7 63Z"/><path fill="none" stroke="#b09058" stroke-width=".75" opacity=".66" d="M16 22l8-8h8m36 0h8l8 8M15 58l7 6h9m38 0h9l7-6M13 18v7m74-7v7M13 59v-7m74 7v-7"/><path fill="none" stroke="#b89459" stroke-width=".65" opacity=".66" d="M22 60h56m-53 3h48m-44 3h42"/>${subject}</g>`;
  return svg;
}
