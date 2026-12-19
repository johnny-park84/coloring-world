/* LG TV 브라우저(webOS)에서만 가볍게, 휴대폰·맥에서는 고화질 (?q=high / ?q=lite 로 직접 고를 수도 있어요) */
const IS_TV=/Web0S|WebOS|SmartTV|NetCast/i.test(navigator.userAgent);
const HQ=/[?&]q=high/.test(location.search)||(!IS_TV&&!/[?&]q=lite/.test(location.search)),RSCALE=HQ?1:.62,FPS=HQ?60:30;
/* TV: 3D 놀이 나라 */
const KEY='coloring-world-tv-v1';
/* 머리 위 프로필 사진 보이기 (TV 버튼으로 켜고 끄기, 기기에 기억) */
let showAv=(()=>{try{return localStorage.getItem('cw-tv-av')!=='0'}catch(e){return true}})();
function toggleAv(){showAv=!showAv;try{localStorage.setItem('cw-tv-av',showAv?'1':'0')}catch(e){}return showAv}
function avOn(){return showAv}
let MAXC=10,demo=false;
try{MAXC=Math.max(1,Math.min(20,+localStorage.getItem('cw-max')||10))}catch(e){}let saved=[];
try{saved=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){saved=[]}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved.slice(-MAXC)))}catch(e){}}

let R=null;const crew=[];
const VS=`uniform float uT,uK,uZ,uLit,uSkin,uLegY,uLegX,uFoot,uLegA;uniform vec3 uLegB;uniform vec2 uLegR;uniform mat3 uBR[8];uniform vec3 uBP[8];uniform float uBZ[8];attribute vec4 aW0,aW1;varying vec2 vUv;varying float vL;
void main(){vUv=uv;vec3 p=position;float px=uv.x*1000.,py=(1.-uv.y)*750.,z=p.z+uZ,z0=z;
 vec3 n=normalize(normalMatrix*normal);vL=mix(1.,.62+.5*max(dot(n,normalize(vec3(.35,.55,.75))),0.),uLit);
 if(uK<.5){float k=pow(1.-uv.x,1.6);z+=sin(uv.x*7.-uT*7.)*.5*k;}
 else if(uK<1.5){float a=.05+.85*(.5+.5*sin(uT*10.));float s=p.x<0.?-1.:1.;float x=p.x;p.x=x*cos(a)-s*z0*sin(a);z=abs(x)*sin(a)+z0*cos(a);}
 else if(uK>2.5&&uK<3.5){float ly=uLegY>0.?uLegY:470.;float fy=uFoot>0.?uFoot:642.;if(py>ly){float kk=min(1.,(py-ly)/max(1.,fy-ly));if(uLegB.x>0.){float w=26.;float sg=(1.-2.*smoothstep(uLegB.x-w,uLegB.x+w,px))*(1.-2.*smoothstep(uLegB.y-w,uLegB.y+w,px))*(1.-2.*smoothstep(uLegB.z-w,uLegB.z+w,px))*smoothstep(uLegR.x-w,uLegR.x+w,px)*(1.-smoothstep(uLegR.y-w,uLegR.y+w,px));p.x+=sin(uT*6.)*uLegA*kk*sg;}else{float ph=uLegX>0.?(px<uLegX?0.:3.14):(px<340.?0.:(px<450.?3.14:(px<550.?0.:3.14)));p.x+=sin(uT*6.+ph)*uLegA*kk;}}
  if(uLegX<=0.&&px>600.&&py<330.)p.y+=sin(uT*3.)*.1*(330.-py)/200.;}
 if(uSkin>.5){float wt[8];wt[0]=aW0.x;wt[1]=aW0.y;wt[2]=aW0.z;wt[3]=aW0.w;wt[4]=aW1.x;wt[5]=aW1.y;wt[6]=aW1.z;wt[7]=aW1.w;
  vec3 q=vec3(p.x,p.y,z),acc=vec3(0.);float sw=0.;
  for(int i=0;i<8;i++){acc+=wt[i]*(uBR[i]*(q-uBP[i])+uBP[i]+vec3(0.,0.,uBZ[i]));sw+=wt[i];}
  acc+=(1.-sw)*q;p.x=acc.x;p.y=acc.y;z=acc.z;}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,p.y,z,1.);}`;
const FS=`uniform sampler2D uMap,uGlit;uniform float uT,uK,uShade,uHasG;uniform vec4 uWh[4];varying vec2 vUv;varying float vL;
vec2 wheel(vec2 pp,vec4 w){if(w.z<1.)return pp;vec2 d=pp-w.xy;if(length(d)<w.z){float a=-uT*9.*84./w.z;pp=w.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*d;}return pp;}
void main(){vec2 uv=vUv;
 if(uK>1.5&&uK<2.5){vec2 pp=vec2(uv.x*1000.,(1.-uv.y)*750.);for(int i=0;i<4;i++)pp=wheel(pp,uWh[i]);uv=vec2(pp.x/1000.,1.-pp.y/750.);}
 vec4 c=texture2D(uMap,uv);if(c.a<.5)discard;vec3 col=min(c.rgb*uShade*vL,1.);
 if(uHasG>.5){float gm=texture2D(uGlit,uv).r;vec2 GR=vec2(22.,16.5);vec2 gg=uv*GR;vec2 cell=floor(gg);
  float h=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);vec2 o=(vec2(fract(h*13.7),fract(h*7.3))-.5)*.5;vec2 f=fract(gg)-.5-o;
  float tw=pow(max(0.,sin(uT*1.8+h*60.)),3.);float stx=(max(0.,1.-abs(f.x)*abs(f.y)*55.-length(f)*1.7)+exp(-length(f)*9.)*.7)*tw;
  float gc=texture2D(uGlit,(cell+.5+o)/GR).r;col+=gm*.22*vec3(1.,.96,.82)+step(.3,gc)*stx*3.*vec3(1.,.97,.86);}
 gl_FragColor=vec4(min(col,1.),1.);}`;

function initWorld(){
 if(R)return true;
 if(!window.THREE){const m=$('#msg');m.textContent='3D 그림 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.';m.classList.remove('hidden');return false}
 const T=THREE,cv=$('#gl');
 /* TV는 힘이 약해서 가볍게: 낮은 해상도로 그려서 화면에 맞게 키우고, 1초에 30번만 그려요 (?q=high 이면 고화질) */
 const ren=new T.WebGLRenderer({canvas:cv,antialias:HQ,powerPreference:'high-performance'});ren.setPixelRatio(1);
 const sc=new T.Scene();
 const cam=new T.PerspectiveCamera(45,1,.1,200);
 const env=THEMES[themeI].build(T,sc);
 const shadowM=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.18,depthWrite:false});
 const shadowG=new T.CircleGeometry(1.4,24);
 R={T,ren,sc,cam,env,shadowM,shadowG,clock:new T.Clock()};
 R.blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);R.blank.needsUpdate=true;
 function size(){const w=innerWidth,h=innerHeight;ren.setSize(Math.round(w*RSCALE),Math.round(h*RSCALE),false);cam.aspect=w/h;cam.fov=w/h<1.2?60:45;cam.updateProjectionMatrix()}
 addEventListener('resize',size);size();
 loadModel();
 loop();return true;
}

let MODE='flat';
const RK=[.55,.1,.55,.5];
function chamfer(d,nx,ny){const sx=nx-1,sy=ny-1,q=Math.SQRT2;
 for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){const i=iy*nx+ix;if(!d[i])continue;let v=d[i];
  if(ix>0)v=Math.min(v,d[i-1]+1);if(iy>0){v=Math.min(v,d[i-nx]+1);if(ix>0)v=Math.min(v,d[i-nx-1]+q);if(ix<sx)v=Math.min(v,d[i-nx+1]+q)}d[i]=v}
 for(let iy=ny-1;iy>=0;iy--)for(let ix=sx;ix>=0;ix--){const i=iy*nx+ix;if(!d[i])continue;let v=d[i];
  if(ix<sx)v=Math.min(v,d[i+1]+1);if(iy<sy){v=Math.min(v,d[i+nx]+1);if(ix<sx)v=Math.min(v,d[i+nx+1]+q);if(ix>0)v=Math.min(v,d[i+nx-1]+q)}d[i]=v}}
function partMask(t,pd){const pc=document.createElement('canvas');pc.width=W;pc.height=H;const x=pc.getContext('2d');
 x.fillStyle='#000';x.strokeStyle='#000';x.lineWidth=16;x.lineCap=x.lineJoin='round';
 pd.s.forEach(i=>{x.fill(t.P[i]);x.stroke(t.P[i])});(pd.l||[]).forEach(i=>x.stroke(t.L[i]));(pd.d||[]).forEach(i=>x.fill(t.D[i]));return pc}
function skinWeights(t,nx,ny){
 const sx=nx-1,sy=ny-1,n=nx*ny,pds=PARTS[t.id],nb=pds.length-1;
 const inside=pds.map(pd=>{const a=partMask(t,pd).getContext('2d').getImageData(0,0,W,H).data,m=new Uint8Array(n);
  for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){const px=Math.min(W-1,Math.round(ix/sx*W)),py=Math.min(H-1,Math.round(iy/sy*H));m[iy*nx+ix]=a[(py*W+px)*4+3]>128?1:0}return m});
 const ex=[],ds=[];
 for(let b=1;b<=nb;b++){const e=new Uint8Array(n),d=new Float32Array(n);for(let i=0;i<n;i++){e[i]=inside[b][i]&&!inside[0][i]?1:0;d[i]=e[i]?0:1e9}chamfer(d,nx,ny);ex.push(e);ds.push(d)}
 const W0=new Float32Array(n*4),W1=new Float32Array(n*4),B=11;
 for(let i=0;i<n;i++){const w=new Array(8).fill(0);let hit=-1;
  for(let b=0;b<nb;b++)if(ex[b][i]){hit=b;break}
  if(hit>=0)w[hit+1]=1;
  else{let tot=0;for(let b=0;b<nb;b++){const s2=Math.max(0,1-ds[b][i]/B),v=s2*s2*(3-2*s2);w[b+1]=v;tot+=v}if(tot>1)for(let b=1;b<=nb;b++)w[b]/=tot}
  for(let j=0;j<4;j++){W0[i*4+j]=w[j];W1[i*4+j]=w[j+4]}}
 return[W0,W1];
}
function inflateGeos(T,img,w,h,k,Rv){
 const sx=100,sy=75,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(img,0,0,W,H);
 const a=x.getImageData(0,0,W,H).data,nx=sx+1,ny=sy+1,d=new Float32Array(nx*ny);
 for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){const px=Math.min(W-1,Math.round(ix/sx*W)),py=Math.min(H-1,Math.round(iy/sy*H));d[iy*nx+ix]=a[(py*W+px)*4+3]>128?1e9:0}
 const q=Math.SQRT2;
 for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){const i=iy*nx+ix;if(!d[i])continue;let v=d[i];
  if(ix>0)v=Math.min(v,d[i-1]+1);if(iy>0){v=Math.min(v,d[i-nx]+1);if(ix>0)v=Math.min(v,d[i-nx-1]+q);if(ix<sx)v=Math.min(v,d[i-nx+1]+q)}d[i]=v}
 for(let iy=ny-1;iy>=0;iy--)for(let ix=sx;ix>=0;ix--){const i=iy*nx+ix;if(!d[i])continue;let v=d[i];
  if(ix<sx)v=Math.min(v,d[i+1]+1);if(iy<sy){v=Math.min(v,d[i+nx]+1);if(ix<sx)v=Math.min(v,d[i+nx+1]+q);if(ix>0)v=Math.min(v,d[i+nx-1]+q)}d[i]=v}
 const cell=w/sx,R=Rv||RK[k];
 return [1,-1].map(side=>{const g=new T.PlaneGeometry(w,h,sx,sy),P=g.attributes.position;
  for(let i=0;i<nx*ny;i++){const dw=Math.min(d[i]*cell,R),u=1-dw/R;P.setZ(i,side*R*.85*Math.sqrt(Math.max(0,1-u*u)))}
  g.computeVertexNormals();if(side<0){const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}
  return g});
}
let MODEL=null;const pending=[];
/* 반짝이 그림(흰색 = 반짝이 칠한 곳) → 텍스처 */
function glitTex(glit){if(!glit)return null;const t=new THREE.CanvasTexture(glit);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t}
function loadModel(){
 if(!U||!THREE.GLTFLoader||!THREE.SkeletonUtils)return;
 const b=atob(U.glb),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
 new THREE.GLTFLoader().parse(a.buffer,'',g=>{MODEL=g;const t=TPL.find(x=>x.id==='unicorn');
  const s=126.126,A=new THREE.Matrix4().set(0,0,s/W,(2.3*s+134.234)/W, 0,s/H,0,1-(5.5*s+25)/H, 0,0,0,0, 0,0,0,1);
  t.model={gltf:g,A,scale:.7,ground:0,horn:true};flushPending()},e=>console.error(e));
}
function flushPending(){pending.splice(0).forEach(p=>addCreature(...p))}
function bleed(img){
 const w=512,h=384,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0,w,h);
 const d=x.getImageData(0,0,w,h),p=d.data;
 for(let it=0;it<18;it++){const q=p.slice();let any=false;
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4;if(p[i+3]>200)continue;let r=0,g=0,bl=0,n=0;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=xx+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=(Y*w+X)*4;if(p[j+3]>200){r+=p[j];g+=p[j+1];bl+=p[j+2];n++}}
   if(n){q[i]=r/n;q[i+1]=g/n;q[i+2]=bl/n;q[i+3]=255;any=true}}
  p.set(q);if(!any)break}
 for(let i=3;i<p.length;i+=4)if(p[i]<=200){p[i-3]=p[i-2]=p[i-1]=235;p[i]=255}
 x.putImageData(d,0,0);return c;
}
const PROJ_VS='#include <begin_vertex>\n vProj=(uPM*vec4(position,1.)).xy;';
function projMat(tex,PM,skin,gt){
 const m=new THREE.MeshLambertMaterial({color:0xcfcfcf,skinning:skin,side:THREE.DoubleSide});
 m.userData.uT={value:0};
 m.onBeforeCompile=sh=>{sh.uniforms.uDraw={value:tex};sh.uniforms.uPM={value:PM};sh.uniforms.uGlit={value:gt||R.blank};sh.uniforms.uHasG={value:gt?1:0};sh.uniforms.uT=m.userData.uT;
  sh.vertexShader='uniform mat4 uPM;varying vec2 vProj;\n'+sh.vertexShader.replace('#include <begin_vertex>',PROJ_VS);
  sh.fragmentShader='uniform sampler2D uDraw,uGlit;uniform float uHasG,uT;varying vec2 vProj;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=texture2D(uDraw,vProj).rgb;')
   .replace('#include <dithering_fragment>','#include <dithering_fragment>\n if(uHasG>.5){float gm=texture2D(uGlit,vProj).r;vec2 GR=vec2(22.,16.5);vec2 gg=vProj*GR;vec2 cell=floor(gg);float h=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);vec2 o=(vec2(fract(h*13.7),fract(h*7.3))-.5)*.5;vec2 f=fract(gg)-.5-o;float tw=pow(max(0.,sin(uT*1.8+h*60.)),3.);float stx=(max(0.,1.-abs(f.x)*abs(f.y)*55.-length(f)*1.7)+exp(-length(f)*9.)*.7)*tw;float gc=texture2D(uGlit,(cell+.5+o)/GR).r;gl_FragColor.rgb=min(gl_FragColor.rgb+gm*.22*vec3(1.,.96,.82)+step(.3,gc)*stx*3.*vec3(1.,.97,.86),1.);}')};
 return m;
}
function pickClip(anims){
 if(!anims||!anims.length)return null;
 return anims.find(a=>/walk/i.test(a.name))||anims.find(a=>/run|move|fly|swim|hop|jump|dance/i.test(a.name))||anims.find(a=>!/idle|death|die|t-?pose/i.test(a.name))||anims[0];
}
function addModel(t,img,fresh,glit,av){
 if(!t.model){pending.push([t,img,fresh,glit,av]);return}
 const gt=glitTex(glit);
 const T=R.T,M=t.model,root=THREE.SkeletonUtils.clone(M.gltf.scene);root.updateMatrixWorld(true);
 const tex=new T.CanvasTexture(bleed(img));tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const mats=[],geos=[];let body=null;
 root.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();const PM=M.A.clone().multiply(o.matrixWorld);const m=projMat(tex,PM,!!o.isSkinnedMesh,gt);
  o.material=m;mats.push(m);o.frustumCulled=false;if(o.isSkinnedMesh&&!body)body=o});
 if(M.horn&&body){
  const HB=new T.Vector3(0,4.12,3.02),HT=new T.Vector3(0,5.30,3.42),dir=HT.clone().sub(HB),L=dir.length();
  const hg=new T.ConeGeometry(.14,L,14);hg.translate(0,L/2,0);hg.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())));hg.translate(HB.x,HB.y,HB.z);
  const n=hg.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),hi=body.skeleton.bones.findIndex(b=>b.name==='Head');
  for(let i=0;i<n;i++){si[i*4]=hi;sw[i*4]=1}
  hg.setAttribute('skinIndex',new T.BufferAttribute(si,4));hg.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
  const horn=new T.SkinnedMesh(hg,mats[0]);horn.frustumCulled=false;body.parent.add(horn);horn.bind(body.skeleton,body.bindMatrix);geos.push(hg)}
 let mixer=null;const clip=pickClip(M.gltf.animations);
 if(clip){mixer=new T.AnimationMixer(root);mixer.clipAction(clip).play()}
 root.scale.setScalar(M.scale);
 const lift=new T.Group();lift.position.y=M.ground;lift.add(root);
 const wrap=new T.Group(),grp=new T.Group();wrap.rotation.y=Math.PI/2+(M.flip?Math.PI:0);wrap.add(lift);grp.add(wrap);R.sc.add(grp);
 const sh=new T.Mesh(R.shadowG,R.shadowM);sh.rotation.x=-Math.PI/2;sh.position.y=.04;R.sc.add(sh);
 const c={k:4,grp,sh,mats,base:0,w:4,off:Math.random()*100,born:R.clock.getElapsedTime(),a:Math.random()*Math.PI*2,head:0,
  pos:new T.Vector3((Math.random()-.5)*6,0,(Math.random()-.5)*5+2),prev:new T.Vector3(),sp:.9+Math.random()*.2,fresh,geos,texs:gt?[tex,gt]:[tex],t,img,glit,parts:[],bones:[],mixer,lift,still:!clip};
 c.av=av;attachAv(c,av);if(fresh)front(c);crew.push(c);while(crew.length>MAXC)removeC(crew.shift());
}

function addCreature(t,img,fresh,glit,av){
 if(!t)return;if(t.kind===4)return addModel(t,img,fresh,glit,av);const gt=glitTex(glit);const T=R.T,k=t.kind,w=t.w,h=w*.75;
 const tex=new T.Texture(img);tex.needsUpdate=true;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const mats=[],geos=[],texs=[tex];
 /* 부릉부릉: 도안에서 찾은 바퀴(최대 4개)를 빙글빙글 돌려요 */
 const WH=[0,1,2,3].map(i=>{const q=(t.wheels||[])[i];return q?new T.Vector4(q[0],q[1],q[2],1):new T.Vector4(0,0,0,0)});
 const inner=new T.Group(),wrap=new T.Group(),grp=new T.Group();
 const mk=(geo,z,shade,lit)=>{const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,
   uniforms:{uWh:{value:WH},uMap:{value:tex},uT:{value:0},uK:{value:k},uZ:{value:z},uShade:{value:shade},uLit:{value:lit},uLegY:{value:t.legY||470},uLegX:{value:t.legX||0},uFoot:{value:t.legFoot||0},uLegA:{value:t.legA||.26},uLegB:{value:new T.Vector3().fromArray(t.legB||[0,0,0])},uLegR:{value:new T.Vector2().fromArray(t.legR||[0,1000])},uGlit:{value:gt||R.blank},uHasG:{value:gt?1:0}}});mats.push(m);inner.add(new T.Mesh(geo,m))};
 const parts=[];
 const bones=[];
 /* 2D 친구는 항상 얇은 종이 한 장처럼 (부풀리지 않고 움직임만) */
 const MD='sheet';
 if(MD==='parts'&&t.id!=='car'){
  const pds=PARTS[t.id],BR=[],BP=[],BZ=[];
  for(let b=0;b<8;b++){BR.push(new T.Matrix3());BP.push(new T.Vector3());BZ.push(0)}
  pds.forEach((pd,b)=>{BP[b].set((pd.pv[0]/W-.5)*w,(.5-pd.pv[1]/H)*h,0);BZ[b]=pd.z||0;if(b&&pd.a)bones.push({o:new T.Object3D(),m:BR[b],a:pd.a})});
  const [W0,W1]=skinWeights(t,101,76);
  inflateGeos(T,img,w,h,k).forEach(g=>{g.setAttribute('aW0',new T.BufferAttribute(W0,4));g.setAttribute('aW1',new T.BufferAttribute(W1,4));geos.push(g);
   const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,uniforms:{uMap:{value:tex},uT:{value:0},uK:{value:9},uZ:{value:0},uShade:{value:1},uLit:{value:1},uGlit:{value:gt||R.blank},uHasG:{value:gt?1:0},uSkin:{value:1},uBR:{value:BR},uBP:{value:BP},uBZ:{value:BZ}}});
   mats.push(m);inner.add(new T.Mesh(g,m))});
 }
 else if(MD==='parts'){
  const full=document.createElement('canvas');full.width=W;full.height=H;full.getContext('2d').drawImage(img,0,0,W,H);
  for(const pd of PARTS[t.id]){
   const pc=document.createElement('canvas');pc.width=W;pc.height=H;const x=pc.getContext('2d');
   x.fillStyle='#000';x.strokeStyle='#000';x.lineWidth=16;x.lineCap=x.lineJoin='round';
   pd.s.forEach(i=>{x.fill(t.P[i]);x.stroke(t.P[i])});(pd.l||[]).forEach(i=>x.stroke(t.L[i]));(pd.d||[]).forEach(i=>x.fill(t.D[i]));
   x.globalCompositeOperation='source-in';x.drawImage(full,0,0);
   const sm=document.createElement('canvas');sm.width=768;sm.height=576;sm.getContext('2d').drawImage(pc,0,0,768,576);
   const ptex=new T.Texture(sm);ptex.needsUpdate=true;ptex.minFilter=T.LinearFilter;ptex.generateMipmaps=false;texs.push(ptex);
   const pg=new T.Group(),px=(pd.pv[0]/W-.5)*w,py=(.5-pd.pv[1]/H)*h;pg.position.set(px,py,pd.z||0);
   inflateGeos(T,pc,w,h,k,pd.R).forEach(g=>{geos.push(g);
    const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,
     uniforms:{uMap:{value:ptex},uT:{value:0},uK:{value:9},uZ:{value:0},uShade:{value:1},uLit:{value:1},uGlit:{value:gt||R.blank},uHasG:{value:gt?1:0}}});
    mats.push(m);const me=new T.Mesh(g,m);me.position.set(-px,-py,0);pg.add(me)});
   inner.add(pg);parts.push({g:pg,a:pd.a})}
 }
 else if(MD==='inflate'){inflateGeos(T,img,w,h,k).forEach(g=>{geos.push(g);mk(g,0,1,1)})}
 else{const geo=new T.PlaneGeometry(w,h,50,38),thick=.03,N=2;geos.push(geo);
  for(let i=0;i<N;i++){const f=i/(N-1),edge=i===0||i===N-1;mk(geo,(f-.5)*thick,edge?1:.62,0)}}
 if(k===1){inner.rotation.x=-Math.PI/2+1.0;wrap.rotation.y=-Math.PI/2}
 wrap.add(inner);grp.add(wrap);R.sc.add(grp);
 const sh=new T.Mesh(R.shadowG,R.shadowM);sh.rotation.x=-Math.PI/2;sh.position.y=.04;R.sc.add(sh);
 const base=t.foot?(t.foot-375)/750*h:0;
 const c={k,grp,sh,mats,base,w,off:Math.random()*100,born:R.clock.getElapsedTime(),a:Math.random()*Math.PI*2,head:0,
  pos:new T.Vector3(),prev:new T.Vector3(),sp:.8+Math.random()*.5,lane:8+Math.random()*1.2,
  fx:(Math.random()-.5)*6,fz:(Math.random()-.5)*4,fy:3.5+Math.random()*3,A:6+Math.random()*4,B:3+Math.random()*3,
  fresh,geos,texs:gt?texs.concat([gt]):texs,t,img,glit,parts,bones};
 if(k===3||k===1){c.pos.set((Math.random()-.5)*6,0,(Math.random()-.5)*5+2)}
 c.av=av;attachAv(c,av);if(fresh)front(c);crew.push(c);
 while(crew.length>MAXC)removeC(crew.shift());
}
function removeC(c){R.sc.remove(c.grp);R.sc.remove(c.sh);if(c.avS){R.sc.remove(c.avS);c.avS.material.map.dispose();c.avS.material.dispose()}c.geos.forEach(g=>g.dispose());c.texs.forEach(x=>x.dispose());c.mats.forEach(m=>m.dispose())}

function pickTarget(c){const air=c.k===0||c.k===1,R=c.k===2?11:air?12:10.5;
 let x,z,k=0;do{const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*R;x=Math.cos(a)*r;z=Math.max(-9,Math.min(8,Math.sin(a)*r*.8));k++}
 while(k<8&&Math.hypot(x-c.pos.x,z-c.pos.z)<R*.6);
 c.tx=x;c.tz=z;c.rest=0;if(air)c.ty=c.k===0?2.8+Math.random()*3.6:2+Math.random()*2.2}
function angLerp(a,b,t){let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*t}

let running=false,lastT=0;
let lastFrame=0;
function loop(){
 if(!running)return;requestAnimationFrame(loop);
 const nowMs=performance.now();if(nowMs-lastFrame<1000/FPS-3)return;lastFrame=nowMs;
 const t=R.clock.getElapsedTime(),dt=Math.min(.05,t-lastT);lastT=t;
 R.cam.position.set(Math.sin(t*.08)*3,7.5,19);R.cam.lookAt(0,2.4,0);
 R.env.update(t,dt);
 for(const c of crew){
  const tt=t+c.off;c.prev.copy(c.pos);
  /* 아무 곳이나 목표를 정해 가다가, 도착하면 (가끔 쉬었다가) 새 목표로, 빙빙 돌지 않게 */
  /* 새 친구 등장: 크게 오른쪽에서 가운데로 와서 잠깐 인사, 그다음 작아지며 뒤쪽 친구들에게 합류 */
  let entHold=false;
  if(c.ent){const e=c.ent,el=t-e.t0,air0=c.k===0||c.k===1;
   if(el<4){entHold=true;const q=el<2.4?1-Math.pow(1-el/2.4,2):1;c.pos.x=11.5*(1-q);c.pos.z=4.8;
    c.pos.y=air0?3.2+Math.sin(t*1.7)*.3:(c.k===4?0:c.base)+(el<2.4?Math.abs(Math.sin(t*7))*.14:0);c.a=Math.PI;c.rest=0;c.big=1.75}
   else{if(!e.go){e.go=1;c.tx=(Math.random()-.5)*14;c.tz=-2-Math.random()*5;c.ty=air0?2.8+Math.random()*3:0;c.cy=c.pos.y;c.rest=0}
    c.big=1+.75*Math.max(0,1-(el-4)/1.8);if(el>5.8){c.big=1;c.ent=null}}}
  /* 움직임 섞기: 목록이 있으면 몇 초마다 바꾸고, 땅 친구는 가끔 점프 */
  if(c.mv===undefined){const ms=(c.t&&c.t.moves&&c.t.moves.length)?c.t.moves:[c.t&&c.t.hop?'hop':c.t&&c.t.run?'run':'walk'];
   c.moves=ms.filter(m=>m!=='jump');if(!c.moves.length)c.moves=['walk'];c.mi=0;c.mv=c.moves[0];c.mvT=4+Math.random()*4;
   c.jumpy=(c.k===3||c.k===4)&&(ms.indexOf('jump')>=0||!(c.t&&c.t.moves));c.jumpRate=ms.indexOf('jump')>=0?1/2.5:1/7;c.jt=0}
  if(c.moves.length>1&&(c.mvT-=dt)<=0){c.mi=(c.mi+1)%c.moves.length;c.mv=c.moves[c.mi];c.mvT=4+Math.random()*4}
  c.hopNow=c.mv==='hop';c.runNow=c.mv==='run';
  if(c.jumpy&&!c.hopNow&&!c.ent&&c.jt<=0&&!(c.rest>0)&&Math.random()<dt*c.jumpRate)c.jt=.75;
  if(!entHold){const air=c.k===0||c.k===1,hop=c.hopNow,run=c.runNow;
   if(c.tx===undefined){if(c.k===0)c.pos.set(c.fx,c.fy,c.fz);else if(c.k===2)c.pos.set(c.lane*.7,c.base,0);c.cy=air?c.pos.y||4:0;pickTarget(c)}
   const spd=(c.k===4?1.15:run?2.1:hop?1.7:c.k===2?2.6:c.k===3?1.1:c.k===0?1.6:2.0)*c.sp;
   const dx=c.tx-c.pos.x,dz=c.tz-c.pos.z,d=Math.hypot(dx,dz);
   if(c.rest>0){c.rest-=dt;if(c.rest<=0)pickTarget(c)}
   else if(d<(c.k===2?1.4:.7)){if(Math.random()<(c.k===4||c.k===2?0:.45))c.rest=.6+Math.random()*2.2;else pickTarget(c)}
   else{const want=Math.atan2(dz,dx);c.a=angLerp(c.a,want,Math.min(1,dt*(c.k===2?1.3:2.2)));
    const hm=hop?(Math.sin(tt*4.2)>0?1.9:.08):c.jt>0?1.35:1,slow=Math.min(1,d/1.5)*.6+.4;
    c.pos.x+=Math.cos(c.a)*spd*dt*hm*slow;c.pos.z+=Math.sin(c.a)*spd*dt*hm*slow}
   if(air){c.cy+=(c.ty-c.cy)*Math.min(1,dt*.8);c.pos.y=c.cy+Math.sin(tt*(c.k===0?.9:1.7))*(c.k===0?.4:.5)}
   else if(c.k===4)c.pos.y=0;
   else if(c.k===2)c.pos.y=c.base+(c.rest>0?0:Math.abs(Math.sin(tt*12))*.04);
   else if(hop)c.pos.y=c.base+(c.rest>0?0:Math.max(0,Math.sin(tt*4.2))*1.15);
   else c.pos.y=c.base+(run?Math.abs(Math.sin(tt*10))*.16:Math.abs(Math.sin(tt*6))*.07);
   if(c.jt>0&&!air){c.jt-=dt;const q=Math.max(0,c.jt)/.75;c.pos.y+=Math.sin(Math.PI*(1-q))*(c.k===4?.9:1.1)}}
  if(c.mixer)c.mixer.update(dt);
  if(c.still)c.lift.rotation.z=Math.sin(tt*8)*.06;
  const vx=c.pos.x-c.prev.x,vz=c.pos.z-c.prev.z;
  if(vx*vx+vz*vz>1e-7)c.head=angLerp(c.head,Math.atan2(-vz,vx),Math.min(1,dt*5));
  /* 크게 등장할 때 발이 땅속으로 들어가 잘리지 않게 그만큼 올려요 */
  const lift=(c.big||1)>1&&c.k!==0&&c.k!==1&&c.k!==4?c.base*((c.big||1)-1):0;
  c.grp.position.copy(c.pos);c.grp.position.y+=lift;c.grp.rotation.y=c.head;
  if(c.avS){if(c.topY===undefined&&t-c.born>1.3){const b=new R.T.Box3().setFromObject(c.grp);c.topY=isFinite(b.max.y)?(b.max.y-c.grp.position.y)/(c.grp.scale.y||1):2}
   c.avS.visible=showAv&&c.topY!==undefined;
   if(c.topY!==undefined){const bg=c.big||1;c.avS.position.set(c.pos.x,c.grp.position.y+(c.topY+.55)*bg+Math.sin(t*2+(c.off||0))*.06,c.pos.z);c.avS.scale.set(.95*Math.min(bg,1.4),.95*Math.min(bg,1.4),1)}}
  if(c.k===0)c.grp.rotation.z=Math.sin(tt*.9)*.12;
  if(c.hopNow)c.grp.rotation.z=c.rest>0?0:Math.sin(tt*4.2)>0?Math.cos(tt*4.2)*.28:0;
  else if(c.k===3||c.k===4)c.grp.rotation.z=c.jt>0?Math.cos(Math.PI*(1-c.jt/.75))*.22:0;
  const age=t-c.born,s=c.fresh&&age<1?1-Math.pow(1-age,3)*Math.cos(age*9)*.9:1;c.grp.scale.setScalar(Math.max(.01,s)*(c.big||1));if(c.hopNow&&!(c.rest>0)){const hp=Math.sin(tt*4.2),sy=hp>0?1+.1*Math.cos(tt*4.2):1-.14*(-hp);c.grp.scale.y*=sy;c.grp.scale.x*=1+(1-sy)*.5}
  c.sh.position.x=c.pos.x;c.sh.position.z=c.pos.z;const air=c.k===0||c.k===1;c.sh.scale.setScalar((air?.4:.7)*c.w/3.6);
  const ut=c.runNow?tt*1.7:tt;c.mats.forEach(m=>{if(m.uniforms&&m.uniforms.uT)m.uniforms.uT.value=ut;else if(m.userData.uT)m.userData.uT.value=tt});
  c.parts.forEach(p=>p.a&&p.a(p.g,tt));
  c.bones.forEach(b=>{b.a(b.o,tt);b.o.updateMatrix();b.m.setFromMatrix4(b.o.matrix)});
 }
 R.ren.render(R.sc,R.cam);
}

/* 저장된 친구들 다시 불러오기 (처음이면 예시 친구들) */
function restoreCrew(){
 if(!saved.length){demo=true;TPL.forEach(t=>{if(!t.custom)addCreature(t,sampleCanvas(t),false)});return}
 saved.forEach(s=>{const t=TPL.find(x=>x.id===s.t)||(typeof OLD_TPL!=='undefined'&&TPL.find(x=>x.id===OLD_TPL[s.t]));if(!t)return;const im=new Image();
  im.onload=()=>{if(!s.glit){addCreature(t,im,false,null,s.av);return}const gi=new Image();gi.onload=()=>addCreature(t,im,false,toCanvas(gi),s.av);gi.onerror=()=>addCreature(t,im,false,null,s.av);gi.src=s.glit};im.src=s.img});
}
function toCanvas(im){const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0,W,H);return c}
function rememberCrew(t,comp,glit,av){
 const s=document.createElement('canvas');s.width=600;s.height=450;s.getContext('2d').drawImage(comp,0,0,600,450);
 const e={t:t.id,img:s.toDataURL('image/png')};
 if(glit){const g=document.createElement('canvas');g.width=400;g.height=300;g.getContext('2d').drawImage(glit,0,0,400,300);e.glit=g.toDataURL('image/jpeg',.8)}
 if(av)e.av=av;saved.push(e);saved=saved.slice(-MAXC);persist();
}
/* TV 배경: 버튼을 누를 때마다 차례로 바뀌고, 마지막 배경을 기억해요 */
const THEMES=[['party','벚꽃 파티','buildParty'],['xmas','크리스마스','buildXmas'],['sea','바닷속 나라','buildSea'],['space','우주 여행','buildSpace'],['seol','설날 한옥 마을','buildSeol'],['dino','공룡 정글','buildDino'],['park','놀이공원','buildPark'],['rbow','무지개 나라','buildRbow'],['hween','할로윈 파티','buildHween']]
 .filter(x=>typeof window[x[2]]==='function').map(x=>({id:x[0],name:x[1],build:window[x[2]]}));
let themeI=(()=>{try{const i=THEMES.findIndex(x=>x.id===localStorage.getItem('cw-tv-theme'));return i<0?0:i}catch(e){return 0}})();
function themeId(){return THEMES[themeI].id}
function useTheme(i){
 themeI=i;try{localStorage.setItem('cw-tv-theme',THEMES[themeI].id)}catch(e){}
 if(R){R.env.dispose();R.env=THEMES[themeI].build(R.T,R.sc)}
 if(window.Music)Music.setTheme(THEMES[themeI].id);
 return THEMES[themeI].name;
}
function cycleTheme(){return useTheme((themeI+1)%THEMES.length)}
/* 태블릿에서 고른 테마로 맞추기 (태블릿의 '기본'은 벚꽃 파티). 이미 같은 배경이면 그대로 둬요 */
function setThemeById(id){const i=THEMES.findIndex(x=>x.id===(id==='base'?'party':id));if(i<0||i===themeI)return null;return useTheme(i)}
function clearCrew(){pending.splice(0);crew.splice(0).forEach(removeC);saved=[];persist();demo=false}
/* 처음 보여 준 예시 친구들은 진짜 그림이 오면 집에 가요 */
function endDemo(){if(demo)clearCrew()}
/* TV에 남길 친구 수 */
function setMaxC(n){
 n=Math.max(1,Math.min(20,+n||10));if(n===MAXC)return false;MAXC=n;try{localStorage.setItem('cw-max',n)}catch(e){}
 while(crew.length>MAXC)removeC(crew.shift());saved=saved.slice(-MAXC);persist();return true;
}
function startWorld(){if(!initWorld())return false;if(!running){running=true;lastT=R.clock.getElapsedTime();loop()}return true}

/* 새로 온 친구는 화면 앞쪽 가운데에서 등장 */
function front(c){
 c.ent={t0:R?R.clock.getElapsedTime():0};c.big=1.75;c.tx=0;c.tz=4.8;c.cy=3.2;
 c.pos.set(11.5,c.k===0||c.k===1?3.2:c.pos.y,4.8);c.a=Math.PI;
 if(R&&R.env)setTimeout(()=>R.env.burst(0,1.2,6),2300);
}

/* 머리 위에 칠한 사람의 동그란 사진 */
function attachAv(c,av){
 if(!av||!R)return;const T=R.T,cv=document.createElement('canvas');cv.width=cv.height=128;
 const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));
 sp.scale.set(.95,.95,1);sp.visible=false;sp.renderOrder=5;R.sc.add(sp);c.avS=sp;
 const im=new Image();im.onload=()=>{const x=cv.getContext('2d');
  x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.arc(64,67,60,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(64,63,60,0,7);x.fill();
  x.save();x.beginPath();x.arc(64,63,53,0,7);x.clip();x.drawImage(im,11,10,106,106);x.restore();
  sp.material.map.needsUpdate=true};im.src=av;
}
