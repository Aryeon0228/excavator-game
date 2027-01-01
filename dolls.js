// 수영장 옆 의자에 앉은 인형 둘. 손으로 들면 머리와 팔다리가 축 늘어지고, 의자 위에서 놓으면 다시 앉는다
// 수영장에서는 튜브를 끼고 떠다니고, 문지르면 거품이 나고 샤워기로 헹군다
function makeDolls(scene,{at,yaw,size,sound,pool,splash}){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{min,max,abs,hypot,exp}=Math,clamp=(x,a,b)=>min(b,max(a,x)),sm=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const G=new THREE.Group();G.position.set(...at);G.rotation.y=yaw;G.scale.setScalar(size);scene.add(G);G.updateMatrixWorld(true);
// 수영장을 돗자리 기준 자리로 바꾼 것. 물은 마루보다 조금 낮다
const PC=G.worldToLocal(V(pool.x,at[1],pool.z)),WY=(pool.y-at[1])/size,BED=(pool.floor-at[1])/size,HX=pool.hx/size,HZ=pool.hz/size,wet=p=>abs(p.x-PC.x)<HX&&abs(p.z-PC.z)<HZ;
/* ---------- 돗자리와 의자 ---------- */
const SX=.82,SEAT=.42,LEAN=-.2,MAT=[1.72,-.68,1.5],TOP=.035;
const std=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),put=(g,m,x,y,z,rx=0,p=G)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;p.add(o);return o};
// 모서리가 둥근 판
const board=(w,h,d,r=.08,b=.02)=>{const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);
 const g=new THREE.ExtrudeGeometry(s,{depth:max(.001,d-2*b),bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8});return g.translate(0,0,-d/2+b)};
{const c=document.createElement('canvas');c.width=512;c.height=32;const x=c.getContext('2d');['#f6efdc','#8cc7c4'].forEach((k,i)=>{x.fillStyle=k;for(let j=i;j<16;j+=2)x.fillRect(j*32,0,32,32)});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const g=new THREE.BoxGeometry(MAT[0]*2,TOP,MAT[2]-MAT[1]),m=new THREE.MeshStandardMaterial({map:t,roughness:1});put(g,m,0,TOP/2,(MAT[1]+MAT[2])/2)}
const wood=std('#c98f55',.7);
for(const[q,c]of[[-1,'#ef8a72'],[1,'#f3c64b']]){const g=new THREE.Group();g.position.x=q*SX;G.add(g);const cloth=std(c,.9);
 put(board(1.04,.84,.1,.12,.03),cloth,0,SEAT-.05,.02,-Math.PI/2,g);put(board(1.04,1.02,.1,.16,.03),cloth,0,SEAT+.46,-.5,LEAN,g);
 for(const s of[-1,1]){for(const[y,z,h,r]of[[.19,.33,.36,.05],[.19,-.33,.36,-.05]])put(new THREE.CylinderGeometry(.04,.032,h,12),wood,s*.42,y,z,r,g);put(new THREE.CylinderGeometry(.035,.035,.95,12),wood,s*.42,SEAT+.34,-.53,LEAN,g)}
 put(board(.84,.06,.05,.02,.01),wood,0,.24,.34,0,g);put(board(.84,.06,.05,.02,.01),wood,0,.24,-.34,0,g)}
// 부딪히는 판: 가운데, 반크기, 앞뒤 기울기
const PLANKS=[-1,1].flatMap(q=>[{c:V(q*SX,SEAT-.05,.02),h:[.52,.05,.42],r:0},{c:V(q*SX,SEAT+.46,-.5),h:[.52,.51,.05],r:LEAN},{c:V(q*SX,.2,0),h:[.46,.18,.36],r:0}]).map(b=>({...b,s:Math.sin(b.r),k:Math.cos(b.r)}));

/* ---------- 인형 ---------- */
// limbs: [몸에 붙은 곳, 가운데 관절, 끝, 굵기, 꺾이는 정도]. body: 몸통을 어림한 공 [자리, 반지름]
const two=f=>[-1,1].map(f);
const KIND=[
 {kit:k=>owlKit(k),seat:-.06,neck:[0,.8,0],head:[0,1.1,.02],hr:.29,hs:[.41,.315,.28],arms:[[.44,.72,.14],[.6,.66,.2]],ring:[.55,.45,'#ef8a72'],cut:[.72,.94],body:[[0,.24,0,.25],[-.17,.34,0,.24],[.17,.34,0,.24],[0,.62,0,.24]],
  limbs:[...two(q=>({a:[q*.31,.82,.05],m:[q*.42,.63,.08],b:[q*.535,.43,.113],r:.07,far:.34,wing:true})),...two(q=>({a:[q*.25,.08,.2],m:[q*.25,.078,.3],b:[q*.255,.075,.4],r:.07,far:.09}))]},
 {kit:k=>teddyKit(k),seat:-.05,neck:[0,.82,.02],head:[0,1.07,.05],hr:.28,hs:[.325,.33,.3],arms:[[.38,.66,.16],[.57,.6,.3]],ring:[.46,.46,'#f3c64b'],cut:[.74,.9],body:[[0,.3,-.02,.27],[0,.5,-.02,.25],[0,.7,0,.17]],
  limbs:[...two(q=>({a:[q*.16,.77,.03],m:[q*.34,.5,.17],b:[q*.52,.24,.3],r:.11,far:.72})),...two(q=>({a:[q*.17,.15,.1],m:[q*.25,.145,.4],b:[q*.33,.15,.71],r:.115,far:.62}))]}];
const TET=[[-.25,.12,-.14],[.25,.12,-.14],[0,.76,-.1],[0,.34,.26]].map(a=>V(...a)),CEN=TET.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(.25);
// 몸에 붙은 점을 네 점의 섞음으로 나타낸다
const TM=new THREE.Matrix4().set(TET[0].x,TET[1].x,TET[2].x,TET[3].x,TET[0].y,TET[1].y,TET[2].y,TET[3].y,TET[0].z,TET[1].z,TET[2].z,TET[3].z,1,1,1,1).invert();
const mixOf=p=>{const q=new THREE.Vector4(p.x,p.y,p.z,1).applyMatrix4(TM);return[[0,q.x],[1,q.y],[2,q.z],[3,q.w]]};
const arr=a=>V(...a),t1=V(0,0,0),t2=V(0,0,0),t3=V(0,0,0),t4=V(0,0,0),dq=new THREE.Quaternion(),up=V(0,1,0);
const where=(d,m,o)=>{o.set(0,0,0);for(const[i,w]of m)o.addScaledVector(d.p[i],w);return o};
const shove=(d,m,v,k=1)=>{for(const[i,w]of m)d.p[i].addScaledVector(v,w*k*d.w[i])};
const loose=(d,m)=>m.reduce((s,[i,w])=>s+w*w*d.w[i],0);
// 두 점 사이를 len 으로 맞춘다. 줄처럼 쓰면(rope) 멀어질 때만 당긴다
function tie(d,a,b,len,rope,k=1){where(d,a,t1);where(d,b,t2).sub(t1);const l=t2.length();if(l<1e-6||rope&&l<=len)return;const s=loose(d,a)+loose(d,b);t2.multiplyScalar((l-len)/l/s*k);shove(d,a,t2);shove(d,b,t2,-1)}
const dolls=[];
function build(n){const K=KIND[n],k=new Kit();K.kit(k);const g=k.geo(),P=g.attributes.position,N=P.count,si=new Uint16Array(N*4),sw=new Float32Array(N*4);
 const seg=(p,L)=>{const a=arr(L.a),d=arr(L.b).sub(a);return p.clone().sub(a).dot(d)/d.lengthSq()};
 const LS=K.limbs,p=V(0,0,0);
 // 뼈: 0 몸, 1 머리, 그다음 팔다리마다 둘씩. 어느 팔다리인지는 만들 때 적어 둔 것을 따른다
 const edge=[V(0,0,0),V(0,0,0),V(0,0,0)];let part=-1,next=0;const marks=k.parts||[];
 const weigh=(i,p)=>{const L=LS[part];if(!L){const h=sm(p.y+(p.z>.16?.05:0),...K.cut);si.set([0,1,0,0],i*4);sw.set([1-h,h,0,0],i*4);return}
  const t=seg(p,L),l=sm(t,-.1,L.wing?.2:.28),f=sm(t,.34,.66);si.set([0,2+part*2,3+part*2,0],i*4);sw.set([1-l,l*(1-f),l*f,0],i*4)};
 for(let i=0;i<N;i+=3){while(next<marks.length&&marks[next][0]<=i)part=marks[next++][1];for(let j=0;j<3;j++)edge[j].fromBufferAttribute(P,i+j);
  // 가느다란 털은 뿌리를 따라 통째로 움직여야 늘어나지 않는다
  const l=[0,1,2].map(j=>edge[j].distanceTo(edge[(j+1)%3])),q=l.indexOf(min(...l)),thin=max(...l)>l[q]*1.7;if(thin)p.lerpVectors(edge[q],edge[(q+1)%3],.5);for(let j=0;j<3;j++)weigh(i+j,thin?p:edge[j])}
 g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
 const m=new THREE.SkinnedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.castShadow=m.receiveShadow=true;
 const rest=[CEN,arr(K.neck),...LS.flatMap(L=>[arr(L.a),arr(L.m)])],bones=rest.map(r=>{const b=new THREE.Bone();b.position.copy(r);G.add(b);return b});G.add(m);G.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m.boundingSphere=new THREE.Sphere(V(0,1,0),3);
 // 알갱이: 0~3 몸통, 4 머리, 그다음 팔다리마다 가운데와 끝
 const r=[...TET,arr(K.head),...LS.flatMap(L=>[arr(L.m),arr(L.b)])],d={n,K,m,bones,rest,r,LS,p:r.map(a=>a.clone()),o:r.map(a=>a.clone()),w:r.map((_,i)=>i<4?1:i==4?1.3:2.2),q:new THREE.Quaternion(),c:CEN.clone(),seat:n?1:-1,sit:1,still:0,hold:null,air:false,trip:null,fp:V(0,0,0),fq:new THREE.Quaternion(),f:{x:0,z:0,yaw:0},t:n*2.4,wet:0,care:0};
 const one=i=>[[i,1]];d.neck=mixOf(rest[1]);d.nl=rest[1].distanceTo(r[4]);d.home=r.map((a,i)=>i<4?null:mixOf(a));
 // 튜브를 끼면 팔을 그 위에 올린다
 d.homeSwim=d.home.slice();LS.slice(0,2).forEach((L,j)=>K.arms.forEach(([x,y,z],i)=>d.homeSwim[5+j*2+i]=mixOf(V(L.a[0]<0?-x:x,y,z))));
 d.ring=makeRing(K.ring);
 d.joint=LS.map((L,j)=>({a:mixOf(arr(L.a)),m:5+j*2,b:6+j*2,l1:arr(L.a).distanceTo(arr(L.m)),l2:arr(L.m).distanceTo(arr(L.b)),far:L.far}));
 d.balls=[...K.body.map(([x,y,z,q])=>({m:mixOf(V(x,y,z)),r:q,body:true,bone:0})),{m:one(4),r:K.hr,bone:1,head:true},...LS.flatMap((L,j)=>[{m:one(5+j*2),r:L.r,bone:2+j*2},{m:one(6+j*2),r:L.r,bone:3+j*2}])];
 sitDown(d,d.seat);d.sit=1;frame(d,0);d.p.forEach((a,i)=>{seatSpot(d,d.r[i],a);d.o[i].copy(a)});dolls.push(d);for(let i=0;i<150;i++)step1(1/120);draw(d);return d}
// 몸이 있을 자리와 방향: 의자(-1, 1)나 수영장(2). 옮겨 가는 동안에는 포물선을 그린다
const SQ=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),LEAN*.8),fe=new THREE.Euler(0,0,0,'YXZ'),f1=V(0,0,0),f2=new THREE.Quaternion();
const seatSpot=(d,r,o)=>o.copy(r).applyQuaternion(d.fq).add(d.fp);
function frame(d,dt){if(!d.seat)return;d.t+=dt;
 if(d.seat==2){const f=d.f,T=d.t,calm=d.care>0?.25:1;d.care=max(0,d.care-dt);f.yaw+=(Math.sin(T*.33)*.45*calm-f.yaw)*min(1,dt*1.5);const x=f.x+Math.sin(T*.27)*.07,z=f.z+Math.sin(T*.41+d.n)*.07;
  f1.set(x,WY-.43+Math.sin(T*1.7)*.016,z);f2.setFromEuler(fe.set(-.1+Math.sin(T*1.3)*.035,f.yaw,Math.sin(T*1.05)*.045))}
 else{f1.set(d.seat*SX,SEAT+d.K.seat*.2+.02,-.1);f2.copy(SQ)}
 const q=d.trip;if(!q){d.fp.copy(f1);d.fq.copy(f2);return}
 q.t=min(1,q.t+dt/1.25);const u=max(0,q.t),e=u*u*(3-2*u);d.fp.lerpVectors(q.p,f1,e);d.fp.y+=1.15*4*u*(1-u);d.fq.slerpQuaternions(q.q,f2,e);
 if(q.t==1){d.trip=null;if(d.seat==2)plunge(d);else sound('puff')}}
const plunge=d=>{d.dip=true;splash(G.localToWorld(f1.copy(d.c)),70)};
function sitDown(d,s){d.seat=s;d.sit=.02;d.still=0;d.air=false;d.trip=null;d.dip=s!=2}
function travel(d,s,wait){const from=d.fp,rc=t1.copy(CEN).applyQuaternion(d.q);from.copy(d.c).sub(rc);d.fq.copy(d.q);sitDown(d,s);d.sit=1;d.dip=true;d.trip={t:-wait/1.25,p:from.clone(),q:d.q.clone()}}
/* ---------- 움직임 ---------- */
const H=1/120;
function bound(d,b,dt){where(d,b.m,t1);const r=b.r,fix=(x,y,z,l)=>{shove(d,b.m,t3.set(x*l,y*l,z*l),1/loose(d,b.m));
  // 닿은 곳은 덜 미끄러진다
  t3.set(0,0,0);for(const[i,w]of b.m)t3.addScaledVector(t4.subVectors(d.p[i],d.o[i]),w);t3.addScaledVector(t4.set(x,y,z),-t3.dot(t4));shove(d,b.m,t3,-.35/loose(d,b.m));where(d,b.m,t1)};
 const low=(wet(t1)?BED:TOP)+r*.85;if(t1.y<low&&!(d.seat==2&&b.body)){if(d.air&&b.body){d.air=false;sound('puff')}fix(0,1,0,low-t1.y)}
 if(d.seat&&b.body||d.seat==2)return;
 for(const q of PLANKS){const x=t1.x-q.c.x,Y=t1.y-q.c.y,Z=t1.z-q.c.z,y=Y*q.k+Z*q.s,z=-Y*q.s+Z*q.k,[a,e,f]=q.h;if(abs(x)>a+r||abs(y)>e+r||abs(z)>f+r)continue;
  let nx=x-clamp(x,-a,a),ny=y-clamp(y,-e,e),nz=z-clamp(z,-f,f),l=hypot(nx,ny,nz),push;if(l>1e-5){if(l>=r)continue;push=r-l;nx/=l;ny/=l;nz/=l}else{const c=[a-abs(x),e-abs(y),f-abs(z)],i=c.indexOf(min(...c));push=c[i]+r;nx=i==0?Math.sign(x)||1:0;ny=i==1?Math.sign(y)||1:0;nz=i==2?Math.sign(z)||1:0}
  fix(nx,ny*q.k-nz*q.s,ny*q.s+nz*q.k,min(push,.03))}}
// 몸통 네 점이 모양을 지키게 한다
function firm(d){const c=t1.set(0,0,0);for(let i=0;i<4;i++)c.addScaledVector(d.p[i],.25);
 for(let n=0;n<4;n++){const w=t2.set(0,0,0);let s=1e-6;for(let i=0;i<4;i++){t3.subVectors(TET[i],CEN).applyQuaternion(d.q);t4.subVectors(d.p[i],c);s+=t3.dot(t4);w.add(t3.cross(t4))}w.multiplyScalar(1/abs(s));const a=w.length();if(a<1e-7)break;d.q.premultiply(dq.setFromAxisAngle(w.divideScalar(a),min(a,.6))).normalize()}
 for(let i=0;i<4;i++)d.p[i].subVectors(TET[i],CEN).applyQuaternion(d.q).add(c);d.c.copy(c)}
function step1(dt){for(const d of dolls){if(d.still>.6)continue;frame(d,dt);const home=d.seat==2?d.homeSwim:d.home;const held=d.hold&&d.hold.on,drag=exp(-dt*(d.seat?4:held?1.5:.7));
  d.p.forEach((p,i)=>{t1.subVectors(p,d.o[i]).multiplyScalar(drag).clampLength(0,.09);d.o[i].copy(p);p.add(t1);p.y-=7*dt*dt});
  if(d.seat){d.sit=min(1,d.sit+dt*1.7);const k=.004+.1*d.sit*d.sit;for(let i=0;i<4;i++){seatSpot(d,TET[i],t1);
    // 의자보다 낮으면 먼저 위로 올라온다
    if(d.seat!=2&&d.sit<.5&&d.p[i].y<t1.y-.05)t1.z+=.35;d.p[i].lerp(t1,k)}}
  // 솜이 들어 있어 원래 모양으로 조금씩 돌아온다
  for(let i=4;i<d.p.length;i++){const k=(d.seat?i==4?.09:.035:i==4?.012:.006);where(d,home[i],t1);d.p[i].addScaledVector(t2.subVectors(t1,d.p[i]),k)}
  for(let n=0;n<(d.seat?4:6);n++){if(held){where(d,d.hold.m,t1);shove(d,d.hold.m,t2.subVectors(d.hold.to,t1),1/loose(d,d.hold.m))}
   tie(d,d.neck,[[4,1]],d.nl);tie(d,d.home[4],[[4,1]],d.nl*.85,true);
   for(const j of d.joint){tie(d,j.a,[[j.m,1]],j.l1);tie(d,[[j.m,1]],[[j.b,1]],j.l2);tie(d,home[j.m],[[j.m,1]],j.far*.62,true);tie(d,home[j.b],[[j.b,1]],j.far*1.25,true)}
   if(n%2)for(const b of d.balls)bound(d,b,dt);firm(d)}
  let v=0;d.p.forEach((p,i)=>v=max(v,p.distanceToSquared(d.o[i])));d.still=!held&&d.seat!=2&&!d.trip&&(!d.seat||d.sit==1)&&v<(dt*(d.seat?.06:.16))**2?d.still+dt:0}
 // 인형끼리는 푹신하게 밀어낸다
 if(dolls.length>1){const[a,b]=dolls;if(a.still<=.6||b.still<=.6)for(const x of a.balls)for(const y of b.balls){where(a,x.m,t1);where(b,y.m,t2).sub(t1);const l=t2.length(),r=(x.r+y.r)*.85;if(l>=r||l<1e-5)continue;t2.multiplyScalar((r-l)/l*.25);const A=a.seat&&x.body,B=b.seat&&y.body;if(!A){shove(a,x.m,t2,-1/loose(a,x.m));a.still=min(a.still,.3)}if(!B){shove(b,y.m,t2,1/loose(b,y.m));b.still=min(b.still,.3)}}}}
// 알갱이 자리에서 뼈의 방향을 구한다
const turn=(q,from,to,o)=>{t3.copy(from).applyQuaternion(q).normalize();return o.copy(dq.setFromUnitVectors(t3,t4.copy(to).normalize())).multiply(q)};
function draw(d){const[B,Hd,...L]=d.bones;B.position.copy(d.c);B.quaternion.copy(d.q);where(d,d.neck,Hd.position);turn(d.q,t1.subVectors(d.r[4],d.rest[1]),t2.subVectors(d.p[4],Hd.position),Hd.quaternion);
 d.joint.forEach((j,i)=>{const a=L[i*2],b=L[i*2+1];where(d,j.a,a.position);turn(d.q,t1.subVectors(d.r[j.m],d.rest[2+i*2]),t2.subVectors(d.p[j.m],a.position),a.quaternion);b.position.copy(d.p[j.m]);turn(a.quaternion,t1.subVectors(d.r[j.b],d.r[j.m]),t2.subVectors(d.p[j.b],d.p[j.m]),b.quaternion)})}
let left=0;
function step(dt){left=min(left+dt,.05);const n=Math.floor(left/H);left-=n*H;
 for(let i=0;i<n;i++){for(const d of dolls)if(d.hold&&d.hold.on)d.hold.to.addScaledVector(t1.subVectors(d.hold.want,d.hold.to).clampLength(0,.35),.16);step1(H)}
 if(n)for(const d of dolls)if(d.still<=.62){draw(d);if(d.seat==2&&!d.dip&&d.c.y<WY+.35)plunge(d)}
 bathe(dt)}

/* ---------- 손으로 들기 ---------- */
const ray=new THREE.Raycaster(),inv=new THREE.Matrix4(),aim=(x,y,cam)=>{ray.setFromCamera(t1.set(x/innerWidth*2-1,1-y/innerHeight*2,0),cam);inv.copy(G.matrixWorld).invert();return ray.ray.clone().applyMatrix4(inv)};
// 손가락 아래에 있는 인형과 잡힌 자리. 멀리서도 잡히도록 작게 보이면 넉넉히 본다
function pick(x,y,cam,all=dolls){const r=aim(x,y,cam);let best=null;const slack=24*2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(G.position)/innerHeight/size*.6;
 for(const d of all)if(!d.hold)for(const b of d.balls){where(d,b.m,t2);const s=r.closestPointToPoint(t2,V(0,0,0)),e=s.distanceTo(t2)-b.r;if(e>slack)continue;const z=r.origin.distanceTo(t2)-b.r+max(0,e)*20;if(!best||z<best.z)best={z,d,b,s:s.clone(),c:t2.clone()}}
 return best}
// 아직 움직이지 않았으면 들지 않고 기다린다
function grab(x,y,cam){const h=pick(x,y,cam);if(!h)return null;const{d,b}=h;let m=b.m;if(b.body){const p=h.s.sub(h.c).clampLength(0,b.r*.9).add(h.c).sub(d.c).applyQuaternion(d.q.clone().invert()).add(CEN);m=mixOf(p)}
 const to=where(d,m,V(0,0,0));return d.hold={d,m,on:false,to,want:to.clone(),off:null,x,y}}
function lift(h){h.on=true;h.d.seat=0;h.d.sit=0;h.d.still=0;h.z=max(h.to.z,.62);h.d.trip=null;h.bath=wet(h.d.c);sound('hold')}
function move(h,x,y,cam){if(h.bath){const q=facing(x,y,cam,h.d.c);if(!q)return;h.want.copy(q);h.want.y=clamp(q.y,WY+.2,2.2);keepIn(h.want);return}
 const r=aim(x,y,cam),f=abs(r.direction.z)>.35;const n=f?V(0,0,1):V(r.direction.x,0,r.direction.z).normalize(),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,f?V(0,0,h.z):h.to),q=r.intersectPlane(pl,V(0,0,0));if(!q)return;
 h.want.set(clamp(q.x,-1.2,1.2),clamp(q.y,.25,2.05),clamp(q.z,.2,MAT[2]-.35))}
function drop(h){const d=h.d;d.hold=null;if(!h.on)return;d.air=true;d.still=0;
 // 물 위에서 놓으면 그 자리에 풍덩 빠져 떠다닌다
 if(h.bath){const o=dolls.find(o=>o!==d),f=d.f;keepIn(f1.copy(d.c));f.x=f1.x;f.z=f1.z;if(o&&o.seat==2&&abs(f.x-o.f.x)<1.4){const g=f.x<o.f.x?-1:1;f.x=o.f.x+g*1.4;if(abs(f.x-PC.x)>2.1)f.x=o.f.x-g*1.4}sitDown(d,2);return}
 // 빈 의자 가까이에서 놓으면 앉고, 아니면 돗자리에 폭 떨어진다
 const s=d.c.x<0?-1:1;if(abs(d.c.x-s*SX)<.62&&d.c.y>.3&&!dolls.some(o=>o!==d&&o.seat==s)){sitDown(d,s);setTimeout(()=>d.seat==s&&!d.hold&&sound('puff'),420)}}
// 모두 의자로, 또는 모두 수영장으로 폴짝 옮겨 간다
function seatAll(){let i=0;for(const d of dolls){if(d.hold)d.hold=null;if(d.seat&&d.seat!=2)continue;const s=d.n?1:-1;travel(d,dolls.some(o=>o!==d&&o.seat==s)?-s:s,.25*i++)}}
function swim(){dolls.forEach((d,i)=>{if(d.hold)d.hold=null;if(d.seat==2)return;d.f.x=PC.x+(i?.74:-.74);d.f.z=PC.z+2.1/size;travel(d,2,.3*i)})}
function poke(h){h.d.hold=null;const d=h.d;d.still=0;d.o[4].y-=.035;d.o[4].x+=(Math.random()<.5?-1:1)*.02;for(const j of d.joint)d.o[j.b].y-=.02;sound('puff')}

/* ---------- 머리 감기: 거품과 샤워기 ---------- */
const keepIn=p=>{p.x=clamp(p.x,PC.x-2,PC.x+2);p.z=clamp(p.z,PC.z+.75,PC.z+1.7);return p};
// 화면을 마주 보는 세로 면에서 손가락이 가리키는 곳
const facing=(x,y,cam,c)=>{const r=aim(x,y,cam);return r.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(V(r.direction.x,0,r.direction.z).normalize(),c),V(0,0,0))};
const many=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;G.add(o);return o},gm=new THREE.Matrix4(),gq=new THREE.Quaternion(),gs=V(1,1,1),gp=V(0,0,0);
const FN=150,foams=[],airs=[],foamM=many(new THREE.SphereGeometry(1,12,9),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.45,emissive:'#dfeaf2',emissiveIntensity:.28}),FN*5);foamM.receiveShadow=true;
const airM=many(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({color:'#f2fbff',roughness:.05,transparent:true,opacity:.42,emissive:'#bfe4f5',emissiveIntensity:.3,depthWrite:false}),70);
const SN=150,rainM=many(new THREE.SphereGeometry(1,6,5),new THREE.MeshStandardMaterial({color:'#e4f8ff',roughness:.1,emissive:'#8fd2ee',emissiveIntensity:.5,transparent:true,opacity:.8}),SN);
const wand=new THREE.Group();wand.visible=false;G.add(wand);{const w=std('#f7f7f4',.35),b=std('#5fb8e0',.4);put(new THREE.CylinderGeometry(.1,.17,.07,32),w,0,.035,0,0,wand);put(new THREE.CylinderGeometry(.155,.155,.015,32),b,0,-.004,0,0,wand);const h=put(new THREE.CylinderGeometry(.034,.042,.5,16),w,.2,.17,0,0,wand);h.rotation.z=-1.05;put(new THREE.SphereGeometry(.042,14,10),b,.417,.294,0,0,wand)}
function makeRing([a,b,c]){const g=new THREE.Group(),A=std(c,.35),W=std('#fbfaf5',.35);for(let i=0;i<8;i++)put(new THREE.TorusGeometry(1,.3,14,8,Math.PI/4),i%2?W:A,0,0,0,0,g).rotation.set(-Math.PI/2,0,i*Math.PI/4);g.userData.s=[a,(a+b)/2*.95,b];g.visible=false;g.k=0;G.add(g);return g}
let rain=null,clean=0,popT=0;
// 함께 씻길 수 있는 오리. 인형처럼 뼈 하나와 공 하나로 본다
const toys=[],wash=()=>[...dolls,...toys],headOf=d=>d.toy?d.p[0]:d.p[4];
function addToy(m){const k=m.scale.x/size,t={toy:true,m,at:V(0,.03,.05),p:[V(0,0,0)],bones:[{position:V(0,0,0),quaternion:new THREE.Quaternion()}],K:{hs:[.57*k,.64*k,.58*k]},seat:2,care:0};t.balls=[{m:[[0,1]],r:.6*k,bone:0,head:true}];toys.push(t);return t}
function follow(t){const b=t.bones[0];G.worldToLocal(b.position.copy(t.at).applyQuaternion(t.m.quaternion).multiplyScalar(t.m.scale.x).add(t.m.position));b.quaternion.copy(G.quaternion).invert().multiply(t.m.quaternion);t.p[0].copy(b.position)}
const amount=d=>foams.reduce((s,f)=>s+(!d||f.d===d?f.to:0),0)/5.2;
function press(tool,x,y,cam){if(tool=='hold')return grab(x,y,cam);if(tool=='foam'){if(!pick(x,y,cam,wash()))return null;const h={tool,x,y,last:null,go:0};slide(h,x,y,cam);return h}
 if(rain)return null;const h=rain={tool,at:V(0,0,0),to:null};slide(h,x,y,cam);h.at.copy(h.to);return h}
function slide(h,x,y,cam){if(h.tool=='shower'){let c=null;for(const d of wash())if(d.seat==2){const o=headOf(d),q=facing(x,y,cam,o);if(!q)continue;const e=q.distanceTo(o)+(d.toy&&!foams.some(f=>f.d===d)?.3:0);if(!c||e<c.e)c={e,q}}if(c){h.to=c.q;h.to.y=clamp(c.q.y+.42,WY+.75,2.35)}else if(!h.to)h.to=V(PC.x,1.2,PC.z+1);return}
 const g=pick(x,y,cam,wash());if(!g){h.last=null;return}const{d,b}=g,r=aim(x,y,cam),c=g.c,e=g.s.distanceTo(c),p=g.s.clone().addScaledVector(r.direction,-Math.sqrt(max(0,b.r*b.r-e*e)));
 const go=h.last&&h.who===d?min(.3,p.distanceTo(h.last)):.02;h.sum=(h.sum||0)+go;if(h.last)h.go+=go;
 // 문지르는 손을 따라 머리가 흔들린다
 if(h.last&&h.who===d){t1.subVectors(p,h.last).clampLength(0,.1);if(d.toy)d.rub=(d.rub||0)+t1.x*1.6;else d.p[4].addScaledVector(t1,b.head?.09:.03)}
 h.last=p;h.who=d;d.care=3;while(h.sum>.03){h.sum-=.03;lather(d,b,p,c)}}
function lather(d,b,p,c){clean=0;const B=d.bones[b.bone];gq.copy(B.quaternion).invert();
 const mine=foams.filter(f=>f.d===d);for(const f of mine)if(f.b===b&&f.to<.1&&Math.random()<.16)f.to=min(.1,f.to*1.14);
 for(let i=0;i<2&&mine.length+i<FN;i++){const v=V(p.x-c.x,p.y-c.y,p.z-c.z).normalize().add(V(Math.random()-.5,Math.random()-.35,Math.random()-.5).multiplyScalar(1.05)).normalize().applyQuaternion(gq);
  // 눈과 코에는 거품이 묻지 않게 위로 올린다
  if(b.head&&v.z>.25&&v.y<.62&&abs(v.x)<.8){v.y=.62+Math.random()*.3;v.normalize()}
  const o=b.head?V(v.x*d.K.hs[0],v.y*d.K.hs[1],v.z*d.K.hs[2]):v.multiplyScalar(b.r+.055);
  // 뼈의 자리에서 공 가운데까지
  o.add(t2.subVectors(c,B.position).applyQuaternion(gq));foams.push({d,b,o,s:.004,to:.032+Math.random()*.045,f:Math.random()*6})}
 if(Math.random()<.35&&airs.length<50)airs.push({p:p.clone(),s:.012+Math.random()*.03,t:0,f:Math.random()*6,l:1.6+Math.random()*1.6});
 if(performance.now()-popT>85){popT=performance.now();sound('bubble')}}
// 오리를 문지르지 않고 톡 눌렀으면 그 오리를 돌려준다
function release(h){if(h===rain)rain=null;return h.tool=='foam'&&h.who&&h.who.toy&&h.go<.06?h.who:null}
function bathe(dt){clean=max(0,clean-dt);for(const t of toys){follow(t);t.care=max(0,t.care-dt);t.rub=(t.rub||0)*exp(-dt*7)}
 for(const d of dolls){const r=d.ring,on=d.seat==2&&!d.hold?1:0;r.k+=(on-r.k)*min(1,dt*(on?5:9));r.visible=r.k>.03;if(r.visible){r.position.set(0,.43,0).sub(CEN).applyQuaternion(d.q).add(d.c);r.quaternion.copy(d.q);r.scale.set(...r.userData.s).multiplyScalar(r.k)}
  d.wet=clamp(d.wet+dt*(d.seat==2?.5:-.06),0,1);d.m.material.color.setRGB(1-d.wet*.2,1-d.wet*.17,1-d.wet*.13)}
 const had=foams.length;if(rain&&had<16)for(const f of foams)f.to-=dt*.12;
 if(rain){rain.at.lerp(rain.to,1-exp(-dt*16));for(const f of foams){blob(f);if(hypot(gp.x-rain.at.x,gp.z-rain.at.z)<.31&&gp.y<rain.at.y+.1){f.to-=dt*(.05+.11*((f.f*7)%1));f.o.y-=dt*.03;f.d.care=3}}
  for(const d of dolls)if(hypot(d.p[4].x-rain.at.x,d.p[4].z-rain.at.z)<.35)d.p[4].y-=dt*.02}
 wand.visible=!!rain;let n=0;if(rain){wand.position.copy(rain.at);wand.rotation.y=-G.rotation.y*0;const T=performance.now()/1000,all=wash();
  for(let i=0;i<SN;i++){const a=i*2.39996,u=Math.sqrt((i+.5)/SN),t=(T*(2.1+(i*.37%1)*.5)+i*.618)%1,w=.145*u*(1+t*.55),x=rain.at.x+Math.cos(a)*w,z=rain.at.z+Math.sin(a)*w;let low=WY;
   for(const d of all){const[hx,hy,hz]=d.K.hs,o=headOf(d),q=((x-o.x)/hx)**2+((z-o.z)/hz)**2;if(q<1&&o.y<rain.at.y)low=max(low,o.y+hy*Math.sqrt(1-q))}
   const y=rain.at.y-t*max(.05,rain.at.y-WY);if(y<low)continue;rainM.setMatrixAt(n++,gm.compose(gp.set(x,y,z),gq.identity(),gs.set(.0075,.055,.0075)))}}
 rainM.count=n;rainM.instanceMatrix.needsUpdate=true;
 n=0;for(let i=foams.length;i--;){const f=foams[i];if(f.d.seat!=2&&!f.d.hold)f.to-=dt*.03;f.s+=(f.to-f.s)*min(1,dt*9);if(f.to<=.006){foams.splice(i,1);continue}blob(f);const s=f.s*(1+.06*Math.sin(performance.now()/260+f.f));foamM.setMatrixAt(n++,gm.compose(gp,gq.identity(),gs.set(s,s,s)))}foamM.count=n;foamM.instanceMatrix.needsUpdate=true;
 if(had>0&&!foams.length&&rain){clean=5;sound('count');for(const d of dolls)if(d.seat==2)for(let i=0;i<9;i++)airs.push({p:d.p[4].clone().add(V((Math.random()-.5)*.7,Math.random()*.4,(Math.random()-.5)*.5)),s:.02+Math.random()*.035,t:0,f:Math.random()*6,l:2+Math.random()*1.5})}
 n=0;for(let i=airs.length;i--;){const a=airs[i];a.t+=dt;if(a.t>a.l){airs.splice(i,1);continue}a.p.y+=dt*(.12+a.s*3);a.p.x+=Math.sin(a.t*2.3+a.f)*dt*.07;const s=a.s*min(1,a.t*6);if(n<70)airM.setMatrixAt(n++,gm.compose(a.p,gq.identity(),gs.set(s,s,s)))}airM.count=n;airM.instanceMatrix.needsUpdate=true}
const blob=f=>{const B=f.d.bones[f.b.bone];return gp.copy(f.o).applyQuaternion(B.quaternion).add(B.position)};
return{G,dolls,toys,addToy,build,step,press,slide,release,lift,move,drop,poke,seatAll,swim,get foam(){return amount()},get foams(){return foams},get clean(){return clean},get raining(){return!!rain},get bathing(){return dolls.some(d=>d.seat==2)},get away(){return dolls.some(d=>!d.seat&&!d.hold)}}}
