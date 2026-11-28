/* 공용: 도안, 무늬, 채우기, 그림 합치기, 3D 모델 도안 만들기 */
/* 그림 크기: 1000 x 750 */
const W=1000,H=750;
const $=s=>document.querySelector(s);
const E=(cx,cy,rx,ry)=>`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
const C=(cx,cy,r)=>E(cx,cy,r,r);
const mir=d=>d.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g,(m,x,_,y)=>`${1000-x} ${y}`);

/* 도안: shapes = 실루엣(칠할 수 있는 몸), lines = 안쪽 선, dots = 까만 점 */
const wingU='M490 330C380 120 130 110 150 280C160 380 330 410 490 385Z';
const wingL='M490 400C330 400 200 470 260 590C310 680 440 610 490 460Z';
const TPL=[
 {id:'fish',name:'물고기',kind:0,w:3.6,foot:0,
  shapes:['M335 375L130 215Q175 375 130 535Z','M450 228Q540 85 690 236Z','M500 520Q565 625 645 526Z',E(560,375,262,172)],
  lines:['M660 250Q620 375 660 500','M520 215Q480 375 520 535','M400 245Q370 375 400 505','M810 398Q792 418 768 410'],
  dots:[C(722,330,13)],rings:[C(722,330,30)]},
 {id:'bfly',name:'나비',kind:1,w:3.4,foot:0,
  shapes:['M 426 375 C 395 270 275 180 170 172 C 95 168 65 225 89 292 C 116 369 155 420 215 442 C 290 465 395 442 452 412 Z','M 574 375 C 605 270 725 180 830 172 C 905 168 935 225 911 292 C 884 369 845 420 785 442 C 710 465 605 442 548 412 Z','M 436 442 C 380 442 252 465 215 525 C 185 578 215 645 275 657 C 350 672 410 600 431 543 L 425 495 Z','M 564 442 C 620 442 748 465 785 525 C 815 578 785 645 725 657 C 650 672 590 600 569 543 L 575 495 Z',E(500,502,75,117),E(500,318,93,93),E(416,96,20,20),E(584,96,20,20)],
  lines:['M 461 231 C 458 180 440 135 425 114','M 539 231 C 542 180 560 135 575 114','M 437 453 Q 500 468 563 453','M 430 502 Q 500 520 570 502','M 434 552 Q 500 570 566 552','M 455 592 Q 500 608 545 592','M 461 360 Q 500 390 539 360',E(431,348,21,14),E(569,348,21,14),'M 428 378 C 395 300 305 232 215 225 C 158 222 140 262 158 312 C 179 369 230 402 290 414 C 350 423 410 412 446 405','M 422 372 C 383 318 320 285 263 291 C 230 296 230 324 257 339 C 311 366 377 372 422 372','M 440 393 C 383 375 311 369 269 381 C 242 390 248 414 281 417 C 338 423 398 408 440 396','M 430 465 C 389 468 298 492 272 537 C 254 573 278 612 320 612 C 377 612 418 555 425 502','M 426 483 C 392 495 338 522 323 555 C 314 576 335 588 359 576 C 395 555 418 522 425 495',E(125,248,18,18),E(134,318,14,14),E(158,369,14,14),E(242,570,12,12),E(284,630,12,12),'M 572 378 C 605 300 695 232 785 225 C 842 222 860 262 842 312 C 821 369 770 402 710 414 C 650 423 590 412 554 405','M 578 372 C 617 318 680 285 737 291 C 770 296 770 324 743 339 C 689 366 623 372 578 372','M 560 393 C 617 375 689 369 731 381 C 758 390 752 414 719 417 C 662 423 602 408 560 396','M 570 465 C 611 468 702 492 728 537 C 746 573 722 612 680 612 C 623 612 582 555 575 502','M 574 483 C 608 495 662 522 677 555 C 686 576 665 588 641 576 C 605 555 582 522 575 495',E(875,248,18,18),E(866,318,14,14),E(842,369,14,14),E(758,570,12,12),E(716,630,12,12)],
  dots:[E(467,308,14,14),E(533,308,14,14)],rings:[E(461,303,26,26),E(539,303,26,26)]},
 {id:'car',name:'자동차',kind:2,w:4.2,foot:572,
  shapes:['M120 470L120 385Q120 342 170 337L300 330L390 212Q405 192 440 192L640 192Q675 192 695 217L790 330L870 340Q902 345 902 392L902 470Q902 492 880 492L140 492Q120 492 120 470Z',C(280,490,80),C(740,490,80)],
  lines:['M410 330L468 228L540 228L540 330Z','M578 330L578 228L658 228L738 330Z','M560 345L560 470','M600 375L640 375',C(280,490,36),C(740,490,36),E(878,385,16,26),'M120 420L902 420'],
  dots:[],rings:[]},
 {id:'dino',name:'공룡',kind:3,w:4.4,foot:642,
  shapes:['M235 420C140 430 90 470 38 545C120 522 190 505 262 502Z','M270 500L330 500L330 625Q330 642 312 642L288 642Q270 642 270 625Z','M350 500L410 500L410 625Q410 642 392 642L368 642Q350 642 350 625Z','M480 500L540 500L540 625Q540 642 522 642L498 642Q480 642 480 625Z','M560 490L620 490L620 625Q620 642 602 642L578 642Q560 642 560 625Z',
   'M560 360C640 300 660 200 700 150C722 115 800 110 830 140C852 165 832 196 792 200C760 205 740 232 722 282C692 362 662 420 622 462Z',E(430,430,232,142)],
  lines:['M240 480Q430 560 640 470',C(380,360,30),C(470,330,24),C(300,400,22),'M795 172Q810 182 822 168',C(560,400,26)],
  dots:[C(785,150,10)],rings:[]},
 {id:'bear',name:'곰',kind:3,w:4.6,foot:642,legY:525,legX:500,
  shapes:[C(392,110,48),C(608,110,48),'M 390 500 L 380 602 Q 375 642 416 642 L 464 642 Q 488 642 483 602 L 478 500 Z','M 522 500 L 517 602 Q 512 642 536 642 L 584 642 Q 625 642 620 602 L 610 500 Z','M 411 332 C 375 368 363 452 385 498 C 406 544 594 544 615 498 C 637 452 625 368 589 332 Z','M 406 352 C 363 380 332 428 322 469 C 315 503 356 512 368 481 C 378 452 392 428 414 409 Z','M 594 352 C 637 380 668 428 678 469 C 685 503 644 512 632 481 C 622 452 608 428 586 409 Z',E(500,212,134,120),E(500,263,58,43),'M 500 340 L 430 313 L 435 366 Z','M 500 340 L 570 313 L 565 366 Z',C(500,340,16)],
  lines:[C(392,110,24),C(608,110,24),E(500,446,72,74),E(348,481,14,12),E(652,481,14,12),E(430,620,31,13),E(570,620,31,13),'M 500 265 L 500 280','M 476 282 Q 488 296 500 280 Q 512 296 524 282',E(416,263,24,14),E(584,263,24,14),'M 500 128 L 500 164'],
  dots:[C(447,198,13),C(553,198,13),E(500,251,20,14)],rings:[]},
 {id:'bunny',name:'토끼',kind:3,w:4.6,foot:642,legY:525,legX:500,
  shapes:['M 414 164 C 368 104 375 23 414 20 C 452 23 464 104 452 162 Z','M 548 162 C 536 104 548 23 586 20 C 625 23 632 104 586 164 Z','M 392 512 L 378 608 Q 375 642 406 642 L 466 642 Q 488 642 478 608 L 476 512 Z','M 524 512 L 522 608 Q 512 642 534 642 L 594 642 Q 625 642 622 608 L 608 512 Z','M 406 344 C 380 380 370 452 390 500 C 406 544 594 544 610 500 C 630 452 620 380 594 344 Z','M 399 366 C 356 392 327 431 315 464 C 308 486 337 496 349 476 C 366 448 387 426 406 412 Z','M 601 366 C 644 392 673 431 685 464 C 692 486 663 496 651 476 C 634 448 613 426 594 412 Z',E(500,242,142,118)],
  lines:['M 416 146 C 394 104 399 54 414 47 C 430 54 435 104 433 146','M 567 146 C 565 104 570 54 586 47 C 601 54 606 104 584 146',E(500,446,70,79),'M 392 623 L 406 642','M 435 625 L 435 642','M 462 623 L 457 642','M 538 623 L 543 642','M 565 625 L 565 642','M 608 623 L 594 642',E(404,284,31,18),E(596,284,31,18),'M 483 287 Q 500 304 500 287 Q 500 304 517 287','M 489 294 L 511 294 L 511 312 Q 511 316 507 316 L 493 316 Q 489 316 489 312 Z','M 500 294 L 500 316'],
  dots:[C(447,244,17),C(553,244,17),'M 490 270 L 510 270 L 500 281 Z'],rings:[C(442,239,31),C(558,239,31)]},
 {id:'turtle',name:'거북이',kind:3,w:4.4,foot:642,run:true,legY:536,
  shapes:['M226 522L150 534L228 546Z','M268 540L332 540L336 616Q338 642 314 642L280 642Q260 642 264 616Z','M350 540L414 540L418 616Q420 642 396 642L362 642Q342 642 346 616Z','M478 540L542 540L546 616Q548 642 524 642L490 642Q470 642 474 616Z','M558 540L622 540L626 616Q628 642 604 642L570 642Q550 642 554 616Z',
   'M632 506C660 492 688 468 700 432L766 448C758 492 726 530 672 546Z',E(788,360,112,96),'M786 270Q752 236 734 252Q744 282 786 272Z','M792 262Q822 222 846 236Q838 268 792 266Z',
   'M205 508L680 508Q692 528 666 546L222 546Q194 528 205 508Z','M225 508C235 350 330 255 445 255C565 255 655 350 660 508Z'],
  lines:['M445 316 L499 347 L499 409 L445 440 L391 409 L391 347Z','M445 316L445 253','M499 347L578 301','M499 409L662 503','M445 440L445 510','M391 409L223 506','M391 347L313 302','M300 508L300 546','M375 508L375 546','M520 508L520 546','M595 508L595 546','M812 398Q845 420 874 388','M789 272L789 252',
   'M282 630Q290 620 298 630','M364 630Q372 620 380 630','M492 630Q500 620 508 630','M572 630Q580 620 588 630'],
  dots:[C(822,344,14),C(884,352,5)],rings:[C(815,340,31)]},
];
const S=Math.sin,PI=Math.PI;
const PARTS={
 fish:[{s:[3],pv:[560,375],R:.55},
  {s:[0],pv:[340,375],R:.1,a:(g,t)=>g.rotation.y=S(t*7)*.55},
  {s:[1],pv:[565,232],R:.08,a:(g,t)=>g.rotation.x=S(t*4)*.35},
  {s:[2],pv:[570,522],R:.08,a:(g,t)=>g.rotation.x=-S(t*4)*.35}],
 bfly:[{s:[4,5,6,7],pv:[500,500],R:.16,l:[0, 1, 2, 3, 4, 5, 6, 7, 8],d:[0,1]},
  {s:[0,2],pv:[495,500],R:.07,l:[9, 10, 11, 12, 13, 14, 15, 16, 17, 18],a:(g,t)=>g.rotation.y=.05+.85*(.5+.5*S(t*10))},
  {s:[1,3],pv:[505,500],R:.07,l:[19, 20, 21, 22, 23, 24, 25, 26, 27, 28],a:(g,t)=>g.rotation.y=-(.05+.85*(.5+.5*S(t*10)))}],
 car:[{s:[0],pv:[510,340],R:.55},
  {s:[1],pv:[280,490],R:.12,z:.5,a:(g,t)=>g.rotation.z=-t*8},{s:[2],pv:[740,490],R:.12,z:.5,a:(g,t)=>g.rotation.z=-t*8},
  {s:[1],pv:[280,490],R:.12,z:-.5,a:(g,t)=>g.rotation.z=-t*8},{s:[2],pv:[740,490],R:.12,z:-.5,a:(g,t)=>g.rotation.z=-t*8}],
 bear:[{s:[4,9,10,11],pv:[500,488],R:.5},
  {s:[2],pv:[434,500],R:.2,a:(g,t)=>g.rotation.z=S(t*6)*.3},
  {s:[3],pv:[566,500],R:.2,a:(g,t)=>g.rotation.z=S(t*6+PI)*.3},
  {s:[5],pv:[398,342],R:.14,a:(g,t)=>g.rotation.z=S(t*6+PI)*.35},
  {s:[6],pv:[602,342],R:.14,a:(g,t)=>g.rotation.z=S(t*6)*.35},
  {s:[7,0,1,8],pv:[500,342],R:.45,a:(g,t)=>g.rotation.z=S(t*3)*.08}],
 turtle:[{s:[9,10],pv:[440,460],R:.5},
  {s:[0],pv:[226,534],R:.1,a:(g,t)=>g.rotation.y=S(t*9)*.6},
  {s:[5,6,7,8],pv:[650,515],R:.28,a:(g,t)=>g.rotation.z=S(t*5)*.12},
  {s:[1],pv:[300,545],R:.16,z:.3,a:(g,t)=>g.rotation.z=S(t*10)*.6},
  {s:[2],pv:[382,545],R:.16,z:-.3,a:(g,t)=>g.rotation.z=S(t*10+PI)*.6},
  {s:[3],pv:[510,545],R:.16,z:.3,a:(g,t)=>g.rotation.z=S(t*10+PI)*.6},
  {s:[4],pv:[590,545],R:.16,z:-.3,a:(g,t)=>g.rotation.z=S(t*10)*.6}],
 dino:[{s:[6],pv:[430,430],R:.5},
  {s:[0],pv:[250,460],R:.2,a:(g,t)=>g.rotation.y=S(t*3)*.6},
  {s:[5],pv:[610,430],R:.22,a:(g,t)=>g.rotation.z=S(t*2)*.15},
  {s:[1],pv:[300,505],R:.16,z:.3,a:(g,t)=>g.rotation.z=S(t*6)*.5},
  {s:[2],pv:[380,505],R:.16,z:-.3,a:(g,t)=>g.rotation.z=S(t*6+PI)*.5},
  {s:[3],pv:[510,505],R:.16,z:.3,a:(g,t)=>g.rotation.z=S(t*6+PI)*.5},
  {s:[4],pv:[590,495],R:.16,z:-.3,a:(g,t)=>g.rotation.z=S(t*6)*.5}]};
const U=window.UNI||null;
if(U){const im=src=>{const i=new Image();i.src=src;return i};
 TPL.push({id:'unicorn',name:'유니콘',kind:4,w:4,foot:0,raster:true,shapes:[],lines:[],dots:[],rings:[],
  img:{lines:im(U.lines),ilines:im(U.ilines),mask:im(U.mask),imask:im(U.imask),sample:im(U.sample)}});}
TPL.forEach(t=>{t.P=t.shapes.map(d=>new Path2D(d));t.L=t.lines.map(d=>new Path2D(d));t.D=t.dots.map(d=>new Path2D(d));t.R=t.rings.map(d=>new Path2D(d));});

function drawLines(ctx,t,lw){
 if(t.raster){if(t.img.lines.complete!==false)ctx.drawImage(t.img.lines,0,0);return}
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#222';ctx.fillStyle='#222';ctx.lineWidth=lw;
 [...t.P,...t.L,...t.R].forEach(p=>ctx.stroke(p));t.D.forEach(p=>ctx.fill(p));ctx.restore();
}
function maskOf(t){
 if(t.mask)return t.mask;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 if(t.raster){x.drawImage(t.img.mask,0,0);return t.mask=c}
 x.fillStyle='#000';t.P.forEach(p=>x.fill(p));x.strokeStyle='#000';x.lineWidth=16;x.lineCap='round';x.lineJoin='round';
 [...t.P,...t.L].forEach(p=>x.stroke(p));t.D.forEach(p=>x.fill(p));
 return t.mask=c;
}

/* 무늬 */
function tint(hex,k){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const m=v=>Math.round(v+(255-v)*k);return `rgb(${m(r)},${m(g)},${m(b)})`}
function starPath(x,cx,cy,R,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()}
function heartPath(x,cx,cy,s){x.beginPath();x.moveTo(cx,cy+s*.8);x.bezierCurveTo(cx-s*1.3,cy-s*.1,cx-s*.6,cy-s*1.1,cx,cy-s*.35);x.bezierCurveTo(cx+s*.6,cy-s*1.1,cx+s*1.3,cy-s*.1,cx,cy+s*.8);x.closePath()}
function tile(type,color){
 const s=type==='rainbow'?84:44,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');
 if(type==='rainbow'){['#ff3b30','#ff9500','#ffd60a','#22c55e','#38bdf8','#a855f7'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(0,i*14,s,14)});return c}
 x.fillStyle=color==='#ffffff'?'#e6eefc':tint(color,.62);x.fillRect(0,0,s,s);x.fillStyle=x.strokeStyle=color==='#ffffff'?'#9fb6e6':color;
 if(type==='stripe'){x.lineWidth=9;for(let i=-s;i<2*s;i+=22){x.beginPath();x.moveTo(i,0);x.lineTo(i+s,s);x.stroke()}}
 if(type==='dots'){[[11,11],[33,33]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,7,0,7);x.fill()})}
 if(type==='check'){x.fillRect(0,0,22,22);x.fillRect(22,22,22,22)}
 if(type==='star'){starPath(x,22,23,15,6.5);x.fill()}
 if(type==='heart'){heartPath(x,22,24,13);x.fill()}
 if(type==='zigzag'){x.lineWidth=6;x.lineJoin='miter';x.beginPath();x.moveTo(0,28);x.lineTo(11,14);x.lineTo(22,28);x.lineTo(33,14);x.lineTo(44,28);x.stroke()}
 return c;
}

/* 채우기 */
function flood([sx,sy],tgt,ld,sty){
 sx=Math.floor(sx);sy=Math.floor(sy);if(sx<0||sy<0||sx>=W||sy>=H)return;
 if(!ld){if(!lineData)lineData=lctx.getImageData(0,0,W,H).data;ld=lineData}
 tgt=tgt||pctx;sty=sty||style;
 const wall=i=>ld[i*4+3]>110,m=new Uint8Array(W*H);
 if(wall(sy*W+sx))return;
 const stack=[sx,sy];
 while(stack.length){const y=stack.pop(),x0=stack.pop();let x=x0;
  while(x>=0&&!wall(y*W+x)&&!m[y*W+x])x--;x++;let up=false,dn=false;
  while(x<W&&!wall(y*W+x)&&!m[y*W+x]){m[y*W+x]=1;
   if(y>0){const k=(y-1)*W+x,o=!wall(k)&&!m[k];if(o&&!up){stack.push(x,y-1);up=true}else if(!o)up=false}
   if(y<H-1){const k=(y+1)*W+x,o=!wall(k)&&!m[k];if(o&&!dn){stack.push(x,y+1);dn=true}else if(!o)dn=false}
   x++}}
 for(let it=0;it<3;it++){const n=m.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!m[i]&&(m[i-1]||m[i+1]||m[i-W]||m[i+W]))n[i]=1}m.set(n)}
 const t=document.createElement('canvas');t.width=W;t.height=H;const x=t.getContext('2d');
 x.fillStyle=sty(x);x.fillRect(0,0,W,H);const d=x.getImageData(0,0,W,H);
 for(let i=0;i<W*H;i++)d.data[i*4+3]=m[i]?255:0;x.putImageData(d,0,0);tgt.drawImage(t,0,0);
}

/* 예시 색칠 */
const SAMPLES={
 fish:[[220,375,'#38bdf8','stripe'],[370,375,'#ff9500'],[460,375,'#ffd60a'],[590,375,'#ff9500','dots'],[740,430,'#ff3b30'],[560,170,'#2563eb'],[570,570,'#2563eb']],
 bfly:[[102,278,'#0ea5e9'],[200,270,'#67e8f9'],[328,330,'#86efac'],[320,402,'#86efac'],[242,537,'#0ea5e9'],[298,585,'#67e8f9'],[372,543,'#86efac'],[125,248,'#fef9c3'],[134,318,'#fef9c3'],[158,369,'#fef9c3'],[242,570,'#fef9c3'],[284,630,'#fef9c3'],[431,348,'#fdba74'],[898,278,'#0ea5e9'],[800,270,'#67e8f9'],[672,330,'#86efac'],[680,402,'#86efac'],[758,537,'#0ea5e9'],[702,585,'#67e8f9'],[628,543,'#86efac'],[875,248,'#fef9c3'],[866,318,'#fef9c3'],[842,369,'#fef9c3'],[758,570,'#fef9c3'],[716,630,'#fef9c3'],[569,348,'#fdba74'],[500,262,'#fde047'],[416,96,'#fb923c'],[584,96,'#fb923c'],[500,420,'#fde047'],[500,480,'#facc15'],[500,528,'#fde047'],[500,573,'#facc15'],[500,608,'#fde047']],
 car:[[200,372,'#ff3b30'],[450,455,'#ffd60a','stripe'],[500,290,'#38bdf8'],[640,290,'#38bdf8'],[280,555,'#9ca3af','check'],[740,555,'#9ca3af','check'],[280,490,'#ffffff'],[740,490,'#ffffff']],
 bunny:[[387,128,'#cfc6bc'],[434,104,'#f9a8d4'],[614,128,'#cfc6bc'],[590,104,'#f9a8d4'],[500,176,'#cfc6bc'],[404,284,'#fbcfe8'],[596,284,'#fbcfe8'],[402,242,'#ffffff'],[546,242,'#ffffff'],[416,488,'#cfc6bc'],[500,446,'#ffffff'],[356,466,'#cfc6bc'],[644,466,'#cfc6bc'],[428,584,'#cfc6bc'],[572,584,'#cfc6bc'],[495,301,'#ffffff']],
 bear:[[358,110,'#d6a35c'],[392,110,'#f5deb3'],[642,110,'#d6a35c'],[608,110,'#f5deb3'],[450,180,'#d6a35c'],[464,290,'#f5deb3'],[416,302,'#fbcfe8'],[584,302,'#fbcfe8'],[452,342,'#ef4444'],[548,342,'#ef4444'],[500,342,'#b91c1c'],[414,476,'#d6a35c'],[380,458,'#d6a35c'],[662,458,'#d6a35c'],[500,446,'#f5deb3'],[428,566,'#d6a35c'],[572,566,'#d6a35c'],[430,620,'#f5deb3'],[570,620,'#f5deb3'],[348,481,'#f5deb3'],[652,481,'#f5deb3']],
 turtle:[[445,378,'#ffd60a'],[445,290,'#22c55e','dots'],[540,340,'#22c55e'],[560,460,'#16a34a'],[445,480,'#22c55e','dots'],[330,460,'#16a34a'],[350,340,'#22c55e'],[440,527,'#ff9500'],[790,390,'#a3e635'],[700,500,'#a3e635'],[300,600,'#a3e635'],[382,600,'#a3e635'],[510,600,'#a3e635'],[590,600,'#a3e635'],[756,262,'#16a34a'],[822,248,'#16a34a']],
 dino:[[430,420,'#22c55e'],[430,552,'#a3e635'],[700,250,'#22c55e','zigzag'],[760,172,'#22c55e'],[120,505,'#22c55e','stripe'],[300,612,'#16a34a'],[380,612,'#16a34a'],[510,612,'#16a34a'],[590,612,'#16a34a'],[380,360,'#ffd60a'],[470,330,'#ff9500'],[300,400,'#ffd60a'],[560,400,'#ff9500']]};
function sampleCanvas(t){
 if(t.raster){const pc=document.createElement('canvas');pc.width=W;pc.height=H;pc.getContext('2d').drawImage(t.img.sample,0,0);return composeCanvas(t,pc)}
 const lc=document.createElement('canvas');lc.width=W;lc.height=H;const lx=lc.getContext('2d');drawLines(lx,t,7);
 const ld=lx.getImageData(0,0,W,H).data,pc=document.createElement('canvas');pc.width=W;pc.height=H;const px=pc.getContext('2d');
 for(const [x,y,col,pat] of SAMPLES[t.id])flood([x,y],px,ld,c=>pat?c.createPattern(tile(pat,col),'repeat'):col);
 return composeCanvas(t,pc);
}

function composeCanvas(t,src){
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 if(t.raster){x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(src||cP,0,0);x.drawImage(t.img.ilines,0,0);x.globalCompositeOperation='destination-in';x.drawImage(t.img.imask,0,0);return c}
 x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(src||cP,0,0);drawLines(x,t,7);
 x.globalCompositeOperation='destination-in';x.drawImage(maskOf(t),0,0);return c;
}

/* 3D 모델에서 도안 만들기 */
function buildTemplate(g,name){
 const T=THREE,sc=g.scene;sc.updateMatrixWorld(true);
 const meshes=[];sc.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position)meshes.push(o)});
 if(!meshes.length)throw new Error('모양이 없는 파일이에요');
 const box=new T.Box3(),v=new T.Vector3();
 meshes.forEach(m=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);box.expandByPoint(v)}});
 const ext=box.getSize(new T.Vector3()),side=ext.z>=ext.x,hA=side?'z':'x',dA=side?'x':'z';
 const s=Math.min(920/ext[hA],690/ext.y),ox=(W-ext[hA]*s)/2,oy=(H-ext.y*s)/2;
 const tu=(-box.min[hA]*s+ox)/W,tv=1-(box.max.y*s+oy)/H;
 const A=side?new T.Matrix4().set(0,0,s/W,tu, 0,s/H,0,tv, 0,0,0,0, 0,0,0,1):new T.Matrix4().set(s/W,0,0,tu, 0,s/H,0,tv, 0,0,0,0, 0,0,0,1);
 /* 영역 나누기: 재질 + 뼈대 가지 */
 const keyIdx=new Map(),keyCol=[null];const kid=k=>{if(!keyIdx.has(k)){keyIdx.set(k,keyIdx.size+1)}return keyIdx.get(k)};
 const grpCache=new Map();
 const boneGroup=b=>{if(grpCache.has(b))return grpCache.get(b);let c=b;
  while(c.parent&&c.parent.isBone&&c.parent.children.filter(x=>x.isBone).length===1)c=c.parent;grpCache.set(b,c.uuid);return c.uuid};
 const tris=[],a=new T.Vector3(),b2=new T.Vector3(),c2=new T.Vector3();
 meshes.forEach((m,mi)=>{const geo=m.geometry,P=geo.attributes.position,I=geo.index,n=I?I.count:P.count;
  const mats=Array.isArray(m.material)?m.material:[m.material];
  const matOf=tIdx=>{if(!geo.groups.length)return 0;for(const gr of geo.groups)if(tIdx*3>=gr.start&&tIdx*3<gr.start+gr.count)return gr.materialIndex||0;return 0};
  const SI=m.isSkinnedMesh&&geo.attributes.skinIndex,SW=SI&&geo.attributes.skinWeight;
  const dom=i=>{let best=0,bw=-1;for(let k=0;k<4;k++){const w=SW.getComponent?SW.getComponent(i,k):SW.array[i*4+k];if(w>bw){bw=w;best=SI.getComponent?SI.getComponent(i,k):SI.array[i*4+k]}}return boneGroup(m.skeleton.bones[best])};
  for(let t=0;t<n/3;t++){const i0=I?I.getX(t*3):t*3,i1=I?I.getX(t*3+1):t*3+1,i2=I?I.getX(t*3+2):t*3+2;
   a.fromBufferAttribute(P,i0).applyMatrix4(m.matrixWorld);b2.fromBufferAttribute(P,i1).applyMatrix4(m.matrixWorld);c2.fromBufferAttribute(P,i2).applyMatrix4(m.matrixWorld);
   const mi2=matOf(t),mat=mats[mi2]||mats[0];let bg='';
   if(SI&&m.skeleton){const g0=dom(i0),g1=dom(i1),g2=dom(i2);bg=g0===g1||g0===g2?g0:g1===g2?g1:g0}
   const k=kid(mi+'|'+mi2+'|'+bg);if(!keyCol[k])keyCol[k]=mat&&mat.color&&!mat.map?'#'+mat.color.getHexString():'#ffffff';
   const pp=q=>[(A.elements[0]*q.x+A.elements[8]*q.z+A.elements[12])*W,(1-(A.elements[5]*q.y+A.elements[13]))*H];
   tris.push({d:(a[dA]+b2[dA]+c2[dA])/3,k,p:[pp(a),pp(b2),pp(c2)]})}});
 tris.sort((p,q)=>p.d-q.d);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.lineWidth=1.2;x.lineJoin='round';
 const idc=k=>`rgb(${k&255},${k>>8&255},${(k>>16&255)+1})`;
 for(const t of tris){x.fillStyle=x.strokeStyle=idc(t.k);x.beginPath();x.moveTo(...t.p[0]);x.lineTo(...t.p[1]);x.lineTo(...t.p[2]);x.closePath();x.fill();x.stroke()}
 const D=x.getImageData(0,0,W,H).data,N=W*H,id=new Int32Array(N);
 for(let i=0;i<N;i++){const al=D[i*4+3];if(al<128){id[i]=0;continue}
  const k=D[i*4]|D[i*4+1]<<8|(D[i*4+2]-1)<<16;id[i]=al===255&&k>0&&k<keyCol.length?k:-1}
 for(let i=0;i<N;i++)if(id[i]<0)id[i]=i%W&&id[i-1]>=0?id[i-1]:i>=W&&id[i-W]>=0?id[i-W]:0;
 /* 아주 작은 조각은 이웃 영역으로 합치기 */
 const lab=new Int32Array(N).fill(-1),stack=[];
 for(let i=0;i<N;i++){if(lab[i]>=0||!id[i])continue;const k=id[i],comp=[];stack.push(i);lab[i]=i;
  while(stack.length){const j=stack.pop();comp.push(j);const X=j%W;
   for(const q of [X>0?j-1:-1,X<W-1?j+1:-1,j-W,j+W]){if(q<0||q>=N||lab[q]>=0||id[q]!==k)continue;lab[q]=i;stack.push(q)}}
  if(comp.length<350){const cnt=new Map();for(const j of comp){const X=j%W;for(const q of [X>0?j-1:-1,X<W-1?j+1:-1,j-W,j+W]){if(q<0||q>=N)continue;const z=id[q];if(z&&z!==k)cnt.set(z,(cnt.get(z)||0)+1)}}
   let best=0,bc=0;cnt.forEach((c,z)=>{if(c>bc){bc=c;best=z}});if(best)for(const j of comp)id[j]=best}}
 const OL=new Uint8Array(N),IL=new Uint8Array(N);
 for(let i=0;i<N;i++){const X=i%W;for(const q of [X<W-1?i+1:-1,i+W<N?i+W:-1]){if(q<0||id[q]===id[i])continue;if(!id[q]||!id[i]){OL[i]=OL[q]=1}else IL[i]=1}}
 const grow=(m,r)=>{for(let it=0;it<r;it++){const n2=m.slice();for(let i=0;i<N;i++)if(m[i]){const X=i%W;if(X>0)n2[i-1]=1;if(X<W-1)n2[i+1]=1;if(i>=W)n2[i-W]=1;if(i+W<N)n2[i+W]=1}m.set(n2)}return m};
 grow(OL,3);grow(IL,2);
 const mk=(fn)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d'),im=cx.createImageData(W,H);for(let i=0;i<N;i++){const r=fn(i);if(r){im.data[i*4]=r[0];im.data[i*4+1]=r[1];im.data[i*4+2]=r[2];im.data[i*4+3]=r[3]}}cx.putImageData(im,0,0);return c};
 const soft=c=>{const o=document.createElement('canvas');o.width=W;o.height=H;const ox2=o.getContext('2d');ox2.filter='blur(0.6px)';ox2.drawImage(c,0,0);return o};
 const LINE=[34,34,34,255];
 const body=new Uint8Array(N);for(let i=0;i<N;i++)body[i]=id[i]?1:0;const bodyG=grow(body.slice(),4);
 const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),255];
 const img={lines:soft(mk(i=>OL[i]||IL[i]?LINE:0)),ilines:soft(mk(i=>IL[i]&&!OL[i]?LINE:0)),
  mask:mk(i=>bodyG[i]||OL[i]?LINE:0),imask:mk(i=>id[i]&&!OL[i]?LINE:0),sample:mk(i=>id[i]?hex(keyCol[id[i]]):0)};
 const sc2=Math.min(2.6/ext.y,4.6/ext[hA]);
 return {id:'custom'+Date.now(),name:name,kind:4,w:4,foot:0,raster:true,custom:true,shapes:[],lines:[],dots:[],rings:[],P:[],L:[],D:[],R:[],img,
  model:{gltf:g,A,scale:sc2,ground:-box.min.y*sc2,horn:false}};
}

/* 유니콘 도안 그림이 다 읽힐 때까지 기다리기 */
const UNI_T=TPL.find(t=>t.raster);
const coreReady=UNI_T?Promise.all(Object.keys(UNI_T.img).map(k=>{const i=UNI_T.img[k];return i.complete?1:new Promise(r=>{i.onload=r;i.onerror=r})})):Promise.resolve();

/* models 폴더의 3D 모델 (models/models.json 목록) — 태블릿과 TV가 똑같이 읽어요 */
function loadFolderModels(onEach){
 if(!window.fetch||!window.THREE||!THREE.GLTFLoader)return Promise.resolve([]);
 return fetch('models/models.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(list=>{
  let p=Promise.resolve();const out=[];
  (list||[]).forEach(m=>{p=p.then(()=>fetch('models/'+m.file).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})
   .then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no)))
   .then(g=>{const t=buildTemplate(g,m.name||m.file);t.id='m-'+m.file;t.custom=false;if(m.flip)t.model.flip=true;TPL.push(t);out.push(t);if(onEach)onEach(t)})
   .catch(e=>console.warn('모델을 읽지 못했어요',m.file,e)))});
  return p.then(()=>out)});
}
