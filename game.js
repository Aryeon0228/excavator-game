// 포크레인 작업장. 좌표: 앞쪽 +z, 왼쪽 +x, 위 +y. 단위는 미터.
{
const $=id=>document.getElementById(id);
const icon=n=>`<svg class="i" viewBox="0 -960 960 960" aria-hidden="true"><path d="${ICONS[n]||''}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const {PI,sin,cos,abs,min,max,hypot,atan2,acos,sign,floor}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),wrap=a=>atan2(sin(a),cos(a)),D2R=PI/180;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- 설정 저장 ---------- */
const opt={color:0,eng:35,fx:50,slow:false,again:true,mute:false,levers:innerWidth>=1024};
try{Object.assign(opt,JSON.parse(localStorage.getItem('excavator')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('excavator',JSON.stringify(opt))}catch{}};

/* ---------- 장면 ---------- */
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let gl;
try{gl=new THREE.WebGLRenderer({canvas:$('c'),antialias:true})}
catch(e){document.body.innerHTML='<p id="fail">3D 화면을 열지 못했습니다. 크롬을 최신 버전으로 업데이트한 뒤 다시 열어 주세요.</p>';throw e}
gl.setPixelRatio(min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2));gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,.1,400);
// 하늘은 둥근 막으로 둘러싸서, 올려다보면 실제로 위쪽 하늘이 보인다
const sky=(()=>{const c=document.createElement('canvas');c.width=2;c.height=512;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,512);
 for(const[p,k]of[[0,'#3f8fc4'],[.25,'#5da9d6'],[.42,'#b9dfee'],[.5,'#e0eeea'],[1,'#e0eeea']])q.addColorStop(p,k);g.fillStyle=q;g.fillRect(0,0,2,512);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.SphereGeometry(300,32,24),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-1;scene.add(m);
 const w=new THREE.MeshBasicMaterial({color:'#f6fbfc',fog:false}),b=new THREE.SphereGeometry(1,16,10);
 for(let i=0;i<9;i++){const a=i*.7+.3,h=70+(i*37%50),d=190;for(const[x,y,k]of[[0,0,13],[-13,-2,9],[13,-2,10],[4,5,9]]){const o=new THREE.Mesh(b,w);o.position.set(cos(a)*d-sin(a)*x,h+y,sin(a)*d+cos(a)*x);o.scale.set(k,k*.45,k);m.add(o)}}return m})();
scene.fog=new THREE.Fog('#d3e7ea',60,190);
scene.add(new THREE.HemisphereLight('#dff1ff','#a58a5e',1.7));
const sun=new THREE.DirectionalLight('#fff0d2',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
scene.add(sun,sun.target);

const mat=(c,r=.7,m=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const M={body:mat('#ffbe0b',.45),dark:mat('#2d2e30',.75),steel:mat('#6d7074',.45,.5),chrome:mat('#e4e8ea',.2,.7),glass:mat('#9fc8d8',.08,.2,{transparent:true,opacity:.35}),
 soil:mat('#70492b',1),rock:mat('#8d9090',.95,0,{flatShading:true}),white:mat('#f1efe7',.6),truck:mat('#2f79b7',.5),bed:mat('#c7ccd0',.55,.2,{side:THREE.DoubleSide}),red:mat('#c93b26',.5),
 orange:mat('#f26a1b',.6),trunk:mat('#6f5036',1),leaf:mat('#5c8f45',.95,0,{flatShading:true}),leaf2:mat('#76a34d',.95,0,{flatShading:true}),bucket:mat('#54575b',.55,.4,{side:THREE.DoubleSide})};
const mesh=(g,m,p,x=0,y=0,z=0,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p&&p.add(o);return o};
const box=(w,h,d,m,p,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(r,h,m,p,x,y,z,ax='y',n=24)=>{const o=mesh(new THREE.CylinderGeometry(r,r,h,n),m,p,x,y,z);if(ax=='x')o.rotation.z=PI/2;if(ax=='z')o.rotation.x=PI/2;return o};
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p&&p.add(g);return g};
// 옆모습(z,y 점들)을 폭 w 로 밀어 만든 판. 가운데가 x=0
function slab(pts,w,m,p,x=0,bev=.04){const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));
 const g=new THREE.ExtrudeGeometry(s,{depth:w-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:10});
 g.translate(0,0,-(w-2*bev)/2);g.rotateY(-PI/2);return mesh(g,m,p,x)}
function rbox(w,h,d,m,p,x,y,z,r=.1){const s=new THREE.Shape(),a=d/2-r,b=h/2-r;
 s.absarc(a,b,r*.6,0,PI/2);s.absarc(-a,b,r*.6,PI/2,PI);s.absarc(-a,-b,r*.6,PI,PI*1.5);s.absarc(a,-b,r*.6,PI*1.5,PI*2);
 const k=r*.4,g=new THREE.ExtrudeGeometry(s,{depth:w-2*k,bevelSize:k,bevelThickness:k,bevelSegments:2,curveSegments:5});
 g.translate(0,0,-(w-2*k)/2);g.rotateY(-PI/2);return mesh(g,m,p,x,y,z)}

/* ---------- 땅: 0.5m 격자. 파고 쌓을 수 있다 ---------- */
const N=401,S=200,C=S/(N-1),H=new Float32Array(N*N),W=new Float32Array(N*N),FLOOR=-2.4,ROAD=8;
const gi=v=>(v+S/2)/C,gx=i=>i*C-S/2;
const tg=new THREE.BufferGeometry(),tp=new Float32Array(N*N*3),tn=new Float32Array(N*N*3),tc=new Float32Array(N*N*3),noise=new Float32Array(N*N);
{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;tp[k*3]=gx(i);tp[k*3+2]=gx(j);noise[k]=max(abs(gx(i)),abs(gx(j)))<=40?rnd():abs(sin(k*12.9898)*43758.5453)%1}
 for(const[n,a]of[['position',tp],['normal',tn],['color',tc]])tg.setAttribute(n,new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage))}
{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),B=80;for(let q=0;q<N-1;q+=B)for(let p=0;p<N-1;p+=B){const ix=[];for(let j=q;j<q+B;j++)for(let i=p;i<p+B;i++){const k=j*N+i;ix.push(k,k+N,k+1,k+1,k+N,k+N+1)}
 const g=new THREE.BufferGeometry();g.setIndex(ix);for(const n of['position','normal','color'])g.setAttribute(n,tg.attributes[n]);g.boundingSphere=new THREE.Sphere(V(gx(p+B/2),0,gx(q+B/2)),30);mesh(g,m,scene,0,0,0,false)}}
const col=c=>new THREE.Color(c),cSand=col('#d2b078'),cSand2=col('#c49f68'),cSoil=col('#7d5232'),cSoil2=col('#5f3c23'),cRoad=col('#8b8b87'),cGrass=col('#86ab57'),tmpc=new THREE.Color();
function height(x,z){const a=gi(x),b=gi(z);if(a<0||b<0||a>=N-1||b>=N-1)return 0;const i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;
 return lerp(lerp(H[k],H[k+1],u),lerp(H[k+N],H[k+N+1],u),v)}
function refresh(i0,i1,j0,j1){i0=max(0,i0);j0=max(0,j0);i1=min(N-1,i1);j1=min(N-1,j1);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i,q=k*3,x=gx(i),z=gx(j);tp[q+1]=H[k];
  const nx=H[j*N+max(0,i-1)]-H[j*N+min(N-1,i+1)],nz=H[max(0,j-1)*N+i]-H[min(N-1,j+1)*N+i],l=hypot(nx,2*C,nz);tn[q]=nx/l;tn[q+1]=2*C/l;tn[q+2]=nz/l;
  tmpc.copy(cSand).lerp(cSand2,noise[k]);const e=max(abs(x),abs(z))+noise[k]*2.5;if(e>37)tmpc.copy(cGrass);
  if(abs(x-ROAD)<=2.5)tmpc.copy(cRoad).multiplyScalar(.94+noise[k]*.1);
  if(W[k]>0){const s=cSoil.clone().lerp(cSoil2,noise[k]*.7+clamp(-H[k]*.3,0,.5));tmpc.lerp(s,min(1,W[k]))}
  tc[q]=tmpc.r;tc[q+1]=tmpc.g;tc[q+2]=tmpc.b}
 for(const n of['position','normal','color']){const a=tg.attributes[n];a.addUpdateRange(j0*N*3,(j1-j0+1)*N*3);a.needsUpdate=true}}
let slides=[];
const touchSoil=(x,z,r=4)=>{const near=slides.find(s=>hypot(s.x-x,s.z-z)<1.5);if(near){near.t=1.2;near.x=x;near.z=z}else slides.push({x,z,r,t:1.2})};
function relax(dt){for(const s of slides){s.t-=dt;const i0=max(1,floor(gi(s.x-s.r))),i1=min(N-2,floor(gi(s.x+s.r))),j0=max(1,floor(gi(s.z-s.r))),j1=min(N-2,floor(gi(s.z+s.r)));let moved=0;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i;for(const o of[1,N,-1,-N]){const d=H[k]-H[k+o];if(d>.42){const m=(d-.42)*.22;H[k]-=m;H[k+o]+=m;W[k+o]=min(1,W[k+o]+m*4);moved=1}}}
  refresh(i0-1,i1+1,j0-1,j1+1);if(!moved)s.t=min(s.t,.05)}
 slides=slides.filter(s=>s.t>0)}
function each(x,z,r,f,quiet){const i0=max(0,floor(gi(x-r))),i1=min(N-1,floor(gi(x+r))+1),j0=max(0,floor(gi(z-r))),j1=min(N-1,floor(gi(z+r))+1);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=hypot(gx(i)-x,gx(j)-z);if(d<r&&(quiet||!onMat(gx(i),gx(j),.4)))f(j*N+i,d)}if(!quiet)refresh(i0-1,i1+1,j0-1,j1+1)}
function addSoil(x,z,vol){let w=0;each(x,z,1.3,(k,d)=>w+=1.3-d);if(!w)return;const u=vol/(w*C*C);each(x,z,1.3,(k,d)=>{H[k]+=(1.3-d)*u;W[k]=1});touchSoil(x,z)}
const PILE_A={x:1.2,z:12.5,r:6.5,h:3},PILE_B={x:-16,z:15.5,r:6,h:2.8},PIT={x:-16,z:0,r:2.6,d:1.4},ZONE={x:-13,z:-20,r:3.4},GARDEN={x:-29,z:-18,r:3.6};
const POOL={x:25,z:3.5,r:5.2},WATER=1.27,DUCKPOS=[[16,-6],[15.5,14],[18,-14]];
// 네모난 큰 수영장과 그 안쪽 마루에 놓인 인형 의자. 마루 끝은 가운데에서 잰 거리 [서, 동, 북, 남]
const BIG={x:25.5,z:-26,hx:8,hz:5.5,y:1.27,deck:1.5,edge:[9.7,9.7,10,7.2]},SPOT={x:25.5,z:-34.5,yaw:0,k:1.8};
const onMat=(x,z,m=0)=>{const[w,e,n,s]=BIG.edge,a=x-BIG.x,b=z-BIG.z;return a>-w-m&&a<e+m&&b>-n-m&&b<s+m},inBig=(x,z)=>abs(x-BIG.x)<BIG.hx&&abs(z-BIG.z)<BIG.hz;
const poolD=(x,z)=>hypot(x-POOL.x,z-POOL.z),inPool=(x,z)=>poolD(x,z)<POOL.r;
// 수영장까지 친 바닥 높이
const floorAt=(x,z)=>{const d=poolD(x,z);return d<1.7?2.2:d<4.75?.92:d<POOL.r?1.6:inBig(x,z)?.1:onMat(x,z)?BIG.deck:height(x,z)};
const makePile=p=>each(p.x,p.z,p.r,(k,d)=>{H[k]=max(H[k],p.h*smooth(1-d/p.r)*(.94+noise[k]*.1));W[k]=1});
const makePit=()=>each(PIT.x,PIT.z,PIT.r+2,(k,d)=>{H[k]=d<PIT.r?-PIT.d*smooth(min(1,(PIT.r-d)/1.3)):0;W[k]=d<PIT.r?1:W[k]*.5});
const pitHole=()=>{let v=0;each(PIT.x,PIT.z,PIT.r,k=>v+=max(0,-H[k]),true);return v*C*C};
let pitFull=1;

/* ---------- 주변 풍경 ---------- */
// 울타리 밖 큰 나무. 한꺼번에 그리되, 뽑히면 그 나무만 따로 움직인다
const outer=[],big={parts:[],at:[]},fence=[];
// 카메라와 포크레인 사이를 가리는 나무는 비쳐 보이게 한다. 뜨고 있는 나무는 그대로 둔다
const seeU={uEx:{value:V(0,0,0)},uKeep:{value:new THREE.Vector4(0,0,0,0)}};
const seeThrough=m=>m.onBeforeCompile=q=>{Object.assign(q.uniforms,seeU);q.fragmentShader='uniform vec3 uEx;uniform vec4 uKeep;\n'+q.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 {float L=dot(uEx,uEx);vec3 q=-vViewPosition;if(L>9.&&distance(q,uKeep.xyz)>uKeep.w){float t=dot(q,uEx)/L;if(t<.86){float n=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));if(smoothstep(2.4,3.8,length(q-uEx*t))<n)discard;}}}`)};
for(const m of[M.trunk,M.leaf,M.leaf2])seeThrough(m);
{const s=new THREE.Shape([[-200,-200],[200,-200],[200,200],[-200,200]].map(p=>new THREE.Vector2(...p)));s.holes.push(new THREE.Path([[-100,-100],[-100,100],[100,100],[100,-100]].map(p=>new THREE.Vector2(...p))));
 const g=new THREE.ShapeGeometry(s);g.rotateX(-PI/2);mesh(g,mat('#86ab57',1),scene,0,0,0,false);
 for(const z of[-150,150]){const r=mesh(new THREE.PlaneGeometry(5,100),mat('#8b8b87',1),scene,ROAD,.02,z,false);r.rotation.x=-PI/2}
 const tr=new THREE.CylinderGeometry(.25,.35,2.4,7),lf=new THREE.IcosahedronGeometry(1.9,1),n=110,o=new THREE.Object3D();
 const part=(g,m,n,x,y,z,k=[1,1,1],rx=0,rz=0)=>{const q=new THREE.InstancedMesh(g,m,n);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;scene.add(q);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.set(...k);o.updateMatrix();big.parts.push({q,l:o.matrix.clone()})};
 part(tr,M.trunk,n,0,1.2,0);part(lf,M.leaf,n,0,3.4,0);part(lf,M.leaf2,n,.9,4.6,.2,[.7,.7,.7]);
 part(new THREE.IcosahedronGeometry(1,1),mat('#5b3b25',1,0,{flatShading:true}),n,0,-.25,0,[.68,.48,.68]);
 for(let j=0;j<5;j++){const a=j*1.257;part(new THREE.ConeGeometry(.08,.8,5),M.trunk,n,cos(a)*.5,-.55,sin(a)*.5,[1,1,1],PI-sin(a)*.6,-cos(a)*.6)}
 for(let i=0;i<n;i++){let x,z;do{x=(rnd()-.5)*190;z=(rnd()-.5)*190}while(max(abs(x),abs(z))<46||abs(x-ROAD)<8);const k=.9+rnd()*.9,f=min(1,97/hypot(x,z));outer.push([x*f,z*f,k,rnd()*6])}
 for(let i=0;i<14;i++){const h=mesh(new THREE.SphereGeometry(1,20,10),mat(i%2?'#7ba06b':'#8fb07c',1),scene,cos(i*.449)*165,-4,sin(i*.449)*165,false);h.scale.set(38+rnd()*20,13+rnd()*16,30)}
 // 울타리
 const post=[];for(let i=-38;i<=38;i+=4)for(const[x,z]of[[i,38.5],[i,-38.5],[38.5,i],[-38.5,i]])if(!(abs(z)>38&&abs(x-ROAD)<4.5))post.push([x,z,abs(z)>38]);
 const pg=new THREE.InstancedMesh(new THREE.BoxGeometry(3.7,1,.1),M.white,post.length),ps=new THREE.InstancedMesh(new THREE.BoxGeometry(3.7,.24,.12),M.orange,post.length);
 const put=(p,i)=>{o.scale.setScalar(1);o.rotation.set(0,p.f?0:PI/2,0);o.position.set(p.x,.75-p.h*1.35,p.z);o.updateMatrix();pg.setMatrixAt(i,o.matrix);o.position.y+=.1;o.updateMatrix();ps.setMatrixAt(i,o.matrix);pg.instanceMatrix.needsUpdate=ps.instanceMatrix.needsUpdate=true};
 post.forEach(([x,z,f],i)=>{fence.push({x,z,f,h:0,put});put(fence[i],i)});pg.castShadow=true;pg.frustumCulled=ps.frustumCulled=false;scene.add(pg,ps);
 // 현장 사무실
 const f=grp(scene,24,0,20);rbox(3,3,8,M.white,f,0,1.6,0);box(.1,1,2,M.glass,f,-1.52,1.9,1.6);box(.1,2.1,1,M.truck,f,-1.52,1.2,-2);rbox(3.3,.2,8.3,M.steel,f,0,3.2,0);
 // 자재
 for(let i=0;i<6;i++)cyl(.45,5,M.steel,scene,25+(i%3)*.95+(i>2?.47:0),.45+(i>2?.8:0),-12,'z');
 for(const z of[-30,-20,-10,12,22,32])for(const x of[4.6,11.4]){const c=mesh(new THREE.ConeGeometry(.24,.75,16),M.orange,scene,x,.42,z);mesh(new THREE.CylinderGeometry(.13,.175,.16,16),M.white,c,0,.02,0);box(.55,.06,.55,M.orange,c,0,-.36,0)}}

/* ---------- 포크레인 ---------- */
const COLORS=[['#ffbe0b','노랑'],['#f2661d','주황'],['#2b7fc4','파랑'],['#cf3426','빨강'],['#3f9a55','초록']];
const L1=5.7,L2=3,L3=1.45,PZ=.7,PY=.75;
const ex={x:1.2,z:0,y:0,yaw:0,up:0,a:.75,s:1.9,b:1.9,v:0,turn:0,fill:0,held:null,travel:[0,0]};
const root=grp(scene),chassis=grp(root),upper=grp(chassis,0,1.15,0);
const PADS=38,TL=1.55,TR=.44,per=4*TL+2*PI*TR;
const pads=new THREE.InstancedMesh(new THREE.BoxGeometry(.62,.07,per/PADS*.86),M.dark,PADS*2);pads.castShadow=pads.receiveShadow=true;pads.frustumCulled=false;chassis.add(pads);
{for(const x of[-1.15,1.15]){const s=new THREE.Shape();s.absarc(TL,0,TR-.05,-PI/2,PI/2);s.absarc(-TL,0,TR-.05,PI/2,PI*1.5);const g=new THREE.ExtrudeGeometry(s,{depth:.4,bevelEnabled:false});g.translate(0,0,-.2);g.rotateY(-PI/2);mesh(g,mat('#3a3a3a',.9),chassis,x,TR+.04,0);
  for(const z of[-TL,TL])cyl(.3,.5,M.steel,chassis,x,TR+.04,z,'x');for(let i=-2;i<=2;i++)cyl(.13,.48,M.steel,chassis,x,.24,i*.55,'x',12);box(.46,.12,2.2,M.body,chassis,x,.6,0)}
 rbox(1.9,.4,1.9,M.dark,chassis,0,.68,0);cyl(.75,.3,M.steel,chassis,0,1,0)}
// 상부
rbox(2.6,.28,4,M.dark,upper,0,.16,-.45);
rbox(1.35,1.15,2.1,M.body,upper,-.6,.86,-1.25);rbox(1.2,1.05,1.5,M.body,upper,.68,.8,-1.55);
{const s=new THREE.Shape();s.absarc(0,0,2.65,PI*1.27,PI*1.73);s.absarc(0,0,1.95,PI*1.68,PI*1.32,true);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:20});g.rotateX(PI/2);g.scale(1,1,1);g.translate(0,1.3,0);mesh(g,M.body,upper).scale.x=.78;box(1.5,.3,.05,M.dark,upper,0,.75,-2.68)}
for(let i=0;i<5;i++)box(.03,.08,1.2,M.dark,upper,-1.29,.65+i*.14,-1.3);
cyl(.07,.55,M.dark,upper,-.7,1.65,-1.6);
rbox(.8,.75,1.5,M.body,upper,-.85,.65,.65);
// 운전석
const cab=grp(upper,.82,.3,.55);rbox(1,.55,1.7,M.body,cab,0,.3,0);rbox(1.06,.12,1.8,M.body,cab,0,1.95,0);
for(const x of[-.47,.47])for(const z of[-.8,.1,.8])box(.07,1.4,.07,M.dark,cab,x,1.25,z);
const panes=[box(.9,1.35,.03,M.glass,cab,0,1.25,.82),box(.03,1.35,1.55,M.glass,cab,.48,1.25,0),box(.03,1.35,1.55,M.glass,cab,-.48,1.25,0)];panes.forEach(p=>p.castShadow=false);
rbox(.5,.15,.5,M.dark,cab,0,.72,-.25);rbox(.5,.75,.14,M.dark,cab,0,1.1,-.55);for(const x of[-.3,.3])cyl(.025,.35,M.dark,cab,x,.75,.2);
cyl(.1,.16,M.orange,cab,-.25,2.1,-.5);for(const x of[-.35,.35])box(.18,.12,.08,M.white,cab,x,2.06,.86);
// 팔
const boom=grp(upper,-.05,PY,PZ);
slab([[-.2,-.22],[.3,-.2],[2.4,.72],[3.1,.75],[5.75,-.14],[5.85,.02],[5.7,.2],[3.2,1.36],[2.2,1.32],[-.15,.28]],.46,M.body,boom);
const stick=grp(boom,0,0,L1);
slab([[-.95,.12],[-.75,-.02],[-.1,-.2],[L2+.1,-.12],[L2+.14,.1],[.2,.42],[-.7,.42]],.36,M.body,stick);cyl(.13,.62,M.steel,stick,0,0,0,'x');
const bucket=grp(stick,0,0,L2);cyl(.09,.66,M.steel,bucket,0,0,0,'x');
const BP=[[0,0],[-.12,.4],[.02,.78],[.35,1.0],[.78,.98],[1.15,.68],[L3,0]],BW=1.3;
{const p=[],ix=[];BP.forEach(([z,y])=>p.push(-BW/2,y,z,BW/2,y,z));for(let i=0;i<BP.length-1;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();mesh(g,M.bucket,bucket);
 for(const x of[-BW/2,BW/2])slab(BP,.06,M.bucket,bucket,x,.01);
 for(let i=0;i<5;i++){const t=box(.13,.09,.3,M.steel,bucket,(i-2)*.29,.05,L3+.06);t.rotation.x=.12}}
const load=slab([[.02,.05],[-.06,.4],[.06,.74],[.36,.94],[.76,.92],[1.08,.64],[1.36,.05],[1.05,-.2],[.7,-.3],[.35,-.22]],BW-.14,M.soil,bucket,0,.03);load.visible=false;
const tip=grp(bucket,0,0,L3),pocket=grp(bucket,0,.35,.62);
// 유압 실린더
const rams=[];function ram(p1,x1,y1,z1,p2,x2,y2,z2,r){const A=grp(p1,x1,y1,z1),B=grp(p2,x2,y2,z2),b=cyl(r,1,M.dark,upper,0,0,0,'y',14),q=cyl(r*.55,1,M.chrome,upper,0,0,0,'y',12);rams.push({A,B,b,q})}
for(const x of[-.36,.36])ram(upper,x-.05,.35,1.25,boom,x,.62,2.35,.1);
ram(boom,0,1.45,2.6,stick,0,.5,-.75,.1);
const link=grp(stick,0,.55,L2-.55);ram(stick,0,.6,.25,link,0,0,0,.085);ram(link,0,0,0,bucket,0,.42,-.1,.05);ram(link,0,0,0,stick,0,0,L2-.4,.05);
const v1=V(0,0,0),v2=V(0,0,0),UP=V(0,1,0);
function drawRams(){for(const r of rams){upper.worldToLocal(r.A.getWorldPosition(v1));upper.worldToLocal(r.B.getWorldPosition(v2));const d=v2.clone().sub(v1),l=d.length();d.normalize();
 r.b.quaternion.setFromUnitVectors(UP,d);r.q.quaternion.copy(r.b.quaternion);r.b.scale.y=l*.6;r.b.position.copy(v1).addScaledVector(d,l*.3);r.q.scale.y=l*.5;r.q.position.copy(v1).addScaledVector(d,l*.75)}}
const pm=new THREE.Object3D();
function drawPads(){for(let s=0;s<2;s++)for(let i=0;i<PADS;i++){let u=((i/PADS*per+ex.travel[s])%per+per)%per,y,z,r;const f=2*TL,h=PI*TR;
 if(u<f){z=TL-u;y=-TR;r=0}else if((u-=f)<h){const t=u/TR;z=-TL-sin(t)*TR;y=-cos(t)*TR;r=t}else if((u-=h)<f){z=-TL+u;y=TR;r=PI}else{const t=(u-f)/TR;z=TL+sin(t)*TR;y=cos(t)*TR;r=PI+t}
 pm.position.set(s?1.15:-1.15,y+TR+.04,z);pm.rotation.set(r,0,0);pm.updateMatrix();pads.setMatrixAt(s*PADS+i,pm.matrix)}pads.instanceMatrix.needsUpdate=true}
const LIM={a:[-.65,1.2],s:[.45,2.65],b:[-1.1,2.75]};
function pose(){boom.rotation.x=-ex.a;stick.rotation.x=ex.s;bucket.rotation.x=ex.b;upper.rotation.y=ex.up}
const R=()=>ex.s+ex.b-ex.a;                   // 바가지 기울기: 90°=끝이 아래, 180°=담은 상태
const where=(o,v)=>{o.updateWorldMatrix(true,false);return v.setFromMatrixPosition(o.matrixWorld)};
// 바가지 끝(r,y)과 기울기 rr 로 관절 각도 구하기. y 는 포크레인이 선 바닥 기준
function reach(r,y,rr){const dz=r-L3*cos(rr)-PZ,dy=y+L3*sin(rr)-PY-1.15,d=clamp(hypot(dz,dy),3,L1+L2-.04);
 const a=clamp(atan2(dy,dz)+acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),...LIM.a),s=clamp(PI-acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1)),...LIM.s);return{a,s,b:clamp(rr-s+a,...LIM.b)}}
const CARRY=()=>reach(4.2,3,188*D2R);

/* ---------- 덤프트럭 ---------- */
const CAP=5,TZ=1,truck=grp(scene,ROAD,0,TZ),tk={state:'wait',load:0,v:0,t:0,blocked:false};
const wheels=[];
{rbox(1.1,.35,8,M.dark,truck,0,.95,0);rbox(2.6,1.9,1.9,M.truck,truck,0,1.95,3.1);box(2.3,.8,.06,M.glass,truck,0,2.35,4.06);for(const x of[-1.31,1.31])box(.04,.7,1.1,M.glass,truck,x,2.35,3.2);
 rbox(2.7,.35,.3,M.white,truck,0,.85,4.1);for(const x of[-.95,.95])box(.4,.22,.06,M.white,truck,x,1.3,4.07);
 for(const z of[2.9,-1.1,-2.6])for(const x of[-1.1,1.1]){const w=grp(truck,x,.62,z);cyl(.62,.5,M.dark,w,0,0,0,'x');cyl(.28,.54,M.white,w,0,0,0,'x',6);wheels.push(w)}
 const b=grp(truck,0,1.25,-1.1);box(2.8,.15,5.4,M.bed,b,0,0,0);for(const x of[-1.4,1.4]){box(.12,1.25,5.4,M.bed,b,x,.6,0);for(let i=-2;i<=2;i++)box(.1,1.2,.14,M.steel,b,x*1.05,.6,i*1.2)}box(2.8,1.5,.12,M.bed,b,0,.7,2.7);box(2.8,1.2,.12,M.bed,b,0,.55,-2.7)}
const cargo=(()=>{const g=new THREE.SphereGeometry(1,28,10,0,PI*2,0,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),m=max(abs(x),abs(z)),l=hypot(x,z)||1;const k=m?lerp(1,l/m,.85):1;p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return mesh(g,M.soil,truck,0,1.3,-1.1)})();cargo.visible=false;
const inBed=p=>abs(p.x-truck.position.x)<1.75&&abs(p.z-(truck.position.z-1.1))<3&&tk.state=='wait';
function stepTruck(dt){const g=truck.position;
 if(tk.state=='wait'){if(tk.load>=CAP-.06&&!auto.length){where(pocket,v1);if(hypot(v1.x-g.x,v1.z-g.z+1.1)>3.2){tk.t+=dt;if(tk.t>1.2){tk.state='go';tk.t=0;sfx('brake');if(job=='truck')finish()}}}}
 else{const goal=tk.state=='go'?165:TZ,left=goal-g.z;tk.blocked=abs(ex.x-g.x)<4.2&&ex.z>g.z&&ex.z-g.z<9.5;
  const vmax=tk.blocked?0:min(abs(g.z)>38?16:8,max(.4,left*.7));tk.v+=clamp(vmax-tk.v,-9*dt,2.5*dt);tk.v=max(0,tk.v);g.z+=tk.v*dt;wheels.forEach(w=>w.rotation.x+=tk.v*dt/.62);
  if(tk.state=='go'&&g.z>=140){g.z=-140;tk.state='back';tk.load=0}else if(tk.state=='back'&&left<.05){g.z=TZ;tk.state='wait';sfx('brake');tk.v=0;tk.blocked=false}}
 const f=height(g.x,g.z+2.9),b=height(g.x,g.z-1.8);g.y=lerp(g.y,(f+b)/2,min(1,dt*6));truck.rotation.x=lerp(truck.rotation.x,-atan2(f-b,4.7),min(1,dt*6));
 const k=tk.load/CAP;cargo.visible=k>.01;cargo.scale.set(1.3,.3+k*1.45,2.6)}

// 포크레인이 다가가면 울타리가 내려가고, 지나가면 다시 올라온다
function stepFence(dt){where(pocket,v1);const bx=v1.x,bz=v1.z;fence.forEach((p,i)=>{const t=min(hypot(p.x-ex.x,p.z-ex.z)-6.2,hypot(p.x-bx,p.z-bz)-3.6)<0?1:0;if(p.h!=t){p.h=t?min(1,p.h+dt*1.6):max(0,p.h-dt*.9);p.put(p,i)}})}
// 지나갈 수 없는 것: 트럭, 현장 사무실, 파이프 더미, 수영장, 인형 자리 [x, z, 반너비, 반길이]
const walls=()=>[[truck.position.x,truck.position.z,3.3,6.3],[24,20,3.6,6.1],[26.4,-12,3.6,4.5],[POOL.x,POOL.z,6.9,6.9],[BIG.x,BIG.z-1.4,11.3,10.3]];
const bump=(o,x,z)=>max(abs(x-o[0])-o[2],abs(z-o[1])-o[3]);
function crosses([ox,oz,w,l],ax,az,bx,bz){let a=0,b=1;for(const[p,d,o,h]of[[ax,bx-ax,ox,w],[az,bz-az,oz,l]]){if(abs(d)<1e-6){if(abs(p-o)>=h)return false;continue}const u=(o-h-p)/d,v=(o+h-p)/d;a=max(a,min(u,v));b=min(b,max(u,v))}return a<b}
// 가는 길을 막고 있으면 모퉁이로 돌아간다
function detour(x,z){for(const o of walls().sort((a,b)=>bump(a,ex.x,ex.z)-bump(b,ex.x,ex.z))){const w=[o[0],o[1],o[2]+.6,o[3]+.6],near=bump(w,ex.x,ex.z);if(bump(o,x,z)<=0||!crosses(near<0?o:w,ex.x,ex.z,x,z))continue;
  // 벽에 바짝 붙어 있으면 먼저 벽에서 떨어진다
  if(near<0){const dx=ex.x-o[0],dz=ex.z-o[1];return abs(dx)-o[2]>abs(dz)-o[3]?{x:ex.x+sign(dx)*3,z:ex.z}:{x:ex.x,z:ex.z+sign(dz)*3}}
  let best=null;for(const i of[-1,1])for(const j of[-1,1]){const cx=o[0]+i*(o[2]+1.4),cz=o[1]+j*(o[3]+1.4),a=hypot(cx-ex.x,cz-ex.z);if(a<.7||crosses(w,ex.x,ex.z,cx,cz))continue;const s=a+hypot(cx-x,cz-z)+(crosses(w,cx,cz,x,z)?4:0);if(!best||s<best.s)best={s,x:cx,z:cz}}
  if(best)return best}return null}

/* ---------- 바위 ---------- */
const rocks=[];{for(let i=0;i<5;i++){const g=new THREE.IcosahedronGeometry(.58,1),p=g.attributes.position;for(let j=0;j<p.count;j++){const h=1+.16*sin(p.getX(j)*7+i)*cos(p.getY(j)*6+i*2)+.08*sin(p.getZ(j)*11);p.setXYZ(j,p.getX(j)*h*1.08,p.getY(j)*h*.85,p.getZ(j)*h)}g.computeVertexNormals();rocks.push({m:mesh(g,M.rock,scene),state:'ground',vy:0})}}
const ROCKPOS=[[-3,-13],[-7,-10.5],[1,-18],[-2,-24],[-21,-10]];
rocks.forEach((r,i)=>Object.assign(r,{home:ROCKPOS[i],k:1}));
// 나무: 뿌리 뭉치는 땅속에 묻혀 있다가 퍼올리면 보인다. rocks 목록에 함께 넣어 똑같이 뜨고 놓는다
const TREEPOS=[[-25,-5],[-31,-6],[-28,1],[-33,3],[-24,4],[-26.5,21],[-5,24],[-8,7]];
{const apple=mat('#d8402c',.5),root=mat('#5b3b25',1,0,{flatShading:true}),ball=new THREE.IcosahedronGeometry(1,1);
 TREEPOS.forEach((_,i)=>{const g=grp(scene),k=.9+(i*37%10)*.025,t=mesh(new THREE.CylinderGeometry(.1,.17,1.7,8),M.trunk,g,0,.8,0);
  for(const[x,y,z,q,m]of[[0,2.25,0,.95,M.leaf],[.5,2.75,.25,.66,M.leaf2],[-.42,2.7,-.3,.7,M.leaf2]])mesh(ball,m,g,x,y,z).scale.setScalar(q);
  for(let j=0;j<7;j++){const a=j*2.4+i,h=-.5+j*.17,c=sqrtc(h);mesh(new THREE.SphereGeometry(.1,10,8),apple,g,cos(a)*c*.97,2.25+h*.95,sin(a)*c*.97)}
  const b=mesh(ball,root,g,0,-.22,0);b.scale.set(.55,.42,.55);for(let j=0;j<6;j++){const a=j*1.05,o=mesh(new THREE.ConeGeometry(.055,.6,5),M.trunk,g,cos(a)*.42,-.5,sin(a)*.42);o.rotation.set(PI-sin(a)*.6,0,-cos(a)*.6)}
  g.scale.setScalar(k);rocks.push({m:g,tree:true,home:TREEPOS[i],sc:k,top:3.6*k,state:'ground',vy:0,k:1,lx:0,lz:0})})}
outer.forEach(([x,z,k,a],n)=>{const g=grp(scene);g.scale.setScalar(k);rocks.push({m:g,tree:true,big:true,n,turn:new THREE.Quaternion().setFromAxisAngle(UP,a),home:[x,z],sc:k,top:6.4*k,state:'ground',vy:0,k:1,lx:0,lz:0,dirty:true})});
const bigM=new THREE.Matrix4(),bigQ=new THREE.Quaternion();
function drawBig(r){bigQ.copy(r.m.quaternion).multiply(r.turn);r.at??=new THREE.Matrix4();r.at.compose(r.m.position,bigQ,r.m.scale);for(const p of big.parts){p.q.setMatrixAt(r.n,bigM.multiplyMatrices(r.at,p.l));p.q.instanceMatrix.needsUpdate=true}r.dirty=false}
function sqrtc(h){return Math.sqrt(max(0,1-h*h))}
{const f=['#f2c230','#e8628a','#f4f1e8'].map(c=>mat(c,.7));for(let i=0;i<30;i++){const a=i/30*PI*2,q=GARDEN.r+.35+(i%3)*.28,x=GARDEN.x+cos(a)*q,z=GARDEN.z+sin(a)*q;cyl(.02,.3,M.leaf,scene,x,.15,z,'y',5);mesh(new THREE.SphereGeometry(.1,8,6),f[i%3],scene,x,.33,z)}}
/* ---------- 오리 수영장 ---------- */
// 줄무늬 받침 위 파란 접시에 물이 차 있고, 가운데 꼭대기 오리가 돌면서 물을 뿜는다
const pool=grp(scene,POOL.x,0,POOL.z),ducks=[];
// 매끈한 플라스틱: 하늘빛이 은은하게 비친다
const shine=(()=>{const c=document.createElement('canvas');c.width=64;c.height=32;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,32);for(const[p,k]of[[0,'#cfe6f5'],[.3,'#ffffff'],[.48,'#e8eef0'],[.55,'#b79f78'],[1,'#8d754f']])q.addColorStop(p,k);x.fillStyle=q;x.fillRect(0,0,64,32);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;const g=new THREE.PMREMGenerator(gl),e=g.fromEquirectangular(t).texture;g.dispose();t.dispose();return e})();
const plastic=(c,r=.3,k=.38)=>mat(c,r,0,{envMap:shine,envMapIntensity:k});
const PM={rim:mat('#4fb0d8',.35),red:mat('#d92b2f',.4),white:mat('#f7f7f4',.4),dome:plastic('#f4f4f1',.35,.2),orange:plastic('#f58a1f'),green:plastic('#a6cc2c'),foot:mat('#a9cc33',.42),sky:plastic('#5fb8e0'),ringR:plastic('#dd3034'),beak:plastic('#f7931a'),eye:plastic('#ffffff',.25,.25),pupil:plastic('#0c0d10',.1,.7),glint:mat('#fff',.3,0,{emissive:'#fff'}),hole:mat('#1d1a18',.9),blue:plastic('#2f8fd0')};
// 분수와 오리는 부리와 눈까지 통째로 비친다. 일부만 남아 떠 보이지 않게 한다
for(const k in PM)if(!['rim','red','white','foot'].includes(k))seeThrough(PM[k]);
const lathe=(pts,m,p,n=72)=>mesh(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),n),m,p);
// 점토를 빚듯 여러 모양을 부드럽게 이어 붙여 이음매 없는 한 덩어리로 만든다. 값이 0인 곳이 겉면이다
const ell=(x,y,z,a,b,c)=>{const p=hypot(x/a,y/b,z/c),q=hypot(x/a/a,y/b/b,z/c/c);return q<1e-6?-min(a,b,c):p*(p-1)/q};
const join=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4},cut=(a,b,k)=>-join(-a,-b,k);
const slope=(f,x,y,z,e=.008)=>{const n=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=hypot(...n)||1;return[n[0]/l,n[1]/l,n[2]/l,l/2/e]};
function skin(f,lo,hi,h){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[X,Y,Z]=n,v=new Float32Array(X*Y*Z),id=new Int32Array(X*Y*Z).fill(-1),P=[],Q=[],ix=[],at=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[at(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const c=[];for(let m=0;m<8;m++)c.push(v[at(i+(m&1),j+(m>>1&1),k+(m>>2))]);let x=0,y=0,z=0,w=0;
  for(const[a,b]of E)if(c[a]<0!=c[b]<0){const t=c[a]/(c[a]-c[b]);x+=lerp(a&1,b&1,t);y+=lerp(a>>1&1,b>>1&1,t);z+=lerp(a>>2,b>>2,t);w++}
  if(!w)continue;x=lo[0]+(i+x/w)*h;y=lo[1]+(j+y/w)*h;z=lo[2]+(k+z/w)*h;id[at(i,j,k)]=P.length/3;P.push(x,y,z)}
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++)for(let d=0;d<3;d++){const a=v[at(i,j,k)]<0,b=v[at(i+(d==0),j+(d==1),k+(d==2))]<0;if(a==b)continue;
  const q=d==0?[at(i,j-1,k-1),at(i,j,k-1),at(i,j,k),at(i,j-1,k)]:d==1?[at(i-1,j,k-1),at(i-1,j,k),at(i,j,k),at(i,j,k-1)]:[at(i-1,j-1,k),at(i,j-1,k),at(i,j,k),at(i-1,j,k)],t=q.map(o=>id[o]);if(!a)t.reverse();ix.push(t[0],t[1],t[2],t[0],t[2],t[3])}
 // 점을 이웃 쪽으로 고르게 편 다음 다시 겉면에 붙인다. 얇은 테두리가 톱니처럼 보이지 않는다
 const N=P.length/3;for(let r=0;r<4;r++){const A=new Float32Array(N*3),W=new Float32Array(N);for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++){const a=ix[i+e],b=ix[i+(e+1)%3];for(let c=0;c<3;c++)A[a*3+c]+=P[b*3+c];W[a]++}
  for(let i=0;i<N;i++){let[x,y,z]=[0,1,2].map(c=>W[i]?lerp(P[i*3+c],A[i*3+c]/W[i],.6):P[i*3+c]);for(let q=0;q<2;q++){const g=slope(f,x,y,z),d=clamp(f(x,y,z)/max(g[3],.3),-h*.4,h*.4);x-=g[0]*d;y-=g[1]*d;z-=g[2]*d}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z}}
 for(let i=0;i<N;i++){const g=slope(f,P[i*3],P[i*3+1],P[i*3+2],.02);Q.push(g[0],g[1],g[2])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setIndex(ix);return g}
// 머리와 가슴은 한 덩어리, 뒤쪽만 턱이 지고 꼬리로 갈수록 솟는다
const headF=(x,y,z)=>{const d=ell(x,y-.01,z-.07,.545,.62,.555);return d};
const ledge=z=>{const t=clamp((.12-z)/.78,0,1);return .035+.215*t*t};
const bodyF=(x,y,z)=>{const L=ledge(z),r=z>0?.5:.38,u=abs(x),qx=u-.54+r,qz=abs(z+.015)-.635+r;
 let hull=hypot(max(qx,0),max(qz,0))+min(max(qx,qz),0)-r;const down=max(0,L-y),back=clamp((.2-z)/.4,0,1);
 hull+=.03*down+.34*down*down-.03*back*Math.exp(-((down/.09)**2));hull=cut(hull,-.42-y,.3);hull=cut(hull,y-L,.09);
 let d=join(cut(headF(x,y,z),-.05-y,.1),hull,.055);
 return d};
const beakF=(x,y,z)=>{const leaf=(y0,z0,an,w,l,t,p)=>{const a=y-y0,b=z-z0,u=a*sin(an)+b*cos(an),v=a*cos(an)-b*sin(an),k=1-p*clamp(u/l,-.4,1);return ell(x/k,v-.35*u*u+x*x*.7,u,w,t,l)*.8};
 let d=join(leaf(.315,.6,.92,.2,.2,.075,.5),leaf(.175,.61,.2,.15,.15,.055,.45),.07);d=join(d,ell(x,y-.22,z-.54,.185,.125,.10),.06);return cut(d,-ell(x,y-.215,z-.79,.1,.022,.11),.03)};
const bodyG=skin(bodyF,[-.72,-.54,-.8],[.72,.72,.74],.036),headG=skin((x,y,z)=>cut(headF(x,y,z),-.3-y,.06),[-.66,-.4,-.6],[.66,.72,.74],.042),beakG=skin(beakF,[-.28,.06,.34],[.28,.66,.94],.022);
const ballG=[[8,5],[18,12],[28,18]].map(q=>new THREE.SphereGeometry(1,...q));   // 작은 부품일수록 성기게
const egg=(m,p,x,y,z,a,b,c,rx=0,ry=0,rz=0)=>{const q=max(a,b,c),o=mesh(ballG[q<.04?0:q<.4?1:2],m,p,x,y,z,q>.17);o.scale.set(a,b,c);o.rotation.set(rx,ry,rz);return o};
// 눈: 머리 곡면에 착 붙는 크고 동그란 단추. 가운데가 살짝 볼록하다
const cap=(R,h)=>{const q=[];for(let i=0;i<=14;i++){const u=i/14,x=R*sin(u*PI/2);q.push([x,h*Math.sqrt(max(0,1-Math.pow(x/R,6)))-x*x*.92])}q.push([R*.99,-R*R*.92-.03]);return new THREE.LatheGeometry(q.reverse().map(p=>new THREE.Vector2(...p)),40).rotateX(PI/2)};
const eyeG=cap(.168,.017),pupilG=cap(.124,.027);
// 겉면을 찾아 그 위에 붙인다
const probe=(f,p,d)=>{const q=p.clone();for(let i=0;i<60;i++){const v=f(q.x,q.y,q.z);if(abs(v)<4e-4)break;q.addScaledVector(d,v*.7)}return q};
// 오리마다 물구멍이 다르다. 튜브 오리는 하나, 1번은 별 모양, 2번은 휘어진 한 줄, 3번은 부리에만 있다. 값은 자리 x·z, 방향, 길이
const holesOf={0:[[0,0,0,.0145]],1:Array.from({length:8},(_,i)=>[sin(i*PI/4)*.1,cos(i*PI/4)*.1,i*PI/4,.045]),2:[-2.5,-1.5,-.5,.5,1.5,2.5].map(i=>[i*.066,-.05+i*i*.012,0,.016]),3:[]};
function face(p,m,num){for(const s of[-1,1]){const d=V(s*.585,.4,.71).normalize(),q=probe(headF,d.clone().multiplyScalar(1.2),d.clone().negate()),n=slope(headF,q.x,q.y,q.z),e=grp(p,q.x,q.y,q.z);e.quaternion.setFromUnitVectors(V(0,0,1),V(n[0],n[1],n[2]));
  mesh(eyeG,PM.eye,e,0,0,0,false);mesh(pupilG,PM.pupil,e,-s*.012,-.004,0,false);egg(PM.glint,e,.036,.046,.026,.026,.026,.006);egg(PM.glint,e,-.034,-.04,.027,.012,.012,.005)}
 mesh(beakG,PM.beak,p);{const q=probe(beakF,V(0,.215,1),V(0,0,-1));egg(PM.hole,p,0,.215,q.z-.004,.034,.026,.02)}
 for(const[x,z,a,l]of holesOf[num]){const q=probe(headF,V(x,1,z+.02),V(0,-1,0)),n=slope(headF,q.x,q.y,q.z),o=egg(PM.hole,p,q.x,q.y,q.z,.0145,.006,l);o.quaternion.setFromUnitVectors(V(0,1,0),V(n[0],n[1],n[2])).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),a))}}
const duckHead=(p,m)=>{mesh(headG,m,p);face(p,m,0)};
function duck(color,num){const g=grp(scene),m=plastic(color);seeThrough(m);mesh(bodyG,m,g);face(g,m,num);
 // 날개: 턱을 따라 붙어 앞쪽 끝이 바깥으로 들린다
 for(const s of[-1,1]){const o=egg(m,g,s*.585,.165,-.08,.19,.062,.29);o.rotation.set(0,s*.34,s*.5,'ZYX')}
 // 뒤쪽 번호판은 몸통 곡면을 따라 휜다
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.fillStyle=color;x.font='700 200px "Game Body",sans-serif';x.textAlign='center';x.textBaseline='middle';
 const draw=()=>{x.fillText(num,128,140);t.needsUpdate=true},t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;document.fonts?document.fonts.load('700 200px "Game Body"',String(num)).then(draw,draw):draw();
 const q=new THREE.PlaneGeometry(.4,.4,12,12),a=q.attributes.position,b=q.attributes.normal;q.rotateY(PI);for(let i=0;i<a.count;i++){const o=probe(bodyF,V(a.getX(i),a.getY(i)-.09,-1),V(0,0,1)),n=slope(bodyF,o.x,o.y,o.z);a.setXYZ(i,o.x+n[0]*.006,o.y+n[1]*.006,o.z+n[2]*.006);b.setXYZ(i,n[0],n[1],n[2])}
 const tag=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.4});seeThrough(tag);mesh(q,tag,g,0,0,0,false);
 return{m:g,duck:true,num,wake:ripple(),yaw:0,w:0,sc:1,top:1,state:'ground',vy:0,k:1,seat:3.6,on:1.5,off:1,sit:.24}}
const ripple=()=>{const w=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));w.visible=false;scene.add(w);return w};
// 받침, 접시, 가운데 분수
const LEAF=-1.2;let leaf,press=0,gush=0,leafN=0;
const tube=(()=>{for(const[i,m]of[[0,PM.red],[1,PM.white],[2,PM.red]])lathe([[4.75-i*.16,i*.34-.06*!i],[4.59-i*.16,i*.34+.34]],m,pool);
 lathe([[4.1,1],[4.7,1.06],[5.08,1.3],[5.2,1.5],[5.17,1.57],[5.08,1.6],[4.99,1.57],[4.86,1.35],[4.6,1.04],[4.3,.93],[0,.9]],PM.rim,pool,96);
 for(const s of[-1,1]){egg(PM.foot,pool,-4.75,.06,s*1.5,.95,.14,.7,0,s*.3)}
 egg(PM.dome,pool,0,.9,0,1.7,1.35,1.7);
 for(const[a,m]of[[-PI/2-.45,PM.ringR],[-PI/2+.2,PM.blue],[PI/2,PM.ringR],[PI/2+.65,PM.blue]]){const n=V(sin(a)*.72,.62,cos(a)*.72).normalize(),o=egg(m,pool,n.x*1.7*.99,.9+n.y*1.35*.99,n.z*1.7*.99,.27,.27,.1);o.quaternion.setFromUnitVectors(V(0,0,1),V(n.x/1.7,n.y/1.35,n.z/1.7).normalize())}
 {const f=mesh(new THREE.LatheGeometry([[.62,1.95],[.6,2.2],[.63,2.5],[.76,2.76],[1.02,2.98],[1.34,3.14],[1.55,3.22],[1.6,3.27],[1.57,3.33],[1.48,3.33],[1.2,3.2],[.95,3.08],[.6,3.02],[0,3]].map(q=>new THREE.Vector2(...q)),96),PM.orange,pool),p=f.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=hypot(x,z);if(d>.75){const u=(d-.75)/.85,c=cos(atan2(x,z)*6),k=1+.085*c*u;p.setXYZ(i,x*k,p.getY(i)+(.15*c+.02)*u*u,z*k)}}f.geometry.computeVertexNormals();for(const a of[-PI/2,PI/2])egg(PM.hole,pool,sin(a)*.6,2.12,cos(a)*.6,.11,.1,.05,0,a)}
 // 나뭇잎: 굵은 줄기가 휘어 올라가 넓은 잎이 된다. 가운데 잎맥이 살짝 들어간다
 {const n=34,m=14,P=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,b=clamp((t-.36)/.64,0,1),w=lerp(.17,.21,min(1,t/.36))*(1-b)**.5+.76*Math.pow(max(0,sin(PI*Math.pow(b,1.1))),.52)*(b>0?1:0),cx=.95+t*t*2.35,cy=1.75+2.3*sin(t*1.72)*.98,a=atan2(2.3*1.72*cos(t*1.72)*.98,4.7*t+.001),e=Math.sqrt(max(0,1-max(0,(t-.93)/.07)**2));
   for(const s of[1,-1])for(let j=0;j<=m;j++){const u=j/m*2-1,q=Math.sqrt(max(0,1-u*u)),h=s*lerp(.17,.09,b)*q*max(e,.15)-b*.2*u*u*w-(s>0?b*.09*Math.exp(-((u*w/.05)**2))*e:0);P.push(cx-sin(a)*h,cy+cos(a)*h,u*w)}}
  const r=2*(m+1);for(let i=0;i<n;i++)for(let k=0;k<2;k++)for(let j=0;j<m;j++){const a=i*r+k*(m+1)+j;ix.push(...(k?[a,a+r,a+1,a+1,a+r,a+r+1]:[a,a+1,a+r,a+1,a+r+1,a+r]))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();PM.green.side=THREE.DoubleSide;const o=grp(pool);o.rotation.y=LEAF;leaf=grp(o,.95,1.75,0);mesh(g,PM.green,leaf,-.95,-1.75,0)}
 const t=grp(scene,POOL.x,3.42,POOL.z),band=[PM.ringR.clone(),PM.dome.clone()];band.forEach(m=>{seeThrough(m);m.c0=m.color.clone()});t.scale.setScalar(1.25);for(let i=0;i<8;i++){const o=mesh(new THREE.TorusGeometry(.72,.2,12,6,PI/4),band[i%2],t);o.rotation.set(-PI/2,0,i*PI/4)}
 const h=grp(t,0,.2,0);h.scale.setScalar(1.3);duckHead(h,PM.sky);return{m:t,band,duck:true,num:0,wake:ripple(),home:[25,3.5],yaw:0,w:0,sc:1,state:'top',vy:0,seat:3.42,on:1.25,off:.86,sit:.12}})();
const uT={value:0};
{const m=new THREE.MeshStandardMaterial({color:'#58c4ea',roughness:.1,transparent:true,opacity:.8});m.onBeforeCompile=q=>{q.uniforms.uT=uT;q.vertexShader='varying vec2 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xz;');
  q.fragmentShader='varying vec2 vP;uniform float uT;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float rr=length(vP),aa=atan(vP.x,vP.y)-uT*.22;vec2 w=vec2(rr*2.6,aa*7.);
 float n1=sin(w.x+sin(w.y+uT*.9)*1.3+uT*.7),n2=sin(w.x*1.7-w.y*1.0+sin(w.x*1.1-uT)*1.2);
 float ca=pow(1.-abs(n1+n2)*.5,7.);diffuseColor.rgb+=ca*.3;diffuseColor.a+=ca*.15;float ed=smoothstep(4.45,4.75,rr)+smoothstep(1.85,1.6,rr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),ed*.5);`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(n1,0.,n2)*.09);')};
 const o=mesh(new THREE.CircleGeometry(4.8,72).rotateX(-PI/2),m,pool,0,WATER,0,false)}
[['#2a87c8',1],['#d3222a',2],['#a2ca2a',3]].forEach(([c,n],i)=>{const d=duck(c,n);d.home=DUCKPOS[i];d.yaw0=[-1.2,-2,-.9][i];ducks.push(d);rocks.push(d)});
const flock=[...ducks,tube];let top=tube,age=9;   // top: 꽃 위에 앉은 오리, age: 앉은 뒤 지난 시간
// 물방울: 앞쪽 JN 개는 꼭대기 오리가 뿜는 물줄기, 나머지는 첨벙
const JN=480,WN=JN+560,drops=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.055,0),new THREE.MeshStandardMaterial({color:'#dff6ff',emissive:'#7cc4e0',emissiveIntensity:.35,roughness:.15,transparent:true,opacity:.8}),WN),sp=Array.from({length:WN-JN},()=>({on:false,p:V(0,0,0),v:V(0,0,0),s:1}));drops.frustumCulled=false;scene.add(drops);let sq=0;
function splash(x,z,n=40,y=WATER){while(n-->0){const d=sp[sq++%sp.length],a=Math.random()*PI*2,k=.6+Math.random()*1.5;d.on=true;d.p.set(x+sin(a)*.4,y+.05,z+cos(a)*.4);d.v.set(sin(a)*k,2+Math.random()*2.6,cos(a)*k);d.s=.6+Math.random()}}
let party=0,flow=.35,spin=0,force=.4,whirl=0,fling=0,swirl=0;   // whirl: 꼭대기 오리가 도는 빠르기
const afloat=r=>r.state=='swim'||r.state=='top'||r.state=='hop';
const swimming=()=>ducks.filter(d=>afloat(d)).length;
let sing=false;   // 노래를 되풀이하는 중
const dance=()=>{sing=true;const t=tune();if(t)party=t};
// 나뭇잎을 누르면 아홉 가지 울음소리가 차례로 나고, 그동안 물이 위로 솟는다
const squeeze=()=>{press=1;gush=leafCall(leafN++%9)};
// 포크레인에서 가장 가까운 물가 자리. 오리를 놓거나 다시 뜰 때 쓴다
function shore(){const a=atan2(ex.x-POOL.x,ex.z-POOL.z),D=hypot(ex.x-POOL.x,ex.z-POOL.z),d=clamp(D-4.6,2.3,3.6);return{a,D,d,x:POOL.x+sin(a)*d,z:POOL.z+cos(a)*d}}
const called=()=>[digging1,wish,trip&&trip.rock].find(r=>r&&r.duck&&r.state=='swim');
function stepSwim(r,dt){const p=r.m.position,dx=p.x-POOL.x,dz=p.z-POOL.z;let a=atan2(dx,dz),d=hypot(dx,dz),lane=3.15,w;const c=called(),q=shore();
 if(c===r){const e=wrap(q.a-a);lane=q.d;w=clamp(e*2,-.55,.55);r.ready=abs(e)<.05&&abs(d-lane)<.15}
 else{r.ready=false;w=.2+.05*swimming()+(party>0?.12:0);
  // 앞 오리와 간격을 지키고, 뜨거나 놓을 자리는 비켜 준다
  for(const o of flock)if(o!==r&&o!==c&&o.state=='swim'){const g=((atan2(o.m.position.x-POOL.x,o.m.position.z-POOL.z)-a)%(2*PI)+2*PI)%(2*PI);w*=clamp((g-.42)/.5,0,1)}
  if(c||ex.held&&ex.held.duck&&q.D<12)lane=q.d>3?2.3:3.8;
  else for(const o of rocks)if(!o.duck&&o.state=='ground'){const x=o.m.position.x-POOL.x,z=o.m.position.z-POOL.z,k=hypot(x,z);if(k<4.5&&abs(wrap(atan2(x,z)-a-.2))<.75)lane=k>3?2.25:4.05}}
 r.w=lerp(r.w,w,min(1,dt*2.5));const vr=clamp((lane-d)*1.4,-.9,.9);a+=r.w*dt;d=clamp(d+vr*dt,2.2,4.1);p.x=POOL.x+sin(a)*d;p.z=POOL.z+cos(a)*d;
 const vx=cos(a)*r.w*d+sin(a)*vr,vz=-sin(a)*r.w*d+cos(a)*vr,go=hypot(vx,vz),T=uT.value*2.1+r.home[0];if(r.ready)r.yaw+=wrap(q.a-r.yaw)*min(1,dt*2.5);else if(go>.12)r.yaw+=wrap(atan2(vx,vz)-r.yaw)*min(1,dt*3);
 r.vy+=((WATER+r.sit+sin(T)*.035-p.y)*34-r.vy*4.2)*dt;p.y+=r.vy*dt;r.m.rotation.set(sin(T*.9)*.05-clamp(r.vy,-1,1)*.12,r.yaw,sin(T*1.3)*.06,'YXZ');
 const u=(uT.value*.55+r.home[1]*.13)%1;r.wake.position.set(p.x,WATER+.015,p.z);r.wake.scale.setScalar(.6+u*.55);r.wake.material.opacity=(1-u)*.55}
// 헤엄치는 오리를 누르면 꽃 위로 뛰어오르고, 앉아 있던 오리는 물로 내려간다
function hop(r,x,y,z,up){r.state='hop';r.h={t:0,p:r.m.position.clone(),q:V(x,y,z),s:r.m.scale.x,up};r.w=r.vy=0}
function climb(r){if(flock.some(o=>o.state=='hop')){sfx('quack');return}
 const old=top;top=r;hop(r,POOL.x,r.seat,POOL.z,true);
 if(old.state=='top'){const A=flock.filter(o=>o.state=='swim').map(o=>atan2(o.m.position.x-POOL.x,o.m.position.z-POOL.z)).sort((a,b)=>a-b);let a=r.h.p?atan2(r.h.p.x-POOL.x,r.h.p.z-POOL.z)+PI:0,g=0;A.forEach((v,i)=>{const w=((i+1<A.length?A[i+1]:A[0]+2*PI)-v);if(w>g){g=w;a=v+w/2+.2}});hop(old,POOL.x+sin(a)*3.15,WATER+old.sit,POOL.z+cos(a)*3.15,false)}
 sfx('quack')}
function stepTop(r,dt){if(r.state=='top'){r.m.position.y=r.seat+force*.05*sin(uT.value*3);r.yaw=spin;r.m.rotation.set(r===tube?whirl*.0018:0,spin,0,'YXZ');return}
 const h=r.h;h.t=min(1,h.t+dt/1.1);const t=h.t,p=r.m.position;p.lerpVectors(h.p,h.q,t*t*(3-2*t));p.y=lerp(h.p.y,h.q.y,t)+(h.up?2.6:1.5)*4*t*(1-t);r.m.scale.setScalar(lerp(h.s,h.up?r.on:r.off,t));
 if(!h.up)r.yaw+=wrap(atan2(h.q.x-h.p.x,h.q.z-h.p.z)-r.yaw)*min(1,dt*5);r.m.rotation.set((h.up?-.35:.3)*sin(t*PI),r.yaw,0,'YXZ');
 if(t<1)return;if(h.up){r.state='top';spin=r.yaw;age=0;sfx('thud',.35);sfx('quack')}else{r.state='swim';r.vy=-1.5;splash(p.x,p.z,45);sfx('splash')}}
// 물구멍마다 [나오는 자리 x y z, 처음 속도 x y z]. 앉은 오리가 바라보는 쪽이 z다
const JETS=[f=>[0,1,2,3].map(i=>{const x=sin(i*PI/2),z=cos(i*PI/2),v=1.35+f*1.35;return[x*1.12,.08,z*1.12,x*v+z*whirl*.024,1.5+f*1.4,z*v-x*whirl*.024]}),
 f=>holesOf[1].map(([x,z])=>[x*1.5,.93,z*1.5,x*(8+f*6),3.4+f*2.3,z*(8+f*6)]),
 f=>holesOf[2].map(([x,z])=>[x*1.5,.93,z*1.5,x*(5+f*4),3.6+f*2.4,.12]),
 f=>[[0,.34,1.15,0,3+f*2,1.15+f*.6]]];
let had=0;
function stepPool(dt){uT.value+=dt;age+=dt;party=max(0,party-dt);const n=swimming();if(n==3&&had<3)dance();if(n<had)sing=false;had=n;
 if(songNow)party=max(party,.3);else if(sing&&opt.again&&party<=0&&ac&&!opt.mute)dance();
 if(top!==tube&&!afloat(top)){top=tube;if(tube.state=='swim')hop(tube,POOL.x,tube.seat,POOL.z,true);else tube.h={t:0,p:tube.m.position.clone(),q:V(POOL.x,tube.seat,POOL.z),s:tube.m.scale.x,up:true}}
 if(tube.state=='swim')stepSwim(tube,dt);else stepTop(tube,dt);flock.forEach(r=>r.wake.visible=r.state=='swim');
 press=max(0,press-dt*(gush>0?0:3));gush=max(0,gush-dt);leaf.rotation.z=lerp(leaf.rotation.z,-.2*press,min(1,dt*14));
 const sat=top.state=='top',y0=top.seat;
 // 꽃이 잠깐 비면 물이 보글거리고, 튜브 오리는 나뭇잎을 누를 때 머리 위로도 뿜는다
 if(!sat||gush>0&&top===tube)for(let i=0;i<(sat?3:1);i++){const d=sp[sq++%sp.length],a=Math.random()*PI*2,k=Math.random()*.7;d.on=true;d.p.set(POOL.x+sin(a)*.1,sat?y0+1.3:3.1,POOL.z+cos(a)*.1);d.v.set(sin(a)*k,sat?5+Math.random()*1.5:1.6+Math.random(),cos(a)*k);d.s=.7+Math.random()*.6}
 flow=lerp(flow,party>0?1:.4+n*.13,min(1,dt*1.2));force=lerp(force,gush>0?1.2:flow,min(1,dt*4));
 // 튜브 오리는 1초에 다섯 바퀴쯤 힘차게 돈다. 천천히 시작해서 점점 빨라진다
 whirl=sat?lerp(whirl,top===tube?25+flow*15+(gush>0?5:0):.2+flow*.25,min(1,dt*(top===tube?.9:3))):0;spin=(spin+whirl*dt)%(2*PI);
 // 물은 오리보다 느리게 감겨야 줄기가 보인다. 빨리 돌면 튜브 무늬가 섞여 보여서 번쩍이지 않는다
 const rate=top===tube?whirl/5:whirl,rw=top===tube?whirl*.3:whirl;swirl+=rw*dt;
 {const k=smooth(clamp((whirl-5)/13,0,1))*.5,[p,q]=tube.band;p.color.lerpColors(p.c0,q.c0,k);q.color.lerpColors(q.c0,p.c0,k)}
 // 도는 힘에 물방울이 옆으로 날아가고, 물줄기가 떨어진 자리에서도 물이 튄다
 if(sat&&top===tube)for(fling=min(14,fling+dt*rate*48);fling>=1;fling--){const d=sp[sq++%sp.length],a=Math.random()*PI*2,s=sin(a),c=cos(a),u=Math.random();d.on=true;
  if(u<.62){const o=rate*(.3+Math.random()*.42),q=rate*(.12+Math.random()*.3);d.p.set(POOL.x+s*1.1,y0+.1+Math.random()*.5,POOL.z+c*1.1);d.v.set(s*q+c*o,1+Math.random()*2.6,c*q-s*o);d.s=.8+Math.random()*1.1}
  else{const q=3+Math.random()*1.4;d.p.set(POOL.x+s*q,WATER+.05,POOL.z+c*q);d.v.set(s*.5+c*rate*.12,1.2+Math.random()*1.8,c*.5-s*rate*.12);d.s=.7+Math.random()*.8}}
 const put=(i,s)=>{if(watch&&pm.position.distanceToSquared(camera.position)<42)s=0;pm.scale.setScalar(s);pm.updateMatrix();drops.setMatrixAt(i,pm.matrix)};pm.rotation.set(0,0,0);
 // 물줄기: 뿜은 순간의 방향을 그대로 날아가므로 돌면 나선으로 퍼진다
 const J=JETS[top.num](force),M=J.length,L=M==1?200:JN;
 for(let i=0;i<JN;i++){if(!sat||i>=L){put(i,0);continue}const[x,y,z,vx,vy,vz]=J[i%M],h=(i*.618034)%1,h2=(i*.7548777)%1,end=(vy+Math.sqrt(vy*vy+14*(y0+y-WATER)))/7,t=((uT.value*.95+(floor(i/M)+h*.8)/(L/M)*end)%end),a=swirl-rw*t,k=.97+h2*.06,X=x+vx*t*k,Z=z+vz*t*k,c=cos(a),q=sin(a);
  pm.position.set(POOL.x+X*c+Z*q+(h-.5)*.09*t,y0+y+vy*t-3.5*t*t+(h2-.5)*.1*t,POOL.z-X*q+Z*c);put(i,t>age||hypot(X,Z)>4.7?0:(M==1?.85:.55)+h*.6)}
 sp.forEach((d,i)=>{if(d.on){d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<max(floorAt(d.p.x,d.p.z),inPool(d.p.x,d.p.z)?WATER:inBig(d.p.x,d.p.z)?BIG.y:0))d.on=false}pm.position.copy(d.p);put(JN+i,d.on?d.s*1.25:0)});pm.scale.setScalar(1);drops.instanceMatrix.needsUpdate=true}

const kind=r=>r.duck?'duck':r.tree?'tree':'rock',baseY=r=>r.duck?.36:r.tree?0:.4,mine=r=>kind(r)==job,moving=()=>job in ITEM,area=()=>ITEM[job].at,need=()=>job=='duck'?3:5;
// 옮기는 것마다 쓰는 말과 놓을 자리
const ITEM={rock:{at:ZONE,get:'바위 들기',put:'바위 놓기',geting:'바위 드는 중',puting:'바위 놓는 중',to:'바위로',home:'동그라미로'},tree:{at:GARDEN,get:'나무 뜨기',put:'나무 심기',geting:'나무 뜨는 중',puting:'나무 심는 중',to:'나무로',home:'꽃밭으로'},duck:{at:POOL,get:'오리 뜨기',put:'오리 내려놓기',geting:'오리 뜨는 중',puting:'오리 놓는 중',to:'오리로',home:'수영장으로'}};
const putBack=(r,p)=>{const[x,z]=p||r.home;r.state='ground';r.dirty=true;r.k=1;if(r.duck)r.m.scale.setScalar(1);r.m.position.set(x,floorAt(x,z)+baseY(r),z);if(r.duck){r.vy=r.w=0;r.yaw=r.yaw0;r.m.rotation.set(0,r.yaw,0)}};
const setItems=(k,all)=>rocks.forEach(r=>{if(kind(r)==k&&r.state!='held'&&(all||!r.big||inZone(r)))putBack(r)});
const inZone=r=>{if(r.duck)return afloat(r);const q=r.tree?GARDEN:ZONE;return r.state=='ground'&&hypot(r.m.position.x-q.x,r.m.position.z-q.z)<q.r};
const done=()=>rocks.filter(r=>mine(r)&&inZone(r)).length;
const axis=V(1,0,0);
// 수영장 테두리에 걸친 것은 안이나 밖으로 옮긴다
function keepOff(p){if(onMat(p.x,p.z,.9)){const[w,e,n,o]=BIG.edge,a=p.x-BIG.x,b=p.z-BIG.z,L=[a+w,e-a,b+n,o-b],i=L.indexOf(min(...L)),q=L[i]+.95;if(i<2)p.x+=i?q:-q;else p.z+=i>2?q:-q}const d=poolD(p.x,p.z);if(d>=5.95)return;const k=d<2.2?2.2:d<4?d:d<POOL.r?4:5.95;if(k==d)return;if(d<.01){p.x=POOL.x-k;return}p.x=POOL.x+(p.x-POOL.x)*k/d;p.z=POOL.z+(p.z-POOL.z)*k/d}
function stepRocks(dt){for(const r of rocks){const p=r.m.position;let lx=0,lz=0;
 if(r.state=='held'){where(pocket,v1);r.k=min(1,r.k+dt*2.2);if(r.k<1)p.lerp(v1,min(1,dt*9));else p.copy(v1);
  const y=ex.yaw+ex.up;if(r.tree){lx=sin(y)*.95;lz=cos(y)*.95}else{r.m.rotation.set(0,y,0);r.yaw=y}if(R()<72*D2R){r.state='fall';r.vy=0;ex.held=null}}
 else if(r.state=='top'||r.state=='hop')stepTop(r,dt);
 else if(r.state=='fall'){r.vy-=9.8*dt;p.y+=r.vy*dt;const wet=inPool(p.x,p.z);
  if(r.duck&&wet){if(p.y<=WATER+.1){r.state='swim';r.vy=max(r.vy,-3);r.w=0;splash(p.x,p.z,55);sfx('splash');sfx('quack')}continue}
  if(wet&&p.y<WATER+.3&&!r.wet){r.wet=true;splash(p.x,p.z,55);sfx('splash')}
  const h=floorAt(p.x,p.z)+baseY(r);if(p.y<=h){p.y=h;r.state='ground';r.wet=false;if(!wet)sfx('thud');if(r.tree&&!wet){sfx('leaf');each(p.x,p.z,1.1,k=>W[k]=1);spill(p.x,p.y+.3,p.z,10,.7)}}}
 else{if(r.state=='swim')stepSwim(r,dt);else{keepOff(p);p.y=floorAt(p.x,p.z)+baseY(r)}const dx=p.x-ex.x,dz=p.z-ex.z,d=hypot(dx,dz)||1;
  // 바위는 밀려나고, 나무는 휘었다가 다시 선다
  if(r.tree){let f=clamp((3.4-d)/1.4,0,1)*1.35,ux=dx/d,uz=dz/d;if(r===digging1){f=.5;}lx=ux*f;lz=uz*f}
  else if(d<2.3&&r.state!='swim'){p.x+=dx/d*(2.3-d);p.z+=dz/d*(2.3-d)}
  const tx=p.x-truck.position.x;if(abs(tx)<2.1&&abs(p.z-truck.position.z)<5)p.x=truck.position.x+(tx<0?-2.1:2.1);
  {const q=hypot(p.x,p.z);if(q>98){p.x*=98/q;p.z*=98/q}}
  if(!ex.held&&!auto.length&&(r.tree||ex.fill<.35)&&R()>98*D2R&&R()<200*D2R){where(pocket,v1);if(v1.distanceTo(p)<(r.big?1.4:r.tree?1.05:.95))grab(r)}}
 if(r.tree){const q=min(1,dt*5);r.lx=lerp(r.lx,lx,q);r.lz=lerp(r.lz,lz,q);const l=hypot(r.lx,r.lz);if(l>.001)r.m.quaternion.setFromAxisAngle(axis.set(r.lz/l,0,-r.lx/l),l);else r.m.quaternion.identity();if(r.big&&(r.dirty||r.state!='ground'||l>.001)){r.dirty=l>.001||r.state!='ground';drawBig(r)}}}}
let digging1=null,deep=false;   // 지금 뿌리를 파고 있는 나무
function grab(r){const p=r.m.position;const wet=inPool(p.x,p.z);r.state='held';r.k=0;ex.held=r;ex.fill=0;sfx(wet?'splash':'thud');if(wet)splash(p.x,p.z,25);if(r.duck)sfx('quack');
 if(r.tree){sfx('leaf');if(wet)return;const q=r.big?1.7:1.2;each(p.x,p.z,q,(k,d)=>{H[k]=max(FLOOR,H[k]-(r.big?.75:.5)*smooth(clamp((q-d)/.8,0,1)));W[k]=1});touchSoil(p.x,p.z,3);spill(p.x,p.y+.4,p.z,r.big?45:26,r.big?.9:.6)}}

/* ---------- 흙가루 ---------- */
const DN=160,dust=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11,0),M.soil,DN),dp=Array.from({length:DN},()=>({on:false,p:V(0,-9,0),v:V(0,0,0),s:1}));dust.frustumCulled=false;dust.castShadow=true;scene.add(dust);let dq=0;
function spill(x,y,z,n,sp=.5){while(n-->0){const d=dp[dq++%DN];d.on=true;d.p.set(x+(Math.random()-.5)*sp*2,y,z+(Math.random()-.5)*sp*2);d.v.set((Math.random()-.5),-Math.random()*2,(Math.random()-.5));d.s=.6+Math.random()*1.1}}
function stepDust(dt){dp.forEach((d,i)=>{if(d.on){d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);let h=floorAt(d.p.x,d.p.z);if(inBed(d.p))h=1.5;if(d.p.y<h)d.on=false}pm.position.copy(d.p);pm.rotation.set(i,i*2,0);pm.scale.setScalar(d.on?d.s:0);pm.updateMatrix();dust.setMatrixAt(i,pm.matrix)});pm.scale.setScalar(1);dust.instanceMatrix.needsUpdate=true}

/* ---------- 땅 위 표시 ---------- */
const mk=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const ring=(r,c)=>{const g=new THREE.RingGeometry(r-.22,r,56);g.rotateX(-PI/2);const m=new THREE.Mesh(g,mk(c));scene.add(m);return m};
const spotRing=ring(2.6,'#1463c4'),zoneRing=ring(ZONE.r,'#1463c4');zoneRing.position.set(ZONE.x,.06,ZONE.z);
const pickRing=ring(1.15,'#1463c4');
const arrowG=(()=>{const s=new THREE.Shape([[0,1],[.8,0],[.32,0],[.32,-.9],[-.32,-.9],[-.32,0],[-.8,0]].map(p=>new THREE.Vector2(...p)));return new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false})})();
const pin=new THREE.Mesh(arrowG,new THREE.MeshBasicMaterial({color:'#1463c4'}));scene.add(pin);
const guide=new THREE.Mesh(arrowG.clone().rotateX(PI/2),new THREE.MeshBasicMaterial({color:'#1463c4'}));scene.add(guide);

/* ---------- 소리 ---------- */
// 첫 터치 뒤로는 엔진과 바람 소리가 늘 깔리고, 움직이는 것마다 제 소리가 있다.
// 아이패드 스피커는 아주 낮은 소리를 못 내므로 모든 소리에 150Hz 위 성분을 넣는다.
let ac,out,eg,ef,hg,ho,sg,ng,nf,wg,rg,kg,ko,soilBus,pg,mg,bathG,noiseBuf,grainT=0,eo=[];
// 아이패드는 무음 모드에서 웹의 효과음만 끈다. 음악 앱처럼 재생한다고 알려서 무음 모드에서도 들리게 한다
let quiet=null,checking=0;
function loud(){try{if(navigator.audioSession){if(navigator.audioSession.type!='playback')navigator.audioSession.type='playback';return}}catch{}
 // 예전 아이패드에는 그 기능이 없어 소리 없는 음악을 틀어 둔다
 if(!matchMedia('(pointer:coarse)').matches)return;if(!quiet){const n=8000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
  quiet=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));quiet.loop=true;quiet.setAttribute('playsinline','')}
 if(quiet.paused)quiet.play().catch(()=>{})}
// 누른 뒤에도 소리 시계가 멈춰 있으면 소리 장치를 새로 만든다. 다른 앱에 다녀온 뒤 조용해지는 일을 막는다
function check(){if(checking)return;const a=ac,t=a.currentTime;checking=setTimeout(()=>{checking=0;if(ac!==a||document.hidden||a.currentTime>t)return;try{a.close().catch(()=>{})}catch{}ac=null;eo.length=0;grainT=tuneEnd=party=0;songNow=ownWait=null;audio()},700)}
function audio(){loud();if(ac){if(ac.state!='running')ac.resume().catch(()=>{});check();loadOwn();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();if(ac.state!='running')ac.resume().catch(()=>{});
 // 여러 소리가 겹쳐도 갑자기 커지지 않게 누른다
 out=ac.createDynamicsCompressor();out.threshold.value=-20;out.ratio.value=8;out.attack.value=.004;out.release.value=.25;out.connect(ac.destination);
 const G=(v=0,to=out)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},O=(t,f,to)=>{const o=ac.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o},F=(t,f,to)=>{const q=ac.createBiquadFilter();q.type=t;q.frequency.value=f;q.connect(to);return q};
 const len=ac.sampleRate*6;noiseBuf=ac.createBuffer(1,len,ac.sampleRate);{const d=noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1}
 const noise=(to,at)=>{const n=ac.createBufferSource();n.buffer=noiseBuf;n.loop=true;n.connect(to);n.start(0,at)};
 eg=G();const throb=G(.8,eg);ef=F('lowpass',480,throb);for(const[t,f,g]of[['sawtooth',44,.45],['square',22,.3],['sawtooth',88.6,.3],['triangle',176,.25]])eo.push([O(t,f,G(g,ef)),f]);
 eo.push([O('sine',11,G(.2,throb.gain)),11]);
 hg=G();ho=O('triangle',210,hg);O('triangle',421,G(.3,hg));sg=G();O('triangle',277,sg);O('triangle',556,G(.25,sg));
 wg=G();noise(F('lowpass',520,wg),1);rg=G();noise(F('bandpass',260,rg),2);
 kg=G();const kf=F('lowpass',620,kg);ko=[[O('sawtooth',58,G(.5,kf)),58],[O('sawtooth',117,G(.35,kf)),117]];noise(G(.12,kf),3);
 pg=G();noise(F('bandpass',1500,pg),2.5);noise(F('bandpass',620,G(.5,pg)),.5);mg=G();bathG=G();noise(F('bandpass',2600,bathG),1.2);noise(F('bandpass',950,G(.45,bathG)),3.4);
 soilBus=G(2.4);ng=G(0,soilBus);nf=F('lowpass',420,ng);noise(nf,4);loadOwn()}
// 흙 알갱이, 궤도 마디처럼 짧게 부딪히는 소리 하나
function grain(t,hz,len,g,Q=1.1){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),q=ac.createGain();n.buffer=noiseBuf;f.type='bandpass';f.frequency.value=hz;f.Q.value=Q;
 q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+len);n.connect(f).connect(q).connect(soilBus);n.start(t,Math.random()*5.5,len+.02)}
let digging=0,pouring=0,armMove=0,swingMove=0,rolled=0,clink=0;   // 0~1
function stepSound(busy){if(!ac)return;if(paused||!playing){armMove=swingMove=digging=pouring=0;busy=false}
 const live=!paused&&playing,on=opt.mute?0:1,t=ac.currentTime,e=opt.eng/100*on,f=opt.fx/100*on,set=(p,v,k=.1)=>p.setTargetAtTime(v,t,k);
 set(eg.gain,e*(busy?.42:.3),.2);set(ef.frequency,busy?720:480,.25);eo.forEach(([o,b])=>set(o.frequency,b*(busy?1.25:1),.25));set(wg.gain,e*.07,.4);
 set(hg.gain,f*armMove*.09,.08);set(ho.frequency,200+armMove*50,.12);set(sg.gain,f*swingMove*.08,.08);
 const roll=live?min(1,(abs(ex.v)+abs(ex.turn)*2)/3):0;set(rg.gain,f*roll*.5);
 if(live){const tr=abs(ex.travel[0])+abs(ex.travel[1]);clink+=min(.3,abs(tr-rolled));rolled=tr;if(clink>.5){clink=0;if(f){grain(t,340,.09,f*.4);grain(t+.02,1500,.05,f*.12,4)}}}
 // 수영장에 가까이 갈수록 분수 소리가 들린다
 set(pg.gain,live?f*(.05+flow*.09+(top===tube?whirl*.0012:0))/(1+(poolD(ex.x,ex.z)/11)**2):0,.3);set(mg.gain,live?f/(1+(max(0,poolD(ex.x,ex.z)-12)/16)**2):0,.08);
 // 샤워기 물소리
 set(bathG.gain,live&&dolls&&dolls.raining?f*.5:0,.09);
 // 설정을 여는 동안에는 노래도 그 자리에서 기다린다
 if(songNow&&songNow.live!==live){songNow.live=live;songNow.playbackRate.setValueAtTime(live?1:0,t)}
 const moving=tk.state!='wait',far=1/(1+(hypot(truck.position.x-ex.x,truck.position.z-ex.z)/22)**2);set(kg.gain,e*far*(moving?.3+tk.v/8*.35:.1),.2);ko.forEach(([o,b])=>set(o.frequency,b*(moving?1.05+tk.v*.07:1),.25));
 const w=max(digging,pouring*.6);
 set(nf.frequency,digging>pouring?380:900,.08);set(ng.gain,f*w*.55,.07);
 if(f&&w>.15&&t>grainT){grainT=t+.03+Math.random()*.05;digging>pouring?grain(t,500+Math.random()*1100,.07+Math.random()*.09,f*digging*(.25+Math.random()*.4)):grain(t,1100+Math.random()*1700,.04+Math.random()*.05,f*pouring*(.12+Math.random()*.22))}
 digging*=.9;pouring*=.9}
function sfx(k){if(!ac||opt.mute)return;const f=opt.fx/100,t=ac.currentTime;if(!f)return;
 if(k=='thud'){grain(t,210,.28,f*.9);grain(t,620,.12,f*.4)}if(k=='leaf'){for(let i=0;i<9;i++)grain(t+i*.05+Math.random()*.03,2600+Math.random()*2200,.09,f*(.12+Math.random()*.12),.8);return}if(k=='splash'){for(let i=0;i<16;i++)grain(t+i*i*.0035+Math.random()*.02,700+Math.random()*1900,.1+Math.random()*.12,f*.34*(1-i/20),.8);return}
 // 오리 소리: 짧고 부드럽게 두 번
 if(k=='quack'&&own&&own.quacks[6]){play1(own.quacks[6],out,f*.8,.08);return}
 if(k=='quack'){for(const[at,h]of[[.1,430],[.32,390]]){const o=ac.createOscillator(),b=ac.createBiquadFilter(),q=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(h*.9,t+at);o.frequency.linearRampToValueAtTime(h*1.1,t+at+.04);o.frequency.linearRampToValueAtTime(h*.75,t+at+.17);b.type='bandpass';b.frequency.value=1150;b.Q.value=2.2;q.gain.setValueAtTime(0,t+at);q.gain.linearRampToValueAtTime(f*.3,t+at+.03);q.gain.exponentialRampToValueAtTime(.0001,t+at+.18);o.connect(b).connect(q).connect(out);o.start(t+at);o.stop(t+at+.2)}return}
 // 거품: 작은 방울이 보글보글 터지는 소리
 if(k=='bubble'){grain(t,1300+Math.random()*900,.07,f*.2,.7);for(let i=0;i<2;i++){const a=t+i*.045+Math.random()*.03,h=380+Math.random()*520,o=ac.createOscillator(),q=ac.createGain();o.frequency.setValueAtTime(h,a);o.frequency.exponentialRampToValueAtTime(h*1.7,a+.05);q.gain.setValueAtTime(0,a);q.gain.linearRampToValueAtTime(f*.2,a+.008);q.gain.exponentialRampToValueAtTime(.0001,a+.07);o.connect(q).connect(out);o.start(a);o.stop(a+.09)}return}
 if(k=='puff'){grain(t,260,.2,f*.5);grain(t+.02,900,.16,f*.12,.7);return}if(k=='hold'){for(let i=0;i<4;i++)grain(t+i*.035,1100+Math.random()*700,.09,f*.1,.7);return}
 if(k=='brake'){grain(t,2400,.5,f*.16,.7);return}
 for(const[hz,at,len,g]of k=='done'?[[523,0,.5,.2],[659,.18,.5,.2],[784,.36,.8,.2]]:k=='count'?[[587,0,.4,.18]]:k=='tap'?[[392,0,.1,.12]]:[[110,0,.22,.3]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=hz;q.gain.setValueAtTime(0,t+at);q.gain.linearRampToValueAtTime(g*f,t+at+.02);q.gain.exponentialRampToValueAtTime(.0001,t+at+len);o.connect(q).connect(out);o.start(t+at);o.stop(t+at+len+.05)}}

// 오르골 가락. 오리 세 마리가 다 모이거나 분수를 누르면 한 번 흐른다
// 넣은 소리 파일이 있으면 그것을 쓴다. 이 기기에만 저장하고 어디에도 보내지 않는다
let tuneEnd=0,pack=null,own=null;
const play1=(b,to,g,at=0)=>{const n=ac.createBufferSource(),q=ac.createGain();q.gain.value=g;n.buffer=b;n.connect(q).connect(to);n.start(ac.currentTime+at);return n};
const store=(mode,f)=>new Promise((ok,no)=>{const o=indexedDB.open('duck-sounds',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('s',mode),q=f(t.objectStore('s'));t.oncomplete=()=>{o.result.close();ok(q.result)};t.onabort=t.onerror=()=>no(t.error)}});
const unb=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer;
// 노래 끝을 천천히 줄여서 뚝 끊기지 않게 한다
const soften=b=>{const n=min(b.length,floor(b.sampleRate*1.6));for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[b.length-1-i]*=.5-.5*cos(PI*i/n)}return b};
const decode=async p=>{const d=b=>new Promise((ok,no)=>{const q=ac.decodeAudioData(b.slice(0),ok,no);q&&q.catch(no)});return{song:p.song&&soften(await d(p.song)),quacks:await Promise.all((p.quacks||[]).map(d))}};
let ownWait=null;const loadOwn=()=>{if(pack&&!own&&ac&&!ownWait)ownWait=decode(pack).then(o=>{own=o},()=>{}).finally(()=>ownWait=null)};
// 잠근 소리 파일. 주소 끝에 열쇠가 있는 링크로 열어야 풀린다. 직접 넣은 소리가 있으면 그것이 먼저다
const readPack=b=>{const j=JSON.parse(new TextDecoder().decode(b));return{song:j.song&&unb(j.song),quacks:(j.quacks||[]).map(unb)}};
let key=(location.hash.match(/^#s=([\w-]{22})$/)||[])[1];try{if(key)localStorage.setItem('duck-key',key);else key=localStorage.getItem('duck-key')}catch{}
async function openLocked(n=3){if(!key||!crypto.subtle)return;try{const q=await fetch('sound.bin?v=1');if(!q.ok)throw 0;const b=await q.arrayBuffer(),k=await crypto.subtle.importKey('raw',unb(key.replace(/-/g,'+').replace(/_/g,'/')),'AES-GCM',false,['decrypt']);
  let d;try{d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))}catch{return}
  if(pack&&pack.mine)return;pack=readPack(d);own=null;loadOwn();songUi()}catch{if(n>1)setTimeout(()=>openLocked(n-1),4000)}}
store('readonly',s=>s.get('pack')).then(p=>{if(p&&(p.mine||!key)){p.mine=true;pack=p;loadOwn();songUi()}},()=>{}).finally(()=>{if(!pack)openLocked()});
function songUi(t){$('songSay').textContent=t||(pack?(pack.mine?'넣은 소리를 쓰고 있어요.':'오리 소리가 들어 있어요.'):'가지고 있는 오리 소리 파일을 넣을 수 있어요. 이 기기에만 저장돼요.');$('songName').textContent=pack?'다른 소리 넣기':'소리 넣기';$('songDel').hidden=!(pack&&pack.mine)}
for(const[i,v]of[['again',true],['once',false]])$(i).addEventListener('click',()=>{opt.again=v;save();ui()});
$('hear').addEventListener('click',()=>{if(opt.mute||!opt.fx){opt.mute=false;opt.fx=opt.fx||50;save();ui()}audio();setTimeout(()=>{leafCall(0);songUi(ac&&ac.state=='running'?'오리 소리를 냈어요. 안 들리면 기기 음량을 올려 주세요.':'소리가 아직 막혀 있어요. 한 번 더 눌러 주세요.')},250)});
$('songAdd').addEventListener('click',()=>$('songFile').click());
$('songDel').addEventListener('click',async()=>{try{await store('readwrite',s=>s.delete('pack'));pack=own=null;songNow&&songNow.stop();songNow=null;tuneEnd=party=0;songUi('처음 소리로 돌아왔어요.');openLocked()}catch{songUi('소리를 빼지 못했어요. 다시 눌러 주세요.')}});
$('songFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;audio();songUi('소리를 넣는 중이에요.');let p,o;
 try{const b=await f.arrayBuffer();if(new Uint8Array(b)[0]==123)p=readPack(b);else p={song:b,quacks:pack?pack.quacks:[]};p.mine=true;o=await decode(p)}catch{songUi('이 파일은 쓸 수 없어요. 오리 소리 파일이나 음악 파일을 골라 주세요.');return}
 songNow&&songNow.stop();songNow=null;tuneEnd=party=0;pack=p;own=o;try{await store('readwrite',s=>s.put(p,'pack'));navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});songUi()}catch{songUi('지금은 들을 수 있지만 저장하지 못했어요. 다음에 다시 넣어 주세요.')}});
let songNow=null;
// 나뭇잎 소리. 돌려주는 값은 소리 길이(초)
const CALLS=[[[0,1.3],[.17,.8],[.27,.6],[.37,.6],[.47,1]],[[0,1],[.2,1],[.36,.8],[.5,1.4]],[[0,.8],[.1,.7],[.2,.7],[.3,.8],[.42,.8],[.54,.9]],[[0,.8],[.15,1.5]],[[0,1],[.13,.8],[.27,1.2],[.44,1.3]],[[0,3]],[[0,1.9]],[[0,1.4],[.24,1.2],[.55,1.3]],[[0,1.3],[.2,1],[.32,.8],[.42,.8]]];
function leafCall(i){if(!ac)return .5;const f=opt.mute?0:opt.fx/100,t=ac.currentTime+.02;if(own&&own.quacks.length){const b=own.quacks[i%own.quacks.length];if(f)play1(b,out,f*.9);return b.duration}
 const c=CALLS[i];if(f)for(const[a,l]of c)honk(t+a,l*.085,f);const e=c[c.length-1];return e[0]+e[1]*.085}
function honk(t,len,f){const o=ac.createOscillator(),b=ac.createBiquadFilter(),q=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(210,t);o.frequency.linearRampToValueAtTime(330,t+len);b.type='bandpass';b.Q.value=1.4;b.frequency.setValueAtTime(900,t);b.frequency.linearRampToValueAtTime(2500,t+len);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(f*.5,t+.015);q.gain.setValueAtTime(f*.5,t+len*.7);q.gain.linearRampToValueAtTime(0,t+len);o.connect(b).connect(q).connect(out);o.start(t);o.stop(t+len+.02)}
function tune(){if(!ac||songNow||ac.currentTime<tuneEnd)return 0;if(own&&own.song){const n=songNow=play1(own.song,mg,1.1,.5);n.onended=()=>{if(songNow===n){songNow=null;tuneEnd=ac.currentTime+.8}};return 1}
 const t0=ac.currentTime+1.3,b=.3,N='G4 C5 E5 C5 D5 E5 D5 - E5 G5 A5 G5 E5 D5 C5 - A4 C5 D5 C5 E5 D5 C5 - D5 E5 G5 E5 D5 A4 C5 -'.split(' ');tuneEnd=t0+N.length*b+.8;
 const hz=n=>261.63*2**(({C:0,D:2,E:4,G:7,A:9})[n[0]]/12+(+n[1]-4)),play=(h,at,g,len)=>{for(const[m,v]of[[1,1],[3,.12]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=h*m;q.gain.setValueAtTime(0,at);q.gain.linearRampToValueAtTime(g*v,at+.012);q.gain.exponentialRampToValueAtTime(.0001,at+len/m);o.connect(q).connect(mg);o.start(at);o.stop(at+len+.05)}};
 N.forEach((n,i)=>{if(n!='-')play(hz(n),t0+i*b,.16,1.1);if(i%4==0)play([130.8,174.6,130.8,196,174.6,130.8,196,130.8][i/4]*2,t0+i*b,.09,1.4)});return 13}

/* ---------- 작업 ---------- */
const JOBS={truck:{name:'트럭에 흙 싣기',ic:'local_shipping',spot:[1.2,0,0],next:'pit',end:'트럭에 흙을 다 실었어요'},
 pit:{name:'구덩이 메우기',ic:'landscape',spot:[-16,7,0],next:'rock',end:'구덩이를 다 메웠어요'},
 rock:{name:'바위 옮기기',ic:'front_loader',spot:[-4,-6.5,PI],next:'tree',end:'바위를 다 옮겼어요'},
 tree:{name:'나무 옮겨 심기',ic:'park',spot:[-27,-10.5,0],next:'duck',end:'나무를 다 옮겨 심었어요'},
 duck:{name:'오리 수영장',ic:'pool',spot:[15.5,3.5,PI/2],next:'truck',end:'오리가 모두 수영해요'},
 free:{name:'자유롭게 놀기',ic:'explore',spot:[1.2,0,0]}};
let job='free',playing=false,paused=false,finished=false,count=0;
function setup(){finished=false;trip=wish=null;$('done').hidden=true;tk.t=0;
 let v=0;if(job=='truck'||job=='free'){each(PILE_A.x,PILE_A.z,PILE_A.r,k=>v+=max(0,H[k]),true);if(v*C*C<30)makePile(PILE_A)}
 if(job=='truck'&&tk.state=='wait')tk.load=0;
 if(job=='pit'){v=0;each(PILE_B.x,PILE_B.z,PILE_B.r,k=>v+=max(0,H[k]),true);if(v*C*C<30)makePile(PILE_B);makePit();pitFull=pitHole();rocks.forEach((r,i)=>{if(r.state=='ground'&&(i<3||inPit(r)))putBack(r,[[-9.5,15.5],[-22.5,18.5],[-10.5,20]][i])})}
 if(moving())setItems(job,job=='duck');
 if(job=='duck')rocks.forEach(r=>{if(!r.duck&&r.state!='held'&&inPool(r.m.position.x,r.m.position.z))putBack(r)});
 if(moving()&&ex.held&&mine(ex.held)){const q=ex.held;ex.held=null;putBack(q)}
 count=progress();$('jobname').textContent=JOBS[job].name;$('next').textContent=JOBS[job].next?'다음: '+JOBS[JOBS[job].next].name:'';$('next').hidden=!JOBS[job].next;
 $('dots').hidden=!(job=='truck'||moving());$('bar').hidden=job!='pit';$('dots').innerHTML=Array(need()).fill(`<i>${icon('check')}</i>`).join('');lastHud=''}
const progress=()=>job=='truck'?(finished?CAP:tk.state=='wait'?min(CAP,floor(tk.load+.06)):0):moving()?min(need(),done()):job=='pit'?clamp((1-pitHole()/pitFull)/.76+rocks.filter(inPit).length*.1,0,1):0;
function place(){const s=JOBS[job].spot;cancel();trip=wish=null;ex.x=s[0];ex.z=s[1];ex.yaw=s[2];ex.up=0;ex.v=ex.turn=0;ex.y=height(ex.x,ex.z);Object.assign(ex,CARRY());cam.snap=true;cam.off=cam.pitch=cam.offT=cam.pitT=cam.vo=cam.vp=0;cam.zoom=1}
function finish(){if(finished)return;finished=true;sfx('done');$('donename').textContent=JOBS[job].end;$('go').textContent='다음: '+JOBS[JOBS[job].next].name;$('done').hidden=false}
function start(j,move=true){watch=null;job=j;playing=true;paused=false;setup();if(move)place();ui()}

/* ---------- 버튼 하나로 하는 자동 동작 ---------- */
let auto=[],busyName='',noDig=false,digYaw=null;
const cancel=()=>{auto=[];noDig=deep=false;digging1=null;busyName=''};
const step=(f,dur,end)=>({f,dur,end});
const polar=(x,z)=>{const dx=x-ex.x,dz=z-ex.z;return{d:hypot(dx,dz),up:wrap(atan2(dx,dz)-ex.yaw)}};
const at=(r,up)=>[ex.x+sin(ex.yaw+up)*r,ex.z+cos(ex.yaw+up)*r];
const near=(p,a=4,b=8.4)=>p.d>=a&&p.d<=b;
const bedPos=()=>polar(truck.position.x,truck.position.z-1.1);
const swingTo=up=>step(()=>({...CARRY(),up}),0);
function findSoil(){let best=null;const wide=job=='truck'||job=='pit';
 for(let o=0;o<=(wide?180:40);o+=10)for(const g of o?[-1,1]:[1])for(let r=5.4;r<=7.8;r+=.4){const up=wrap(ex.up+o*g*D2R),[x,z]=at(r,up);if(hypot(x,z)>98||walls().some(o=>bump(o,x,z)<-.1))continue;if(job=='pit'&&hypot(x-PIT.x,z-PIT.z)<PIT.r+1.6)continue;
  const h=height(x,z)-ex.y,sc=min(h,2)-o*.012-abs(r-6.6)*.08;if(!best||sc>best.sc)best={r,up,h,sc}}return best}
function autoDig(){const t=findSoil();if(!t)return;digYaw=ex.up=wrap(ex.up);digYaw=t.up;const{r,up,h}=t,k=x=>x*D2R,top=max(h,0);busyName='파는 중';
 auto=[step(()=>({...reach(r+.7,top+.7,k(78)),up}),0),step(()=>({...reach(r+.6,h-.45,k(84)),up}),.9),step(()=>({...reach(r-.9,h-.6,k(118)),up}),1.5),step(()=>({...reach(r-1.5,h+.3,k(172)),up}),1.1,()=>{if(ex.fill>.12&&!ex.held)ex.fill=1}),swingTo(up)]}
function autoRock(r){const p=polar(r.m.position.x,r.m.position.z),h=r.m.position.y-baseY(r)-ex.y,k=x=>x*D2R,up=p.up,d=p.d;busyName=ITEM[kind(r)].geting;if(r.duck)digging1=r;noDig=true;digYaw=null;
 if(r.tree){deep=true;digging1=r;auto=[step(()=>({...reach(d+.5,h+1.1,k(80)),up}),0),step(()=>({...reach(d+.55,h-.5,k(92)),up}),1.2),step(()=>({...reach(d+.1,h-.55,k(128)),up}),1.5,()=>{if(!ex.held&&(r.state=='ground'||r.state=='swim'))grab(r);digging1=null;deep=false}),step(()=>({...reach(d-.6,h+1,k(182)),up}),1.5),swingTo(up)];return}
 auto=[step(()=>({...reach(d+1.1,h+.9,k(74)),up}),0),step(()=>({...reach(d+.95,h+.06,k(88)),up}),1),step(()=>({...reach(d+.35,h+.06,k(125)),up}),1.2),step(()=>({...reach(d-.3,h+.7,k(180)),up}),1.1,()=>{if(!ex.held&&(r.state=='ground'||r.state=='swim'))grab(r)}),swingTo(up)]}
function autoDump(p,y,name,back){const r=clamp(p.d,4.6,8),up=p.up,k=x=>x*D2R;busyName=name;
 // 바가지 가운데가 목표 위에 오도록 핀 위치 기준으로 잡는다
 const q=(rr,dy=0)=>reach(r+L3*cos(rr)*.5,y+dy-L3*sin(rr)*.5+L3*.5,rr);
 auto=[step(()=>({...q(k(186),.4),up}),0),step(()=>({...q(k(58),.4),up}),1.3),step(()=>({...q(k(48),.5),up}),.6),step(()=>({...q(k(100),.9),up}),.6),swingTo(back??up)]}
function lowPit(){let b=null;each(PIT.x,PIT.z,PIT.r-.6,(k)=>{const x=gx(k%N),z=gx(floor(k/N)),s=H[k]+hypot(x-PIT.x,z-PIT.z)*.08;if(near(polar(x,z),4.4,8)&&(!b||s<b.s))b={s,x,z}},true);return b}
// 버튼 하나로 다음 자리까지 알아서 운전한다. 직접 조작하면 바로 멈춘다
let trip=null,driveT=0,wish=null;   // wish: 화면에서 눌러 고른 바위
const inPit=r=>r.state=='ground'&&hypot(r.m.position.x-PIT.x,r.m.position.z-PIT.z)<PIT.r;
// 고른 바위를 뜰 때까지 한 단계씩: 들고 있던 것 내려놓기 > 가까이 가기 > 뜨기
const aim=r=>r.state=='swim'?shore():r.m.position;   // 헤엄치는 오리는 가까운 물가로 부른다
function fetchRock(){const r=wish,w=aim(r),p=polar(w.x,w.z);if(r.state=='fall')return;if(r.state=='held'){wish=null;return}
 if(ex.held||ex.fill>.25){const t=choose();if(t.go)t.go();else autoDump({d:6.4,up:ex.up},1.5,'붓는 중');return}
 if(near(p,4.3,7.5)){if(r.state=='swim'&&!r.ready)return;wish=null;autoRock(r)}else setOff({x:w.x,z:w.z,rock:r,to:ITEM[kind(r)].to})}
function pickRock(px,py){let b=null;   // 물 위의 오리는 꽃 위로, 땅에 있는 것은 포크레인이 뜨러 간다
 const hit=(x,y,z,rad)=>{v2.set(x,y,z).project(camera);if(v2.z>1)return 9;const size=innerHeight/(2*Math.tan(camera.fov*D2R/2)*hypot(camera.position.x-x,camera.position.y-y,camera.position.z-z))*rad;return hypot((v2.x+1)/2*innerWidth-px,(1-v2.y)/2*innerHeight-py)/max(rad<1?36:30,size*1.25)};
 for(const r of[...rocks,tube]){if(r.state!='ground'&&r.state!='swim')continue;const{x,y,z}=r.m.position,k=r.sc,q=r.big?min(hit(x,y+3.7*k,z,2.2*k),hit(x,y+1.2*k,z,.7*k)):r.tree?min(hit(x,y+2.3,z,1.15),hit(x,y+.8,z,.6)):hit(x,y,z,.75);
  // 겹쳐 보이면 앞에 있는 것을 고른다
  if(q<1){const d=(q<.8?0:1e4)+camera.position.distanceTo(r.m.position);if(!b||d<b.d)b={d,r}}}
 // 분수를 누르면 노래하며 물을 높이 뿜는다
 {const lx=l=>POOL.x+l*cos(LEAF),lz=l=>POOL.z-l*sin(LEAF);if((!b||b.d>1e4||camera.position.distanceTo(b.r.m.position)>camera.position.distanceTo(v1.set(lx(2.4),3.9,lz(2.4))))&&min(hit(lx(2),3.8,lz(2),.6),hit(lx(2.8),4,lz(2.8),.55))<1){squeeze();return true}}
 if(!b){if(hit(POOL.x,3,POOL.z,1.5)<1){dance();return true}return false}
 if(b.r.state=='swim'){climb(b.r);return true}
 if(b.r.duck)sfx('quack');
 cancel();trip=null;wish=b.r;sfx('tap');return true}
function decide(){
 if(trip||wish&&!auto.length)return{name:'가는 중'};
 if(finished&&!auto.length)return{name:'다음 작업',go:()=>start(JOBS[job].next,false)};
 const t=choose(),g=goal(t);return g?{name:g.to+' 가기',go:()=>setOff(g),g}:t}
function setOff(g){auto=[step(()=>({...CARRY(),up:0}),.6)];busyName='가는 중';trip={...g,t:0,max:hypot(g.x-ex.x,g.z-ex.z)/(opt.slow?1:2)+14}}
function pilot(dt){const p=trip,d=hypot(p.x-ex.x,p.z-ex.z);p.t+=dt;
 if(p.rock){const w=aim(p.rock);p.x=w.x;p.z=w.z}
 if(p.spot?d<.5||p.turning:p.rock?near(polar(p.x,p.z),4.4,7.3):!goal(choose())){if(!p.spot){trip=null;return[0,0]}p.turning=true;const e=wrap(JOBS[job].spot[2]-ex.yaw);if(abs(e)<.05){trip=null;return[0,0]}return[0,clamp(e*2.5,-1,1)]}
 if(p.t>p.max){ // 무언가에 걸려 오래 걸리면 바로 옮겨 준다
  if(p.spot)[ex.x,ex.z,ex.yaw]=JOBS[job].spot;else if(poolD(p.x,p.z)<6.5)[ex.x,ex.z,ex.yaw]=JOBS.duck.spot;else if(p.x>11&&hypot(p.x,p.z)<=40){const s=sign(POOL.z-p.z);ex.x=p.x;ex.z=p.z+s*6.4;ex.yaw=s>0?PI:0}else if(hypot(p.x,p.z)>40){const a=atan2(ex.x-p.x,ex.z-p.z);ex.x=p.x+sin(a)*6.4;ex.z=p.z+cos(a)*6.4;ex.yaw=a+PI}else{const a=atan2(-4-p.x,-4-p.z);ex.x=min(4.5,p.x+sin(a)*6.4);ex.z=p.z+cos(a)*6.4;ex.yaw=atan2(p.x-ex.x,p.z-ex.z)}ex.up=ex.v=ex.turn=0;cancel();trip=null;return[0,0]}
 if(!p.spot&&!p.pile&&d<4.6)return[-.7,0];
 const w=detour(p.x,p.z)||p,e=wrap(atan2(w.x-ex.x,w.z-ex.z)-ex.yaw);return[abs(e)<.5?clamp((w==p?d:9)*.8,.25,1):0,clamp(e*2.5,-1,1)]}
function choose(){
 if(auto.length&&!trip)return{name:busyName};
 if(ex.held&&ex.held.duck){const q=shore();return q.D<=11.6?{name:'수영장에 넣기',go:()=>autoDump(polar(q.x,q.z),2.5,'수영장에 넣는 중')}:{name:ITEM.duck.put,far:true,go:()=>autoDump({d:6.4,up:ex.up},.9,ITEM.duck.puting)}}
 if(ex.held){const T=ex.held.tree,I=ITEM[kind(ex.held)],m=moving()&&mine(ex.held),q=m&&I.at,ing=I.puting,front=()=>autoDump({d:6.4,up:ex.up},.9,ing);
  if(m&&near(polar(q.x,q.z),4.4,8)){const n=done(),t=n*2.4,p=polar(q.x+(n?cos(t)*1.9:0),q.z+(n?sin(t)*1.9:0));return{name:I.put,go:()=>autoDump(p,.9,ing)}}
  if(job=='pit'){const l=lowPit();return{name:T?'구덩이에 심기':'구덩이에 넣기',far:!l,go:()=>l?autoDump(polar(l.x,l.z),1.2,ing):front()}}
  return{name:I.put,far:m,go:front}}
 if(ex.fill>.25){const b=bedPos();if(near(b)&&tk.state=='wait'&&tk.load<CAP-.06)return{name:'트럭에 붓기',go:()=>autoDump(b,3.2,'트럭에 붓는 중',digYaw)};
  if(job=='truck'&&tk.state!='wait'&&near(polar(ROAD,TZ-1.1)))return{name:'트럭 기다리기',wait:true};
  if(job=='pit'){const l=lowPit();if(l)return{name:'구덩이에 붓기',go:()=>autoDump(polar(l.x,l.z),1.2,'붓는 중',digYaw)}}
  return{name:'붓기',far:job!='free',go:()=>autoDump({d:6.4,up:ex.up},max(1,height(...at(6.4,ex.up))-ex.y+.8),'붓는 중')}}
 if(moving()||job=='free'){let b=null;for(const r of rocks)if(r.state=='ground'&&(job=='free'||mine(r)&&!inZone(r))){const p=polar(r.m.position.x,r.m.position.z);if(near(p,4.2,7.6)&&(moving()||abs(wrap(p.up-ex.up))<.8)&&(!b||p.d<b.d))b={d:p.d,r}}if(b)return{name:ITEM[kind(b.r)].get,go:()=>autoRock(b.r)}}
 return{name:'파기',go:autoDig}}
const act=()=>{if(!playing||paused||watch)return;const t=decide();if(t.go)t.go()};

/* ---------- 조작 ---------- */
const keys={},ALIAS={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
const LEV=[['큰 팔','a',['KeyR','R','올리기','arrow_upward',1],['KeyF','F','내리기','arrow_downward',-1]],['작은 팔','s',['KeyT','T','펴기','open_in_full',-1],['KeyG','G','접기','close_fullscreen',1]],['바가지','b',['KeyY','Y','담기','undo',1],['KeyH','H','붓기','redo',-1]]];
$('levers').innerHTML=LEV.map(([n,,...bs])=>`<span>${n}</span>`+bs.map(b=>`<button data-k="${b[0]}" aria-label="${n} ${b[2]}">${icon(b[3])}${b[2]}</button>`).join('')).join('');
const down=(k,v)=>{keys[k]=v;document.querySelectorAll(`[data-k=${k}]`).forEach(b=>b.classList.toggle('on',v))};
const release=()=>Object.keys(keys).forEach(k=>down(k,false));
// 이동판: 손가락을 떼지 않고 밀어서 방향을 바꾼다. 대각선은 두 방향이 함께 눌린다
{const pad=$('drive');let id=null;const go=e=>{const q=pad.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*2-1,y=(e.clientY-q.top)/q.height*2-1,on=hypot(x,y)>.22,k={KeyW:on&&y<-.3,KeyS:on&&y>.3,KeyA:on&&x<-.3,KeyD:on&&x>.3};for(const n in k)if(!!keys[n]!==k[n])down(n,k[n])},off=e=>{if(e.pointerId!==id)return;id=null;for(const n of['KeyW','KeyS','KeyA','KeyD'])down(n,false)};
 pad.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;pad.setPointerCapture(id);go(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===id)go(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,off);
 pad.querySelectorAll('button').forEach(b=>b.tabIndex=-1)}
// 아이패드: 화면 확대 막기, 다른 앱에 다녀온 뒤 소리 다시 켜기
for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('touchend',audio);
// 어떤 버튼이든 누르면 소리가 난다
for(const n of['touchend','pointerup'])document.addEventListener(n,()=>{if(ac)audio()},true);
document.addEventListener('click',e=>{audio();if(e.target.closest('button:not([data-k])'))sfx('tap')},true);
document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-k],#drive')){audio();sfx('tap')}},true);
for(const i of['eng','fx'])$(i).addEventListener('change',()=>{audio();sfx('tap')});
document.querySelectorAll('[data-k]:not(#drive *)').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.setPointerCapture(e.pointerId);down(b.dataset.k,true)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>down(b.dataset.k,false));b.addEventListener('contextmenu',e=>e.preventDefault());b.tabIndex=-1});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code=='Escape'&&playing)return pause(!paused);if(!playing||paused)return;
 const k=ALIAS[e.code]||e.code;if(e.code=='Space'){e.preventDefault();if(!e.repeat)act();return}if(e.code=='KeyC'&&!e.repeat)return nextCam();
 if(/^Key[WASDQERFTGYH]$/.test(k)){e.preventDefault();audio();if(!keys[k])down(k,true)}});
addEventListener('keyup',e=>{if(e.code=='Space'&&playing&&!paused)e.preventDefault();const k=ALIAS[e.code]||e.code;if(keys[k])down(k,false)});
addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden){release();ac&&ac.suspend().catch(()=>{});quiet&&quiet.pause()}else ac&&ac.resume().catch(()=>{})});
const ax=(p,n)=>(keys[p]?1:0)-(keys[n]?1:0),vel={a:0,s:0,b:0,up:0};
const over=()=>where(tip,v1).y-max(floorAt(v1.x,v1.z),FLOOR);
// 바가지가 땅속으로 너무 들어가면 큰 팔을 살짝 들어 준다
function glide(){const lim=noDig?(deep?-.65:-.02):ex.fill>=1||ex.held?-.06:-.32;pose();for(let i=0;i<70;i++){const o=over();if((o>lim&&v1.y>FLOOR)||ex.a>=LIM.a[1])break;ex.a+=.012;pose()}}
function stepMachine(dt){let drive=ax('KeyW','KeyS'),turn=ax('KeyA','KeyD');const sp=opt.slow?.55:1,sw=ax('KeyQ','KeyE'),lv=[ax('KeyR','KeyF'),ax('KeyG','KeyT'),ax('KeyY','KeyH')];
 if((auto.length||trip||wish)&&(drive||turn||sw||lv.some(Boolean))){cancel();trip=wish=null}
 if(wish&&!trip&&!auto.length)fetchRock();
 if(trip)[drive,turn]=pilot(dt);
 // 계속 운전하면 몸통을 천천히 바퀴 방향으로 맞춰, 보이는 앞쪽으로 가게 한다
 driveT=drive&&!sw&&!lv.some(Boolean)&&!auto.length?driveT+dt:0;if(driveT>.4){ex.up=wrap(ex.up);ex.up-=clamp(ex.up,-.9*dt,.9*dt)}
 const k=1-Math.exp(-dt*6);ex.v=lerp(ex.v,drive*3.2*sp*(trip&&hypot(trip.x-ex.x,trip.z-ex.z)>13?1.8:1),k);ex.turn=lerp(ex.turn,turn*.75*sp,k);if(abs(ex.v)<.01)ex.v=0;if(abs(ex.turn)<.004)ex.turn=0;
 ex.yaw+=ex.turn*dt;let nx=ex.x+sin(ex.yaw)*ex.v*dt,nz=ex.z+cos(ex.yaw)*ex.v*dt;const far=hypot(nx,nz);if(far>95){nx*=95/far;nz*=95/far}
 const free=(x,z)=>walls().every(o=>bump(o,x,z)>0||bump(o,x,z)>=bump(o,ex.x,ex.z));
 if(free(nx,nz)){ex.x=nx;ex.z=nz}else if(free(nx,ex.z)&&abs(nx-ex.x)>.002)ex.x=nx;else if(free(ex.x,nz)&&abs(nz-ex.z)>.002)ex.z=nz;else ex.v=0;
 ex.travel[0]+=(ex.v+ex.turn*1.15)*dt;ex.travel[1]+=(ex.v-ex.turn*1.15)*dt;
 // 땅 기울기 따라가기
 const s=sin(ex.yaw),c=cos(ex.yaw),h=(f,l)=>height(ex.x+s*f+c*l,ex.z+c*f-s*l),fl=h(1.6,1.1),fr=h(1.6,-1.1),bl=h(-1.6,1.1),br=h(-1.6,-1.1),q=min(1,dt*5);
 ex.y=lerp(ex.y,max((fl+fr+bl+br)/4,h(0,0)-.1),q);root.position.set(ex.x,ex.y,ex.z);root.rotation.y=ex.yaw;
 chassis.rotation.x=lerp(chassis.rotation.x,clamp(-atan2(fl+fr-bl-br,6.4),-.45,.45),q);chassis.rotation.z=lerp(chassis.rotation.z,clamp(atan2(fl+bl-fr-br,4.4),-.4,.4),q);
 const p0=[ex.a,ex.s,ex.b,ex.up];
 if(auto.length){const j=auto[0];if(!j.to){j.to=j.f();j.from={a:ex.a,s:ex.s,b:ex.b,up:ex.up};j.dup=wrap(j.to.up-ex.up);const m=max(abs(j.to.a-ex.a)/.75,abs(j.to.s-ex.s)/1.1,abs(j.to.b-ex.b)/1.8,abs(j.dup)/.85);j.len=max(j.dur,m,.25)/sp;j.t=0}
  j.t+=dt;const u=smooth(min(1,j.t/j.len));for(const n of'asb')ex[n]=lerp(j.from[n],j.to[n],u);ex.up=j.from.up+j.dup*u;if(j.t>=j.len){auto.shift();j.end&&j.end();if(!auto.length)cancel()}}
 else{const kk=1-Math.exp(-dt*9),rate={a:.5,s:.75,b:1.3,up:.8};['a','s','b'].forEach((n,i)=>{vel[n]=lerp(vel[n],lv[i]*rate[n]*sp,kk);ex[n]=clamp(ex[n]+vel[n]*dt,...LIM[n])});vel.up=lerp(vel.up,sw*rate.up*sp,kk);ex.up+=vel.up*dt}
 glide();armMove=clamp((abs(ex.a-p0[0])+abs(ex.s-p0[1])+abs(ex.b-p0[2])*.5)/dt,0,1);swingMove=clamp(abs(ex.up-p0[3])/dt*1.3,0,1);
 soilWork(dt);load.visible=ex.fill>.03;if(load.visible){load.scale.set(1,lerp(.35,1,ex.fill),lerp(.7,1,ex.fill));load.position.y=lerp(.5,0,ex.fill)}
 return armMove>.05||abs(ex.v)>.1||abs(ex.turn)>.05}
function soilWork(dt){const o=over(),r=R(),x=v1.x,y=v1.y,z=v1.z;
 const wet=inPool(x,z);if(o<.04&&!wet&&(!noDig||deep)&&!ex.held&&armMove>.05)digging=max(digging,min(1,.45+armMove));
 if(o<-.02&&!wet&&!noDig&&!ex.held&&ex.fill<1&&hypot(x,z)<99){let vol=0;each(x,z,.95,(k,d)=>{const t=max(FLOOR,y+d*d*.35),m=min(max(0,H[k]-t),dt*5);H[k]-=m;vol+=m;if(m>0)W[k]=min(1,W[k]+.5)});
  if(vol>0){ex.fill=min(1,ex.fill+vol*C*C/1.15);if(Math.random()<.4)spill(x,y+.5,z,1,.5);touchSoil(x,z,3)}}
 if(ex.fill>0&&r<76*D2R&&o>.25){const m=min(ex.fill,dt*1.5);ex.fill-=m;if(ex.fill<.02)ex.fill=0;where(pocket,v2);spill(v2.x,v2.y,v2.z,3,.45);pouring=1;if(inBed(v2)&&v2.y>1.6){tk.load=min(CAP+.5,tk.load+m)}else if(inPool(v2.x,v2.z)){if(Math.random()<.3)splash(v2.x,v2.z,2)}else addSoil(v2.x,v2.z,m*1.8)}}

/* ---------- 카메라 ---------- */
const CAMS=[['뒤에서',.35,.42,14.5],['운전석',0,.2,0],['옆에서',PI/2,.22,16],['위에서',0,1.3,21]];
const cam={i:0,yaw:0,off:0,pitch:0,offT:0,pitT:0,vo:0,vp:0,free:9,lift:0,zoom:1,snap:true,pos:V(0,0,0),look:V(0,0,0)};
// 위아래 끝에 가까울수록 천천히 움직여 벽에 부딪히는 느낌을 없앤다
const LOOK=()=>cam.i==1?[-.95,1.1]:[-.26,1.48];
function pitchBy(d){const[lo,hi]=LOOK(),q=CAMS[cam.i][2]+cam.pitT,room=d>0?hi-q:q-lo;cam.pitT=clamp(q+d*clamp(room/.4,0,1),lo,hi)-CAMS[cam.i][2]}
function turnView(a,b,t){const dt=clamp((t-cam.last)/1000,.004,.05);cam.last=t;cam.offT+=a;pitchBy(b);cam.vo=lerp(cam.vo,a/dt,.35);cam.vp=lerp(cam.vp,b/dt,.35)}
function nextCam(){cam.i=(cam.i+1)%4;cam.off=cam.pitch=cam.offT=cam.pitT=cam.vo=cam.vp=0;cam.zoom=1;cam.snap=true;$('camname').textContent=CAMS[cam.i][0]}
{const pts=new Map(),cv=$('c'),got=new Map();let pin0=0;
 // 인형을 누르면 화면을 돌리지 않고 인형을 든다. 살짝 눌렀다 떼면 가까이 가서 본다
 cv.addEventListener('pointerdown',e=>{if(playing&&!paused&&dolls&&!pts.size){const h=dolls.press(watch&&watch.pool?tool:'hold',e.clientX,e.clientY,camera);if(!h&&watch&&big2.tap(e.clientX,e.clientY,camera))return;if(h){h.t=e.timeStamp;got.set(e.pointerId,h);cv.setPointerCapture(e.pointerId);return}}pts.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);pin0=0;cam.held=pts.size;cam.tap=pts.size==1?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null;cam.vo=cam.vp=0;cam.last=e.timeStamp});
 cv.addEventListener('pointermove',e=>{const h=got.get(e.pointerId);if(h){if(h.tool){dolls.slide(h,e.clientX,e.clientY,camera);return}if(!h.on&&hypot(e.clientX-h.x,e.clientY-h.y)>8)dolls.lift(h);if(h.on)dolls.move(h,e.clientX,e.clientY,camera);return}const p=pts.get(e.pointerId);if(!p||!playing)return;if(pts.size==1)(watch?orbit:turnView)(-(e.clientX-p[0])*4/max(innerWidth,700),(e.clientY-p[1])*2.6/max(innerHeight,500),e.timeStamp);p[0]=e.clientX;p[1]=e.clientY;if(pts.size==2){const[a,b]=[...pts.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(pin0)if(watch)watch.zoom=clamp(watch.zoom*pin0/d,.6,1.5);else cam.zoom=clamp(cam.zoom*pin0/d,.5,2);pin0=d}});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{const g=got.get(e.pointerId);if(g){got.delete(e.pointerId);if(g.tool){const t=dolls.release(g);if(t)big2.jump(big2.ducks.find(d=>d.toy===t))}else if(g.on||n!='pointerup')dolls.drop(g);else if(watch)dolls.poke(g);else{dolls.drop(g);look(true)}return}if(!pts.delete(e.pointerId))return;const q=cam.tap;cam.tap=null;if(q&&n=='pointerup'&&playing&&!paused&&!watch&&e.timeStamp-q.t<500&&hypot(e.clientX-q.x,e.clientY-q.y)<12)pickRock(q.x,q.y);pin0=0;cam.held=pts.size;if(e.timeStamp-cam.last>80)cam.vo=cam.vp=0});cv.addEventListener('wheel',e=>{e.preventDefault();if(watch)watch.zoom=clamp(watch.zoom*(1+e.deltaY*.001),.6,1.5);else cam.zoom=clamp(cam.zoom*(1+e.deltaY*.001),.5,2)},{passive:false})}
// 인형 가까이에서 보기. 돌려 보면 인형 뒤에서 분수를 함께 볼 수도 있다
const bigSplash=(x,z,n)=>{splash(x,z,n,BIG.y);sfx('splash')};
const big2=makeBigPool(scene,BIG,{ducks:[['#2a87c8',1],['#d3222a',2],['#a2ca2a',3]].map(([c,n])=>{const d=duck(c,n);d.off??=.86;return d}),quack:()=>sfx('quack'),splash:bigSplash});
let dolls=null,watch=null;
const orbit=(a,b)=>{watch.a+=a;watch.b=clamp(watch.b+b,.08,1.2)};
let tool='foam';
function look(on){if(!!watch==on||on&&!dolls)return;release();watch=on?{a:0,b:.24,zoom:1,pos:camera.position.clone(),at:null,pool:dolls.bathing}:null;if(!on)cam.snap=true;ui()}
// 의자와 수영장을 오간다
function splashTime(on){if(!dolls||!watch)return;if(on)dolls.swim();else dolls.seatAll();watch.pool=on;watch.mv=1;watch.a=0;watch.b=.24;watch.zoom=1;ui()}
function stepWatch(dt){const P=watch.pool,t=SPOT.yaw+watch.a,tall=innerWidth<innerHeight,d=(tall?P?9.8:9.4:P?7.2:6.9)*watch.zoom+(watch.mv=max(0,(watch.mv||0)-dt/2.1),sin(PI*min(1,watch.mv))*(P?4:10)),b=watch.b+(P?.14:0),c=cos(b),k=1-Math.exp(-dt*(watch.at?4+3*min(1,watch.t+=dt):1)),Y=P?0:BIG.deck,x=BIG.x,z=P?BIG.z+2.1:SPOT.z+.6;
 v1.set(x+sin(t)*c*d,Y+1.6+sin(b)*d,z+cos(t)*c*d);v2.set(x,Y+1.95,z);if(!watch.at){watch.at=v2.clone();watch.t=1;watch.pos.copy(v1)}else{watch.pos.lerp(v1,k);watch.at.lerp(v2,k)}if(camera.view)camera.clearViewOffset();camera.position.copy(watch.pos);camera.lookAt(watch.at);camera.fov=50;camera.updateProjectionMatrix()}
function stepCam(dt,moving){if(watch&&playing)return stepWatch(dt);const w=innerWidth,h=innerHeight,tall=w<h;
 if(!playing){const d=tall?15:15;camera.position.set(ex.x-9,4.6,ex.z+d);camera.lookAt(ex.x,2,ex.z+2);
  camera.setViewOffset(w,h,tall?0:-w*.17,tall?h*.26:0,w,h);cam.snap=true;return}
 if(camera.view)camera.clearViewOffset();
 const[,off,pit,dist]=CAMS[cam.i],y=ex.yaw+ex.up;
 // 손을 떼면 미끄러지듯 멈춘다
 if(!cam.held){cam.offT+=clamp(cam.vo,-4,4)*dt;pitchBy(clamp(cam.vp,-3,3)*dt);const k=Math.exp(-dt*11);cam.vo*=k;cam.vp*=k}
 // 하늘을 보다가 움직이기 시작하면 시선이 천천히 포크레인으로 돌아온다
 if(!cam.held&&moving&&cam.i!=1&&pit+cam.pitT<.2)cam.pitT=min(.2-pit,cam.pitT+dt*.6);
 {const k=1-Math.exp(-dt*22);cam.off=lerp(cam.off,cam.offT,k);cam.pitch=lerp(cam.pitch,cam.pitT,k)}
 // 직접 돌려 보는 동안과 그 직후에는 몸통을 따라 돌지 않는다
 cam.free=cam.held?0:cam.free+dt;cam.yaw=cam.snap?y:cam.yaw+wrap(y-cam.yaw)*min(1,dt*1.8*smooth(clamp((cam.free-1)/1.5,0,1)));
 // 알아서 가는 동안에는 가는 쪽이 보이게 시선이 천천히 돌아온다
 if(trip&&!cam.held)cam.offT-=wrap(cam.offT)*min(1,dt*1.8*smooth(clamp((cam.free-1)/1.5,0,1)));
 if(cam.i==1){const yy=y+cam.off-.12,p=pit+cam.pitch;where(cab,v1);camera.position.set(v1.x+sin(y)*.15,v1.y+1.45,v1.z+cos(y)*.15);camera.lookAt(camera.position.x+sin(yy)*cos(p),camera.position.y-sin(p),camera.position.z+cos(yy)*cos(p));camera.fov=68}
 else{const t=cam.yaw+off+cam.off,q=pit+cam.pitch,p=.09+.12*Math.log1p(Math.exp((q-.09)/.12)),d=dist*cam.zoom*(tall?1.3:1),k=3*max(0,cos(cam.off));
  v2.set(ex.x+sin(cam.yaw)*k,ex.y+1.6,ex.z+cos(cam.yaw)*k);if(cam.snap)cam.look.copy(v2);else cam.look.lerp(v2,min(1,dt*6));
  v1.set(cam.look.x-sin(t)*cos(p)*d,cam.look.y+sin(p)*d,cam.look.z-cos(t)*cos(p)*d);
  const g=height(v1.x,v1.z),need=max(0,g+.8-v1.y);cam.lift=cam.snap?need:lerp(cam.lift,need,min(1,dt*(need>cam.lift?10:3)));v1.y=max(v1.y+cam.lift,g+.3);camera.position.copy(v1);
  // 바닥 높이보다 더 내려가려 하면 카메라는 멈추고 시선이 하늘로 올라간다
  const a=atan2(v1.y-cam.look.y,cos(p)*d)-max(0,p-q);camera.lookAt(v1.x+sin(t)*cos(a),v1.y-sin(a),v1.z+cos(t)*cos(a));camera.fov=50}
 cam.snap=false;camera.updateProjectionMatrix()}
const fit=()=>{gl.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};addEventListener('resize',fit);

/* ---------- 안내 ---------- */
let lastHud='',hudT=0;
function goal(t){if(ex.held&&ex.held.duck&&(!auto.length||trip))return shore().D>11.4?{x:POOL.x,z:POOL.z,r:{top:4.6},to:'수영장으로'}:null;
 if(finished||job=='free'||auto.length&&!trip)return null;const s=JOBS[job].spot;
 if(moving()){const I=ITEM[job],q=I.at;if(ex.held)return t.far?{x:q.x,z:q.z,to:I.home}:null;if(ex.fill>.25||t.name==I.get)return null;let b=null;for(const r of rocks)if(r.state=='ground'&&mine(r)&&!inZone(r)){const d=polar(r.m.position.x,r.m.position.z).d;if(r.big)continue;if(!b||d<b.d)b={d,r,x:r.m.position.x,z:r.m.position.z}}
  return b&&{...b,to:I.to}}
 if(ex.held&&job!='pit')return null;
 const away=trip&&trip.spot||(job=='truck'?!near(polar(ROAD,TZ-1.1)):!lowPit());const f=away?null:findSoil();
 if(away||(ex.fill<=.25&&!ex.held&&(!f||f.h<-.3))){if(!away){const p=job=='truck'?PILE_A:PILE_B;return{x:p.x,z:p.z,pile:true,to:'흙더미로'}}return{x:s[0],z:s[1],spot:true,to:job=='truck'?'트럭으로':'구덩이로'}}return null}
// 인형 화면의 버튼과 안내 말
function watchUi(){const P=watch.pool,s=!P?'인형을 잡고 들어 올려 보세요':tool=='hold'?'인형을 들었다 놓으면 물에 풍덩 빠져요':dolls.clean>0?'깨끗해졌어요':tool=='shower'?(dolls.foam>.01?'거품 위에 물을 뿌려 헹궈요':'화면을 누르고 있으면 물이 나와요'):dolls.foam>.55?'이제 샤워기로 헹궈 볼까요?':'머리를 문지르면 거품이 나요';
 if($('say').textContent!=s)$('say').textContent=s;$('sitDown').hidden=!P&&!dolls.away;$('toPool').hidden=P;$('tools').hidden=!P;document.querySelectorAll('#tools button').forEach(b=>b.setAttribute('aria-checked',b.dataset.t==tool))}
function hud(){if(dolls&&watch)watchUi();const t=decide(),g=trip||t.g||null;let say='';
 if(tk.blocked)say='트럭 앞이 막혔어요. 포크레인을 옆으로 옮겨 주세요.';
 else if(finished||auto.length||trip)say='';else if(g)say=job=='duck'&&!ex.held&&swimming()?'물 위 오리를 누르면 꽃에 올라가요.':`노란 버튼을 누르면 ${g.to} 가요.`;else if(t.wait)say='트럭이 돌아오고 있어요. 잠깐 기다려요.';
 else if(job=='free')say='';else say=`노란 버튼을 누르면 ${{'파기':'흙을 파요','트럭에 붓기':'트럭에 흙을 부어요','구덩이에 붓기':'구덩이에 흙을 부어요','구덩이에 넣기':'구덩이에 바위를 넣어요','구덩이에 심기':'구덩이에 나무를 심어요','나무 뜨기':'나무를 뿌리째 퍼올려요','나무 심기':'나무를 심어요','바위 들기':'바위를 들어요','오리 뜨기':'오리를 떠요','수영장에 넣기':'오리를 수영장에 넣어요','오리 내려놓기':'오리를 내려놓아요','바위 놓기':'동그라미 안에 바위를 놓아요','붓기':'흙을 부어요'}[t.name]}.`+(job=='pit'&&t.name=='파기'?' 바위나 나무를 눌러도 돼요.':'')+(job=='duck'&&t.name=='수영장에 넣기'&&swimming()==2?' 세 마리가 모이면 노래가 나와요.':'');
 const n=progress();{const u=job=='pit'?5:1;if(floor(n*u+.01)>floor(count*u+.01)&&!finished)sfx('count')}count=n;
 if(moving()&&n>=need()||job=='pit'&&n>=1&&!auto.length)finish();
 const key=[t.name,!!t.go,say,n,job].join();if(key!=lastHud){lastHud=key;$('actname').textContent=t.name;$('act').setAttribute('aria-disabled',!t.go);$('hint').textContent=say;$('hint').hidden=!say||!playing;$('hint').classList.toggle('up',!$('done').hidden);
  document.querySelectorAll('#dots i').forEach((e,i)=>e.classList.toggle('ok',i<n));$('bar').firstChild.style.width=n*100+'%'}
 pin.visible=guide.visible=!!g&&playing;spotRing.visible=!!(g&&g.spot)&&playing;zoneRing.visible=moving()&&job!='duck'&&playing;if(moving())zoneRing.position.set(area().x,.06,area().z);
 if(g){spotRing.position.set(g.x,.07,g.z);pin.position.set(g.x,height(g.x,g.z)+(g.spot?2.6:g.pile?3:max(2.4,((g.rock||g.r||{}).top||0)+1.2)),g.z);const d=atan2(g.x-ex.x,g.z-ex.z);guide.position.set(ex.x+sin(d)*3.6,ex.y+.35,ex.z+cos(d)*3.6);guide.rotation.y=d;guide.visible=hypot(g.x-ex.x,g.z-ex.z)>5}}
function ui(){$('start').hidden=playing;for(const i of['job','top','drive','right'])$(i).hidden=!playing||!!watch&&i!='top';document.body.classList.toggle('watch',!!watch);$('watch').hidden=!playing||!watch;if(watch)watchUi();$('toDolls').hidden=!dolls||job!='duck'&&job!='free';$('shade').hidden=$('menu').hidden=!paused;$('levers').hidden=!opt.levers;$('lev').setAttribute('aria-pressed',opt.levers);
 const L=opt.levers?'팔 레버 숨기기':'팔 레버 보이기';$('lev').title=L;$('lev').ariaLabel=L;const m=opt.mute?'소리 켜기':'소리 끄기';$('mute').title=m;$('mute').ariaLabel=m;$('mute').firstElementChild.innerHTML=icon(opt.mute?'volume_off':'volume_up');
 $('slow').setAttribute('aria-checked',opt.slow);$('norm').setAttribute('aria-checked',!opt.slow);$('again').setAttribute('aria-checked',opt.again);$('once').setAttribute('aria-checked',!opt.again);$('eng').value=opt.eng;$('fx').value=opt.fx;
 document.querySelectorAll('#cols button').forEach((b,i)=>b.setAttribute('aria-checked',i==opt.color));M.body.color.set(COLORS[opt.color][0]);lastHud='';if(!playing)$('hint').hidden=true}
function pause(v){paused=v;release();ui();if(v)$('resume').focus();else document.activeElement.blur()}
const click=(id,f)=>$(id).addEventListener('click',e=>{audio();f(e);if(playing&&!paused)document.activeElement.blur()});
$('jobs').innerHTML=Object.entries(JOBS).map(([k,j],i)=>`<button data-j="${k}" class="${i?'':'main'}">${icon(j.ic)}${j.name}</button>`).join('');
$('jobs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){audio();start(b.dataset.j);b.blur()}});
$('cols').innerHTML=COLORS.map(([c,n])=>`<button role="radio" style="background:${c}" aria-label="${n}" title="${n}">${icon('check')}</button>`).join('');
[...$('cols').children].forEach((b,i)=>b.addEventListener('click',()=>{opt.color=i;save();ui()}));
click('act',act);click('toDolls',()=>look(true));click('toBig',()=>{start('free');if(dolls){look(true);splashTime(true)}});click('unwatch',()=>look(false));click('sitDown',()=>splashTime(false));click('toPool',()=>splashTime(true));for(const b of $('tools').children)b.addEventListener('click',()=>{tool=b.dataset.t;ui()});click('cam',nextCam);click('lev',()=>{release();opt.levers=!opt.levers;save();ui()});click('mute',()=>{opt.mute=!opt.mute;save();ui()});click('set',()=>pause(true));click('resume',()=>pause(false));
click('slow',()=>{opt.slow=true;save();ui()});click('norm',()=>{opt.slow=false;save();ui()});for(const i of['eng','fx'])$(i).addEventListener('input',e=>{opt[i]=+e.target.value;save()});
click('home',()=>{place();pause(false)});click('jobsBtn',()=>{look(false);release();playing=paused=false;$('done').hidden=true;job='free';place();ui()});
click('again',()=>start(job,false));click('go',()=>start(JOBS[job].next,false));

/* ---------- 시작 ---------- */
makePile(PILE_A);makePile(PILE_B);makePit();pitFull=pitHole();for(const k in ITEM)setItems(k,true);refresh(0,N-1,0,N-1);
function tick(dt){let busy=false;if(!paused){if(playing)busy=stepMachine(dt);else{ex.y=0;root.position.set(ex.x,0,ex.z);root.rotation.y=ex.yaw;chassis.rotation.set(0,0,0);pose()}
  stepTruck(dt);stepRocks(dt);stepPool(dt);stepFence(dt);big2.step(dt,dolls?dolls.dolls.filter(d=>d.seat==2||d.hold&&d.hold.bath).map(d=>dolls.G.localToWorld(v1.copy(d.c)).clone()):[]);if(dolls)dolls.step(dt);relax(dt);stepDust(dt)}
 scene.updateMatrixWorld();drawRams();drawPads();if((hudT+=dt)>.12&&playing&&!paused){hudT=0;hud()}
 {const r=wish||(trip&&trip.rock);pickRing.visible=!!r&&playing;if(r)pickRing.position.set(r.m.position.x,r.m.position.y+(r.tree?.1:-.3),r.m.position.z)}
 if(!playing)pin.visible=guide.visible=spotRing.visible=zoneRing.visible=false;
 stepCam(dt,busy);pin.rotation.set(0,0,PI);pin.lookAt(camera.position.x,pin.position.y,camera.position.z);pin.rotateZ(PI);
 camera.updateMatrixWorld();{const r=ex.held||digging1||wish||(trip&&trip.rock),K=seeU.uKeep.value;if((cam.i==1||watch)&&playing)seeU.uEx.value.set(0,0,0);else seeU.uEx.value.set(ex.x,ex.y+1.8,ex.z).applyMatrix4(camera.matrixWorldInverse);
  if(r&&r.tree){v1.set(0,r.big?3.2:1.8,0).applyQuaternion(r.m.quaternion).multiplyScalar(r.sc).add(r.m.position).applyMatrix4(camera.matrixWorldInverse);K.set(v1.x,v1.y,v1.z,(r.big?4:2.4)*r.sc)}else K.w=0}
 sky.position.copy(camera.position);{const q=watch&&playing?{x:BIG.x,z:BIG.z-2}:ex;sun.target.position.set(q.x,0,q.z);sun.position.set(q.x-18,34,q.z-6)}stepSound(busy)}
let last=0;function loop(t){requestAnimationFrame(loop);const dt=min(.05,(t-last)/1000||.016);last=t;tick(dt);gl.render(scene,camera)}
fit();place();ui();songUi();requestAnimationFrame(loop);
// 인형은 털이 많아서, 첫 화면이 뜬 다음에 하나씩 만든다
setTimeout(()=>{const d=makeDolls(scene,{at:[SPOT.x,BIG.deck,SPOT.z],yaw:SPOT.yaw,size:SPOT.k,sound:sfx,pool:{x:BIG.x,z:BIG.z,hx:BIG.hx,hz:BIG.hz,y:BIG.y,floor:.1},splash:(p,n)=>bigSplash(p.x,p.z,n)});d.build(0);setTimeout(()=>{d.build(1);big2.ducks.forEach(q=>q.toy=d.addToy(q.m));dolls=d;lastHud='';if(playing)ui()},60)},300);
// 점검용: 화면 없이 시간을 빨리 돌린다
window.__game={big:big2,BIG,splashTime,get tool(){return tool},set tool(v){tool=v},get dolls(){return dolls},look,tick,get watch(){return watch},pick(r){cancel();trip=null;wish=r},gl,fence,truck,ex,tk,rocks,keys:down,act,decide,progress,start,run(s){for(let i=0;i<s*60;i++)tick(1/60);gl.render(scene,camera)},get job(){return job},get finished(){return finished},auto:()=>auto.length||(trip||wish?1:0),cam,camera,get wish(){return wish},inPit,squeeze,get own(){return own},get leaf(){return{press,gush,leafN}},get songOn(){return!!songNow||!!ac&&ac.currentTime<tuneEnd},get song(){return songNow},LEAF,ducks,tube,flock,climb,get top(){return top},get whirl(){return whirl},POOL,dance,swimming,floorAt,get sound(){return{ac,out}},height};
}
