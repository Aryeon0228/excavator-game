// 층마다 놓인 물건을 만들고 보여 주는 부분과, 손으로 꾸미는 화면
function makeDeco(X){
const {scene,camera,gl,canvas,lift,yOf,LOW,paint,sfx,audio,full,icon,onEnd}=X,$=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),D=Math.PI/180,KEY='elevator-rooms',WZ=-9.92,SIZES=[.75,1,1.35];
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
const mat=new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),geos={};
const geo=n=>{if(!geos[n]){const k=new Kit();ITEMS[n][2](k);const g=geos[n]=k.geo();g.computeBoundingBox();g.computeBoundingSphere()}return geos[n]};
const isWall=n=>ITEMS[n][1]=='w';
const plan=f=>{const F=FLOORS[f],s=saved[F[0]];return{i:((s&&s.i)||F[5]||[]).filter(a=>ITEMS[a[0]]).map(a=>[...a]),w:s?s.w:null,f:s?s.f:null,b:s?s.b!==0:true}};
const rooms=FLOORS.map(()=>null);
const place=o=>{if(isWall(o.n))o.m.position.set(o.x,o.z,WZ);else o.m.position.set(o.x,.002,o.z);o.m.rotation.y=isWall(o.n)?0:o.r*D;o.m.scale.setScalar(o.s)};
function addItem(R,[n,x,z,r=0,s=1]){const m=new THREE.Mesh(geo(n),mat),o={n,x,z,r,s,m};m.item=o;place(o);R.g.add(m);R.items.push(o);return o}
function fill(R,p){for(const o of R.items)R.g.remove(o.m);R.items=[];for(const a of p.i)addItem(R,a);R.w=p.w;R.fl=p.f;R.b=p.b;if(R.base)R.base.visible=p.b;paint(R.f,p.w,p.f)}
function build(f){const R=rooms[f]={f,g:new THREE.Group(),items:[]};R.g.position.y=yOf(f);if(FLOORS[f][4]){const k=new Kit();k.low=0;FLOORS[f][4](k);k.low=null;R.base=new THREE.Mesh(k.geo(),mat);R.g.add(R.base)}fill(R,plan(f));scene.add(R.g);return R}
FLOORS.forEach((_,f)=>{const p=plan(f);if(p.w||p.f)paint(f,p.w,p.f)});
// 가까운 층의 방만 만들고 그린다
function update(dt,y,far){const c=clamp(Math.round(y/4)+LOW,0,FLOORS.length-1);let room=1;for(let d=0;d<=far;d++)for(const f of d?[c+d,c-d]:[c])if(f>=0&&f<rooms.length&&!rooms[f]&&(!d||room-->0))build(f);
 rooms.forEach((R,f)=>{if(!R)return;const v=R.g.visible=Math.abs(f-c)<=far;if(v)for(const o of R.items)if(ITEMS[o.n][3])o.m.rotation.y+=ITEMS[o.n][3]*dt});
 if(on&&sel)ring.material.opacity=.65+.3*Math.sin(performance.now()/260)}

/* ---------- 꾸미기 ---------- */
let on=false,R=null,sel=null,tab='f',past=[],grab=null;
const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.035,8,56),new THREE.MeshBasicMaterial({color:'#12b5a0',transparent:true,depthTest:false,fog:false}));ring.renderOrder=9;ring.visible=false;scene.add(ring);
const pack=()=>({i:R.items.map(o=>[o.n,+o.x.toFixed(2),+o.z.toFixed(2),o.r,o.s]),w:R.w||null,f:R.fl||null,b:R.b?1:0});
const keep=()=>{saved[FLOORS[R.f][0]]=pack();store()},store=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};
const mark=()=>{past.push(JSON.stringify(pack()));if(past.length>60)past.shift()};
const half=o=>{const b=geo(o.n).boundingBox,w=(b.max.x-b.min.x)/2*o.s,d=(b.max.z-b.min.z)/2*o.s,c=Math.abs(Math.cos(o.r*D)),s=Math.abs(Math.sin(o.r*D));return isWall(o.n)?[w,(b.max.y-b.min.y)/2*o.s]:[c*w+s*d,s*w+c*d]};
const fit=o=>{const[a,b]=half(o);o.x=clamp(o.x,-6.5+a,2.5-a);o.z=isWall(o.n)?clamp(o.z,.2+b,3.55-b):clamp(o.z,-9.9+b,-4.1-b);place(o)};
function show(){if(!sel){ring.visible=false}else{const[a,b]=half(sel),r=Math.max(a,b)+.12;ring.visible=true;ring.scale.setScalar(r);if(isWall(sel.n)){ring.rotation.x=0;ring.position.set(sel.x,yOf(R.f)+sel.z,WZ+.2)}else{ring.rotation.x=Math.PI/2;ring.position.set(sel.x,yOf(R.f)+.04,sel.z)}}
 $('dsel').hidden=!sel;$('turn').hidden=!!sel&&isWall(sel.n);$('undo').disabled=!past.length;
 $('dhint').textContent=sel?`${ITEMS[sel.n][0]}: 손가락으로 끌어 옮기세요`:R.items.length?'물건을 누르면 옮길 수 있어요':'아래에서 놓고 싶은 물건을 누르세요'}
const ray=new THREE.Raycaster(),P=new THREE.Vector2(),hit=new THREE.Vector3(),pf=new THREE.Plane(new THREE.Vector3(0,1,0)),pw=new THREE.Plane(new THREE.Vector3(0,0,1),-WZ);
const aim=e=>{P.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(P,camera)};
const spot=o=>{pf.constant=-yOf(R.f);return ray.ray.intersectPlane(isWall(o.n)?pw:pf,hit)&&[hit.x,isWall(o.n)?hit.y-yOf(R.f):hit.z]};
function pick(e){const h=ray.intersectObjects(R.items.map(o=>o.m),false).filter(h=>h.object.item.n!='rug'),r=ray.intersectObjects(R.items.map(o=>o.m),false);if(h[0])return h[0].object.item;
 // 작은 물건은 조금 빗나가도 잡힌다
 let best=null,bd=44;const v=new THREE.Vector3();for(const o of R.items){if(o.n=='rug')continue;geo(o.n).boundingBox.getCenter(v);o.m.localToWorld(v).project(camera);const d=Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY);if(d<bd){bd=d;best=o}}return best||(r[0]&&r[0].object.item)||null}
canvas.addEventListener('pointerdown',e=>{if(!on||grab)return;audio();aim(e);sel=pick(e);if(sel){sfx('tap');const q=spot(sel);grab={id:e.pointerId,o:sel,dx:q?sel.x-q[0]:0,dz:q?sel.z-q[1]:0,sx:e.clientX,sy:e.clientY,go:false};canvas.setPointerCapture(e.pointerId)}show()});
canvas.addEventListener('pointermove',e=>{if(!on||!grab||grab.id!=e.pointerId)return;if(!grab.go){if(Math.hypot(e.clientX-grab.sx,e.clientY-grab.sy)<6)return;grab.go=true;mark()}aim(e);const q=spot(grab.o);if(q){grab.o.x=q[0]+grab.dx;grab.o.z=q[1]+grab.dz;fit(grab.o);show()}});
for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>{if(grab&&grab.id==e.pointerId){if(grab.go){keep();sfx('put')}grab=null;if(on)show()}});
// 새 물건은 다른 물건에서 가장 먼 빈자리에 놓는다
function put(n){if(R.items.length>=40){$('dhint').textContent='방이 가득 찼어요. 물건을 하나 치워 주세요';return}
 mark();const w=isWall(n);let best=[-2,w?2.2:-6.5],bd=-1;for(let x=-5.6;x<=1.7;x+=.6)for(let z=w?1.7:-8.9;z<=(w?2.9:-5);z+=.6){let d=9;for(const o of R.items)if(isWall(o.n)==w&&o.n!='rug')d=Math.min(d,Math.hypot(o.x-x,o.z-z)-Math.max(...half(o)));d-=Math.hypot(x+2,(z-(w?2.2:-6.5)))*.06;if(d>bd){bd=d;best=[x,z]}}
 sel=addItem(R,[n,...best]);fit(sel);sfx('put');keep();show()}
const act=fn=>()=>{if(!sel)return;audio();mark();fn();sel&&fit(sel);keep();show()};
$('turn').addEventListener('click',act(()=>{sel.r=(sel.r+45)%360;sfx('tap')}));
$('big').addEventListener('click',act(()=>{sel.s=SIZES[(SIZES.indexOf(sel.s)+1)%3]||1;sfx('tap')}));
$('away').addEventListener('click',act(()=>{R.g.remove(sel.m);R.items.splice(R.items.indexOf(sel),1);sel=null;sfx('off')}));
$('undo').addEventListener('click',()=>{if(!past.length)return;audio();sfx('off');fill(R,JSON.parse(past.pop()));sel=null;keep();strip();show()});
$('done').addEventListener('click',()=>{audio();sfx('up');close()});
// 물건 그림은 실제 모양을 작게 찍어서 쓴다
const thumbs={};function thumb(n){if(thumbs[n])return thumbs[n];const q=144,t=new THREE.WebGLRenderTarget(q,q,{samples:4}),s=new THREE.Scene(),g=geo(n),b=g.boundingSphere,c=new THREE.PerspectiveCamera(28,1,.1,60),w=isWall(n);s.add(new THREE.Mesh(g,mat));const d=b.radius/Math.sin(14*D)*.98;c.position.set(b.center.x+d*(w?0:.42),b.center.y+d*(w?0:.36),b.center.z+d*(w?1:.83));c.lookAt(b.center);
 const old=new THREE.Color();gl.getClearColor(old);const oa=gl.getClearAlpha();gl.setClearColor(0,0);gl.setRenderTarget(t);gl.clear();gl.render(s,c);const p=new Uint8Array(q*q*4);gl.readRenderTargetPixels(t,0,0,q,q,p);gl.setRenderTarget(null);gl.setClearColor(old,oa);t.dispose();
 const cv=document.createElement('canvas');cv.width=cv.height=q;const x=cv.getContext('2d'),im=x.createImageData(q,q);for(let y=0;y<q;y++)for(let i=0;i<q;i++){const a=((q-1-y)*q+i)*4,o=(y*q+i)*4,al=p[a+3]/255;for(let j=0;j<3;j++)im.data[o+j]=al?255*Math.pow(Math.min(1,p[a+j]/255/al),1/2.2):0;im.data[o+3]=p[a+3]}x.putImageData(im,0,0);return thumbs[n]=cv.toDataURL()}
const WN=['우유색','살구색','분홍색','노란색','연두색','하늘색','보라색','밤하늘색'],FN=['모래색','나무색','회색','벽돌색','풀색','물색','보라색','남색'];
function strip(){const F=FLOORS[R.f],B=$('strip');document.querySelectorAll('[data-t]').forEach(b=>{b.setAttribute('aria-checked',b.dataset.t==tab);b.hidden=b.dataset.t=='w'&&!F[2]});
 if(tab!='c'){B.className='';B.innerHTML=Object.keys(ITEMS).filter(n=>ITEMS[n][1]==tab).map(n=>`<button class="it" data-n="${n}"><img alt="" src="${thumb(n)}">${ITEMS[n][0]}</button>`).join('')}
 else{const sw=(A,N,k,c)=>`<div class="sw"><p class="lab">${k=='w'?'벽 색':'바닥 색'}</p><div>${A.map((v,i)=>`<button data-c="${k}${v}" aria-label="${N[i]}" aria-pressed="${v==c}" style="background:${v}"></button>`).join('')}</div></div>`;
  B.className='colors';B.innerHTML=(F[2]?sw(WALLC,WN,'w',R.w):'')+sw(FLOORC,FN,'f',R.fl)+`<div class="sw"><p class="lab">방 전체</p><div>${F[4]?`<button data-c="b">${R.b?'원래 장식 숨기기':'원래 장식 꺼내기'}</button>`:''}<button data-c="x">모두 치우기</button><button data-c="r">처음 모습으로</button></div></div>`}}
$('strip').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audio();if(b.dataset.n){put(b.dataset.n);return}
 const c=b.dataset.c;mark();sfx('tap');if(c[0]=='w')R.w=c.slice(1);else if(c[0]=='f')R.fl=c.slice(1);else if(c=='b')R.b=!R.b;else if(c=='x'){fill(R,{...pack(),i:[],b:false});sel=null}else{delete saved[FLOORS[R.f][0]];fill(R,plan(R.f));store();sel=null;strip();show();return}
 paint(R.f,R.w,R.fl);if(R.base)R.base.visible=R.b;keep();strip();show()});
document.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{audio();sfx('tap');tab=b.dataset.t;strip();$('strip').scrollLeft=0}));
function open(){if(on)return;R=rooms[lift.f]||build(lift.f);on=true;sel=null;past=[];if(tab=='w'&&!FLOORS[R.f][2])tab='f';$('dname').textContent=`${full(R.f)} ${FLOORS[R.f][1]} 꾸미기`;document.body.classList.add('deco');$('deco').hidden=false;strip();$('strip').scrollLeft=0;show()}
function close(){if(!on)return;on=false;sel=null;grab=null;ring.visible=false;$('deco').hidden=true;document.body.classList.remove('deco');onEnd()}
return{update,open,close,put,rooms,get on(){return on},get sel(){return sel}};
}
