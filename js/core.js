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
 {id:'butterfly',name:'나비',kind:1,w:3.2,foot:0,
  shapes:[wingU,mir(wingU),wingL,mir(wingL),E(500,410,26,175),C(500,215,34)],
  lines:['M488 186Q450 110 418 88','M512 186Q550 110 582 88',C(280,255,48),C(720,255,48),C(355,525,36),C(645,525,36),C(410,330,22),C(590,330,22)],
  dots:[C(414,86,12),C(586,86,12),C(488,210,6),C(512,210,6)],rings:[]},
 {id:'car',name:'자동차',kind:2,w:4.2,foot:572,
  shapes:['M120 470L120 385Q120 342 170 337L300 330L390 212Q405 192 440 192L640 192Q675 192 695 217L790 330L870 340Q902 345 902 392L902 470Q902 492 880 492L140 492Q120 492 120 470Z',C(280,490,80),C(740,490,80)],
  lines:['M410 330L468 228L540 228L540 330Z','M578 330L578 228L658 228L738 330Z','M560 345L560 470','M600 375L640 375',C(280,490,36),C(740,490,36),E(878,385,16,26),'M120 420L902 420'],
  dots:[],rings:[]},
 {id:'dino',name:'공룡',kind:3,w:4.4,foot:642,
  shapes:['M235 420C140 430 90 470 38 545C120 522 190 505 262 502Z','M270 500L330 500L330 625Q330 642 312 642L288 642Q270 642 270 625Z','M350 500L410 500L410 625Q410 642 392 642L368 642Q350 642 350 625Z','M480 500L540 500L540 625Q540 642 522 642L498 642Q480 642 480 625Z','M560 490L620 490L620 625Q620 642 602 642L578 642Q560 642 560 625Z',
   'M560 360C640 300 660 200 700 150C722 115 800 110 830 140C852 165 832 196 792 200C760 205 740 232 722 282C692 362 662 420 622 462Z',E(430,430,232,142)],
  lines:['M240 480Q430 560 640 470',C(380,360,30),C(470,330,24),C(300,400,22),'M795 172Q810 182 822 168',C(560,400,26)],
  dots:[C(785,150,10)],rings:[]},
 {id:'rabbit',name:'토끼',kind:3,w:4.2,foot:642,hop:true,legY:900,
  shapes:[C(232,455,50),E(330,545,100,88),'M250 602L415 602Q438 642 405 642L262 642Q232 642 250 602Z',
   'M538 560L578 560L580 626Q581 642 565 642L552 642Q536 642 537 626Z','M592 552L632 552L634 626Q635 642 619 642L606 642Q590 642 591 626Z',
   'M636 256C596 128 604 42 646 40C688 40 700 146 682 254Z','M690 250C690 112 722 52 758 62C794 74 772 172 732 256Z',
   E(440,470,205,150),E(700,338,118,102)],
  lines:['M648 230C628 150 632 82 648 76C662 84 666 160 664 230Z','M708 226C714 150 734 96 752 100C762 116 746 178 724 232Z',
   'M792 362Q786 376 772 372','M800 352Q820 360 800 368','M812 340L868 328','M812 348L870 352',
   'M282 632Q292 622 302 632','M318 632Q328 622 338 632','M354 632Q364 622 374 632'],
  dots:[C(744,318,13),C(806,340,9)],rings:[C(738,314,28)]},
 {id:'bear',name:'곰',kind:3,w:4.4,foot:642,legY:560,
  shapes:[C(234,440,28),'M268 556L336 556L338 620Q339 642 316 642L284 642Q265 642 266 620Z','M348 556L416 556L418 620Q419 642 396 642L364 642Q345 642 346 620Z','M478 556L546 556L548 620Q549 642 526 642L494 642Q475 642 476 620Z','M558 556L626 556L628 620Q629 642 606 642L574 642Q555 642 556 620Z',
   C(636,226,42),C(764,222,42),E(440,470,212,136),C(702,332,120),E(800,374,54,42)],
  lines:[C(636,226,20),C(764,222,20),E(718,384,22,13),'M834 376Q832 398 812 394','M834 376Q840 396 856 390',
   'M470 590Q560 612 620 572','M284 632Q294 622 304 632','M364 632Q374 622 384 632','M494 632Q504 622 514 632','M574 632Q584 622 594 632'],
  dots:[C(736,304,14),E(840,356,19,14)],rings:[]},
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
 butterfly:[{s:[4,5],pv:[500,400],R:.14,l:[0,1],d:[0,1,2,3]},
  {s:[0,2],pv:[495,400],R:.07,a:(g,t)=>g.rotation.y=.05+.85*(.5+.5*S(t*10))},
  {s:[1,3],pv:[505,400],R:.07,a:(g,t)=>g.rotation.y=-(.05+.85*(.5+.5*S(t*10)))}],
 car:[{s:[0],pv:[510,340],R:.55},
  {s:[1],pv:[280,490],R:.12,z:.5,a:(g,t)=>g.rotation.z=-t*8},{s:[2],pv:[740,490],R:.12,z:.5,a:(g,t)=>g.rotation.z=-t*8},
  {s:[1],pv:[280,490],R:.12,z:-.5,a:(g,t)=>g.rotation.z=-t*8},{s:[2],pv:[740,490],R:.12,z:-.5,a:(g,t)=>g.rotation.z=-t*8}],
 rabbit:[{s:[7],pv:[440,470],R:.55},
  {s:[0],pv:[250,455],R:.25,a:(g,t)=>g.rotation.z=S(t*6)*.15},
  {s:[1,2],pv:[330,500],R:.3,a:(g,t)=>g.rotation.z=S(t*5)*.35},
  {s:[3],pv:[558,560],R:.14,z:.25,a:(g,t)=>g.rotation.z=S(t*5+PI)*.4},
  {s:[4],pv:[612,552],R:.14,z:-.25,a:(g,t)=>g.rotation.z=S(t*5+PI)*.4},
  {s:[8,5,6],pv:[640,420],R:.4,a:(g,t)=>g.rotation.z=S(t*5)*.08}],
 bear:[{s:[7],pv:[440,470],R:.55},
  {s:[0],pv:[250,440],R:.15,a:(g,t)=>g.rotation.z=S(t*5)*.25},
  {s:[8,5,6,9],pv:[640,430],R:.5,a:(g,t)=>g.rotation.z=S(t*3)*.08},
  {s:[1],pv:[302,560],R:.2,z:.3,a:(g,t)=>g.rotation.z=S(t*6)*.45},
  {s:[2],pv:[382,560],R:.2,z:-.3,a:(g,t)=>g.rotation.z=S(t*6+PI)*.45},
  {s:[3],pv:[512,560],R:.2,z:.3,a:(g,t)=>g.rotation.z=S(t*6+PI)*.45},
  {s:[4],pv:[592,560],R:.2,z:-.3,a:(g,t)=>g.rotation.z=S(t*6)*.45}],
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
 butterfly:[[200,220,'#a855f7','dots'],[800,220,'#a855f7','dots'],[280,255,'#ffd60a'],[720,255,'#ffd60a'],[290,590,'#f472b6','heart'],[710,590,'#f472b6','heart'],[500,420,'#1f2937'],[500,200,'#1f2937']],
 car:[[200,372,'#ff3b30'],[450,455,'#ffd60a','stripe'],[500,290,'#38bdf8'],[640,290,'#38bdf8'],[280,555,'#9ca3af','check'],[740,555,'#9ca3af','check'],[280,490,'#ffffff'],[740,490,'#ffffff']],
 rabbit:[[440,470,'#fbcfe8'],[700,360,'#fbcfe8'],[655,160,'#fbcfe8'],[740,170,'#fbcfe8'],[652,150,'#f472b6'],[730,170,'#f472b6'],[220,455,'#ffffff'],[330,540,'#f9a8d4'],[330,622,'#fbcfe8'],[558,610,'#fbcfe8'],[612,610,'#fbcfe8']],
 bear:[[440,470,'#c2783a'],[680,300,'#c2783a'],[612,226,'#c2783a'],[636,226,'#fdba74'],[788,222,'#c2783a'],[764,222,'#fdba74'],[790,380,'#fde68a'],[718,384,'#f9a8d4'],[302,600,'#a0522d'],[382,600,'#a0522d'],[512,600,'#a0522d'],[592,600,'#a0522d'],[220,440,'#c2783a'],[560,600,'#fde68a']],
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
 if(t.drawn){x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(src||cP,0,0);x.drawImage(t.img.lines,0,0);x.globalCompositeOperation='destination-in';x.drawImage(t.img.mask,0,0);return c}
 if(t.raster){x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(src||cP,0,0);x.drawImage(t.img.ilines,0,0);x.globalCompositeOperation='destination-in';x.drawImage(t.img.imask,0,0);return c}
 x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(src||cP,0,0);drawLines(x,t,7);
 x.globalCompositeOperation='destination-in';x.drawImage(maskOf(t),0,0);return c;
}

/* 3D 모델에서 도안 만들기 */
function buildTemplate(g,name,opt){
 opt=opt||{};const SIMPLE=!!opt.simple;const colCnt=[];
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
   const isDark=SIMPLE&&mat&&mat.color&&!mat.map&&(mat.color.r*.3+mat.color.g*.59+mat.color.b*.11)<.012;
   const k=kid(SIMPLE?mi+'|'+bg:mi+'|'+mi2+'|'+bg);const hx=mat&&mat.color&&!mat.map?'#'+(mat.color.clone().convertLinearToSRGB?mat.color.clone().convertLinearToSRGB():mat.color).getHexString():'#ffffff';if(!keyCol[k])keyCol[k]=hx;if(SIMPLE&&!isDark){const cm=colCnt[k]||(colCnt[k]={});cm[hx]=(cm[hx]||0)+1}
   const pp=q=>[(A.elements[0]*q.x+A.elements[8]*q.z+A.elements[12])*W,(1-(A.elements[5]*q.y+A.elements[13]))*H];
   const tr={d:(a[dA]+b2[dA]+c2[dA])/3,k,p:[pp(a),pp(b2),pp(c2)],dk:isDark};tris.push(tr)}});
 tris.sort((p,q)=>p.d-q.d);
 if(SIMPLE)colCnt.forEach((cm,k)=>{if(!cm)return;let best=null,bc=0;for(const h in cm)if(cm[h]>bc){bc=cm[h];best=h}if(best)keyCol[k]=best});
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
 if(SIMPLE){/* 안쪽 경계를 부드럽게: 주변에서 가장 많은 영역으로 맞추기 */
  const r=5;for(let pass=0;pass<3;pass++){const src=id.slice();for(let y=r;y<H-r;y++)for(let X=r;X<W-r;X++){const i=y*W+X;if(!src[i])continue;
   const c0=src[i];let same=0,tot=0;const cnt=new Map();
   for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const z=src[i+dy*W+dx];if(!z)continue;tot++;if(z===c0)same++;else cnt.set(z,(cnt.get(z)||0)+1)}
   if(same*2>=tot)continue;let best=c0,bc=same;cnt.forEach((c,z)=>{if(c>bc){bc=c;best=z}});id[i]=best}}
  /* 작은 조각 다시 합치기 */
  lab.fill(-1);for(let i=0;i<N;i++){if(lab[i]>=0||!id[i])continue;const k=id[i],comp=[];stack.push(i);lab[i]=i;
   while(stack.length){const j=stack.pop();comp.push(j);const X=j%W;
    for(const q of [X>0?j-1:-1,X<W-1?j+1:-1,j-W,j+W]){if(q<0||q>=N||lab[q]>=0||id[q]!==k)continue;lab[q]=i;stack.push(q)}}
   if(comp.length<1800){const cnt=new Map();for(const j of comp){const X=j%W;for(const q of [X>0?j-1:-1,X<W-1?j+1:-1,j-W,j+W]){if(q<0||q>=N)continue;const z=id[q];if(z&&z!==k)cnt.set(z,(cnt.get(z)||0)+1)}}
    let best=0,bc=0;cnt.forEach((c,z)=>{if(c>bc){bc=c;best=z}});if(best)for(const j of comp)id[j]=best}}}
 const OL=new Uint8Array(N),IL=new Uint8Array(N);
 for(let i=0;i<N;i++){const X=i%W;for(const q of [X<W-1?i+1:-1,i+W<N?i+W:-1]){if(q<0||id[q]===id[i])continue;if(!id[q]||!id[i]){OL[i]=OL[q]=1}else IL[i]=1}}
 const grow=(m,r)=>{for(let it=0;it<r;it++){const n2=m.slice();for(let i=0;i<N;i++)if(m[i]){const X=i%W;if(X>0)n2[i-1]=1;if(X<W-1)n2[i+1]=1;if(i>=W)n2[i-W]=1;if(i+W<N)n2[i+W]=1}m.set(n2)}return m};
 grow(OL,3);grow(IL,2);
 const mk=(fn)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d'),im=cx.createImageData(W,H);for(let i=0;i<N;i++){const r=fn(i);if(r){im.data[i*4]=r[0];im.data[i*4+1]=r[1];im.data[i*4+2]=r[2];im.data[i*4+3]=r[3]}}cx.putImageData(im,0,0);return c};
 const soft=c=>{const o=document.createElement('canvas');o.width=W;o.height=H;const ox2=o.getContext('2d');ox2.filter='blur(0.6px)';ox2.drawImage(c,0,0);return o};
 const LINE=[34,34,34,255];
 const body=new Uint8Array(N);for(let i=0;i<N;i++)body[i]=id[i]?1:0;const bodyG=grow(body.slice(),4);
 const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),255];
 const linesC=soft(mk(i=>OL[i]||IL[i]?LINE:0));
 if(SIMPLE){/* 눈·코처럼 아주 어두운 부분은 검은 점으로 */const lx=linesC.getContext('2d');lx.fillStyle=lx.strokeStyle='#222';lx.lineWidth=1.2;
  for(const t of tris)if(t.dk){lx.beginPath();lx.moveTo(...t.p[0]);lx.lineTo(...t.p[1]);lx.lineTo(...t.p[2]);lx.closePath();lx.fill();lx.stroke()}}
 const img={lines:linesC,ilines:soft(mk(i=>IL[i]&&!OL[i]?LINE:0)),
  mask:mk(i=>bodyG[i]||OL[i]?LINE:0),imask:mk(i=>id[i]&&!OL[i]?LINE:0),sample:mk(i=>id[i]?hex(keyCol[id[i]]):0)};
 const sc2=Math.min(2.6/ext.y,4.6/ext[hA]);
 return {id:'custom'+Date.now(),name:name,kind:4,w:4,foot:0,raster:true,custom:true,shapes:[],lines:[],dots:[],rings:[],P:[],L:[],D:[],R:[],img,
  model:{gltf:g,A,scale:sc2,ground:-box.min.y*sc2,horn:false}};
}

/* 유니콘 도안 그림이 다 읽힐 때까지 기다리기 */
const UNI_T=TPL.find(t=>t.raster);
const coreReady=UNI_T?Promise.all(Object.keys(UNI_T.img).map(k=>{const i=UNI_T.img[k];return i.complete?1:new Promise(r=>{i.onload=r;i.onerror=r})})):Promise.resolve();

/* models 폴더의 3D 모델 (models/models.json 목록), 태블릿과 TV가 똑같이 읽어요 */
function loadFolderModels(onEach){
 if(!window.fetch||!window.THREE||!THREE.GLTFLoader)return Promise.resolve([]);
 return fetch('models/models.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(list=>{
  let p=Promise.resolve();const out=[];
  (list||[]).forEach(m=>{p=p.then(()=>fetch('models/'+m.file).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})
   .then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no)))
   .then(g=>{const t=buildTemplate(g,m.name||m.file,m);t.id='m-'+m.file;t.custom=false;if(m.flip)t.model.flip=true;TPL.push(t);out.push(t);if(onEach)onEach(t)})
   .catch(e=>console.warn('모델을 읽지 못했어요',m.file,e)))});
  return p.then(()=>out)});
}

/* ---------- drawings 폴더: 흰 배경 + 검은 선 그림을 자동으로 도안으로 ----------
   drawings/drawings.json 예: [{"file":"cat.png","name":"고양이","move":"walk"}]
   move: walk(걷기) run(달리기) hop(깡총) jump(가끔 점프) swim(헤엄·날기) flap(나비처럼 파닥)
   여러 개는 배열로: ["run","jump"] 달리며 점프, ["walk","hop"] 걷다가 깡총  /  flip:true 면 좌우 뒤집기 */
const DRAW_PAL=['#fda4af','#fcd34d','#86efac','#93c5fd','#c4b5fd','#f9a8d4','#fdba74','#67e8f9','#bef264','#fca5a5'];
function buildDrawing(im,m){
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,W,H);
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,s=Math.min((W-60)/iw,(H-60)/ih),dw=iw*s,dh=ih*s;
 x.save();if(m.flip){x.translate(W,0);x.scale(-1,1)}x.drawImage(im,(W-dw)/2,(H-dh)/2,dw,dh);x.restore();
 const D=x.getImageData(0,0,W,H).data,N=W*H,line=new Uint8Array(N);
 for(let i=0;i<N;i++){const a=D[i*4+3]/255,l=(D[i*4]*.3+D[i*4+1]*.59+D[i*4+2]*.11)*a+255*(1-a);line[i]=l<140?1:0}
 /* 선을 1px 두껍게 해서 틈 메우기 */
 const L2=line.slice();for(let i=0;i<N;i++)if(line[i]){const X=i%W;if(X>0)L2[i-1]=1;if(X<W-1)L2[i+1]=1;if(i>=W)L2[i-W]=1;if(i+W<N)L2[i+W]=1}
 /* 바깥 찾기 */
 const out=new Uint8Array(N),st=[];const push=i=>{if(!out[i]&&!L2[i]){out[i]=1;st.push(i)}};
 for(let X=0;X<W;X++){push(X);push((H-1)*W+X)}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}
 while(st.length){const j=st.pop(),X=j%W;if(X>0)push(j-1);if(X<W-1)push(j+1);if(j>=W)push(j-W);if(j+W<N)push(j+W)}
 /* 안쪽 칸 나누기, 아주 작은 칸은 선으로 */
 const id=new Int32Array(N);let nid=0;const sizes=[0];
 for(let i=0;i<N;i++){if(out[i]||L2[i]||id[i])continue;nid++;let cnt=0;st.push(i);id[i]=nid;
  while(st.length){const j=st.pop(),X=j%W;cnt++;for(const q of [X>0?j-1:-1,X<W-1?j+1:-1,j-W,j+W]){if(q<0||q>=N||out[q]||L2[q]||id[q])continue;id[q]=nid;st.push(q)}}sizes.push(cnt)}
 for(let i=0;i<N;i++)if(id[i]&&sizes[id[i]]<120){L2[i]=1;id[i]=0}
 let any=false,minY=H,maxY=0;for(let i=0;i<N;i++)if(!out[i]){any=true;const y=(i/W)|0;if(y<minY)minY=y;if(y>maxY)maxY=y}
 if(!any)throw new Error('선을 찾지 못했어요');
 const mk=fn=>{const cc=document.createElement('canvas');cc.width=W;cc.height=H;const cx=cc.getContext('2d'),d=cx.createImageData(W,H);for(let i=0;i<N;i++){const r=fn(i);if(r){d.data[i*4]=r[0];d.data[i*4+1]=r[1];d.data[i*4+2]=r[2];d.data[i*4+3]=r[3]}}cx.putImageData(d,0,0);return cc};
 const LINE=[34,34,34,255],hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),255];
 const body=new Uint8Array(N);for(let i=0;i<N;i++)body[i]=out[i]?0:1;
 const bodyG=body.slice();for(let it=0;it<3;it++){const b2=bodyG.slice();for(let i=0;i<N;i++)if(bodyG[i]){const X=i%W;if(X>0)b2[i-1]=1;if(X<W-1)b2[i+1]=1;if(i>=W)b2[i-W]=1;if(i+W<N)b2[i+W]=1}bodyG.set(b2)}
 const img={lines:mk(i=>L2[i]&&!out[i]?LINE:0),mask:mk(i=>bodyG[i]?LINE:0)};img.ilines=img.lines;img.imask=img.mask;
 img.sample=mk(i=>id[i]?hex(DRAW_PAL[id[i]%DRAW_PAL.length]):0);
 const mvs=(Array.isArray(m.move)?m.move:[m.move||'walk']).map(String),mv=mvs[0],kind=mvs.indexOf('swim')>=0?0:mvs.indexOf('flap')>=0?1:3;
 /* 다리 움직이기: legs 값은 그림 파일 픽셀 기준 {y:다리 시작 높이, split:[다리 사이 경계 x 3개], from:x, to:x} */
 let legY=900,legB=null,legR=null;const ox=(W-dw)/2,oy=(H-dh)/2,tx=x=>{const X=ox+x*s;return m.flip?W-X:X};
 if(m.legs&&kind===3){const g=m.legs;legY=oy+g.y*s;legB=(g.split||[]).map(tx).sort((a,b)=>a-b);while(legB.length<3)legB.push(1e4);
  const r=[tx(g.from!=null?g.from:0),tx(g.to!=null?g.to:iw)].sort((a,b)=>a-b);legR=r}
 return {id:'d-'+m.file,name:m.name||m.file,kind,w:m.w||4.2,foot:kind===3?maxY:0,hop:mv==='hop',run:mv==='run',moves:kind===3?mvs:null,legY,legB,legR,legFoot:legB?maxY:0,legA:m.legs&&m.legs.swing||.45,raster:true,drawn:true,
  shapes:[],lines:[],dots:[],rings:[],P:[],L:[],D:[],R:[],img};
}
function loadFolderDrawings(onEach){
 if(!window.fetch)return Promise.resolve([]);
 return fetch('drawings/drawings.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(list=>{
  let p=Promise.resolve();const out=[];
  (list||[]).forEach(m=>{p=p.then(()=>new Promise(ok=>{const im=new Image();im.onload=()=>{try{const t=buildDrawing(im,m);TPL.push(t);out.push(t);if(onEach)onEach(t)}catch(e){console.warn('그림 도안 실패',m.file,e)}ok()};
   im.onerror=()=>{console.warn('그림 파일을 못 읽었어요',m.file);ok()};im.src='drawings/'+encodeURIComponent(m.file)}))});
  return p.then(()=>out)});
}
