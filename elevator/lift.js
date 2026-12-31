// 유리 엘리베이터. 좌표: 건물은 -z 쪽, 도시는 +x와 +z 쪽, 위 +y. 단위는 미터.
{
const $=id=>document.getElementById(id);
const icon=n=>`<svg class="i" viewBox="0 -960 960 960" aria-hidden="true"><path d="${ICONS[n]||''}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const {PI,sin,cos,abs,min,max,hypot,sqrt,sign,floor,tan,atan}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),D2R=PI/180;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

/* ---------- 설정 ---------- */
const opt={speed:1,vol:60,talk:true,music:true,mute:false,time:0};
try{Object.assign(opt,JSON.parse(localStorage.getItem('elevator')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('elevator',JSON.stringify(opt))}catch{}};

/* ---------- 장면과 하늘 ---------- */
let gl;
try{gl=new THREE.WebGLRenderer({canvas:$('c'),antialias:true})}
catch(e){document.body.innerHTML='<p id="fail">3D 화면을 열지 못했습니다. 브라우저를 최신 버전으로 업데이트한 뒤 다시 열어 주세요.</p>';throw e}
gl.setPixelRatio(min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.05,1200);
const TIMES=[
 {name:'낮',icon:'light_mode',top:'#3b8dce',hor:'#d9eef3',fog:'#cfe5ec',sun:'#fff3da',si:2.5,hi:1.7,lit:0,dim:1},
 {name:'노을',icon:'wb_twilight',top:'#5464a8',hor:'#ffbe8c',fog:'#e6b89c',sun:'#ffab6b',si:1.9,hi:1.05,lit:.75,dim:.85},
 {name:'밤',icon:'dark_mode',top:'#060b24',hor:'#22305f',fog:'#1a2549',sun:'#91a8e6',si:.55,hi:.6,lit:1.25,dim:.5}];
const now={top:new THREE.Color(TIMES[opt.time].top),hor:new THREE.Color(TIMES[opt.time].hor),si:0,hi:0,lit:TIMES[opt.time].lit,dim:TIMES[opt.time].dim};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:now.top},b:{value:now.hor}},
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,pow(clamp(h*1.5,0.,1.),.6)),1.);\n#include <colorspace_fragment>\n}'}));sky.renderOrder=-2;scene.add(sky);
scene.fog=new THREE.Fog(TIMES[opt.time].fog,140,700);
const hemi=new THREE.HemisphereLight('#eef6ff','#b5ac98',1.6),sun=new THREE.DirectionalLight('#fff3da',2.4);sun.position.set(-70,90,-45);scene.add(hemi,sun);
const city=new THREE.Group(),sea=new THREE.Group();scene.add(city,sea);
const lam=o=>new THREE.MeshLambertMaterial(o);
const stars=(()=>{const p=[];for(let i=0;i<500;i++){const a=rnd()*2*PI,h=rnd()*.95+.05,r=sqrt(1-h*h);p.push(cos(a)*r*800,h*800,sin(a)*r*800)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:'#fff',size:2.4,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));m.renderOrder=-1;city.add(m);return m})();
const disc=new THREE.Mesh(new THREE.SphereGeometry(26,24,16),new THREE.MeshBasicMaterial({color:'#fff6d8',fog:false}));disc.position.set(520,330,480);city.add(disc);

/* ---------- 도시 ---------- */
const H=4,LOW=3,yOf=f=>(f-LOW)*H,N=FLOORS.length,TOP=N-1;
const HOLE=2.1;   // 땅에 뚫린 승강로 반지름
const holed=(r,R=HOLE)=>{const s=new THREE.Shape().absarc(0,0,r,0,2*PI),h=new THREE.Path().absarc(0,0,R,0,2*PI,true);s.holes.push(h);return new THREE.ShapeGeometry(s,48)};
{const g=new THREE.Mesh(holed(1000).rotateX(-PI/2),lam({color:'#a9b79a'}));city.add(g)}
// 도로는 44미터 간격. 가운데 칸에 우리 건물이 있다
const CX=i=>-8+44*i,CZ=j=>-6+44*j,RIVER=[4,5];
const inRiver=j=>j==4;
{const road=new Kit(),flat=(x,z,w,d,c,y)=>road.box(x,y,z,w,.02,d,c);
 for(let i=-12;i<=12;i++){flat(CX(i)+22,0,9,1090,'#6e757b',.03);flat(0,CZ(i)+22,1090,9,'#6e757b',.03);for(let q=-27;q<27;q++){flat(CX(i)+22,q*20+4,.3,5,'#eef0ea',.06);flat(q*20+4,CZ(i)+22,5,.3,'#eef0ea',.06)}}
 flat(0,CZ(4),1090,34.6,'#5aa7cf',.05);
 // 앞쪽 공원 세 칸
 for(const[i,j]of[[1,0],[0,1],[1,1],[2,1]])flat(CX(i),CZ(j),35,35,'#86bd6d',.05);
 flat(-8,-6,35,35,'#d9cfb9',.02);
 const m=new THREE.Mesh(road.geo(),lam({vertexColors:true}));city.add(m)}
// 창문 무늬. 한 칸이 가로 3미터, 세로 3.2미터이고 8칸씩 되풀이된다
const win=lit=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,512,512);
 let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let y=0;y<8;y++)for(let x=0;x<8;x++){const on=r()<.55,k=r();g.fillStyle=lit?(on?(k<.75?'#ffd98a':'#cfe6ff'):'#0a0d14'):(k<.3?'#7fa9bf':k<.7?'#6f9ab2':'#94bccd');g.fillRect(x*64+12,y*64+12,40,38)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const wallMat=lam({vertexColors:true,map:win(0),emissiveMap:win(1),emissive:'#fff',emissiveIntensity:0});
const towers=(()=>{const P=[],Nn=[],U=[],C=[],I=[];const k=new THREE.Color();return{
 add(x,z,w,h,d,c,y0=0){k.set(c);const X=w/2,Z=d/2,nx=max(2,Math.round(w/3))/8,nz=max(2,Math.round(d/3))/8,ny=max(1,Math.round(h/3.2))/8;
  for(const[a,b,n,u]of[[[-X,Z],[X,Z],[0,0,1],nx],[[X,Z],[X,-Z],[1,0,0],nz],[[X,-Z],[-X,-Z],[0,0,-1],nx],[[-X,-Z],[-X,Z],[-1,0,0],nz]]){const i=P.length/3;P.push(x+a[0],y0,z+a[1],x+b[0],y0,z+b[1],x+b[0],y0+h,z+b[1],x+a[0],y0+h,z+a[1]);for(let q=0;q<4;q++){Nn.push(...n);C.push(k.r,k.g,k.b)}const o=floor(abs(x*3+z*7))%8/8;U.push(o,o,o+u,o,o+u,o+ny,o,o+ny);I.push(i,i+1,i+2,i,i+2,i+3)}
  const i=P.length/3;P.push(x-X,y0+h,z+Z,x+X,y0+h,z+Z,x+X,y0+h,z-Z,x-X,y0+h,z-Z);for(let q=0;q<4;q++){Nn.push(0,1,0);C.push(k.r*.9,k.g*.9,k.b*.9);U.push(.005,.005)}I.push(i,i+1,i+2,i,i+2,i+3)},
 mesh(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return new THREE.Mesh(g,wallMat)}}})();
const WALLS=['#f1e8d8','#e2cdb4','#d9dfe2','#c9d6dc','#e8c3a8','#f0dcae','#cdd8c4','#dcc9cf','#f6f2ea'];
const greens=[];
for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++){if((i==0&&j==0)||inRiver(j)||hypot(i,j)>11.4)continue;const park=(i==1&&(j==0||j==1))||(i==0&&j==1)||(i==2&&j==1),x=CX(i),z=CZ(j),far=hypot(x,z);
 if(park){for(let q=0;q<16;q++){const a=q/16*4,s=a%1*30-15,e=floor(a);greens.push([x+[s,15,-s,-15][e],z+[-15,s,15,-s][e],.8+rnd()*.7])}continue}
 if(rnd()<.08){for(let q=0;q<9;q++)greens.push([x+rnd()*30-15,z+rnd()*30-15,.9+rnd()*.8]);continue}
 const n=rnd()<.45?1:rnd()<.6?2:4,top=min(120,9+far*.24);for(let q=0;q<n;q++){const w=n==1?20+rnd()*9:n==2?13:12+rnd()*3,d=n==4?w:18+rnd()*10,h=max(7,top*(.25+rnd()*.8)),c=WALLS[floor(rnd()*WALLS.length)],px=x+(n==1?0:(q%2?8.5:-8.5)),pz=z+(n==4?(q<2?-8.5:8.5):0);
  towers.add(px,pz,w,h,d,c);if(h>30&&rnd()<.5)towers.add(px,pz,w*.6,h*.2,d*.6,c,h);if(rnd()<.35)greens.push([px+w/2+1.5,pz+d/2+1,.8])}}
// 우리 건물의 왼쪽 몸통과 뒤쪽
towers.add(-13.1,-9,13,TOP*H-LOW*H,14.6,'#f3ead9');towers.add(-2,-13.3,9.2,TOP*H-LOW*H-.3,6.2,'#f3ead9');
city.add(towers.mesh());
{const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.3,2,6),lam({color:'#87664a'}),greens.length),leaf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.9,1),lam({color:'#fff'}),greens.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();
 greens.forEach(([x,z,s],i)=>{trunk.setMatrixAt(i,m.compose(V(x,s,z),q,V(s,s,s)));leaf.setMatrixAt(i,m.compose(V(x,3.3*s,z),q,V(s,s*1.15,s)));leaf.setColorAt(i,c.set(['#5ea552','#74b65c','#4d9650'][i%3]))});city.add(trunk,leaf)}
// 산
{const g=new Kit();for(let i=0;i<22;i++){const a=i/22*2*PI,r=560+rnd()*90,h=60+rnd()*90;g.add(new THREE.ConeGeometry(110+rnd()*50,h,7),['#7fa08c','#8aa99a','#759a86'][i%3],cos(a)*r,h/2-6,sin(a)*r)}city.add(new THREE.Mesh(g.geo(),lam({vertexColors:true})))}
// 공원 연못의 커다란 노란 오리
const pond=[CX(1),CZ(1)],bigDuck=(()=>{const k=new Kit().cyl(0,0,0,12,.12,'#5ab4db',12,40);const w=k.mesh();w.position.set(pond[0],.05,pond[1]);city.add(w);const d=duckKit(new Kit(),0,-.6,0,6).mesh();d.position.set(pond[0],0,pond[1]);city.add(d);return d})();
// 대관람차
const wheel=(()=>{const g=new THREE.Group(),R=19,k=new Kit();k.tor(0,0,-1.2,R,.35,'#fff').tor(0,0,1.2,R,.35,'#fff').tor(0,0,0,R*.5,.2,'#f29a38');for(let i=0;i<8;i++)k.add(Kit.B,'#fff',0,0,0,0,[.22,R*2,.22],0,i*PI/8);k.add(new THREE.CylinderGeometry(1.6,1.6,4,20),'#e4574f',0,0,0,0,[1,1,1],PI/2);g.add(k.mesh());
 const legs=new Kit();for(const z of[-3,3])for(const q of[-1,1])legs.add(Kit.B,'#4a98d8',q*5,-11.5,z,0,[.9,25,.9],0,q*.42);const l=legs.mesh();const at=V(CX(2),23.5,CZ(1));g.position.copy(at);l.position.copy(at);g.rotation.y=l.rotation.y=.9;city.add(g,l);
 const cabs=[];for(let i=0;i<16;i++){const c=new Kit().box(0,-2.4,0,2.2,1.1,2,HUES[i%7]).box(0,-1.3,0,2,.9,1.8,'#dff2f8').box(0,-.4,0,2.3,.25,2.1,HUES[i%7]).mesh();g.add(c);cabs.push(c)}return{g,cabs,R}})();
// 전망탑
{const k=new Kit(),x=CX(4),z=CZ(2);k.cyl(x,0,z,5,95,'#eef0f2',2).cyl(x,95,z,5,4,'#d9dfe4',11).cyl(x,99,z,11,5,'#7fb4d4').cyl(x,104,z,11,4,'#eef0f2',3).cyl(x,108,z,1,26,'#e4574f',.2);city.add(new THREE.Mesh(k.geo(),lam({vertexColors:true})))}
// 고가 철길과 전철
const RZ=CZ(1)+22;
{const k=new Kit();k.box(0,7.2,RZ,820,.7,4,'#c4c8c6').box(0,7.9,RZ-1.8,820,.5,.2,'#9fa6a8').box(0,7.9,RZ+1.8,820,.5,.2,'#9fa6a8');for(let i=-18;i<=18;i++)k.box(i*22+8,0,RZ,1.4,7.2,1.8,'#b3b8b6');city.add(new THREE.Mesh(k.geo(),lam({vertexColors:true})))}
const train=(()=>{const k=new Kit();for(let i=0;i<6;i++){const x=-i*13.4;k.box(x,8.2,RZ,12.8,2.9,2.9,'#f4f5f6').box(x,8.9,RZ,12.84,.45,2.94,'#3f8f5a').box(x,9.55,RZ,11.6,.95,2.96,'#ffe9a8').box(x,11.1,RZ,12.4,.2,2.5,'#c9ced2')}const m=k.mesh();city.add(m);return m})();
// 자동차
const cars=(()=>{const n=90,body=new Kit().box(0,.35,0,4.2,.8,1.8,'#fff').box(-.2,1.15,0,2.3,.65,1.6,'#dfe9ee'),lamp=new Kit().box(2.1,.6,.55,.1,.25,.35,'#fff4c8').box(2.1,.6,-.55,.1,.25,.35,'#fff4c8').box(-2.1,.6,.55,.1,.25,.35,'#ff4a3c').box(-2.1,.6,-.55,.1,.25,.35,'#ff4a3c');
 const b=new THREE.InstancedMesh(body.geo(),lam({vertexColors:true}),n),l=new THREE.InstancedMesh(lamp.geo(),new THREE.MeshBasicMaterial({vertexColors:true}),n),c=new THREE.Color(),L=[];b.frustumCulled=l.frustumCulled=false;
 for(let i=0;i<n;i++){b.setColorAt(i,c.set([...HUES,'#ffffff','#e8eaec','#59636b'][i%10]));L.push({ax:i%2,line:(i<64?floor(rnd()*4)-1:floor(rnd()*14)-7),dir:rnd()<.5?1:-1,p:rnd()*760-380,v:7+rnd()*5})}city.add(b,l);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V(0,1,0),one=V(1,1,1);return dt=>{L.forEach((k,i)=>{k.p+=k.dir*k.v*dt;if(abs(k.p)>380)k.p=-sign(k.p)*380;const o=k.dir*2.2;if(k.ax){q.setFromAxisAngle(up,k.dir>0?0:PI);m.compose(V(k.p,.05,CZ(k.line)+22+o),q,one)}else{q.setFromAxisAngle(up,k.dir>0?-PI/2:PI/2);m.compose(V(CX(k.line)+22-o,.05,k.p),q,one)}b.setMatrixAt(i,m);l.setMatrixAt(i,m)});b.instanceMatrix.needsUpdate=l.instanceMatrix.needsUpdate=true}})();
// 구름, 기구, 새
const clouds=(()=>{const L=[];for(let i=0;i<14;i++)L.push([i/14*2*PI,300+(i*53%180),105+(i*37%80),1]);for(let i=0;i<16;i++)L.push([i/16*2*PI+.2,120+(i*47%150),135+(i*61%120),.5+(i%3)*.15]);
 const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:'#fff',fog:false}),L.length*4),c=new THREE.Object3D(),o=new THREE.Object3D();c.add(o);m.frustumCulled=false;L.forEach(([a,r,y,z],i)=>{c.position.set(cos(a)*r,y,sin(a)*r);c.rotation.y=-a+PI/2;c.scale.setScalar(z);[[0,0,17],[-18,-4,12],[17,-3,13],[6,7,12]].forEach(([x,v,k],j)=>{o.position.set(x,v,0);o.scale.set(k,k*.5,k*.7);c.updateMatrixWorld(true);m.setMatrixAt(i*4+j,o.matrixWorld)})});city.add(m);return m})();
const balloons=[[70,62,90,'#e4574f','#fff3d6'],[150,88,10,'#4a98d8','#f7cf45'],[-60,74,140,'#62b56a','#fff'],[95,128,60,'#f08fb4','#fff'],[40,172,120,'#8f74cf','#f7cf45'],[130,214,40,'#e4574f','#4a98d8']].map(([x,y,z,a,b],i)=>{const k=new Kit();for(let q=0;q<12;q++)k.add(new THREE.SphereGeometry(6,3,14,q*PI/6,PI/6),q%2?a:b,0,0,0,0,[1,1.12,1]);k.add(new THREE.CylinderGeometry(2.6,1,2.6,16),a,0,-7.1,0).box(0,-11,0,1.7,1.4,1.7,'#a9743f');for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])k.box(u*.75,-9.7,v*.75,.07,1.6,.07,'#6d4b30');const m=k.mesh();m.position.set(x,y,z);m.at=[x,y,z,i];city.add(m);return m});
const birds=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.35,0,0,-.35,1.3,.25,-.2],3));g.computeVertexNormals();const m=new THREE.MeshBasicMaterial({color:'#4a5560',side:THREE.DoubleSide}),L=[];for(let i=0;i<18;i++){const b=new THREE.Group(),l=new THREE.Mesh(g,m),r=new THREE.Mesh(g,m);r.scale.x=-1;b.add(l,r);b.l=l;b.r=r;city.add(b);L.push(b)}return t=>L.forEach((b,n)=>{const i=n%9,hi=n>8,a=(hi?-1:1)*(t*.09-abs(i-4)*.05),r=62+(i-4)*2.4;b.position.set(cos(a)*r+20,(hi?158:46)+sin(t*.3+i*.4)*1.5,sin(a)*r+35);b.rotation.y=-a+(hi?PI:0);const f=sin(t*7+i)*.5;b.l.rotation.z=f;b.r.rotation.z=-f})})();

/* ---------- 땅속 물나라 ---------- */
const DEEP=yOf(0)-1.2;
{const c=document.createElement('canvas');c.width=2;c.height=256;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256);for(const[p,k]of[[0,'#8fe0ee'],[.25,'#3fa9d0'],[.7,'#1b6ea3'],[1,'#12507f']])q.addColorStop(p,k);g.fillStyle=q;g.fillRect(0,0,2,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const h=-DEEP-.4,m=new THREE.Mesh(new THREE.CylinderGeometry(46,46,h,48,1,true),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}));m.position.y=DEEP+h/2;sea.add(m);
 const top=new THREE.Mesh(holed(46).rotateX(PI/2),new THREE.MeshBasicMaterial({color:'#a5e6f0',fog:false}));top.position.y=-.4;sea.add(top);
 const rim=new THREE.Mesh(new THREE.CylinderGeometry(HOLE,HOLE,.5,40,1,true),new THREE.MeshBasicMaterial({color:'#e6e0d2',side:THREE.DoubleSide,fog:false}));rim.position.y=-.2;scene.add(rim);
 const k=new Kit();k.cyl(0,DEEP-.3,0,46,.3,'#d8c79a',46,48);
 for(let i=0;i<70;i++){const a=rnd()*2*PI,r=8.5+rnd()*30,x=cos(a)*r,z=sin(a)*r,c=['#f0738a','#f29a5a','#b67be0','#f7cf45','#5fc7a8'][i%5];if(z<-1&&z>-12&&x>-8&&x<4)continue;if(i%3==0)for(let q=0;q<5;q++)k.cyl(x+rnd()-.5,DEEP,z+rnd()-.5,.13,.7+rnd()*1.3,c,.2,8);else if(i%3==1)k.ball(x,DEEP+.2,z,.5+rnd()*.7,c,1,.75,1);else for(let q=0;q<4;q++)k.add(Kit.B,'#3f9a66',x+q*.25,DEEP+1.1+rnd()*.5,z,rnd()*3,[.16,2.2+rnd(),.04],0,(rnd()-.5)*.3)}
 sea.add(k.mesh({fog:false}))}
const swim=[];
const fishGeo=c=>new Kit().ball(0,0,0,.3,c,.5,.8,1.25).add(new THREE.ConeGeometry(.24,.34,4),c,0,0,-.46,0,[.35,1,1],PI/2).ball(.13,.06,.2,.05,'#201c18').ball(-.13,.06,.2,.05,'#201c18').add(Kit.B,'#fff',0,0,.02,0,[.305,.44,.07]).geo();
HUES.forEach((c,s)=>{const n=16,m=new THREE.InstancedMesh(fishGeo(c),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),n);m.frustumCulled=false;sea.add(m);const o=[...Array(n)].map(()=>[rnd()*1.1,rnd()*3-1.5,rnd()*1.8-.9,rnd()*6]),R=5+s*1.3,cz=s%3==2?-13-R:R+3,cx=s%3==2?-2:(s%2?3:-3),y=yOf(1)+1.4+(s%4-1.5)*1.7,dir=s%2?1:-1,M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
 swim.push(t=>{for(let i=0;i<n;i++){const[a0,dr,dy,ph]=o[i],a=s*1.9+a0+dir*t*(.11+.02*(s%3)),r=R+dr+sin(t*.4+ph)*.3;e.set(0,(dir>0?-a:PI-a)+sin(t*6+ph)*.12,0);M.compose(V(cos(a)*r+cx,y+dy+sin(t*.7+ph)*.25,sin(a)*r+cz),q.setFromEuler(e),V(1,1,1));m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true})});
const whale=(()=>{const g=new THREE.Group(),b=new Kit();{const g=new THREE.SphereGeometry(1.9,56,40);b.add(g,'#4f7fae',0,0,0,0,[1,.92,2.3]);const w=new THREE.Color('#e4eef4'),d=new THREE.Color('#4f7fae'),c=new THREE.Color();for(let i=0;i<b.p.length;i+=3){const u=clamp((-.35-b.p[i+1]+b.p[i+2]*.05)/.12,0,1),l=clamp(.86+.16*b.n[i+1],0,1);c.copy(d).lerp(w,u).multiplyScalar(l);b.c[i]=c.r;b.c[i+1]=c.g;b.c[i+2]=c.b}}b.ball(0,.15,-4.3,.75,'#4f7fae',.8,.8,2.2);for(const q of[-1,1])b.ball(q*1.62,.25,2.4,.15,'#201c18').ball(q*1.68,.3,2.48,.05,'#fff').ball(q*2,-.7,.8,.9,'#436f9a',1.2,.16,.55);const tail=new THREE.Group();tail.add(new Kit().ball(0,0,-.6,.5,'#4f7fae',.6,.5,1.8).ball(-.9,0,-1.6,.8,'#436f9a',1.2,.14,.65).ball(.9,0,-1.6,.8,'#436f9a',1.2,.14,.65).mesh({fog:false}));tail.position.set(0,.15,-5.4);g.add(b.mesh({fog:false}),tail);sea.add(g);
 swim.push(t=>{const a=-t*.085+.6,R=13;g.position.set(cos(a)*R,yOf(0)+2.6+sin(t*.35)*.6,sin(a)*R+17.5);g.rotation.set(sin(t*.35+1)*.06,PI-a,0);tail.rotation.x=sin(t*1.3)*.35});return g})();
for(let i=0;i<5;i++){const g=new THREE.Group(),k=new Kit().ball(0,.12,0,.62,'#5f9a5a',1,.5,1.2).ball(0,-.02,0,.6,'#dfe2ac',.98,.3,1.18).ball(0,.1,.92,.24,'#a8c47a').ball(.13,.17,1.05,.04,'#201c18').ball(-.13,.17,1.05,.04,'#201c18').mesh({fog:false});g.add(k);const fl=[-1,1].map(q=>{const f=new Kit().ball(q*.5,0,0,.42,'#a8c47a',1.3,.18,.6).mesh({fog:false});f.position.set(q*.45,0,.4);g.add(f);return f});sea.add(g);const R=5.5+i*1.6;swim.push(t=>{const a=t*.075+i*1.35;g.position.set(cos(a)*R,yOf(2)+1.5+(i%3)*.75-.7+sin(t*.5+i)*.3,sin(a)*R+R+2.8);g.rotation.y=-a;fl[0].rotation.z=sin(t*1.8+i)*.5;fl[1].rotation.z=-sin(t*1.8+i)*.5})}
{const n=60,m=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:'#e8fbff',transparent:true,opacity:.7,fog:false}),n),o=[...Array(n)].map((_,i)=>{const a=rnd()*2*PI,r=2.6+rnd()*9;return[cos(a)*r,rnd()*12,sin(a)*r*.8+3.5,.6+rnd(),rnd()*6]}),M=new THREE.Matrix4();m.frustumCulled=false;sea.add(m);swim.push(t=>{o.forEach(([x,y,z,v,p],i)=>{const h=(y+t*v)%12;M.makeScale(1+v*.5,1+v*.5,1+v*.5).setPosition(x+sin(t+p)*.15,DEEP+h,z);m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true})}

/* ---------- 우리 건물: 층마다 방 ---------- */
const FZ=-1.72;   // 건물 앞면
const glass=(o=.1,c='#d8f1f7')=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,fog:false});
let drawSigns;const signs=[],shaft=[],tint=[];let shell;
// 벽과 바닥은 층마다 색을 바꿀 수 있도록 자리를 기억해 둔다
function paint(f,w,fl){const T=tint[f],c=new THREE.Color(),A=shell.geometry.attributes,go=([a,b],v)=>{c.set(v);for(let i=a;i<b;i++){const l=min(1,.78+.2*A.normal.getY(i)+.1*A.normal.getZ(i)+.05*A.normal.getX(i));A.color.setXYZ(i,c.r*l,c.g*l,c.b*l)}};if(T.w)go(T.w,w||FLOORS[f][2]);go(T.f,fl||FLOORS[f][3]);A.color.needsUpdate=true}
{const k=new Kit(),bright=new Kit(),front=new Kit();FLOORS.forEach(([lab,,wall,fl],f)=>{front.o=k.o=[0,yOf(f),0];bright.o=k.o;const roof=f==TOP,under=f<LOW,at=()=>k.p.length/3,T=tint[f]={};
  let a=at();k.box(-2,-.3,-5.86,9.2,.3,8.28,fl);T.f=[a,at()];front.box(-2,-.34,FZ+.02,9.2,.34,.06,under?'#d7e6ea':'#fbf7ee');
  if(!roof){k.box(-2,3.62,-5.86,9.2,.06,8.24,under?'#cfe3e8':'#fbf9f4');for(const x of[-4.6,-1.4,1.4])bright.box(x,3.56,-5.6,.9,.06,3.6,'#ffffff')}
  if(wall){a=at();k.box(-2,0,-10,9.2,3.65,.06,wall);k.box(-6.57,0,-5.86,.06,3.65,8.2,wall);k.box(2.57,0,-5.86,.06,3.65,8.2,wall);T.w=[a,at()];k.box(-2,0,-9.94,9.2,.14,.04,'#f4efe4')}
  // 문틀
  for(const q of[-1,1])front.box(q*1.02,0,FZ,.14,2.4,.12,'#aeb6bc');if(!roof)front.box(0,2.3,FZ,2.2,.16,.12,'#aeb6bc');front.box(0,.0,-1.62,1.9,.012,.16,'#8d959c');
  for(const x of[-6.5,-4.6,-2.8,2.55])if(!roof)front.box(x,0,FZ,.08,3.66,.08,'#c7cdd1')});
 shell=k.mesh({fog:false});scene.add(shell,bright.mesh({fog:false}));shaft.push(front.mesh({fog:false}));scene.add(shaft[0]);
 const g=glass(.09);for(const[x,w]of[[-3.84,5.5],[1.84,1.5]]){const h=TOP*H,p=new THREE.Mesh(new THREE.PlaneGeometry(w,h-.4),g);p.position.set(x,yOf(0)+h/2-.2,FZ);scene.add(p);shaft.push(p)}
 // 층 숫자판
 const c=document.createElement('canvas');c.width=2048;c.height=2304;const q=c.getContext('2d');q.textAlign='center';q.textBaseline='middle';
 drawSigns=()=>{FLOORS.forEach(([lab,name],f)=>{const x=f%8*256,y=floor(f/8)*288;q.fillStyle='#fff';q.fillRect(x,y,256,288);q.fillStyle=HUES[f%7];q.fillRect(x,y+206,256,82);q.fillStyle='#24211a';q.font='158px "Game Title",sans-serif';q.fillText(lab,x+128,y+110);q.font='700 35px "Game Body",sans-serif';q.fillText(name,x+128,y+248,240)});tex.needsUpdate=true};
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;drawSigns();document.fonts&&Promise.all([document.fonts.load('40px "Game Title"','층'),document.fonts.load('700 40px "Game Body"','층')]).then(drawSigns,()=>{});
 const mt=new THREE.MeshBasicMaterial({map:tex,fog:false,side:THREE.DoubleSide});FLOORS.forEach((_,f)=>{const g=new THREE.PlaneGeometry(.98,1.1),u=g.attributes.uv,x=f%8/8,y=1-(floor(f/8)+1)/8;for(let i=0;i<4;i++)u.setXY(i,x+u.getX(i)/8,y+u.getY(i)/8);const s=new THREE.Mesh(g,mt);s.position.set(1.72,yOf(f)+1.85,FZ+.06);scene.add(s);signs.push(s)})}

/* ---------- 승강로와 엘리베이터 ---------- */
const TOPY=yOf(TOP)+5.2;
{const k=new Kit(),h=TOPY-DEEP;for(const x of[-1.75,1.2]){k.box(x,DEEP,-1.62,.07,h,.1,'#8b949b')}k.box(-2.12,DEEP,-1.62,.05,h,.08,'#8b949b');for(let f=0;f<N;f++)k.box(-.45,yOf(f)-.22,-1.66,3.4,.1,.06,'#9aa3a9');
 // 꼭대기 기계
 k.box(-.4,TOPY,-1.5,4.4,.35,2.6,'#e4574f').cyl(0,TOPY+.35,-.6,.1,.1,'#8b949b');k.add(new THREE.CylinderGeometry(.75,.75,.3,28),'#55595d',-.4,TOPY+1,-.5,0,[1,1,1],0,0);for(const x of[-2.2,1.5])k.box(x,yOf(TOP)-.3,-2.4,.18,TOPY-yOf(TOP)+.3,.18,'#c7cdd1');
 shaft.push(k.mesh({fog:false}));scene.add(shaft[shaft.length-1])}
const R=1.55,CH=2.55,ARC=139*D2R,cab=new THREE.Group();scene.add(cab);
const arcGeo=(r,h,a=ARC)=>new THREE.CylinderGeometry(r,r,h,56,1,true,-a,a*2);
{const k=new Kit(),b=new Kit();k.cyl(0,-.16,0,R+.02,.16,'#a9b2b8',R+.05,56).cyl(0,0,0,R-.02,.012,'#6b5a48',R-.02,56).cyl(0,.012,0,R-.42,.006,'#8a755d',R-.42,48).cyl(0,-.5,0,.6,.34,'#f2b63c',R-.1,56).cyl(0,-.62,0,.25,.14,'#ffd257',.55,40);
 k.cyl(0,CH,0,R+.05,.14,'#c9d0d5',R+.02,56).cyl(0,CH+.14,0,R,.32,'#ffc93c',.7,56).cyl(0,CH+.46,0,.35,.2,'#8d959c');
 for(const a of[-ARC,ARC])k.cyl(sin(a)*(R-.02),0,cos(a)*(R-.02),.028,CH,'#c4cbd0',.028,12);
 k.add(new THREE.TorusGeometry(R-.12,.028,10,56,2*(ARC-.12)),'#d7dcdf',0,.98,0,0,[1,1,1],PI/2,PI/2-(ARC-.12));for(const a of[-120,-68,0,68,120])k.add(Kit.B,'#d7dcdf',sin(a*D2R)*(R-.06),.98,cos(a*D2R)*(R-.06),a*D2R,[.024,.024,.12]);
 // 문 위쪽 판
 k.box(0,2.16,-1.24,2.02,.4,.08,'#b7bfc5').box(0,2.2,-1.19,.72,.3,.03,'#15181c');
 b.cyl(0,CH-.03,0,1.02,.03,'#fffdf4',1.02,40);for(let i=0;i<10;i++){const a=(-ARC+.3)+(2*ARC-.6)*i/9;b.cyl(sin(a)*1.28,CH-.03,cos(a)*1.28,.07,.03,'#fff3cf',.07,14)}b.tor(0,-.05,0,R+.05,.022,'#ffd98a',PI/2);
 cab.add(k.mesh({fog:false}),b.mesh({fog:false}));
 const gl1=new THREE.Mesh(arcGeo(R,CH),glass(.1,'#c4ecf5'));gl1.position.y=CH/2;gl1.renderOrder=3;cab.add(gl1);
 // 유리에 비친 빛줄기
 const c=document.createElement('canvas');c.width=512;c.height=64;const q=c.getContext('2d');for(const[x,w,a]of[[60,26,.5],[98,8,.35],[300,34,.45],[346,10,.3],[450,14,.35]]){q.fillStyle=`rgba(255,255,255,${a})`;q.beginPath();q.moveTo(x,64);q.lineTo(x+w,64);q.lineTo(x+w+26,0);q.lineTo(x+26,0);q.fill()}const t=new THREE.CanvasTexture(c),s=new THREE.Mesh(arcGeo(R-.005,CH),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,fog:false}));s.position.y=CH/2;s.renderOrder=4;cab.add(s)}
// 안쪽 층 표시
const ledC=document.createElement('canvas');ledC.width=256;ledC.height=104;const ledT=new THREE.CanvasTexture(ledC);ledT.colorSpace=THREE.SRGBColorSpace;{const m=new THREE.Mesh(new THREE.PlaneGeometry(.68,.276),new THREE.MeshBasicMaterial({map:ledT,fog:false}));m.position.set(0,2.35,-1.17);cab.add(m)}
// 문 한 짝: 유리와 틀
const W=.92,DH=2.16,leaf=()=>{const k=new Kit(),s='#c4cbd0';for(const x of[-W/2+.03,W/2-.03])k.box(x,.02,0,.06,DH-.02,.045,s);k.box(0,.02,0,W,.16,.045,s).box(0,DH-.08,0,W,.08,.045,s).box(0,1.0,0,W,.04,.03,s);return k.geo()};
const leafG=leaf(),paneG=new THREE.PlaneGeometry(W-.1,DH-.2).translate(0,DH/2+.03,0),steel=new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),pane=glass(.12,'#bfe8f2');
const cabDoor=[-1,1].map(q=>{const g=new THREE.Group();const p=new THREE.Mesh(paneG,pane);p.renderOrder=2;g.add(new THREE.Mesh(leafG,steel),p);g.position.set(q*W/2,0,-1.25);g.q=q;cab.add(g);return g});
const hallF=new THREE.InstancedMesh(leafG,steel,N*2),hallP=new THREE.InstancedMesh(paneG,pane,N*2);hallF.frustumCulled=hallP.frustumCulled=false;hallP.renderOrder=1;scene.add(hallF,hallP);shaft.push(cab,hallF,hallP);
const mm=new THREE.Matrix4(),hall=(f,o)=>{for(const q of[-1,1]){mm.makeTranslation(q*(W/2+o*(W-.04)),yOf(f),FZ+.02-.07*o);const i=f*2+(q>0?1:0);hallF.setMatrixAt(i,mm);hallP.setMatrixAt(i,mm)}hallF.instanceMatrix.needsUpdate=hallP.instanceMatrix.needsUpdate=true};for(let f=0;f<N;f++)hall(f,0);
// 줄과 균형추
const rope=new THREE.Mesh(new Kit().box(-.05,0,0,.025,1,.025,'#4a4f54').box(.05,0,0,.025,1,.025,'#4a4f54').geo(),steel),rope2=new THREE.Mesh(rope.geometry,steel),weight=new Kit().box(0,0,0,.3,1.9,.22,'#e4574f').box(0,.4,.01,.31,.12,.23,'#fff').box(0,1.3,.01,.31,.12,.23,'#fff').mesh({fog:false});scene.add(rope,rope2,weight);shaft.push(rope,rope2,weight);

/* ---------- 운행 ---------- */
const SPEED=[3,6,12],ACC=[1,1.5,2.4],OPEN=1.9;
const lift={y:0,v:0,f:LOW,dir:0,calls:new Set(),st:'idle',door:0,wait:0,hold:false,to:LOW,halt:false,out:false,edit:false};
const full=f=>f==TOP?'옥상':f<LOW?`지하 ${LOW-f}층`:`${f-LOW+1}층`;
const brakeD=()=>{const a=ACC[opt.speed],c=a*.45;return((abs(lift.v)+c)**2-c*c)/(2*a)};
function pick(){const c=[...lift.calls],up=c.some(f=>f>lift.f),dn=c.some(f=>f<lift.f);return lift.dir>=0?(up?1:dn?-1:0):(dn?-1:up?1:0)}
// 켜진 버튼을 다시 누르면 취소한다. 손이 떨려 두 번 닿은 것은 한 번으로 친다
const tapAt=[];
function call(f){audio();const t=performance.now(),again=t-(tapAt[f]??-1e9)<250;tapAt[f]=t;if(again)return;
 if(lift.calls.has(f)){sfx('off');lift.calls.delete(f);if(f==lift.to)lift.halt=true;ui();return}
 sfx('tap');lift.out=false;
 if(lift.st!='move'&&f==lift.f){openDoor();return}
 lift.calls.add(f);if(lift.st=='open')lift.wait=min(lift.wait,camOut>.02?2.4:1.4);ui()}
function openDoor(){if(lift.st=='move')return;if(lift.st=='open'){lift.wait=max(lift.wait,5);return}if(lift.st!='opening'){lift.st='opening';talk('문이 열립니다.');sfx('door')}ui()}
function closeDoor(){lift.out=false;if(lift.st=='open')lift.wait=min(lift.wait,camOut>.02?2:.1)}
function run(dt){const L=lift;
 if(L.st=='idle'){if(L.calls.size){L.dir=pick();if(!L.dir){L.calls.clear();return}L.st='move';L.to=-1;L.halt=false;talk(L.dir>0?'올라갑니다.':'내려갑니다.');ui()}else L.dir=0}
 else if(L.st=='opening'){L.door=min(1,L.door+dt/OPEN);if(L.door==1){L.st='open';L.wait=5;ui()}}
 else if(L.st=='open'){if(!L.out&&!L.edit&&!deco.feel&&!L.hold&&(L.wait-=dt)<=0&&camOut<.05){L.st='closing';talk('문이 닫힙니다.');sfx('door');ui()}}
 else if(L.st=='closing'){if(L.hold){L.st='opening';sfx('door');return}L.door=max(0,L.door-dt/OPEN);if(!L.door){L.st='idle';sfx('shut');L.dir=L.calls.size?L.dir:0;ui()}}
 else{const a=ACC[opt.speed],c=a*.45,need=brakeD();let to=-1;for(const f of L.calls){const d=(yOf(f)-L.y)*L.dir;if((d>=need-.02||(f==L.to&&d>=0))&&(to<0||d<abs(yOf(to)-L.y)))to=f}
  // 가던 층이 취소되고 앞에 부른 층이 없으면, 부드럽게 설 수 있는 가장 가까운 층에 선다
  if(to<0&&(L.halt||L.to<0))for(let f=0;f<N;f++){const d=(yOf(f)-L.y)*L.dir;if(d>=need-.02&&(L.to<0||d<(yOf(L.to)-L.y)*L.dir))L.to=f}
  L.halt=false;if(to>=0)L.to=to;const d=(yOf(L.to)-L.y)*L.dir,want=min(SPEED[opt.speed],sqrt(2*a*max(0,d)+c*c)-c),s=abs(L.v);
  L.v=L.dir*min(want,s+a*dt*clamp(.35+s*.8,.35,1));L.y+=L.v*dt;
  const f=clamp(Math.round(L.y/H)+LOW,0,TOP);if(f!=L.f){L.f=f;sfx('pass');ui()}
  if((yOf(L.to)-L.y)*L.dir<.004){L.y=yOf(L.to);L.v=0;L.f=L.to;if(!L.calls.has(L.f)&&L.calls.size){L.st='idle';return}L.calls.delete(L.to);const d=L.dir;L.dir=pick();sfx(d>0?'up':'down');L.st='opening';talk(`${full(L.f)}, ${FLOORS[L.f][1]}입니다. 문이 열립니다.`);sfx('door',.9);ui()}}}
let ledF='',lastHall=LOW;
function pose(){cab.position.y=lift.y;const o=smooth(lift.door);for(const d of cabDoor){d.position.x=d.q*(W/2+o*(W-.12));d.position.z=-1.25-.1*o}
 // 문짝이 겹쳐 들어가는 만큼 옆으로 숨긴다
 if(lastHall!=lift.f){hall(lastHall,0);lastHall=lift.f}hall(lift.f,lift.st=='move'?0:o);
 const top=lift.y+CH+.6;rope.position.set(0,top,-.5);rope.scale.y=max(.1,TOPY+.6-top);const wy=yOf(0)+yOf(TOP)-lift.y;weight.position.set(-1.94,wy,-1.5);rope2.position.set(-1.94,wy+1.9,-1.5);rope2.scale.y=max(.1,TOPY-wy-1.9)}

/* ---------- 소리 ---------- */
let ac,out,mg,mf,mo,wg,ag,bg,noiseBuf,quiet=null,checking=0,spoke=false,beat=0,nextNote=0,nextChirp=0;
// 아이패드는 무음 모드에서 웹의 효과음만 끈다. 음악 앱처럼 재생한다고 알린다
function loud(){try{if(navigator.audioSession){if(navigator.audioSession.type!='playback')navigator.audioSession.type='playback';return}}catch{}
 if(!matchMedia('(pointer:coarse)').matches)return;if(!quiet){const n=8000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);quiet=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));quiet.loop=true;quiet.setAttribute('playsinline','')}
 if(quiet.paused)quiet.play().catch(()=>{})}
// 눌러도 소리 시계가 멈춰 있으면 소리 장치를 새로 만든다
function check(){if(checking)return;const a=ac,t=a.currentTime;checking=setTimeout(()=>{checking=0;if(ac!==a||document.hidden||a.currentTime>t)return;try{a.close().catch(()=>{})}catch{}ac=null;nextNote=nextChirp=0;audio()},700)}
function audio(){loud();if(!spoke&&window.speechSynthesis){spoke=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch{}}
 if(ac){if(ac.state!='running')ac.resume().catch(()=>{});check();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();if(ac.state!='running')ac.resume().catch(()=>{});
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=6;comp.connect(ac.destination);
 const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},F=(t,f,to)=>{const q=ac.createBiquadFilter();q.type=t;q.frequency.value=f;q.connect(to);return q},O=(t,f,to)=>{const o=ac.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o};
 out=G(opt.mute?0:opt.vol/60,comp);const n=ac.sampleRate*5;noiseBuf=ac.createBuffer(1,n,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const noise=(to,at)=>{const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.connect(to);s.start(0,at)};
 mg=G(0,out);mf=F('lowpass',500,mg);mo=[['triangle',110,.5],['sine',221,.4],['triangle',331,.14]].map(([t,f,g])=>[O(t,f,G(g,mf)),f]);
 wg=G(0,out);noise(F('bandpass',420,wg),1);ag=G(.02,out);noise(F('lowpass',650,ag),2);bg=G(0,out);noise(F('bandpass',300,bg),3)}
const tone=(hz,at,len,g,type='sine',to=out)=>{const t=ac.currentTime+at,o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.value=hz;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(q).connect(to);o.start(t);o.stop(t+len+.05)};
const hiss=(at,len,hz,g,q=1)=>{const t=ac.currentTime+at,n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();n.buffer=noiseBuf;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+len*.2);v.gain.linearRampToValueAtTime(g*.7,t+len*.75);v.gain.linearRampToValueAtTime(0,t+len);n.connect(f).connect(v).connect(out);n.start(t,Math.random()*2,len+.05)};
function sfx(k,at=0){if(!ac)return;
 if(k=='zip')for(let i=0;i<30;i++)hiss(i*.05,.045,1500+i*55,.05,2.5);if(k=='flop'){hiss(0,.5,420,.16,.6);hiss(.25,.45,300,.12,.6)}if(k=='land'){hiss(0,.2,220,.22,.7);tone(120,0,.14,.07)}
 if(k=='rub'){const r=Math.random();hiss(0,.05+r*.04,2100+r*1500,.085,.9);hiss(.012,.03,5200+r*1200,.03,1.4)}
 if(k=='bell')for(const a of[0,1])for(const[h,b]of[[784,0],[659,.28]]){tone(h,a+b,.6,.13);tone(h*2,a+b,.3,.03)}
 if(k=='put'){tone(620,0,.12,.13);tone(930,.07,.2,.1)}if(k=='tap')tone(880,0,.12,.12);if(k=='off')tone(523,0,.16,.12);if(k=='pass')tone(660,0,.07,.025);
 if(k=='up'||k=='down')for(const[h,a]of k=='up'?[[1047,0]]:[[1047,0],[784,.34]]){tone(h,a,1.3,.2);tone(h*2,a,.7,.05)}
 if(k=='door'){hiss(at,OPEN,520,.1);tone(150,at,OPEN*.9,.035,'triangle')}if(k=='shut'){hiss(0,.14,240,.3);tone(130,0,.16,.12)}}
// 천천히 흐르는 엘리베이터 음악
const CHORD=[[262,330,392,494],[220,262,330,392],[294,349,440,523],[196,294,349,494]],TUNE=[4,2,3,1,2,3,1,0,3,4,2,3,1,2,0,2];
function stepSound(dt){if(!ac)return;const t=ac.currentTime,set=(p,v,k=.15)=>p.setTargetAtTime(v,t,k),s=abs(lift.v);
 set(out.gain,opt.mute?0:opt.vol/60);const under=clamp(-lift.y/3,0,1),inside=view=='out'?.4:1;
 set(mg.gain,s>.02?(.03+min(.035,s*.007))*inside:0);mo.forEach(([o,f])=>set(o.frequency,f*(.8+s*.06),.2));set(wg.gain,min(.07,s*.011));set(bg.gain,under*.05,.4);set(ag.gain,.04);
 if(ac.state!='running')return;
 if(nextNote<t)nextNote=t+.1;while(nextNote<t+.35){if(opt.music){const bar=floor(beat/8)%4,i=beat%8,c=CHORD[bar],a=nextNote-t;if(i==0)for(const h of c)tone(h/2,a,2.9,.022,'triangle');if(i%2==0||i==5)tone((TUNE[(beat*5+bar)%16]>3?c[0]*2:c[TUNE[(beat*5+bar)%16]])*2,a,.9,.026)}beat++;nextNote+=.42}
 if(t>nextChirp){nextChirp=t+1.6+Math.random()*3;if(under>.6)for(let i=0;i<4;i++)tone(380+i*90+Math.random()*60,i*.09,.09,.03);else if(opt.time<2&&under<.1){const h=2300+Math.random()*900;for(let i=0;i<3;i++)tone(h+(i%2)*240,i*.13,.09,.012)}else if(under<.1)for(let i=0;i<4;i++)tone(3900,i*.07,.045,.006)}}
let voice=null;const pickVoice=()=>{try{voice=speechSynthesis.getVoices().find(v=>/^ko/i.test(v.lang))||null}catch{}};if(window.speechSynthesis){pickVoice();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',pickVoice)}
function talk(s,who){if(tel.on&&!who){tel.next=[s,performance.now()];return}if(!opt.talk||opt.mute||!opt.vol||!spoke||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='ko-KR';if(voice)u.voice=voice;u.rate=.95;if(who)u.pitch=1.2;u.volume=min(1,opt.vol/70);speechSynthesis.speak(u)}catch{}}
// 비상벨: 벨이 울리고 관리실이 대답한다. 대사는 늘 같은 순서로 나온다
const LINES=[()=>'네, 관리실입니다. 엘리베이터는 안전해요. 걱정하지 마세요.',()=>`네, 관리실입니다. 지금 ${full(lift.f)}${lift.st=='move'?'을 지나고 있어요.':'에 있어요.'}`,()=>'네, 관리실입니다. 7층에 오리 수영장이 있어요. 구경해 보세요.',()=>'네, 관리실입니다. 창밖을 보면 도시가 다 보여요. 즐겁게 타세요.',()=>'네, 관리실입니다. 진짜 엘리베이터에서는 도움이 필요할 때만 눌러 주세요.'];
const tel={on:false,i:0,next:null};
function bell(){audio();if(tel.on)return;tel.on=true;tel.next=null;window.speechSynthesis&&speechSynthesis.cancel();sfx('bell');$('bell').classList.add('lit');$('line').textContent='벨이 울리고 있어요';$('tel').hidden=false;
 setTimeout(()=>{const s=LINES[tel.i++%LINES.length]();$('line').textContent=s;talk(s,true);const t=performance.now(),end=()=>{const d=performance.now()-t;if(d<11000&&window.speechSynthesis&&speechSynthesis.speaking){setTimeout(end,300);return}
  tel.on=false;$('bell').classList.remove('lit');$('tel').hidden=true;const n=tel.next;if(n&&performance.now()-n[1]<4000)talk(n[0])};setTimeout(end,5000)},2200)}

const deco=makeDeco({scene,camera,gl,canvas:$('c'),lift,yOf,LOW,paint,sfx,audio,full,icon,onEnd(){lift.edit=false;lift.wait=6;ui()}});

/* ---------- 둘러보기 ---------- */
let view='door',yaw=36*D2R,pit=2*D2R,tyaw=yaw,tpit=pit,camOut=0,ovw=0,wv=0,oYaw=28*D2R,oPit=3*D2R,toYaw=oYaw,toPit=oPit,drag=null;
const PRE={door:[36,2],win:[142,-13]};
function look(v){view=v;if(PRE[v]){let y=PRE[v][0]*D2R;tyaw=y+2*PI*Math.round((yaw-y)/(2*PI));tpit=PRE[v][1]*D2R;if(v=='win')lift.out=false}else{toYaw=28*D2R;toPit=3*D2R}ui()}
const cv=$('c');
cv.addEventListener('pointerdown',e=>{audio();if(drag||deco.on||deco.feel)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,go:0};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!=e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.go+=abs(dx)+abs(dy);if(view=='out'){toYaw=clamp(toYaw-dx*.005,-80*D2R,80*D2R);toPit=clamp(toPit+dy*.004,-.25,.9)}else{tyaw-=dx*.0045;tpit=clamp(tpit+dy*.0045,-1.25,1.2)}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(!drag||drag.id!=e.pointerId)return;const t=drag;drag=null;if(n=='pointerup'&&t.go<10&&lift.out&&camOut>.95&&view!='out')deco.tap(e,lift.f)});
const pa=V(),pb=V(),ta=V(),tb=V();
let fe=0,ed=0,edIn=false,vx=null,vy=0;const pe=V(),te=V(),pf=V(),tf=V();
function eye(dt){const k=1-Math.exp(-dt*7);yaw+=(tyaw-yaw)*k;pit+=(tpit-pit)*k;oYaw+=(toYaw-oYaw)*k;oPit+=(toPit-oPit)*k;
 const o=lift.out?1:0;camOut+=clamp(o-camOut,-dt/1.6,dt/1.6);const w=view=='out'?1:0;ovw+=clamp(w-ovw,-dt/1.4,dt/1.4);
 wv+=((view=='win'?1:0)-wv)*k;const m=smooth(camOut),a=smooth(ovw);
 // 내릴 때는 문 한가운데로 걸어 나간다
 const mid=sin(m*PI);pa.set(lerp(lerp(-.7,.05,wv),-1.2,m)+mid*.75*(1-m),lift.y+1.58,lerp(lerp(.95,.3,wv),-3.2,m));
 ta.set(sin(yaw)*cos(pit),sin(pit),-cos(yaw)*cos(pit)).add(pa);
 const D=camera.aspect<1?14:11;pb.set(sin(oYaw)*cos(oPit)*D,max(lift.y+1.3+sin(oPit)*D,lift.y<-1?DEEP+.6:.6),cos(oYaw)*cos(oPit)*D);if(lift.y<-1)pb.y=min(pb.y,-1.2);tb.set(0,lift.y+1.2,0);
 camera.position.lerpVectors(pa,pb,a);ta.lerp(tb,a);
 // 꾸밀 때는 인형의 집처럼 방 앞쪽에서 한눈에 본다
 ed+=clamp((deco.on?1:0)-ed,-dt/1.1,dt/1.1);const q=smooth(ed),z=-4+4.7/(tan(camera.fov*D2R/2)*camera.aspect);if(q){pe.set(-2,lift.y+2.95,max(z,.6));te.set(-2,lift.y+1.1,-7);camera.position.lerp(pe,q);ta.lerp(te,q)}
 if((ed>.4)!=edIn){edIn=ed>.4;for(const o of shaft)o.visible=!edIn;for(const s of signs)s.visible=!edIn}
 // 상표를 만질 때는 코앞까지 다가간다
 const F=deco.feel;fe+=clamp((F?1:0)-fe,-dt/.9,dt/.9);if(F){pf.copy(F.eye);tf.copy(F.at)}const u=smooth(fe);if(u){camera.position.lerp(pf,u);ta.lerp(tf,u)}
 camera.lookAt(ta);const w0=innerWidth,h0=innerHeight,s0=w0<640,X=F||deco.on||s0?0:$('cop').offsetWidth*.5,Y=F?0:deco.on?$('sheet').offsetHeight*.5:s0?$('cop').offsetHeight*.42:0;if(vx==null){vx=X;vy=Y}vx+=(X-vx)*k;vy+=(Y-vy)*k;camera.setViewOffset(w0,h0,vx,vy,w0,h0)}
function size(){const w=innerWidth,h=innerHeight;gl.setSize(w,h,false);camera.aspect=w/h;camera.fov=w>h?62:min(84,2*atan(tan(30*D2R)*h/w)/D2R);
 vx=null;camera.updateProjectionMatrix()}
addEventListener('resize',size);

/* ---------- 화면 ---------- */
// 숫자 아래 점자: 수표 다음에 숫자, 지하는 앞에 b
const DOT={'#':[3,4,5,6],B:[1,2],R:[1,2,3,5],1:[1],2:[1,2],3:[1,4],4:[1,4,5],5:[1,5],6:[1,2,4],7:[1,2,4,5],8:[1,2,5],9:[2,4],0:[2,4,5]};
const dots=t=>{const c=[...t.replace(/^(\D?)(?=\d)/,'$1#')],w=c.length*9-3;return`<svg viewBox="0 0 ${w} 11" width="${w*7/11}" aria-hidden="true">${c.map((k,i)=>DOT[k].map(d=>`<circle cx="${i*9+1.2+(d>3?3.6:0)}" cy="${1.4+(d-1)%3*4}" r="1.2"/>`).join('')).join('')}</svg>`};
$('keys').innerHTML=FLOORS.map((_,i)=>N-1-i).map(f=>`<button data-f="${f}">${FLOORS[f][0]}${dots(FLOORS[f][0])}</button>`).join('');
const phone=matchMedia('(max-width:639px),(max-height:500px)');
// 아래에서 위로 층이 높아지게 놓고, 버튼 크기는 화면 높이에 맞춘다
function order(){const small=phone.matches,w=innerWidth,h=innerHeight,tall=small&&w<640,n=small?10:6,rows=60/n,g=small?3:6,C=$('cop').style,bh=tall?42:small?min(42,floor((h-32-7*g)/8)):min(56,floor((h-56-11*g)/12)),bw=tall?(w-32-9*g)/10:bh;
 C.setProperty('--n',n);C.setProperty('--g',g+'px');C.setProperty('--bw',bw+'px');C.setProperty('--bh',bh+'px');$('cop').classList.toggle('plain',bh<50);
 document.querySelectorAll('#keys button').forEach(b=>{const f=+b.dataset.f,k=f-LOW;b.style.gridArea=f==TOP?`1/${n-1}`:k<0?`${rows+2}/${f+1}`:`${rows+1-floor(k/n)}/${k%n+1}`});$('led').style.gridArea=`1/1/2/${n-1}`;$('bell').style.gridArea=`1/${n}`;$('doors').style.gridArea=`${rows+2}/${small?5:4}/${rows+3}/${n+1}`;
 $('top').style.right=!tall&&$('cop').offsetTop<96?$('cop').offsetWidth+32+'px':''}
phone.addEventListener('change',()=>{order();size()});addEventListener('resize',order);order();
const keyB=[...document.querySelectorAll('#keys button')].sort((a,b)=>a.dataset.f-b.dataset.f);
function ui(){const L=lift,[lab,name]=FLOORS[L.f],d=L.st=='move'?L.dir:L.calls.size?pick():0;
 keyB.forEach((b,f)=>{b.classList.toggle('lit',L.calls.has(f));b.setAttribute('aria-pressed',L.calls.has(f));b.setAttribute('aria-label',`${full(f)} ${FLOORS[f][1]}`)});
 $('num').textContent=lab;$('up').classList.toggle('on',d>0);$('dn').classList.toggle('on',d<0);$('led').setAttribute('aria-label',`지금 ${full(L.f)}${d>0?', 올라가는 중':d<0?', 내려가는 중':''}`);
 $('where').textContent=`${full(L.f)} ${name}`;
 $('hint').textContent=L.st=='move'?(L.dir>0?'올라가고 있어요':'내려가고 있어요'):L.st=='open'?(L.out?'화면을 밀어 둘러보세요':'문이 열렸어요'):L.st=='opening'?'문이 열리고 있어요':L.st=='closing'?'문이 닫히고 있어요':'가고 싶은 층을 눌러 주세요';
 $('step').hidden=!(L.st=='open'&&view!='out');$('fix').hidden=$('step').hidden;$('rub').hidden=$('step').hidden||!L.out||!deco.tagged(L.f);$('step').textContent=L.out?'다시 타기':'내려서 구경하기';
 document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-checked',b.dataset.v==view));
 document.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-checked',b.dataset.s==opt.speed));
 document.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-checked',(b.dataset.b=='1')==opt[b.dataset.o]));
 $('time').innerHTML=icon(TIMES[opt.time].icon)+TIMES[opt.time].name;$('time').setAttribute('aria-label',`바깥 시간: ${TIMES[opt.time].name}. 누르면 바뀝니다`);
 $('mute').innerHTML=icon(opt.mute?'volume_off':'volume_up');$('mute').setAttribute('aria-label',opt.mute?'소리 켜기':'소리 끄기');$('vol').value=opt.vol;
 const key=lab+d;if(key!=ledF){ledF=key;const g=ledC.getContext('2d');g.fillStyle='#15181c';g.fillRect(0,0,256,104);g.fillStyle='#ffb52e';g.font='84px "Game Title",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(lab,d?158:128,56);if(d){g.beginPath();d>0?(g.moveTo(52,24),g.lineTo(84,80),g.lineTo(20,80)):(g.moveTo(52,80),g.lineTo(84,24),g.lineTo(20,24));g.fill()}ledT.needsUpdate=true}}
keyB.forEach((b,f)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();call(f)});b.addEventListener('click',e=>{if(!e.detail)call(f)})});
$('open').addEventListener('pointerdown',e=>{e.preventDefault();audio();sfx('tap');lift.hold=true;$('open').classList.add('lit');$('open').setPointerCapture(e.pointerId);if(lift.st=='idle'||lift.st=='open')openDoor()});
const letGo=()=>{lift.hold=false;$('open').classList.remove('lit')};for(const n of['pointerup','pointercancel','lostpointercapture'])$('open').addEventListener(n,letGo);addEventListener('blur',letGo);
$('open').addEventListener('click',e=>{if(!e.detail){audio();openDoor()}});
$('bell').addEventListener('pointerdown',e=>{e.preventDefault();bell()});$('bell').addEventListener('click',e=>{if(!e.detail)bell()});
$('close').addEventListener('click',()=>{audio();sfx('tap');closeDoor()});
$('fix').addEventListener('click',()=>{if(lift.st!='open')return;audio();sfx('tap');lift.edit=true;deco.open();ui()});
$('rub').addEventListener('click',()=>{audio();sfx('tap');deco.touch(deco.tagged(lift.f))});
$('step').addEventListener('click',()=>{audio();sfx('tap');lift.out=!lift.out;if(lift.out){const y=0;tyaw=y+2*PI*Math.round((yaw-y)/(2*PI));tpit=-.08}else{lift.wait=5;look('door')}ui()});
document.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>{audio();sfx('tap');look(b.dataset.v)}));
$('time').addEventListener('click',()=>{audio();sfx('tap');opt.time=(opt.time+1)%3;save();ui()});
$('mute').addEventListener('click',()=>{opt.mute=!opt.mute;audio();if(opt.mute&&window.speechSynthesis)speechSynthesis.cancel();save();ui()});
const menu=o=>{$('menu').hidden=$('shade').hidden=!o;(o?$('resume'):$('set')).focus({preventScroll:true})};
$('set').addEventListener('click',()=>{audio();menu(true)});$('resume').addEventListener('click',()=>{audio();menu(false)});$('shade').addEventListener('click',()=>menu(false));addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('menu').hidden)menu(false)});
document.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{audio();sfx('tap');opt.speed=+b.dataset.s;save();ui()}));
document.querySelectorAll('[data-o]').forEach(b=>b.addEventListener('click',()=>{audio();sfx('tap');opt[b.dataset.o]=b.dataset.b=='1';save();ui()}));
$('vol').addEventListener('input',e=>{audio();opt.vol=+e.target.value;if(opt.vol)opt.mute=false;save();ui()});
for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());
for(const n of['touchend','pointerup'])document.addEventListener(n,()=>{if(ac)audio()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){letGo();ac&&ac.suspend().catch(()=>{});quiet&&quiet.pause();window.speechSynthesis&&speechSynthesis.cancel()}else ac&&ac.resume().catch(()=>{})});

/* ---------- 한 장면씩 ---------- */
let T=0,first=true;const cc=new THREE.Color(),shade=new THREE.Color();
const tinted=[];city.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o!==disc&&!tinted.includes(o.material))tinted.push(o.material)});for(const m of tinted)m.base=m.color.clone();
function world(dt){T+=dt;const P=TIMES[opt.time],k=first?1:1-Math.exp(-dt*1.6);first=false;now.top.lerp(cc.set(P.top),k);now.hor.lerp(cc.set(P.hor),k);scene.fog.color.lerp(cc.set(P.fog),k);sun.color.lerp(cc.set(P.sun),k);
 now.lit=lerp(now.lit,P.lit,k);now.dim=lerp(now.dim,P.dim,k);sun.intensity=lerp(sun.intensity,P.si,k);hemi.intensity=lerp(hemi.intensity,P.hi,k);wallMat.emissiveIntensity=now.lit;stars.material.opacity=lerp(stars.material.opacity,opt.time==2?.95:0,k);disc.scale.setScalar(lerp(disc.scale.x,opt.time==2?.6:1,k));disc.material.color.lerp(cc.set(['#fff6d8','#ff9a52','#f4f1df'][opt.time]),k);
 for(const m of tinted)m.color.copy(m.base).multiply(shade.setScalar(now.dim));
 const y=camera.position.y;city.visible=y>-3;sky.visible=city.visible;sea.visible=y<9;sky.position.copy(camera.position);
 if(city.visible){cars(dt);birds(T);clouds.rotation.y=T*.003;wheel.g.rotation.z=T*.07;wheel.cabs.forEach((c,i)=>{const a=i*PI/8;c.position.set(cos(a)*wheel.R,sin(a)*wheel.R,0);c.rotation.z=-T*.07});train.position.x=(T*15)%1000-420;bigDuck.position.y=sin(T*.9)*.18;bigDuck.rotation.y=PI+sin(T*.13)*.9;for(const b of balloons)b.position.set(b.at[0]+sin(T*.05+b.at[3]*2)*14,b.at[1]+sin(T*.2+b.at[3])*3,b.at[2]+cos(T*.05+b.at[3])*10)}
 if(sea.visible)for(const f of swim)f(T)}
function frame(dt){run(dt);pose();eye(dt);deco.update(dt,lift.y,ovw>0?5:2);world(dt);stepSound(dt)}
let last=0;const tick=t=>{requestAnimationFrame(tick);const dt=min(.05,(t-last)/1000||0);last=t;frame(dt);gl.render(scene,camera)};
size();ui();document.fonts&&document.fonts.load('40px "Game Title"','0').then(()=>{ledF='';ui()},()=>{});requestAnimationFrame(tick);
// 가족과 인형의 이름은 열쇠가 있는 기기에서만 풀린다
(async()=>{let key=(location.hash.match(/^#s=([\w-]{22})$/)||[])[1];try{if(key)localStorage.setItem('duck-key',key);else key=localStorage.getItem('duck-key')}catch{}if(!key||!window.crypto||!crypto.subtle)return;
 try{const raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),q=await fetch('homes.bin?v=3');if(!q.ok)return;const b=await q.arrayBuffer(),k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))));
  for(const F of FLOORS)if(d[F[0]])F[1]=d[F[0]];for(const n in d.pet||{})if(ITEMS[n])ITEMS[n][0]=d.pet[n];drawSigns();ui()}catch{}})();
// 점검용
window.__lift={lift,deco,get ed(){return ed},opt,call,look,gl,scene,camera,skip(s){for(let t=0;t<s;t+=.02){run(.02);pose();eye(.02);deco.update(.02,lift.y,2)}world(.02);ui();gl.render(scene,camera)},get ac(){return ac},get out(){return out},set yaw(v){tyaw=yaw=v}};
}
