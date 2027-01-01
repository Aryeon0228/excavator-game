// 네모난 큰 수영장. 타일 바닥에 물이 가득 차 있고, 안쪽에는 레인 줄이 하나 떠 있다
// at: 가운데, hx·hz: 물의 반너비와 반길이, y: 물 높이, deck: 마루 높이, edge: 마루 끝 [서, 동, 북, 남]
function makeBigPool(scene,{x:X,z:Z,hx,hz,y:WY,deck,edge},{ducks,quack,splash,time}){
const G=new THREE.Group();G.position.set(X,0,Z);scene.add(G);const{sin,cos,hypot,min,max,atan2,PI}=Math,BED=.1,ROPE=-3.3;
const std=(c,r=.6,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}),add=(g,m,x,y,z,s=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=s;o.receiveShadow=true;G.add(o);return o};
// 타일 무늬: 한 장이 가로세로 2m
const tiles=(n,base,line,mix,w)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),s=256/n;x.fillStyle=line;x.fillRect(0,0,256,256);for(let j=0;j<n;j++)for(let i=0;i<n;i++){x.fillStyle=base;x.fillRect(i*s+w/2,j*s+w/2,s-w,s-w);x.fillStyle=mix;x.globalAlpha=((i*7+j*13+i*j*3)%5)/5;x.fillRect(i*s+w/2,j*s+w/2,s-w,s-w);x.globalAlpha=1}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// 무늬 크기를 실제 길이에 맞춘 판
const slab=(w,h,d,m,x,y,z,u=2,s=true)=>{const g=new THREE.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv;for(let i=0;i<p.count;i++){const a=p.getX(i)+x,b=p.getY(i)+y,c=p.getZ(i)+z;if(Math.abs(n.getY(i))>.5)t.setXY(i,a/u,c/u);else if(Math.abs(n.getX(i))>.5)t.setXY(i,c/u,b/u);else t.setXY(i,a/u,b/u)}return add(g,m,x,y,z,s)};
const floor=std('#ffffff',.5,{map:tiles(8,'#bfe6ee','#e9f7f8','#9fd6e4',3)}),side=std('#ffffff',.5,{map:tiles(8,'#9bd3e3','#e9f7f8','#7cc3d9',3)}),stone=std('#ffffff',.9,{map:tiles(2,'#e9dfcb','#cfc3ab','#dfd2b9',3)}),cope=std('#f7f4ec',.6),navy=std('#3f86b4',.5),skirt=std('#d8ccb4',.9),chrome=std('#e3e8ea',.22,{metalness:.55});
const[w,e,n,s]=edge,c=.42;
slab(hx*2+.2,.1,hz*2+.2,floor,0,BED-.05,0,2,false);
// 바닥의 레인 표시
for(const z of[(ROPE-hz)/2]){slab(hx*2-3,.012,.26,navy,0,BED+.006,z,2,false);for(const q of[-1,1])slab(.26,.012,1.1,navy,q*(hx-1.5),BED+.007,z,2,false)}
// 마루 네 쪽과 물가의 둥근 흰 테
const H=deck-.1;for(const[x0,x1,z0,z1]of[[-w,e,-n,-hz-c],[-w,e,hz+c,s],[-w,-hx-c,-hz-c,hz+c],[hx+c,e,-hz-c,hz+c]]){const a=(x0+x1)/2,b=(z0+z1)/2;slab(x1-x0,H,z1-z0,stone,a,H/2+.1-.1,b);}
for(const q of[-1,1]){slab(hx*2+c*2,deck,c,cope,0,deck/2,q*(hz+c/2));slab(c,deck,hz*2,cope,q*(hx+c/2),deck/2,0);
 // 물가를 따라 도는 파란 타일 띠와 물속 벽
 slab(hx*2,deck-.1,.03,side,0,(deck-.1)/2+.02,q*(hz-.005),2,false);slab(.03,deck-.1,hz*2,side,q*(hx-.005),(deck-.1)/2+.02,0,2,false);
 slab(hx*2,.1,.05,navy,0,deck-.13,q*(hz-.012),2,false);slab(.05,.1,hz*2,navy,q*(hx-.012),deck-.13,0,2,false);
 const r=new THREE.CylinderGeometry(.07,.07,hx*2+.14,12).rotateZ(PI/2);add(r,cope,0,deck-.03,q*hz);add(new THREE.CylinderGeometry(.07,.07,hz*2+.14,12).rotateX(PI/2),cope,q*hx,deck-.03,0)}
// 흙에 닿는 아랫단
slab(w+e+.3,.3,n+s+.3,skirt,(e-w)/2,-.02,(s-n)/2);
// 마루로 올라오는 계단
for(let i=0;i<3;i++)slab(2.6,deck*(3-i)/4,.5,cope,-w+2.4,deck*(3-i)/8,s+.25+i*.5);
// 물에서 나오는 사다리
{const P=(a)=>new THREE.CatmullRomCurve3(a.map(q=>new THREE.Vector3(...q)));for(const q of[-.34,.34])add(new THREE.TubeGeometry(P([[hx-.16,.3,q],[hx-.16,deck+.1,q],[hx-.1,deck+.72,q],[hx+.22,deck+.86,q],[hx+.58,deck+.66,q],[hx+.64,deck,q]]),40,.045,10),chrome,0,0,.4);
 for(const y of[.45,.8,1.12])add(new THREE.BoxGeometry(.16,.05,.68),chrome,hx-.16,y,.4)}
// 레인 줄: 물결을 따라 오르내리는 둥근 부표
const N=Math.floor(hx*2/.3),buoy=new THREE.InstancedMesh(new THREE.CylinderGeometry(.115,.115,.24,14).rotateZ(PI/2),std('#ffffff',.45),N),bm=new THREE.Object3D();buoy.castShadow=true;buoy.frustumCulled=false;G.add(buoy);{const a=new THREE.Color('#e8705a'),b=new THREE.Color('#fbfaf5');for(let i=0;i<N;i++)buoy.setColorAt(i,(i>>2)%2?b:a)}
// 물: 얇은 빛 그물이 천천히 움직인다
const uT={value:0},wm=new THREE.MeshStandardMaterial({color:'#1597d4',roughness:.22,transparent:true,opacity:.5});
wm.onBeforeCompile=q=>{q.uniforms.uT=uT;q.vertexShader='varying vec2 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xz;');
 q.fragmentShader=`varying vec2 vP;uniform float uT;
float net(vec2 p,float t){float a=sin(p.x*1.15+sin(p.y*1.3+t)*1.25+t*.6),b=sin(p.y*1.7-p.x*.55+sin(p.x*1.05-t*.8)*1.2);return pow(1.-abs(a+b)*.5,9.);}
`+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float ca=net(vP,uT*.8)*.75+net(vP.yx*1.45+3.,uT*.65)*.4;diffuseColor.rgb+=ca*.5;diffuseColor.a+=ca*.14;
 vec2 ed=vec2(${hx.toFixed(2)},${hz.toFixed(2)})-abs(vP);diffuseColor.rgb=mix(vec3(.9),diffuseColor.rgb,smoothstep(0.,.16,min(ed.x,ed.y))*.6+.4);`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(normal+vec3(sin(vP.x*2.1+uT*1.1)+sin(vP.y*3.3-uT*1.4+vP.x),0.,cos(vP.y*2.4+uT)+sin(vP.x*2.9-vP.y+uT*1.2))*.035);`)};
add(new THREE.PlaneGeometry(hx*2,hz*2).rotateX(-PI/2),wm,0,WY,0,false);
/* ---------- 함께 노는 오리 ---------- */
// 인형 뒤쪽 넓은 곳을 길쭉하게 돌고, 인형이 다가오면 비켜 간다
const A=5.9,B=1.25,CZ=-.95;ducks.forEach((d,i)=>{d.a=i*PI*2/3+.5;d.v=0;d.w=.2;d.px=d.pz=0;d.yaw=0;d.h=WY+d.sit;d.m.scale.setScalar(d.off)});
function step(dt,who){uT.value+=dt;const T=uT.value;
 for(let i=0;i<N;i++){const x=(i+.5)*hx*2/N-hx;bm.position.set(x,WY+.02+sin(x*1.3+T*1.5)*.025,ROPE+sin(x*.5+T*.6)*.05);bm.rotation.z=cos(x*1.3+T*1.5)*.03;bm.updateMatrix();buoy.setMatrixAt(i,bm.matrix)}buoy.instanceMatrix.needsUpdate=true;
 ducks.forEach((d,i)=>{const slow=d.slow=(d.slow??1)+((d.toy&&d.toy.care>0?0:1)-(d.slow??1))*min(1,dt*2.5),sp=slow*1.05/hypot(A*cos(d.a),B*sin(d.a));d.a+=min(.42*slow,sp)*dt*(.9+.1*sin(T*.4+i*2));let tx=0,tz=0;
  for(const q of who){const dx=A*sin(d.a)+d.px-(q.x-X),dz=CZ+B*cos(d.a)+d.pz-(q.z-Z),l=hypot(dx,dz)||1,f=max(0,2.3-l);tx+=dx/l*f*1.3;tz+=dz/l*f*1.3}
  d.px+=(tx-d.px*.8)*min(1,dt*1.6);d.pz+=(tz-d.pz*.8)*min(1,dt*1.6);
  const p=d.m.position,ox=p.x,oz=p.z;p.x=X+max(-hx+.9,min(hx-.9,A*sin(d.a)+d.px));p.z=Z+max(ROPE+.85,min(hz-.9,CZ+B*cos(d.a)+d.pz));
  const go=atan2(p.x-ox,p.z-oz);if(hypot(p.x-ox,p.z-oz)>dt*.1)d.yaw+=atan2(sin(go-d.yaw),cos(go-d.yaw))*min(1,dt*2.6);
  // 누르면 폴짝 뛰었다가 첨벙 내려온다
  const t=T*2.1+i*2,low=WY+d.sit;if(d.fly){d.v-=9.8*dt;d.h+=d.v*dt;if(d.h<=low&&d.v<0){d.fly=false;splash(p.x,p.z,45)}}else{d.v+=((low+sin(t)*.035-d.h)*34-d.v*4.2)*dt;d.h+=d.v*dt}
  p.y=d.h;d.m.rotation.set(sin(t*.9)*.05-max(-1,min(1,d.v*.3))*.3,d.yaw,sin(t*1.3)*.06-max(-.3,min(.3,(d.toy&&d.toy.rub||0)*cos(d.yaw))),'YXZ');
  const u=(T*.55+i*.37)%1;d.wake.visible=!d.fly;d.wake.position.set(p.x,WY+.02,p.z);d.wake.scale.setScalar(.6+u*.55);d.wake.material.opacity=(1-u)*.5})}
const ray=new THREE.Raycaster(),q1=new THREE.Vector3(),q2=new THREE.Vector3();
function tap(x,y,cam){ray.setFromCamera(q1.set(x/innerWidth*2-1,1-y/innerHeight*2,0),cam);let b=null;for(const d of ducks){q1.copy(d.m.position);q1.y+=.35;const l=ray.ray.closestPointToPoint(q1,q2).distanceTo(q1),z=q2.distanceTo(cam.position);if(l<.95&&(!b||z<b.z))b={d,z}}if(!b)return false;jump(b.d);return true}
function jump(d){const b={d};if(!b.d.fly){b.d.fly=true;b.d.v=4.2;splash(b.d.m.position.x,b.d.m.position.z,16)}quack()}
return{G,ducks,step,tap,jump}}
