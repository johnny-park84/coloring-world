/* 태블릿: 1) 도안 고르기 → 2) 색칠하기 → 3) 위로 밀어 TV로 보내기 */

const COLORS=['#ff3b30','#ff9500','#ffd60a','#a3e635','#22c55e','#5eead4','#38bdf8','#2563eb','#3730a3','#a855f7','#f472b6','#fbcfe8','#fdba74','#c4b5fd','#92400e','#eab308','#9ca3af','#1f2937','#ffffff','rainbow'];
const STAMPS_BASE=[['star','별'],['heart','하트'],['dot','물방울'],['flower','꽃'],['moon','달'],['sparkle','반짝'],['note','음표'],['clover','네잎클로버'],['rainbow','무지개']];
const STAMPS_XMAS=[['snowflake','눈송이'],['xtree','트리'],['bell','종'],['holly','호랑가시'],['cane','지팡이 사탕'],['ornament','장식 공'],['mitten','벙어리장갑'],['xgift','선물'],['star','별']];
const THEME_SETS={
 base:{name:'기본',stamps:STAMPS_BASE},
 xmas:{name:'크리스마스',stamps:STAMPS_XMAS},
 sea:{name:'바닷속',stamps:[['bubble','물방울'],['fishS','물고기'],['shellS','조개'],['seastar','불가사리'],['wave','파도'],['jellyS','해파리'],['coral','산호'],['anchorS','닻'],['whaleS','고래']]},
 space:{name:'우주',stamps:[['planet','행성'],['rocketS','로켓'],['comet','별똥별'],['ufoS','비행접시'],['moon','달'],['star','별'],['satS','인공위성'],['alienS','외계인'],['sparkle','반짝']]},
 seol:{name:'설날',stamps:[['pouchS','복주머니'],['kiteS','방패연'],['fanS','부채'],['plum','매화'],['coin','엽전'],['yut','윷'],['lanternS','청사초롱'],['cloudS','구름무늬'],['bokS','복']]},
 dino:{name:'공룡',stamps:[['footS','발자국'],['boneS','뼈다귀'],['eggS','공룡알'],['leafS','나뭇잎'],['volcanoS','화산'],['dinoS','공룡'],['fernS','고사리'],['palmS','야자수'],['ammo','암모나이트']]},
 park:{name:'놀이공원',stamps:[['balloonS','풍선'],['ticketS','티켓'],['iceS','아이스크림'],['cottonS','솜사탕'],['pennant','깃발'],['lolli','막대사탕'],['wheelS','대관람차'],['fireS','불꽃'],['popcorn','팝콘']]},
 rbow:{name:'무지개 나라',stamps:[['rainbow','무지개'],['cloudR','구름'],['heart','하트'],['star','별'],['gemS','보석'],['sunS','해님'],['bflyS','나비'],['sparkle','반짝'],['dot','물방울']]},
 hween:{name:'할로윈 파티',stamps:[['pumpkinS','호박'],['ghostS','유령'],['batS','박쥐'],['candyS','사탕'],['webS','거미줄'],['star','별'],['heart','하트'],['sparkle','반짝'],['dot','물방울']]}
};
let STAMPS=STAMPS_BASE;
const st={tool:'crayon',color:'#ff3b30',stamp:null,tpl:null};
let stks=[],selS=null,sDrag=null; /* 붙인 스티커들, 고른 스티커, 끄는 중 */
const cP=$('#cPaint'),cL=$('#cLine'),pctx=cP.getContext('2d'),lctx=cL.getContext('2d');
const work={};           /* 도안별로 칠하던 그림 (보내기 전까지 기억) */
let inside=true;         /* 선 밖으로 안 나가게 */
try{inside=localStorage.getItem('cw-inside')!=='0'}catch(e){}

/* ---------- 화면 전환 ---------- */
function show(id){
 document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));
 if(id==='scrPaint')requestAnimationFrame(fit);
}

/* ---------- 1. 도안 고르기 ---------- */
const car2=$('#car2d'),car3=$('#car3d');
function addCard(t){
 const b=document.createElement('button');b.className='tcard';b.dataset.id=t.id;
 b.innerHTML='<canvas width="500" height="375"></canvas><span></span>';b.querySelector('span').textContent=t.name;
 /* 사진으로 찍어 만든 그림 친구는 맨 앞에 */
 if(t.drawn){const first=[].slice.call(car2.children).find(x=>{const q=TPL.find(z=>z.id===x.dataset.id);return !(q&&q.drawn)});car2.insertBefore(b,first||null)}
 else (t.kind===4?car3:car2).appendChild(b);drawCard(b,t);
}
function drawCard(b,t){const x=b.querySelector('canvas').getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,500,375);x.setTransform(.5,0,0,.5,0,0);drawLines(x,t,9)}
TPL.forEach(addCard);
/* 마우스로도 끌어서 넘기기 (태블릿은 손가락으로 바로 넘어가요) */
let dragC=null,dragX=0,dragS=0,dragged=false,justDragged=false;
[car2,car3,$('#carMine')].forEach(c=>{
 c.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dragC=c;dragX=e.clientX;dragS=c.scrollLeft;dragged=false});
 c.onclick=e=>{if(justDragged)return;const b=e.target.closest('.tcard');if(!b)return;openTpl(TPL.find(t=>t.id===b.dataset.id))};
});
/* 그림 친구들 / 3D 친구들 바꿔 보기 */
window.addEventListener('pointermove',e=>{if(!dragC)return;const d=e.clientX-dragX;if(Math.abs(d)>6){dragged=true;dragC.classList.add('grab')}if(dragged)dragC.scrollLeft=dragS-d});
window.addEventListener('pointerup',()=>{if(!dragC)return;const c=dragC;dragC=null;c.classList.remove('grab');if(!dragged)return;dragged=false;justDragged=true;setTimeout(()=>{justDragged=false},0)});

function openTpl(t){
 if(!t)return;st.tpl=t;$('#tplName').textContent=t.name;paintAvShow();
 lctx.clearRect(0,0,W,H);drawLines(lctx,t,7);labels=null;clearRegions();
 pctx.clearRect(0,0,W,H);glX.clearRect(0,0,W,H);stks=[];selS=null;glPts=[];
 const w=work[t.id];if(w){pctx.putImageData(w.p,0,0);glX.putImageData(w.g,0,0);stks=(w.s||[]).map(o=>Object.assign({},o));glPts=w.pts.slice()}
 refreshGlit();stkChanged();show('scrPaint');
}
$('#toSelect').onclick=()=>{if(st.tpl){delete work[st.tpl.id];work[st.tpl.id]={p:pctx.getImageData(0,0,W,H),g:glX.getImageData(0,0,W,H),s:stks.map(o=>Object.assign({},o)),pts:glPts.slice()};
 /* 칠하다 만 그림은 최근 3개까지만 기억해요 (메모리 아끼기) */
 const ks=Object.keys(work);while(ks.length>3)delete work[ks.shift()]}clearRegions();show('scrSelect')};

/* ---------- 2. 색칠하기 ---------- */
const paper=$('#paper');
function fit(){const s=$('#stage'),k=Math.min(s.clientWidth/4,s.clientHeight/3);paper.style.width=k*4+'px';paper.style.height=k*3+'px'}
new ResizeObserver(fit).observe($('#stage'));

/* 색 */
const RB='conic-gradient(#ff3b30,#ff9500,#ffd60a,#22c55e,#38bdf8,#6366f1,#a855f7,#ff3b30)';
$('#colors').innerHTML=COLORS.map(c=>`<button class="sw${c===st.color?' on':''}${c==='rainbow'?' rb':''}" data-c="${c}" style="background:${c==='rainbow'?RB:c}" aria-label="${c==='rainbow'?'무지개색':'색 '+c}"></button>`).join('');
/* 무지개색: 칠하는 길이에 따라 색이 바뀌어요 */
const isRB=()=>st.color==='rainbow';
function hsl2hex(h,sa,l){sa/=100;l/=100;const k=n=>(n+h/30)%12,a=sa*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
 return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
const hueAt=d=>(d*.9)%360;
function colAt(d){return isRB()?hsl2hex(Math.round(hueAt(d)/10)*10,92,55):st.color}
let rbN=0;function nextCol(){if(!isRB())return st.color;rbN++;return hsl2hex((rbN*47)%360,90,56)}
$('#colors').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.color=b.dataset.c;if(selS&&st.mode==='sticker'){selS.c=nextCol();refreshStk()}
 document.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===b));
 document.documentElement.style.setProperty('--cur',isRB()?'url(#rbg)':st.color==='#ffffff'?'#e5e7eb':st.color);drawStampButtons()};

/* 도구 / 무늬 도장 / 스티커 고르기, 셋 중 하나만 골라져요 */
const PATS=[['stripe','줄무늬붓'],['dots','물방울붓'],['check','체크붓'],['zigzag','지그재그붓']];let patI=0;
function choose(kind,val){
 if(kind!=='sticker'&&selS){selS=null;refreshStk()}
 st.mode=kind;st.tool=kind==='tool'?val:st.tool;st.stamp=kind==='stamp'?val:null;st.sticker=kind==='sticker'?val:null;
 document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('on',kind==='tool'&&x.dataset.t===val));
 document.querySelectorAll('.stamp').forEach(x=>x.classList.toggle('on',(kind==='stamp'&&x.dataset.s===val)||(kind==='sticker'&&x.dataset.k===val)));
}
st.mode='tool';
$('#tools').onclick=e=>{const b=e.target.closest('.tool');if(!b)return;
 if(b.dataset.t==='pattern'&&st.mode==='tool'&&st.tool==='pattern'){patI=(patI+1)%PATS.length;b.querySelector('span').textContent=PATS[patI][1];toast(PATS[patI][1])}
 choose('tool',b.dataset.t)};

/* 무늬 도장: 무늬 하나 = 모양 하나, 고른 색으로 찍혀요 */
$('#stamps').onclick=e=>{const b=e.target.closest('.stamp');if(b)choose('stamp',b.dataset.s)};
/* 스티커: 어디에나 어울리는 장식, 끌어서 원하는 곳에 놓아요 */
const STICKERS_BASE=[['crown','왕관'],['hat','꼬깔모자'],['tophat','실크햇'],['bow','리본'],['bigstar','별'],['wand','마법봉'],['balloon','풍선'],['gift','선물상자'],['umbrella','우산'],['wingL','왼쪽 날개'],['wingR','오른쪽 날개'],['cloudbow','구름 무지개']];
const STICKERS_XMAS=[['santahat','산타 모자'],['antlers','루돌프 뿔'],['rednose','루돌프 코'],['ctree','크리스마스 트리'],['snowman','눈사람'],['candycane','지팡이 사탕'],['bells','종'],['stocking','양말'],['wreath','리스'],['gingerman','진저브레드'],['gift','선물상자'],['bigstar','별']];
THEME_SETS.base.stickers=STICKERS_BASE;THEME_SETS.xmas.stickers=STICKERS_XMAS;
THEME_SETS.sea.stickers=[['goggles','물안경'],['divehelm','잠수 헬멧'],['pearl','진주 조개'],['crab','꽃게'],['octopus','문어'],['jelly','해파리'],['starfish','불가사리'],['tfish','열대어'],['seaweed','미역'],['bubbles','물방울'],['anchor','닻'],['sailor','선원 모자']];
THEME_SETS.space.stickers=[['astro','우주인 헬멧'],['antennae','더듬이'],['rocket','로켓'],['saturn','토성'],['ufo','비행접시'],['moonface','초승달'],['comet2','별똥별'],['satellite','인공위성'],['earth','지구'],['alien','외계인'],['bigstar','별'],['constel','별자리']];
THEME_SETS.seol.stickers=[['bokgeon','복건'],['jokduri','족두리'],['gat','갓'],['norigae','노리개'],['bokpouch','복주머니'],['kkotsin','꽃신'],['saekdong','색동'],['buchae','부채'],['yeon','방패연'],['yutset','윷'],['chorong','청사초롱'],['tteokguk','떡국']];
THEME_SETS.dino.stickers=[['hornband','공룡 뿔'],['spikes','등 가시'],['explorer','탐험가 모자'],['eggbaby','아기 공룡'],['bone','뼈다귀'],['leafcrown','나뭇잎 왕관'],['volcano','화산'],['footprint','발자국'],['ptero','익룡'],['magnifier','돋보기'],['palm','야자수'],['trex','티라노']];
THEME_SETS.park.stickers=[['starband','별 머리띠'],['cotton','솜사탕'],['ticket','티켓'],['icecream','아이스크림'],['balloons','풍선 다발'],['popcorn','팝콘'],['pinwheel','바람개비'],['lollipop','막대사탕'],['starglasses','별 안경'],['hotair','열기구'],['ferris','대관람차'],['flagline','깃발 줄']];
THEME_SETS.rbow.stickers=[['rbcrown','무지개 왕관'],['rbbow','무지개 리본'],['heartglasses','하트 안경'],['cloudbow','구름 무지개'],['rbheart','무지개 하트'],['bigstar','별'],['balloons','풍선 다발'],['lollipop','막대사탕'],['pinwheel','바람개비'],['hotair','열기구'],['wingL','왼쪽 날개'],['wingR','오른쪽 날개']];
THEME_SETS.hween.stickers=[['witchhat','마녀 모자'],['jacko','호박 얼굴'],['ghostK','꼬마 유령'],['batK','꼬마 박쥐'],['candycorn','캔디콘'],['wcandy','사탕'],['eyemask','가면'],['catears','고양이 귀'],['broom','빗자루'],['lollipop','막대사탕'],['bigstar','별'],['balloons','풍선 다발']];
let STICKERS=STICKERS_BASE;
/* 스티커마다 붙는 크기 */
const STK_SIZE={witchhat:1.15,catears:1.1,broom:1.1,rbbow:1.1,rbcrown:1.1,wingL:1.7,wingR:1.7,cloudbow:1.6,umbrella:1.25,antlers:1.35,ctree:1.25,snowman:1.25,wreath:1.1,candycane:1.1,gingerman:1.1,goggles:1.2,antennae:1.3,hornband:1.3,spikes:1.4,starband:1.3,leafcrown:1.3,saekdong:1.2,flagline:1.4,seaweed:1.2,ferris:1.2,buchae:1.15};
$('#stickers').onclick=e=>{const b=e.target.closest('.stamp');if(b)choose('sticker',b.dataset.k)};
function drawStampButtons(){
 document.querySelectorAll('#stamps .stamp').forEach((b,i)=>{const x=b.firstChild.getContext('2d');x.clearRect(0,0,96,96);stampAt(x,b.dataset.s,48,48,30,isRB()?hsl2hex((i*40)%360,90,56):st.color,0,0)});
 document.querySelectorAll('#stickers .stamp').forEach((b,i)=>{const x=b.firstChild.getContext('2d');x.clearRect(0,0,96,96);sticker(x,b.dataset.k,48,48,34,isRB()?hsl2hex((i*40+200)%360,90,56):st.color)});
}
/* 테마: 기본, 크리스마스, 바닷속, 우주, 설날, 공룡, 놀이공원, 무지개 나라. 도장, 스티커, 화면 색이 함께 바뀌고 이 기기에만 기억해요.
   이미 붙인 스티커와 찍은 도장은 그림에 그대로 남아요. */
const THEME_FLOAT={"sea": [["sea-f", 0.55, 70], ["sea-t", 0.8, 70]], "space": [["space-u", 0.55, 70], ["space-p", 0.7, 60]], "seol": [["seol-k", 1.35, 46], ["seol-m", 1, 34]], "dino": [["dino-r", 0.55, 74]], "park": [["park-l", 2, 34], ["park-y", 2, 34]], "rbow": [["rbow-c", 0.55, 74], ["rbow-h", 0.9, 30]], "hween": [["g", 1.15, 44], ["b", 0.55, 62]]};
const THEME_FX={xmas:'snow',sea:'bubble',space:'twinkle',seol:'petal',dino:'leaf',park:'confetti',rbow:'rbtwinkle',hween:'hwtwinkle'};
let theme='base';try{const v=localStorage.getItem('cw-theme');if(THEME_SETS[v])theme=v}catch(e){}
function applyTheme(){
 const set=THEME_SETS[theme]||THEME_SETS.base;
 Object.keys(THEME_SETS).forEach(k=>document.documentElement.classList.toggle(k,k===theme&&k!=='base'));
 STAMPS=set.stamps;STICKERS=set.stickers;
 $('#stamps').innerHTML=STAMPS.map(([k,n])=>`<button class="stamp" data-s="${k}" aria-label="${n}"><canvas width="96" height="96"></canvas></button>`).join('');
 $('#stickers').innerHTML=STICKERS.map(([k,n])=>`<button class="stamp" data-k="${k}" aria-label="${n}"><canvas width="96" height="96"></canvas></button>`).join('');
 if(st.mode==='stamp'&&!STAMPS.some(q=>q[0]===st.stamp)||st.mode==='sticker'&&!STICKERS.some(q=>q[0]===st.sticker))choose('tool',st.tool||'crayon');
 else choose(st.mode,st.mode==='stamp'?st.stamp:st.mode==='sticker'?st.sticker:st.tool);
 $('#themeTxt').textContent=set.name+' 테마';
 drawStampButtons();
 let fx=$('#snow');if(fx)fx.remove();
 const kind=THEME_FX[theme];
 if(kind){fx=document.createElement('div');fx.id='snow';fx.className='fx-'+kind;fx.setAttribute('aria-hidden','true');
  for(let i=0;i<24;i++){const f=document.createElement('i');const sz=kind==='twinkle'||kind==='rbtwinkle'||kind==='hwtwinkle'?4+Math.random()*6:6+Math.random()*10;
   f.style.cssText=`left:${Math.random()*100}%;${kind==='twinkle'||kind==='rbtwinkle'||kind==='hwtwinkle'?`top:${Math.random()*100}%;`:''}width:${sz}px;height:${sz}px;animation-duration:${7+Math.random()*7}s,${2.5+Math.random()*2}s;animation-delay:${-Math.random()*14}s,${-Math.random()*3}s;opacity:${.45+Math.random()*.45}`;
   if(kind==='confetti'||kind==='leaf')f.style.background=['#f472b6','#60a5fa','#facc15','#34d399','#a78bfa'][i%5];
   if(kind==='hwtwinkle')f.style.background=['#fb923c','#a78bfa','#a3e635','#fde047'][i%4];
   if(kind==='rbtwinkle')f.style.background=['#ff5a5f','#ff9f43','#ffd93d','#6bcb77','#4dabf7','#b37bff','#ffffff'][i%7];
   if(kind==='leaf')f.style.background=['#4ade80','#22c55e','#a3e635','#facc15'][i%4];
   fx.appendChild(f)}
  /* 테마마다 떠다니는 친구들 (유령, 물고기, 비행접시, 연, 익룡, 풍선, 구름 ...) [이름, 세로/가로 비율, 기본 너비] */
  const FL=THEME_FLOAT[theme]||[];if(FL.length)for(let i=0;i<7;i++){const q=FL[i%FL.length],w=q[2]*(1+Math.random()*.35);const f=document.createElement('i');f.className='hwf '+q[0];
   f.style.cssText=`left:${4+Math.random()*88}%;top:${8+Math.random()*80}%;width:${w}px;height:${w*q[1]}px;animation-duration:${7+Math.random()*5}s;animation-delay:${-Math.random()*8}s`;fx.appendChild(f)}
  document.body.prepend(fx)}
}
function openThemes(){
 $('#themeGrid').innerHTML=Object.keys(THEME_SETS).map(k=>{const set=THEME_SETS[k];return `<button class="tcho${k===theme?' on':''}" data-th="${k}"><span class="tsw tsw-${k}"><canvas width="120" height="120"></canvas></span><b>${set.name}</b></button>`}).join('');
 document.querySelectorAll('#themeGrid .tcho').forEach(b=>{const k=b.dataset.th,set=THEME_SETS[k],x=b.querySelector('canvas').getContext('2d');sticker(x,{base:'crown',xmas:'santahat',sea:'octopus',space:'rocket',seol:'bokpouch',dino:'trex',park:'balloons',rbow:'rbheart',hween:'jacko'}[k],60,62,40,'#f472b6')});
 $('#themeDlg').classList.remove('hidden');
}
$('#themeGrid').onclick=e=>{const b=e.target.closest('.tcho');if(!b)return;theme=b.dataset.th;try{localStorage.setItem('cw-theme',theme)}catch(e){}applyTheme();if(typeof sendTheme==='function')sendTheme(true);$('#themeDlg').classList.add('hidden');toast(THEME_SETS[theme].name+' 테마')};
$('#themeClose').onclick=()=>$('#themeDlg').classList.add('hidden');
$('#themeDlg').onclick=e=>{if(e.target.id==='themeDlg')$('#themeDlg').classList.add('hidden')};
$('#themeBtn').onclick=openThemes;

function lighten(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.round(v+(255-v)*k);return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function shape(x,kind,s,color){
 x.fillStyle=color;
 if(kind==='star'){starPath(x,0,0,s,s*.45);x.fill()}
 else if(kind==='heart'){heartPath(x,0,s*.05,s*.78);x.fill()}
 else if(kind==='dot'){x.beginPath();x.arc(0,0,s*.62,0,7);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(-s*.22,-s*.22,s*.16,0,7);x.fill()}
 else if(kind==='flower'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;x.beginPath();x.arc(Math.cos(a)*s*.5,Math.sin(a)*s*.5,s*.4,0,7);x.fill()}
  x.fillStyle=color==='#ffd60a'||color==='#eab308'?'#ff9500':'#ffd60a';x.beginPath();x.arc(0,0,s*.3,0,7);x.fill()}
 else if(kind==='moon'){x.beginPath();x.arc(0,0,s*.75,Math.PI*.3,Math.PI*1.7,false);x.arc(s*.32,-s*.12,s*.62,Math.PI*1.55,Math.PI*.45,true);x.closePath();x.fill()}
 else if(kind==='sparkle'){x.beginPath();x.moveTo(0,-s);x.quadraticCurveTo(s*.12,-s*.12,s,0);x.quadraticCurveTo(s*.12,s*.12,0,s);x.quadraticCurveTo(-s*.12,s*.12,-s,0);x.quadraticCurveTo(-s*.12,-s*.12,0,-s);x.fill()}
 else if(kind==='note'){x.beginPath();x.ellipse(-s*.28,s*.5,s*.3,s*.22,-.4,0,7);x.fill();x.beginPath();x.ellipse(s*.42,s*.32,s*.3,s*.22,-.4,0,7);x.fill();
  x.fillRect(-s*.04,-s*.75,s*.13,s*1.25);x.fillRect(s*.66,-s*.93,s*.13,s*1.25);x.beginPath();x.moveTo(-s*.04,-s*.75);x.lineTo(s*.79,-s*.93);x.lineTo(s*.79,-s*.62);x.lineTo(-s*.04,-s*.44);x.closePath();x.fill()}
 else if(kind==='clover'){for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2+Math.PI/4);heartPath(x,0,-s*.36,s*.42);x.fill();x.restore()}
  x.strokeStyle=color;x.lineWidth=s*.12;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*.2,s*.6,s*.05,s*.95);x.stroke()}
 else if(kind==='rainbow'){['#ff3b30','#ff9500','#ffd60a','#22c55e','#38bdf8','#a855f7'].forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=s*.16;x.beginPath();x.arc(0,s*.45,s*(.95-i*.16),Math.PI,0);x.stroke()})}
 else if(kind==='snowflake'){x.strokeStyle=color;x.lineCap='round';x.lineWidth=s*.13;x.beginPath();
  for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),n=Math.sin(a);x.moveTo(0,0);x.lineTo(c*s*.92,n*s*.92);
   [.5,.75].forEach((k,j)=>{const L=s*(j?.2:.28),px=c*s*k,py=n*s*k;x.moveTo(px,py);x.lineTo(px+Math.cos(a+.8)*L,py+Math.sin(a+.8)*L);x.moveTo(px,py);x.lineTo(px+Math.cos(a-.8)*L,py+Math.sin(a-.8)*L)})}
  x.stroke()}
 else if(kind==='xtree'){[[.85,.55,-.15],[.68,.15,-.55],[.5,-.25,-.95]].forEach(q=>{x.beginPath();x.moveTo(-q[0]*s,q[1]*s);x.lineTo(0,q[2]*s);x.lineTo(q[0]*s,q[1]*s);x.closePath();x.fill()});x.fillRect(-s*.14,s*.5,s*.28,s*.42)}
 else if(kind==='bell'){x.beginPath();x.moveTo(-s*.75,s*.45);x.quadraticCurveTo(-s*.55,s*.3,-s*.52,-s*.1);x.quadraticCurveTo(-s*.5,-s*.72,0,-s*.74);x.quadraticCurveTo(s*.5,-s*.72,s*.52,-s*.1);x.quadraticCurveTo(s*.55,s*.3,s*.75,s*.45);x.closePath();x.fill();
  x.beginPath();x.arc(0,s*.56,s*.17,0,7);x.fill();x.beginPath();x.arc(0,-s*.82,s*.12,0,7);x.fill();
  x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(-s*.25,-s*.3,s*.08,s*.22,.25,0,7);x.fill()}
 else if(kind==='holly'){const leaf=r=>{x.save();x.rotate(r);x.beginPath();x.moveTo(0,0);
   x.quadraticCurveTo(s*.15,-s*.2,s*.3,-s*.16);x.quadraticCurveTo(s*.35,-s*.32,s*.52,-s*.28);x.quadraticCurveTo(s*.6,-s*.42,s*.78,-s*.36);x.quadraticCurveTo(s*.95,-s*.1,s*.95,0);
   x.quadraticCurveTo(s*.95,s*.1,s*.78,s*.36);x.quadraticCurveTo(s*.6,s*.42,s*.52,s*.28);x.quadraticCurveTo(s*.35,s*.32,s*.3,s*.16);x.quadraticCurveTo(s*.15,s*.2,0,0);x.fill();x.restore()};
  leaf(-Math.PI*.82);leaf(-Math.PI*.18);const bc=color==='#ff3b30'||color==='#e53935'?'#7f1d1d':'#e11d48';
  [[-.16,.12],[.16,.12],[0,-.08]].forEach(q=>{x.fillStyle=bc;x.beginPath();x.arc(q[0]*s,q[1]*s+s*.12,s*.2,0,7);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.arc(q[0]*s-s*.06,q[1]*s+s*.06,s*.05,0,7);x.fill()})}
 else if(kind==='cane'){x.lineCap='round';const p=()=>{x.beginPath();x.moveTo(s*.1,s*.95);x.lineTo(s*.1,-s*.35);x.arc(-s*.22,-s*.35,s*.32,0,Math.PI,true);x.lineTo(-s*.54,-s*.15)};
  x.strokeStyle=color;x.lineWidth=s*.3;p();x.stroke();x.lineCap='butt';x.strokeStyle=color==='#ffffff'?'#e53935':'#ffffff';x.lineWidth=s*.3;x.setLineDash([s*.14,s*.16]);p();x.stroke();x.setLineDash([])}
 else if(kind==='ornament'){x.beginPath();x.arc(0,s*.15,s*.72,0,7);x.fill();x.fillStyle='#9ca3af';x.fillRect(-s*.2,-s*.72,s*.4,s*.22);
  x.strokeStyle='#9ca3af';x.lineWidth=s*.08;x.beginPath();x.arc(0,-s*.82,s*.12,0,7);x.stroke();
  x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=s*.1;x.beginPath();x.moveTo(-s*.7,s*.1);x.quadraticCurveTo(0,s*.35,s*.7,s*.1);x.stroke();
  x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(-s*.3,-s*.15,s*.1,s*.16,.5,0,7);x.fill()}
 else if(kind==='mitten'){x.beginPath();x.moveTo(-s*.45,s*.35);x.lineTo(-s*.5,-s*.35);x.quadraticCurveTo(-s*.5,-s*.85,0,-s*.85);x.quadraticCurveTo(s*.42,-s*.85,s*.42,-s*.4);
  x.lineTo(s*.45,-s*.25);x.quadraticCurveTo(s*.75,-s*.45,s*.8,-s*.15);x.quadraticCurveTo(s*.8,s*.05,s*.42,s*.2);x.lineTo(s*.42,s*.35);x.closePath();x.fill();
  x.fillStyle=color==='#ffffff'?'#e5e7eb':'#ffffff';x.beginPath();x.roundRect?x.roundRect(-s*.55,s*.3,s*1.05,s*.42,s*.12):x.rect(-s*.55,s*.3,s*1.05,s*.42);x.fill()}
 else if(kind==='xgift'){x.fillRect(-s*.7,-s*.3,s*1.4,s*1.1);x.strokeStyle=color;x.lineWidth=s*.16;x.lineCap='round';x.beginPath();x.moveTo(0,-s*.34);x.quadraticCurveTo(-s*.62,-s*.98,-s*.46,-s*.4);x.moveTo(0,-s*.34);x.quadraticCurveTo(s*.62,-s*.98,s*.46,-s*.4);x.stroke();
  const w=color==='#ffffff'?'#e53935':'#ffffff';x.fillStyle=w;x.fillRect(-s*.11,-s*.3,s*.22,s*1.1);x.fillRect(-s*.7,s*.1,s*1.4,s*.2)}
 else if(typeof extShape==='function'&&extShape(x,kind,s,color)){}
}
function stampAt(ctx,kind,px,py,s,color,rot,shadow){
 ctx.save();ctx.translate(px,py);ctx.rotate(rot);
 if(color==='#ffffff'&&shadow!==1){ctx.save();ctx.translate(2,2);shape(ctx,kind,s,'#d1d5db');ctx.restore()}
 shape(ctx,kind,s,color);ctx.restore();
}
/* 스티커 그림: 크기 R 기준(-1~1)으로 그려요 */
function sticker(ctx,kind,px,py,R,color){
 const x=ctx;x.save();x.translate(px,py);x.scale(R,R);x.lineJoin=x.lineCap='round';
 const K='#1f2937',ell=(cx,cy,rx,ry,f,st2,lw)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);if(f){x.fillStyle=f;x.fill()}if(st2){x.strokeStyle=st2;x.lineWidth=lw||.07;x.stroke()}};
 const col=color==='#ffffff'?'#f472b6':color;
 if(kind==='none'){}
 else if(kind==='crown'){x.fillStyle='#facc15';x.strokeStyle='#b45309';x.lineWidth=.06;x.beginPath();x.moveTo(-.8,.45);x.lineTo(-.8,-.35);x.lineTo(-.4,.05);x.lineTo(0,-.6);x.lineTo(.4,.05);x.lineTo(.8,-.35);x.lineTo(.8,.45);x.closePath();x.fill();x.stroke();
  ell(-.45,.25,.1,.1,'#ef4444');ell(0,.25,.11,.11,'#3b82f6');ell(.45,.25,.1,.1,'#22c55e');[-.8,0,.8].forEach((c,i)=>ell(c,i===1?-.62:-.38,.09,.09,'#fde68a','#b45309',.04))}
 else if(kind==='bow'){x.fillStyle=col;x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.05;
  x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-.5,-.7,-.85,-.35);x.quadraticCurveTo(-.95,.1,-.8,.4);x.quadraticCurveTo(-.4,.55,0,0);x.fill();x.stroke();
  x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(.5,-.7,.85,-.35);x.quadraticCurveTo(.95,.1,.8,.4);x.quadraticCurveTo(.4,.55,0,0);x.fill();x.stroke();
  ell(0,0,.17,.2,col,'rgba(0,0,0,.35)',.05);ell(-.05,-.06,.05,.05,'rgba(255,255,255,.7)')}
 else if(kind==='glasses'){x.strokeStyle=K;x.lineWidth=.09;x.fillStyle='rgba(186,230,253,.45)';[-.45,.45].forEach(c=>{x.beginPath();x.arc(c,0,.33,0,7);x.fill();x.stroke()});
  x.beginPath();x.moveTo(-.12,-.05);x.quadraticCurveTo(0,-.16,.12,-.05);x.stroke();x.beginPath();x.moveTo(-.78,-.05);x.lineTo(-.95,-.15);x.moveTo(.78,-.05);x.lineTo(.95,-.15);x.stroke()}
 else if(kind==='hat'){x.fillStyle=col;x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.05;x.beginPath();x.moveTo(-.55,.6);x.lineTo(0,-.7);x.lineTo(.55,.6);x.closePath();x.fill();x.stroke();
  x.save();x.clip();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=.12;[-.3,.05,.4].forEach(y=>{x.beginPath();x.moveTo(-.7,y+.2);x.lineTo(.7,y-.15);x.stroke()});x.restore();
  ell(0,-.72,.16,.16,'#facc15','#b45309',.04);x.fillStyle='#fde68a';x.fillRect(-.6,.55,1.2,.12)}
 else if(kind==='tophat'){x.fillStyle='#1f2937';x.fillRect(-.42,-.75,.84,.95);ell(0,-.75,.42,.1,'#374151');x.fillStyle=col;x.fillRect(-.42,-.02,.84,.2);ell(0,.25,.8,.15,'#1f2937')}
 else if(kind==='bowtie'){x.fillStyle=col;x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.05;
  x.beginPath();x.moveTo(-.12,0);x.lineTo(-.8,-.42);x.quadraticCurveTo(-.92,0,-.8,.42);x.closePath();x.fill();x.stroke();
  x.beginPath();x.moveTo(.12,0);x.lineTo(.8,-.42);x.quadraticCurveTo(.92,0,.8,.42);x.closePath();x.fill();x.stroke();
  x.beginPath();x.roundRect?x.roundRect(-.17,-.2,.34,.4,.08):x.rect(-.17,-.2,.34,.4);x.fill();x.stroke();ell(-.45,-.1,.05,.05,'rgba(255,255,255,.7)');ell(.5,.12,.05,.05,'rgba(255,255,255,.7)')}
 else if(kind==='flowerpin'){x.fillStyle='#22c55e';x.beginPath();x.ellipse(.45,.45,.32,.14,-.6,0,7);x.fill();
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;ell(Math.cos(a)*.38,Math.sin(a)*.38,.3,.3,col,'rgba(0,0,0,.25)',.04)}ell(0,0,.22,.22,'#facc15','#d97706',.04)}
 else if(kind==='wand'){x.strokeStyle='#7c3aed';x.lineWidth=.12;x.beginPath();x.moveTo(-.7,.75);x.lineTo(.15,-.1);x.stroke();x.strokeStyle='#fff';x.lineWidth=.04;x.beginPath();x.moveTo(-.55,.6);x.lineTo(-.4,.45);x.moveTo(-.25,.3);x.lineTo(-.1,.15);x.stroke();
  x.save();x.translate(.35,-.32);x.fillStyle='#facc15';x.strokeStyle='#d97706';x.lineWidth=.05;starPath(x,0,0,.45,.2);x.fill();x.stroke();x.restore();
  x.fillStyle='#fde68a';[[.85,-.8,.09],[.9,.05,.07],[-.15,-.75,.07]].forEach(q=>{x.beginPath();x.arc(q[0],q[1],q[2],0,7);x.fill()})}
 else if(kind==='balloon'){x.strokeStyle='#6b7280';x.lineWidth=.04;x.beginPath();x.moveTo(0,.38);x.quadraticCurveTo(.18,.65,-.05,.95);x.stroke();
  ell(0,-.25,.45,.58,col,'rgba(0,0,0,.25)',.04);x.fillStyle=col;x.beginPath();x.moveTo(-.08,.36);x.lineTo(.08,.36);x.lineTo(0,.28);x.closePath();x.fill();ell(-.17,-.48,.08,.15,'rgba(255,255,255,.65)')}
 else if(kind==='bigstar'){x.fillStyle='#facc15';x.strokeStyle='#d97706';x.lineWidth=.07;x.lineJoin='round';starPath(x,0,.04,.85,.4);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(-.18,-.22,.12,.07,-.6,0,7);x.fill()}
 else if(kind==='icecream'){x.fillStyle='#e0a458';x.strokeStyle='#b7791f';x.lineWidth=.05;x.beginPath();x.moveTo(-.38,-.05);x.lineTo(0,.95);x.lineTo(.38,-.05);x.closePath();x.fill();x.stroke();
  x.save();x.clip();x.strokeStyle='rgba(183,121,31,.7)';x.lineWidth=.04;for(let k=-1;k<=1;k+=.25){x.beginPath();x.moveTo(k-.4,-.05);x.lineTo(k+.4,.95);x.moveTo(k+.4,-.05);x.lineTo(k-.4,.95);x.stroke()}x.restore();
  ell(0,-.3,.46,.38,col,'rgba(0,0,0,.2)',.04);x.fillStyle=col;x.beginPath();x.moveTo(-.46,-.25);x.quadraticCurveTo(-.3,.05,-.15,-.08);x.quadraticCurveTo(0,.08,.15,-.08);x.quadraticCurveTo(.3,.05,.46,-.25);x.closePath();x.fill();
  ell(-.15,-.45,.1,.07,'rgba(255,255,255,.6)');ell(.08,-.78,.13,.13,'#e11d48');x.strokeStyle='#15803d';x.lineWidth=.04;x.beginPath();x.moveTo(.08,-.9);x.quadraticCurveTo(.15,-1.02,.28,-1);x.stroke()}
 else if(kind==='wingL'||kind==='wingR'){if(kind==='wingL')x.scale(-1,1);
  x.fillStyle='#fff';x.strokeStyle=color==='#ffffff'||color==='#000'?(color==='#000'?'#000':'#94a3b8'):col;x.lineWidth=.06;
  x.beginPath();x.moveTo(-.6,.4);x.quadraticCurveTo(-.75,-.5,.15,-.8);x.quadraticCurveTo(.85,-.95,.95,-.55);x.quadraticCurveTo(.65,-.45,.82,-.22);x.quadraticCurveTo(.5,-.15,.62,.08);
  x.quadraticCurveTo(.28,.1,.34,.33);x.quadraticCurveTo(.05,.36,.05,.55);x.quadraticCurveTo(-.3,.6,-.6,.4);x.closePath();x.fill();x.stroke();
  x.beginPath();x.moveTo(-.45,.25);x.quadraticCurveTo(0,-.3,.7,-.5);x.moveTo(-.42,.35);x.quadraticCurveTo(.05,-.02,.52,-.1);x.moveTo(-.4,.45);x.quadraticCurveTo(-.05,.25,.25,.25);x.stroke()}
 else if(kind==='cloudbow'){const C=['#ff3b30','#ff9500','#ffd60a','#22c55e','#38bdf8','#6366f1','#a855f7'];
  C.forEach((c,i)=>{x.strokeStyle=color==='#000'?'#000':c;x.lineWidth=.105;x.beginPath();x.arc(.15,.45,.92-i*.1,Math.PI,0);x.stroke()});
  const cloud=(cx,cy,k)=>{x.fillStyle=color==='#000'?'#000':'#fff';x.strokeStyle=color==='#000'?'#000':'#cbd5e1';x.lineWidth=.04;
   [[-.25,.05,.22],[0,-.08,.28],[.25,.03,.22],[.42,.12,.15],[-.42,.13,.15]].forEach(q=>{x.beginPath();x.arc(cx+q[0]*k,cy+q[1]*k,q[2]*k,0,7);x.fill();x.stroke()});
   x.beginPath();x.rect(cx-.45*k,cy+.05*k,.9*k,.22*k);x.fill()};
  cloud(-.66,.48,1.2);cloud(.98,.5,.8)}
 else if(kind==='gift'){x.fillStyle=col;x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.05;x.fillRect(-.6,-.1,1.2,.8);x.strokeRect(-.6,-.1,1.2,.8);
  x.fillRect(-.7,-.35,1.4,.27);x.strokeRect(-.7,-.35,1.4,.27);x.fillStyle='#facc15';x.fillRect(-.1,-.35,.2,1.05);
  x.strokeStyle='#d97706';x.lineWidth=.08;x.beginPath();x.moveTo(0,-.35);x.quadraticCurveTo(-.55,-.85,-.45,-.35);x.moveTo(0,-.35);x.quadraticCurveTo(.55,-.85,.45,-.35);x.stroke()}
 else if(kind==='umbrella'){x.strokeStyle='#6b7280';x.lineWidth=.07;x.beginPath();x.moveTo(0,-.05);x.lineTo(0,.7);x.quadraticCurveTo(0,.9,-.2,.85);x.stroke();
  x.fillStyle=col;x.beginPath();x.moveTo(-.95,0);x.quadraticCurveTo(-.9,-.85,0,-.85);x.quadraticCurveTo(.9,-.85,.95,0);
  [.63,.32,0,-.32,-.63].forEach(c=>x.quadraticCurveTo(c+.16,-.18,c,-.0));x.closePath();x.fill();
  x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=.05;x.beginPath();x.moveTo(0,-.85);x.lineTo(0,0);x.moveTo(0,-.85);x.quadraticCurveTo(-.35,-.6,-.32,0);x.moveTo(0,-.85);x.quadraticCurveTo(.35,-.6,.32,0);x.stroke();
  ell(0,-.88,.05,.05,'#6b7280')}
 else if(kind==='santahat'){x.fillStyle='#e53935';x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=.04;x.beginPath();x.moveTo(-.72,.42);x.quadraticCurveTo(-.55,-.55,.1,-.72);x.quadraticCurveTo(.62,-.8,.85,-.2);x.quadraticCurveTo(.55,-.42,.45,-.2);x.quadraticCurveTo(.6,.1,.72,.42);x.closePath();x.fill();x.stroke();
  x.fillStyle='#fff';x.strokeStyle='#cbd5e1';x.beginPath();x.roundRect?x.roundRect(-.85,.3,1.7,.36,.18):x.rect(-.85,.3,1.7,.36);x.fill();x.stroke();ell(.85,-.18,.2,.2,'#fff','#cbd5e1',.04);ell(-.4,-.15,.08,.12,'rgba(255,255,255,.35)')}
 else if(kind==='antlers'){x.strokeStyle='#8d5a3b';x.lineWidth=.13;x.lineCap='round';[-1,1].forEach(k=>{x.beginPath();x.moveTo(.32*k,.35);x.quadraticCurveTo(.45*k,-.2,.8*k,-.75);x.moveTo(.52*k,-.15);x.lineTo(.9*k,-.25);x.moveTo(.66*k,-.48);x.lineTo(.5*k,-.82);x.moveTo(.4*k,.12);x.lineTo(.18*k,-.25);x.stroke()});
  x.strokeStyle='#e11d48';x.lineWidth=.12;x.beginPath();x.arc(0,1.05,.75,Math.PI*1.18,Math.PI*1.82);x.stroke();ell(-.25,.42,.12,.1,'#e11d48');ell(.25,.42,.12,.1,'#e11d48')}
 else if(kind==='rednose'){ell(0,0,.55,.5,'#ef233c','#9b1c31',.05);ell(-.2,-.2,.16,.11,'rgba(255,255,255,.7)');
  x.strokeStyle='rgba(255,220,120,.9)';x.lineWidth=.06;[[-.8,-.5],[.82,-.42],[.78,.5],[-.75,.48]].forEach(q=>{x.beginPath();x.moveTo(q[0]*.92,q[1]*.92);x.lineTo(q[0]*1.15,q[1]*1.15);x.stroke()})}
 else if(kind==='ctree'){x.fillStyle='#7c4a2d';x.fillRect(-.12,.6,.24,.3);x.fillStyle='#16a34a';x.strokeStyle='#14532d';x.lineWidth=.04;
  [[.68,.65,.05],[.52,.25,-.32],[.36,-.12,-.66]].forEach(q=>{x.beginPath();x.moveTo(-q[0],q[1]);x.lineTo(0,q[2]-.32);x.lineTo(q[0],q[1]);x.closePath();x.fill();x.stroke()});
  [[-.3,.5,'#ef4444'],[.25,.45,'#3b82f6'],[0,.18,'#facc15'],[-.18,-.05,'#ec4899'],[.2,-.18,'#ef4444'],[.38,.08,'#a855f7'],[-.4,.25,'#facc15'],[-.02,-.42,'#3b82f6']].forEach(q=>ell(q[0],q[1],.07,.07,q[2]));
  x.save();x.translate(0,-.95);x.fillStyle='#facc15';x.strokeStyle='#d97706';starPath(x,0,0,.2,.09);x.fill();x.stroke();x.restore()}
 else if(kind==='snowman'){ell(0,.48,.45,.42,'#fff','#94a3b8',.04);ell(0,-.2,.32,.3,'#fff','#94a3b8',.04);
  x.fillStyle=col;x.fillRect(-.3,.03,.6,.12);x.fillRect(.12,.08,.12,.32);ell(-.1,-.27,.04,.04,K);ell(.1,-.27,.04,.04,K);
  x.fillStyle='#fb923c';x.beginPath();x.moveTo(0,-.2);x.lineTo(.26,-.15);x.lineTo(0,-.12);x.closePath();x.fill();[.35,.55].forEach(y=>ell(0,y,.04,.04,K));
  x.fillStyle=K;x.fillRect(-.22,-.85,.44,.38);x.fillRect(-.34,-.5,.68,.07);x.strokeStyle='#8d5a3b';x.lineWidth=.05;x.beginPath();x.moveTo(-.4,.35);x.lineTo(-.82,.05);x.moveTo(.4,.35);x.lineTo(.82,.05);x.stroke()}
 else if(kind==='candycane'){x.lineCap='round';const p=()=>{x.beginPath();x.moveTo(.15,.9);x.lineTo(.15,-.35);x.arc(-.17,-.35,.32,0,Math.PI,true);x.lineTo(-.49,-.15)};
  x.strokeStyle='#cbd5e1';x.lineWidth=.32;p();x.stroke();x.strokeStyle='#fff';x.lineWidth=.26;p();x.stroke();x.lineCap='butt';x.strokeStyle='#e53935';x.setLineDash([.13,.15]);p();x.stroke();x.setLineDash([])}
 else if(kind==='bells'){[[-.32,.05,-.25],[.32,.05,.25]].forEach(q=>{x.save();x.translate(q[0],q[1]);x.rotate(q[2]);x.fillStyle='#facc15';x.strokeStyle='#b45309';x.lineWidth=.04;
   x.beginPath();x.moveTo(-.38,.4);x.quadraticCurveTo(-.28,.25,-.27,-.05);x.quadraticCurveTo(-.25,-.42,0,-.43);x.quadraticCurveTo(.25,-.42,.27,-.05);x.quadraticCurveTo(.28,.25,.38,.4);x.closePath();x.fill();x.stroke();ell(0,.48,.08,.08,'#b45309');x.restore()});
  x.fillStyle='#e53935';x.beginPath();x.moveTo(0,-.45);x.quadraticCurveTo(-.45,-.9,-.5,-.45);x.quadraticCurveTo(-.3,-.35,0,-.45);x.quadraticCurveTo(.3,-.35,.5,-.45);x.quadraticCurveTo(.45,-.9,0,-.45);x.fill();ell(0,-.45,.1,.1,'#b91c1c');
  x.strokeStyle='#16a34a';x.lineWidth=.06;x.beginPath();x.moveTo(-.1,-.4);x.lineTo(-.22,-.15);x.moveTo(.1,-.4);x.lineTo(.22,-.15);x.stroke()}
 else if(kind==='stocking'){const c2=color==='#ffffff'||color==='#000'?(color==='#000'?'#000':'#e53935'):col;x.fillStyle=c2;x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=.04;
  x.beginPath();x.moveTo(-.3,-.55);x.lineTo(.3,-.55);x.lineTo(.3,.25);x.quadraticCurveTo(.32,.85,-.25,.82);x.lineTo(-.62,.82);x.quadraticCurveTo(-.85,.6,-.6,.42);x.lineTo(-.3,.3);x.closePath();x.fill();x.stroke();
  x.fillStyle='#fff';x.strokeStyle='#cbd5e1';x.fillRect(-.38,-.85,.76,.32);x.strokeRect(-.38,-.85,.76,.32);ell(-.55,.62,.1,.1,'rgba(255,255,255,.5)')}
 else if(kind==='wreath'){x.strokeStyle='#15803d';x.lineWidth=.32;x.beginPath();x.arc(0,0,.6,0,7);x.stroke();x.strokeStyle='#22c55e';x.lineWidth=.12;
  for(let i=0;i<14;i++){const a=i*Math.PI/7;x.beginPath();x.arc(Math.cos(a)*.6,Math.sin(a)*.6,.12,a,a+2.4);x.stroke()}
  [[.6,-.2],[-.55,.3],[.2,.58],[-.3,-.52],[.45,.4]].forEach(q=>ell(q[0],q[1],.07,.07,'#e11d48'));
  x.fillStyle='#e53935';x.beginPath();x.moveTo(0,.62);x.quadraticCurveTo(-.45,.3,-.42,.75);x.quadraticCurveTo(-.2,.72,0,.62);x.quadraticCurveTo(.2,.72,.42,.75);x.quadraticCurveTo(.45,.3,0,.62);x.fill();ell(0,.62,.08,.08,'#b91c1c')}
 else if(kind==='gingerman'){x.fillStyle='#c97b3c';x.strokeStyle='#8b4a1c';x.lineWidth=.04;x.beginPath();x.arc(0,-.58,.28,0,7);x.moveTo(-.22,-.35);
  x.lineTo(-.72,-.3);x.arc(-.72,-.18,.12,-Math.PI/2,Math.PI/2,true);x.lineTo(-.3,-.05);x.lineTo(-.45,.72);x.arc(-.32,.8,.14,Math.PI,0,true);x.lineTo(0,.4);x.lineTo(.18,.8);x.arc(.32,.8,.14,Math.PI,0,true);
  x.lineTo(.3,-.05);x.lineTo(.72,-.06);x.arc(.72,-.18,.12,Math.PI/2,-Math.PI/2,true);x.lineTo(.22,-.35);x.closePath();x.fill();x.stroke();
  x.strokeStyle='#fff';x.lineWidth=.05;x.beginPath();x.moveTo(-.68,-.24);x.lineTo(-.6,-.12);x.moveTo(.68,-.24);x.lineTo(.6,-.12);x.moveTo(-.36,.66);x.lineTo(-.24,.7);x.moveTo(.36,.66);x.lineTo(.24,.7);x.stroke();
  ell(-.1,-.62,.04,.04,'#fff');ell(.1,-.62,.04,.04,'#fff');x.beginPath();x.arc(0,-.56,.12,.3,Math.PI-.3);x.stroke();[-.1,.1,.3].forEach(y=>ell(0,y,.06,.06,col))}
 else if(typeof extSticker==='function'&&extSticker(x,kind,col,color,ell,K)){}
 x.restore();
}
applyTheme();

/* 선 밖으로 안 나가게: 도안 선으로 나뉜 칸을 미리 계산해 두고, 시작한 칸 안에만 칠해요 */
let labels=null,regionCache={},regionOrder=[];
/* 칸 모양 그림판은 메모리를 많이 써서 최근 4개만 남기고 바로 비워요 */
function freeC(c){if(c){c.width=0;c.height=0}}
function clearRegions(){for(const k in regionCache)freeC(regionCache[k]);regionCache={};regionOrder=[]}
function buildLabels(){
 const d=lctx.getImageData(0,0,W,H).data,N=W*H,lab=new Int32Array(N),stack=[];let id=0;
 for(let i=0;i<N;i++)if(d[i*4+3]>110)lab[i]=-1;
 for(let i=0;i<N;i++){if(lab[i])continue;id++;lab[i]=id;stack.push(i);
  while(stack.length){const j=stack.pop(),x=j%W;
   if(x>0&&!lab[j-1]){lab[j-1]=id;stack.push(j-1)}if(x<W-1&&!lab[j+1]){lab[j+1]=id;stack.push(j+1)}
   if(j>=W&&!lab[j-W]){lab[j-W]=id;stack.push(j-W)}if(j+W<N&&!lab[j+W]){lab[j+W]=id;stack.push(j+W)}}}
 labels=lab;
}
function regionAt(p){
 if(!labels)buildLabels();
 const x0=Math.round(p[0]),y0=Math.round(p[1]);
 for(let r=0;r<=30;r+=2)for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const x=x0+dx,y=y0+dy;if(x<0||y<0||x>=W||y>=H)continue;const v=labels[y*W+x];if(v>0)return v}
 return 0;
}
function regionCanvas(id){
 if(regionCache[id])return regionCache[id];
 const N=W*H,m=new Uint8Array(N);let x0=W,x1=0;for(let i=0;i<N;i++)if(labels[i]===id){m[i]=1;const x=i%W;if(x<x0)x0=x;if(x>x1)x1=x}
 for(let it=0;it<4;it++){const n=m.slice();for(let i=0;i<N;i++){if(m[i])continue;const x=i%W;if((x>0&&m[i-1])||(x<W-1&&m[i+1])||(i>=W&&m[i-W])||(i+W<N&&m[i+W]))n[i]=1}m.set(n)}
 const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d'),im=cx.createImageData(W,H);
 for(let i=0;i<N;i++)if(m[i])im.data[i*4+3]=255;cx.putImageData(im,0,0);
 c.x0=x0;c.x1=x1;regionCache[id]=c;regionOrder.push(id);
 while(regionOrder.length>4){const o=regionOrder.shift();freeC(regionCache[o]);delete regionCache[o]}
 return c;
}

/* 한 번 그리는 동안(손가락을 떼기 전까지) 쓰는 임시 그림판 */
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const gC=mk(),gX=gC.getContext('2d'),clipC=mk(),clipX=clipC.getContext('2d'),baseC=mk(),baseX=baseC.getContext('2d');
/* 반짝이: 반짝이 칠한 곳을 따로 기억해서 화면에서 반짝이고, TV에도 보내요 */
const glC=mk(),glX=glC.getContext('2d'),glBaseC=mk(),glBaseX=glBaseC.getContext('2d'),ggC=mk(),ggX=ggC.getContext('2d'),gclipC=mk(),gclipX=gclipC.getContext('2d');
let glPts=[],glData=null;
/* 스티커 자리: 도안 밖에 붙인 스티커도 TV에 보이도록 따로 기억해요 */
const stC=mk(),stX=stC.getContext('2d');
let drawing=false,last=null,region=null,acc=0,dist=0,sprayT=0;
function pos(e){const r=paper.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
const CR=15;
function crayon(a,b,colorFn){
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/2.5));
 for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;gX.fillStyle=typeof colorFn==='function'?colorFn(dist+d*i/n):colorFn;
  for(let k=0;k<16;k++){const ang=Math.random()*6.283,r=Math.sqrt(Math.random())*CR;gX.globalAlpha=.45+Math.random()*.5;gX.fillRect(x+Math.cos(ang)*r-1.4,y+Math.sin(ang)*r-1.4,2.8,2.8)}}
 gX.globalAlpha=1;
}
function line(ctx,a,b,style,w){ctx.strokeStyle=style;ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0]+.01,b[1]);ctx.stroke()}
function sprayAt(p,n){gX.fillStyle=colAt(dist);for(let k=0;k<n;k++){const ang=Math.random()*6.283,r=Math.pow(Math.random(),.7)*30;gX.globalAlpha=.5+Math.random()*.5;const s=1.2+Math.random()*2.2;gX.fillRect(p[0]+Math.cos(ang)*r-s/2,p[1]+Math.sin(ang)*r-s/2,s,s)}gX.globalAlpha=1}
const softCache={};
function soft(color){if(softCache[color])return softCache[color];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);
 g.addColorStop(0,color);g.addColorStop(.6,color);g.addColorStop(1,'rgba(255,255,255,0)');x.globalAlpha=.11;x.fillStyle=g;x.fillRect(0,0,64,64);
 const o=document.createElement('canvas');o.width=o.height=64;const ox=o.getContext('2d');ox.drawImage(c,0,0);return softCache[color]=o}
function water(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/4)),img=soft(colAt(dist));
 for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n,s=50+Math.random()*16;gX.drawImage(img,x-s/2+(Math.random()-.5)*4,y-s/2+(Math.random()-.5)*4,s,s)}}
function glitterStroke(a,b){
 line(gX,a,b,colAt(dist),18);line(ggX,a,b,'#fff',18);
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/5);
 for(let i=0;i<n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t+(Math.random()-.5)*14,y=a[1]+(b[1]-a[1])*t+(Math.random()-.5)*14;
  gX.fillStyle=Math.random()<.5?'rgba(255,255,255,.85)':'rgba(255,236,150,.9)';gX.fillRect(x-1,y-1,2.2,2.2);if(glPts.length<6000)glPts.push([x,y])}
}
const SS=42; /* 도장 크기 */
const STK=58; /* 스티커 크기 */
function stampOnce(p){const rot=st.stamp==='rainbow'?0:(Math.random()-.5)*.6;stampAt(gX,st.stamp,p[0],p[1],SS*(.9+Math.random()*.2),nextCol(),rot,0)}
let stkCol='#000';
function paintStep(a,b){
 if(st.mode==='stamp'){acc+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(acc>=SS*2.1){acc=0;stampOnce(b)}return}
 if(st.mode==='sticker'){gX.clearRect(0,0,W,H);sticker(gX,st.sticker,b[0],b[1],STK*(STK_SIZE[st.sticker]||1),stkCol);return}
 const t=st.tool;
 if(t==='crayon')crayon(a,b,isRB()?colAt:st.color);
 else if(t==='marker')line(gX,a,b,colAt(dist),34);
 else if(t==='pen')line(gX,a,b,colAt(dist),12);
 else if(t==='eraser')line(gX,a,b,'#000',46);
 else if(t==='spray')sprayAt(b,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2)*3+4);
 else if(t==='water')water(a,b);
 else if(t==='glitter')glitterStroke(a,b);
 else if(t==='pattern')line(gX,a,b,gX.createPattern(tile(PATS[patI][0],colAt(dist)),'repeat'),34);
 else if(t==='polka')line(gX,a,b,gX.createPattern(tile('dots',colAt(dist)),'repeat'),34);
 dist+=Math.hypot(b[0]-a[0],b[1]-a[1]);
}
function clipTo(src,dstC,dstX){if(!region)return src;dstX.globalCompositeOperation='copy';dstX.drawImage(src,0,0);dstX.globalCompositeOperation='destination-in';dstX.drawImage(region,0,0);dstX.globalCompositeOperation='source-over';return dstC}
const erasing=()=>st.mode==='tool'&&st.tool==='eraser';
function commit(){
 /* 지금 획을 (필요하면 칸 안으로 잘라서) 원래 그림 위에 합쳐요 */
 const src=clipTo(gC,clipC,clipX);
 pctx.globalCompositeOperation='copy';pctx.drawImage(baseC,0,0);
 pctx.globalCompositeOperation=erasing()?'destination-out':'source-over';if(st.mode==='tool'&&st.tool==='marker')pctx.globalAlpha=.42;pctx.drawImage(src,0,0);pctx.globalAlpha=1;
 pctx.globalCompositeOperation='source-over';
 if(st.mode==='tool'&&(st.tool==='glitter'||st.tool==='eraser')){
  glX.globalCompositeOperation='copy';glX.drawImage(glBaseC,0,0);
  if(st.tool==='eraser'){glX.globalCompositeOperation='destination-out';glX.drawImage(src,0,0)}
  else{glX.globalCompositeOperation='source-over';glX.drawImage(clipTo(ggC,gclipC,gclipX),0,0)}
  glX.globalCompositeOperation='source-over';
 }
}
/* 스티커는 하나하나 따로 붙어 있는 물건이에요. 선보다 위에 보이고, 눌러서 고르면 옮기기, 크기 바꾸기(오른쪽 아래 동그라미), 지우기(오른쪽 위 ×)를 할 수 있어요.
 * TV로 보낼 때만 그림 위에 합쳐서 보내요 (예전과 같은 모양). */
const skX=$('#cStk').getContext('2d');
const SBOX=o=>o.s*1.12,SH=24; /* 고른 틀 반 크기, 손잡이 반지름 */
/* 손잡이 자리: 스티커가 종이 끝에 걸려도 손잡이는 늘 종이 안에 보여요 */
const HX=o=>Math.min(W-SH-4,o.x+SBOX(o)),HT=o=>Math.max(SH+4,o.y-SBOX(o)),HB=o=>Math.min(H-SH-4,o.y+SBOX(o));
const EDGE=34; /* 스티커 가운데가 종이 끝에서 이만큼 안쪽까지 오면 '버리는 곳' */
const atEdge=o=>o.x<EDGE||o.y<EDGE||o.x>W-EDGE||o.y>H-EDGE;
function drawStks(ctx,disp){stks.forEach(o=>{const gone=disp&&sDrag&&sDrag.o===o&&sDrag.mode==='move'&&atEdge(o);if(gone)ctx.globalAlpha=.35;sticker(ctx,o.k,o.x,o.y,o.s,o.c);ctx.globalAlpha=1})}
function refreshStk(){
 skX.clearRect(0,0,W,H);drawStks(skX,true);
 if(sDrag&&sDrag.mode==='move'&&atEdge(sDrag.o)){ /* 끝으로 끌고 가면 종이 테두리가 빨갛게: 손을 떼면 사라져요 */
  skX.save();skX.strokeStyle='rgba(239,68,68,.85)';skX.lineWidth=16;skX.setLineDash([22,14]);skX.strokeRect(8,8,W-16,H-16);skX.restore();return}
 if(!selS)return;
 const o=selS,h=SBOX(o);skX.save();skX.setLineDash([12,9]);skX.lineWidth=4;skX.strokeStyle='#7c3aed';skX.strokeRect(o.x-h,o.y-h,h*2,h*2);skX.restore();
 /* 크기 손잡이 */
 {const a=HX(o),b=HB(o);skX.fillStyle='#fff';skX.strokeStyle='#7c3aed';skX.lineWidth=5;skX.beginPath();skX.arc(a,b,SH,0,7);skX.fill();skX.stroke();
 skX.strokeStyle='#7c3aed';skX.lineWidth=4;skX.beginPath();skX.moveTo(a-9,b+9);skX.lineTo(a+9,b-9);skX.moveTo(a+1,b-9);skX.lineTo(a+9,b-9);skX.lineTo(a+9,b-1);skX.moveTo(a-9,b+1);skX.lineTo(a-9,b+9);skX.lineTo(a-1,b+9);skX.stroke();}
 /* 지우기 */
 {const a=HX(o),b=HT(o);skX.fillStyle='#ef4444';skX.beginPath();skX.arc(a,b,SH,0,7);skX.fill();skX.strokeStyle='#fff';skX.lineWidth=5;skX.lineCap='round';skX.beginPath();skX.moveTo(a-8,b-8);skX.lineTo(a+8,b+8);skX.moveTo(a+8,b-8);skX.lineTo(a-8,b+8);skX.stroke();}
}
function stkChanged(){refreshStk()}
function selectStk(o){selS=o;refreshStk()}
function stkAt(p){for(let i=stks.length-1;i>=0;i--){const o=stks[i],h=SBOX(o);if(Math.abs(p[0]-o.x)<=h&&Math.abs(p[1]-o.y)<=h)return o}return null}
/* 스티커를 그림에 합친 그림 / 스티커 자리 (TV로 보낼 때) */
function hasSticker(){return stks.length>0}
function stkMask(){stX.clearRect(0,0,W,H);stks.forEach(o=>sticker(stX,o.k,o.x,o.y,o.s,'#000'));return stC}
function flatPaint(){const c=mk(),x=c.getContext('2d');x.drawImage(cP,0,0);drawStks(x);return c}
function stickerDown(p){
 if(selS){const o=selS,h=SBOX(o);
  if(Math.hypot(p[0]-HX(o),p[1]-HT(o))<SH+16){stks.splice(stks.indexOf(o),1);selS=null;refreshStk();return}
  if(Math.hypot(p[0]-HX(o),p[1]-HB(o))<SH+18){sDrag={o,mode:'size',s0:o.s,d0:Math.max(20,Math.hypot(p[0]-o.x,p[1]-o.y))};return}}
 const hit=stkAt(p);
 if(hit){stks.splice(stks.indexOf(hit),1);stks.push(hit);selectStk(hit);sDrag={o:hit,mode:'move',dx:hit.x-p[0],dy:hit.y-p[1]};return}
 /* 빈 곳을 누르면 새 스티커가 붙고, 그 스티커가 골라져요 */
 const o={k:st.sticker,x:p[0],y:p[1],s:STK*(STK_SIZE[st.sticker]||1),c:nextCol()};stks.push(o);selectStk(o);sDrag={o,mode:'move',dx:0,dy:0};
}
function stickerMove(p){if(!sDrag)return;const o=sDrag.o;
 if(sDrag.mode==='move'){o.x=Math.max(-60,Math.min(W+60,p[0]+sDrag.dx));o.y=Math.max(-60,Math.min(H+60,p[1]+sDrag.dy))}
 else o.s=Math.max(22,Math.min(300,sDrag.s0*Math.hypot(p[0]-o.x,p[1]-o.y)/sDrag.d0));
 refreshStk()}
function refreshGlit(){glData=glX.getImageData(0,0,W,H).data;if(glPts.length)glPts=glPts.filter(p=>{const x=p[0]|0,y=p[1]|0;return x>=0&&y>=0&&x<W&&y<H&&glData[(y*W+x)*4+3]>60})}
let raf=0;function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;commit()})}
let activeId=null;
paper.addEventListener('pointerdown',e=>{
 e.preventDefault();if(drawing&&activeId!==null&&e.pointerId!==activeId)return; /* 다른 손가락·손바닥은 무시 */
 activeId=e.pointerId;paper.setPointerCapture(e.pointerId);
 const p=pos(e);last=p;acc=0;dist=0;
 if(st.mode==='sticker'){drawing=true;stickerDown(p);return}
 baseX.globalCompositeOperation='copy';baseX.drawImage(cP,0,0);baseX.globalCompositeOperation='source-over';
 glBaseX.globalCompositeOperation='copy';glBaseX.drawImage(glC,0,0);glBaseX.globalCompositeOperation='source-over';
 gX.clearRect(0,0,W,H);ggX.clearRect(0,0,W,H);region=null;
 if(st.mode==='tool'&&st.tool==='fill'){const id=regionAt(p);if(!id)return;region=regionCanvas(id);if(isRB()){const g=gX.createLinearGradient(region.x0,0,Math.max(region.x0+20,region.x1),0);for(let i=0;i<=6;i++)g.addColorStop(i/6,hsl2hex(i*55,92,55));gX.fillStyle=g}else gX.fillStyle=st.color;gX.fillRect(0,0,W,H);commit();return}
 if(inside&&st.mode!=='sticker'){const id=regionAt(p);if(id)region=regionCanvas(id)}
 drawing=true;if(st.mode==='sticker')stkCol=nextCol();
 if(st.mode==='stamp')stampOnce(p);else paintStep(p,p);
 if(st.mode==='tool'&&st.tool==='spray'){clearInterval(sprayT);sprayT=setInterval(()=>{if(drawing){sprayAt(last,14);schedule()}},40)}
 schedule();
});
paper.addEventListener('pointermove',e=>{if(!drawing||e.pointerId!==activeId)return;if(st.mode==='sticker'){stickerMove(pos(e));return}const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
 for(const ev of evs){const p=pos(ev);paintStep(last,p);last=p}schedule()});
['pointerup','pointercancel'].forEach(n=>paper.addEventListener(n,e=>{if(!drawing||e.pointerId!==activeId)return;drawing=false;activeId=null;if(st.mode==='sticker'){const d=sDrag;sDrag=null;if(d&&d.mode==='move'&&atEdge(d.o)){stks.splice(stks.indexOf(d.o),1);if(selS===d.o)selS=null;toast('스티커를 버렸어요')}refreshStk();return}clearInterval(sprayT);if(raf){cancelAnimationFrame(raf);raf=0}commit();
 if(st.mode==='tool'&&(st.tool==='glitter'||st.tool==='eraser'))refreshGlit()}));


/* 화면에서 반짝반짝 */
const gv=$('#cGlit').getContext('2d');
function sparkle(ctx,x,y,s,a){ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(x,y-s);ctx.quadraticCurveTo(x+s*.15,y-s*.15,x+s,y);ctx.quadraticCurveTo(x+s*.15,y+s*.15,x,y+s);ctx.quadraticCurveTo(x-s*.15,y+s*.15,x-s,y);ctx.quadraticCurveTo(x-s*.15,y-s*.15,x,y-s);ctx.fill();ctx.globalAlpha=1}
setInterval(()=>{
 if(!$('#scrPaint').classList.contains('on'))return;gv.clearRect(0,0,W,H);if(!glPts.length)return;
 const n=Math.min(70,Math.ceil(glPts.length/6));gv.shadowColor='rgba(255,255,255,.95)';gv.shadowBlur=10;
 for(let i=0;i<n;i++){const p=glPts[(Math.random()*glPts.length)|0],big=Math.random()<.35,sz=big?14+Math.random()*12:6+Math.random()*7;
  gv.fillStyle=Math.random()<.6?'#ffffff':'#fff3a8';sparkle(gv,p[0],p[1],sz,.75+Math.random()*.25);
  if(big){gv.globalAlpha=.35;gv.beginPath();gv.arc(p[0],p[1],sz*.45,0,7);gv.fill();gv.globalAlpha=1}}
 gv.shadowBlur=0;
},160);

/* ---------- 3. TV로 보내기 ---------- */
const fly=$('#fly'),fctx=fly.getContext('2d');
function cutout(t){
 const c=mk(),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(cP,0,0);
 for(let i=0;i<Math.min(160,glPts.length/3);i++){const p=glPts[(Math.random()*glPts.length)|0];x.fillStyle=Math.random()<.6?'#fff':'#fff3a8';sparkle(x,p[0],p[1],6+Math.random()*12,.95)}
 drawLines(x,t,7);x.globalCompositeOperation='destination-in';x.drawImage(maskOf(t),0,0);
 x.globalCompositeOperation='source-over';drawStks(x);return c;
}
$('#done').onclick=()=>{
 if(selS){selS=null;refreshStk()}
 fctx.clearRect(0,0,W,H);fctx.drawImage(cutout(st.tpl),0,0);
 fly.className='';fly.style.transform='';fly.style.opacity='';show('scrSend');
 if(!link)setTimeout(openSettings,400);
};
$('#toPaint').onclick=()=>show('scrPaint');

let fy=null,fdy=0,ft=0,fv=0,sending=false;
fly.addEventListener('pointerdown',e=>{if(sending)return;fly.setPointerCapture(e.pointerId);fy=e.clientY;fdy=0;ft=performance.now();fv=0;fly.className=''});
fly.addEventListener('pointermove',e=>{if(fy===null)return;const now=performance.now(),d=Math.min(40,e.clientY-fy);
 fv=(d-fdy)/Math.max(1,now-ft);ft=now;fdy=d;fly.style.transform=`translateY(${d}px) scale(${1+Math.min(0,d)/-2000}) rotate(${d/-60}deg)`});
function release(){if(fy===null)return;fy=null;
 if(fdy<-140||fv<-.9){launch()}else{fly.className='spring';fly.style.transform=''}}
fly.addEventListener('pointerup',release);fly.addEventListener('pointercancel',release);

function launch(){
 if(!link){fly.className='spring';fly.style.transform='';openSettings();return}
 sending=true;
 const c=mk();c.width=640;c.height=480;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,640,480);x.drawImage(flatPaint(),0,0,640,480);
 const msg={type:'draw',id:Date.now(),tpl:st.tpl.id,img:c.toDataURL('image/jpeg',.82)};if(st.tpl.mine){msg.tplImg=st.tpl.src;msg.tplMeta=st.tpl.meta}if(st.user)msg.av=st.user.img;
 if(glPts.length){const g=mk();g.width=500;g.height=375;const gx=g.getContext('2d');gx.fillStyle='#000';gx.fillRect(0,0,500,375);gx.drawImage(glC,0,0,500,375);msg.glit=g.toDataURL('image/jpeg',.8)}
 if(hasSticker()){const g=mk();g.width=320;g.height=240;const gx=g.getContext('2d');gx.fillStyle='#000';gx.fillRect(0,0,320,240);const wm=mk(),wx=wm.getContext('2d');wx.fillStyle='#fff';wx.fillRect(0,0,W,H);wx.globalCompositeOperation='destination-in';wx.drawImage(stkMask(),0,0);gx.drawImage(wm,0,0,320,240);msg.stk=g.toDataURL('image/png')}
 link.send(msg);
 fly.className='flying';fly.style.transform='translateY(-130vh) scale(.3) rotate(-14deg)';
 setTimeout(()=>{toast(tvLive()?'TV로 날아갔어요!':'보냈어요! TV가 켜져 있는지 봐 주세요')},450);
 setTimeout(()=>{delete work[st.tpl.id];pctx.clearRect(0,0,W,H);glX.clearRect(0,0,W,H);stks=[];selS=null;glPts=[];stkChanged();sending=false;show('scrSelect')},1700);
}

/* ---------- TV 연결 ---------- */
let room='',link=null,tvSeen=0,maxFriends=10;
try{room=localStorage.getItem('cw-tv-code')||'';maxFriends=+localStorage.getItem('cw-max')||10}catch(e){}
const tvLive=()=>Date.now()-tvSeen<20000;
function showStat(){
 const cls='tvchip '+(link&&tvLive()?'ok':link?'wait':'none'),txt=!room?'TV 연결하기':tvLive()?'TV 연결됨 · '+room:'TV 찾는 중 · '+room;
 ['#chip1'].forEach(s=>{const c=$(s);c.className=cls;c.querySelector('span').textContent=txt});
 $('#codeMsg').textContent=!room?'':tvLive()?'TV와 연결됐어요.':link?'TV를 찾고 있어요. TV에서 놀이 나라 화면을 열어 주세요.':'';
}
function onMsg(m){if(m.role!=='tv')return;tvSeen=Date.now();showStat();if(m.type==='ack')toast('TV에 도착했어요!');if(m.type==='themeAck'&&themeAsk&&Date.now()-themeAsk<5000){themeAsk=0;toast('TV 배경도 바뀌었어요!')}}
function hello(){if(link)link.send({type:'hello',max:maxFriends})}
/* 태블릿 테마를 TV 배경에도 맞춰요: 연결될 때와 테마를 바꿀 때 */
let themeAsk=0;
function sendTheme(ask){if(link){link.send({type:'theme',theme});if(ask)themeAsk=Date.now()}}
function connectTV(code){
 if(link){link.close();link=null}
 room=Link.cleanCode(code);try{localStorage.setItem('cw-tv-code',room)}catch(e){}
 tvSeen=0;if(room.length===5)link=Link.connect(room,'tablet',onMsg,s=>{if(s==='connected'){hello();sendTheme()}showStat()});showStat();
}
setInterval(()=>{hello();showStat()},8000);
if(Link.urlRoom())room=Link.urlRoom();
if(room)connectTV(room);else showStat();

/* ---------- 설정 ---------- */
const dlg=$('#setDlg');
function openSettings(){$('#codeIn').value=room;$('#maxVal').textContent=maxFriends;showStat();dlg.classList.remove('hidden')}
['#gear','#chip1'].forEach(s=>$(s).onclick=openSettings);
$('#setClose').onclick=()=>dlg.classList.add('hidden');
dlg.onclick=e=>{if(e.target===dlg)dlg.classList.add('hidden')};
$('#codeOk').onclick=()=>{const c=Link.cleanCode($('#codeIn').value);if(c.length!==5){$('#codeMsg').textContent='글자 5개를 넣어 주세요.';return}connectTV(c);$('#codeMsg').textContent='연결하는 중…'};
$('#codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')$('#codeOk').click()});
function setMax(n){maxFriends=Math.max(1,Math.min(20,n));$('#maxVal').textContent=maxFriends;try{localStorage.setItem('cw-max',maxFriends)}catch(e){}if(link)link.send({type:'config',max:maxFriends})}
$('#maxDn').onclick=()=>setMax(maxFriends-1);$('#maxUp').onclick=()=>setMax(maxFriends+1);
/* 선 지키기 켜기/끄기 */
function showGuard(){const g=$('#guard');g.classList.toggle('on',inside);g.setAttribute('aria-pressed',inside);$('#guardTxt').textContent=inside?'켜짐':'꺼짐'}
$('#guard').onclick=()=>{inside=!inside;try{localStorage.setItem('cw-inside',inside?'1':'0')}catch(e){}showGuard();toast(inside?'선 밖으로 안 나가요':'자유롭게 칠해요')};
showGuard();
$('#tvMusic').onclick=()=>{if(link){link.send({type:'music'});toast('TV 음악을 바꿨어요')}};
$('#tvClear').onclick=()=>{if(link){link.send({type:'clear'});toast('친구들이 집에 갔어요')}};

let toastT=0;
function toast(t){const to=$('#toast');to.textContent=t;to.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>to.classList.remove('show'),1800)}

/* 그림 도안 폴더 읽어서 카드 추가 */
coreReady.then(()=>{
 document.querySelectorAll('.tcard').forEach(b=>{const t=TPL.find(x=>x.id===b.dataset.id);if(t&&t.raster)drawCard(b,t)});
 loadFolderDrawings(addCard).then(()=>{car2.scrollLeft=0});
});

/* ---------- 전체 화면 ----------
 * 브라우저 주소창이 화면을 가리지 않도록, 화면을 처음 누르면 저절로 전체 화면이 돼요.
 * (홈 화면 아이콘으로 열면 처음부터 전체 화면이라 그대로 둬요) */
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const standalone=()=>matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
let autoFull=true;
function goFull(){if(isFull())return;const el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;
 if(f){try{const r=f.call(el,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{})}catch(e){}}}
function exitFull(){const f=document.exitFullscreen||document.webkitExitFullscreen;if(f){try{const r=f.call(document);if(r&&r.catch)r.catch(()=>{})}catch(e){}}}
document.addEventListener('pointerup',()=>{if(autoFull&&!standalone())goFull()});
$('#fullBtn').onclick=e=>{e.stopPropagation();if(isFull()){autoFull=false;exitFull()}else{autoFull=true;goFull()}};

/* 화면 켜짐 유지: 휴대폰·맥 브라우저에서 이 화면이 열려 있는 동안 화면이 꺼지지 않게 해요 (지원하는 브라우저에서만) */
var wakeLockObj = null;
function keepScreenOn() {
  if (!navigator.wakeLock || !navigator.wakeLock.request || wakeLockObj) return;
  navigator.wakeLock.request('screen').then(function (l) {
    wakeLockObj = l; l.addEventListener('release', function () { wakeLockObj = null; });
  }).catch(function () {});
}
keepScreenOn();
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') keepScreenOn(); });
document.addEventListener('click', keepScreenOn);

/* 도안 새로고침: 최신 파일을 다시 받아 온 뒤 페이지를 새로 연다 (TV 코드는 그대로 유지) */
$('#reloadBtn').onclick=e=>{e.stopPropagation();toast('새 도안을 불러오는 중이에요');
 const urls=[location.href.split('#')[0]].concat([].slice.call(document.querySelectorAll('script[src],link[rel=stylesheet]')).map(x=>x.src||x.href).filter(u=>u.indexOf(location.origin)===0));
 Promise.all(urls.map(u=>fetch(u,{cache:'reload'}).catch(()=>0))).then(()=>location.reload())};

/* ---------- 누가 칠할까요? 사용자(동그란 사진)는 이 태블릿에만 저장돼요 ---------- */
let users=[],lastUser='',pendTpl=null,userEditing=false;
try{users=JSON.parse(localStorage.getItem('cw-users')||'[]');lastUser=localStorage.getItem('cw-last-user')||''}catch(e){users=[]}
function saveUsers(){try{localStorage.setItem('cw-users',JSON.stringify(users))}catch(e){toast('저장 공간이 부족해요')}}
function renderUsers(){
 const box=$('#users');box.classList.toggle('editing',userEditing);box.innerHTML='';
 users.forEach(u=>{const b=document.createElement('button');b.className='uav'+(u.id===lastUser?' last':'');b.dataset.id=u.id;
  b.innerHTML='<img alt="사용자 사진"><span class="del" aria-label="지우기">✕</span>';b.querySelector('img').src=u.img;box.appendChild(b)});
 const a=document.createElement('button');a.className='uav add';a.id='addUser';a.setAttribute('aria-label','사진 추가');a.textContent='+';box.appendChild(a);
 $('#userEdit').style.visibility=users.length?'visible':'hidden';$('#userEdit').textContent=userEditing?'다 했어요':'편집';
}
function showMe(){const u=st.user;$('#meImg').classList.toggle('hidden',!u);$('#meIcon').classList.toggle('hidden',!!u);if(u)$('#meImg').src=u.img;$('#meTxt').textContent=u?'바꾸기':'누가 칠해요?'}
function openUsers(){userEditing=false;renderUsers();$('#userDlg').classList.remove('hidden')}
function closeUsers(){userEditing=false;$('#userDlg').classList.add('hidden')}
function startPaint(u){st.user=u||null;try{localStorage.setItem('cw-last-user',u?u.id:'')}catch(e){}lastUser=u?u.id:'';showMe();paintAvShow();closeUsers()}
function paintAvShow(){const pa=$('#paintAv');if(st.user){pa.src=st.user.img;pa.classList.remove('hidden')}else pa.classList.add('hidden');$('#paintAvIcon').classList.toggle('hidden',!!st.user)}
$('#paintMe').onclick=openUsers;
st.user=users.find(u=>u.id===lastUser)||null;showMe();
$('#meBtn').onclick=openUsers;
$('#users').onclick=e=>{
 const b=e.target.closest('.uav');if(!b)return;
 if(b.classList.contains('add')){$('#avFile').value='';$('#avFile').click();return}
 const u=users.find(x=>x.id===b.dataset.id);if(!u)return;
 if(userEditing){if(e.target.closest('.del')){users=users.filter(x=>x!==u);saveUsers();if(st.user===u){st.user=null;showMe()}if(!users.length)userEditing=false;renderUsers()}return}
 startPaint(u);
};
$('#userEdit').onclick=()=>{userEditing=!userEditing;renderUsers()};
$('#userClose').onclick=closeUsers;
$('#userDlg').onclick=e=>{if(e.target.id==='userDlg')closeUsers()};
$('#skipUser').onclick=()=>startPaint(null);
$('#avFile').onchange=e=>{
 const f=e.target.files&&e.target.files[0];if(!f)return;
 const url=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const S=200,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  const s=Math.min(im.naturalWidth,im.naturalHeight),sx=(im.naturalWidth-s)/2,sy=(im.naturalHeight-s)/2.6;
  x.drawImage(im,sx,Math.max(0,sy),s,s,0,0,S,S);URL.revokeObjectURL(url);
  const u={id:'u'+Date.now(),img:c.toDataURL('image/jpeg',.85)};users.push(u);saveUsers();startPaint(u);toast('사진을 추가했어요')};
 im.onerror=()=>{URL.revokeObjectURL(url);toast('사진을 열 수 없어요')};im.src=url;
};
