// 세탁실: 기계가 돌아가는 순서, 버튼, 소리, 화면
{
const $=id=>document.getElementById(id),icon=n=>`<svg class="i" viewBox="0 -960 960 960" aria-hidden="true"><path d="${ICONS[n]||''}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const opt={vol:60,mute:false,music:true};try{Object.assign(opt,JSON.parse(localStorage.getItem('laundry')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('laundry',JSON.stringify(opt))}catch{}};
let gl;try{gl=new THREE.WebGLRenderer({canvas:$('c'),antialias:true})}catch(e){document.body.innerHTML='<p id="fail">3D 화면을 열지 못했습니다. 브라우저를 최신 버전으로 업데이트한 뒤 다시 열어 주세요.</p>';throw e}
gl.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2));gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.05,20);scene.background=new THREE.Color('#dfe8e2');
// 반짝임에 비칠 환경: 밝은 천장등과 창
{const e=new THREE.Scene();e.background=new THREE.Color('#8f979b');const b=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);e.add(m)};b(3,.1,1.2,-1,4,1,new THREE.Color(3,3,3));b(3,.1,.6,1,4,-2,new THREE.Color(2.4,2.4,2.5));b(.1,3,2,-5,2,0,new THREE.Color(1.6,1.8,2));b(12,.1,12,0,-2,0,'#8b7c66');const p=new THREE.PMREMGenerator(gl);scene.environment=p.fromScene(e,.03).texture;p.dispose()}
const sun=new THREE.DirectionalLight('#fff8ec',1.75);sun.position.set(-1.0,3.2,1.7);sun.target.position.set(0,.5,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-1.15,right:1.15,top:1.1,bottom:-1.1,near:.5,far:6});sun.shadow.bias=-.0012;sun.shadow.normalBias=.012;scene.add(sun,sun.target,new THREE.HemisphereLight('#fff','#e2d6c0',.9));
makeRoom(scene);const W3=makeWasher(scene),D3=makeDryer(scene),water=makeWater(W3.T);W3.deep.forEach(m=>sink(m));

/* ---------- 빨래 ---------- */
// 모양을 사진처럼 찍어 천의 무늬나 고르기 그림으로 쓴다
function shot(obj,cam,w,h){const rt=new THREE.WebGLRenderTarget(w,h,{samples:4,colorSpace:THREE.SRGBColorSpace}),s=new THREE.Scene();s.add(obj);const bg=gl.getClearAlpha();gl.setClearAlpha(0);gl.setRenderTarget(rt);gl.clear();gl.render(s,cam);const px=new Uint8Array(w*h*4);gl.readRenderTargetPixels(rt,0,0,w,h,px);gl.setRenderTarget(null);gl.setClearAlpha(bg);rt.dispose();
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);for(let y=0;y<h;y++)d.data.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=0;i<d.data.length;i+=4){const a=d.data[i+3]/255;for(let e=0;e<3;e++){d.data[i+e]=a?Math.min(255,d.data[i+e]/a):0}}g.putImageData(d,0,0);return c}
const kitOf=f=>{const k=new Kit();f(k);return k},basic=()=>new THREE.MeshBasicMaterial({vertexColors:true});
const flat=(f,back)=>{const m=new THREE.Mesh(kitOf(f).geo(),basic());m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,w=(b.max.x-b.min.x)/2,h=(b.max.z-b.min.z)/2,c=new THREE.OrthographicCamera(-w,w,h,-h,.1,10);c.position.set(cx,5,cz);c.up.set(0,0,-1);c.lookAt(cx,0,cz);return shot(m,c,512,768)};
const paintOf=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const quilt=(base,line,deco)=>paintOf(768,864,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let y=0;y<9;y++)for(let x=0;x<8;x++){const X=(x+.5)*96,Y=(y+.5)*96,q=g.createRadialGradient(X-10,Y-12,4,X,Y,66);q.addColorStop(0,'#ffffff59');q.addColorStop(.6,'#ffffff00');q.addColorStop(1,'#28406030');g.fillStyle=q;g.fillRect(x*96,y*96,96,96)}
 if(deco)for(let y=0;y<9;y++)for(let x=0;x<8;x++)if((x+y)%2==0){const X=(x+.5)*96,Y=(y+.5)*96;g.fillStyle=(x+y*3)%4<2?'#fff':'#ffe27a';g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-TAU/4,r=i%2?11:25;g.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}g.closePath();g.fill()}
 g.strokeStyle=line;g.lineWidth=3;g.setLineDash([9,6]);for(let i=1;i<9;i++){g.beginPath();g.moveTo(0,i*96);g.lineTo(w,i*96);if(i<8){g.moveTo(i*96,0);g.lineTo(i*96,h)}g.stroke()}g.setLineDash([]);g.lineWidth=20;g.strokeStyle=deco?'#fff':'#d8e6f2';g.strokeRect(0,0,w,h)});
const towel=(c,d)=>paintOf(256,512,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){g.fillStyle=i%2?'#ffffff30':'#00000012';g.fillRect((i*73.7)%w,(i*131.3)%h,3,4)}g.fillStyle=d;for(const y of[40,60,h-68,h-48])g.fillRect(0,y,w,y==40||y==h-48?8:14)});
const same=c=>[c,c],LOAD={
 duvet:{name:'별 이불',size:[24,27],faces:()=>[quilt('#6fb6ea','#3f86bd',true),quilt('#fff3c9','#e3bd62')],big:true},
 mat:{name:'사자 낮잠이불',size:[17,25],faces:()=>[flat(k=>lionMat(k,0)),flat(k=>lionMat(k,2))],cut:true,big:true},
 lion:{name:'사자 베개',size:[8,7],kit:k=>lionPillow(k)},
 bunny:{name:'토끼 베개',size:[9,5],kit:k=>pillowKit(k)},
 yellow:{name:'노란 수건',size:[8,15],faces:()=>same(towel('#f7d465','#fff'))},
 mint:{name:'초록 수건',size:[8,15],faces:()=>same(towel('#93cfb4','#fff'))}};
const cache={};
function dress(key,o){const L=LOAD[key],wet={value:0},mk=e=>sink(new THREE.MeshStandardMaterial({roughness:.92,envMapIntensity:.95,...e}),wet);let s;
 if(L.kit){const c=cache[key]||(cache[key]=kitOf(L.kit));s=new Plush(o,c,mk({vertexColors:true}))}
 else{const F=cache[key]||(cache[key]=L.faces().map(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})),cut=L.cut?{alphaTest:.5}:{};s=new Sheet(o,mk({map:F[0],side:THREE.FrontSide,...cut}),mk({map:F[1],side:THREE.BackSide,...cut}))}
 s.wet=wet;s.key=key;return s}
// 고르기 그림
function thumb(key){const L=LOAD[key];let c;if(L.kit){const m=new THREE.Mesh(kitOf(L.kit).geo(),basic());m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,r=Math.max(b.max.x-b.min.x,b.max.y-b.min.y)/2*1.05,x=(b.min.x+b.max.x)/2,y=(b.min.y+b.max.y)/2,q=new THREE.OrthographicCamera(-r,r,r,-r,.1,10);q.position.set(x,y,5);c=shot(m,q,168,168)}else c=(cache[key]||(dressTex(key),cache[key]))[0].image;return paintOf(168,168,g=>{const s=Math.min(164/c.width,164/c.height),w=c.width*s,h=c.height*s;if(!L.kit&&!L.cut){g.beginPath();g.roundRect(84-w/2,84-h/2,w,h,10);g.clip()}g.drawImage(c,84-w/2,84-h/2,w,h)}).toDataURL()}
function dressTex(key){cache[key]=LOAD[key].faces().map(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})}

/* ---------- 두 기계 ---------- */
const mach=(kind,at)=>{const g=new THREE.Group();g.position.copy(at);scene.add(g);return{kind,sim:new Soft(kind),g,skins:[],on:false,run:false,st:null,q:[],t:0,open:0,openTo:0,load:false,stay:false,done:false,V:0,A:0}};
const W=mach('wash',new THREE.Vector3(-.42,0,-.02)),D=mach('dry',new THREE.Vector3(.42,D3.cy,0));
Object.assign(W,{level:0,om:0,omA:0,foam:0,pulA:0,flow:0,temp:2,high:4,wash:3,rinse:1,dry:3,course:0,later:0,hold:0,dir:1,turn:0,soap:false});
Object.assign(D,{course:0,eco:1,deg:2,tim:0,anti:false,hot:0});
const FLOW=['강','중','약'],TEMP=['온수','온냉수','냉수'],HIGH=[1,2,3,4,5,6,7,8,9,10],MINS=[3,6,9,10,13,14,15,18,21,25],DRYS=['약','중','강','건조맞춤'];
//            이름, 물살, 온도, 물높이, 세탁, 헹굼, 탈수
const CO=[['표준',0,2,6,4,1,3],['울/섬세',2,1,5,1,1,0],['이불',1,2,9,5,1,2],['조용조용',2,2,6,6,1,0],['애벌+표준',0,2,7,7,2,3],['급속',0,2,5,1,0,3],['안심헹굼',0,2,9,4,3,3],['통세척',0,0,9,5,1,2]];
const DC=[['표준',60],['인공지능건조',55],['이불',80],['소량급속',30],['침구털기',20],['다운로드코스',45],['통살균',40],['콘덴서케어',35],['패딩리프레쉬',30]];
const course=i=>{W.course=i;[,W.flow,W.temp,W.high,W.wash,W.rinse,W.dry]=CO[i]};course(0);
const SEC=3,DSEC=1.6,yOf=l=>l<=0?-9:.47+l*.0345,goal=()=>HIGH[W.high];
// 세탁 순서. [종류, 분, 켜질 등]
function plan(){const q=[],sp=[3,5,7,9][W.dry];if(W.course==4)q.push(['fill',4,0],['soak',5,0],['wash',5,1],['drain',2,1]);q.push(['fill',5,1],['wash',MINS[W.wash],1],['drain',2,1]);for(let i=0;i<=W.rinse;i++)q.push(['spin',3,4],['fill',5,2],['rinse',6,3],['drain',2,3]);q.push(['spin',sp,4]);return q}
const lens={fill:()=>99,drain:()=>99},secs=s=>s[1]*SEC;
function left(){if(!W.on)return 0;const q=W.q.length?W.q:plan();return q.reduce((a,s)=>a+s[1],0)-(W.st?Math.min(W.st[1]-.5,W.t/SEC):0)}
const dryMin=()=>D.tim?[0,30,40,50,60,70][D.tim]:Math.round(DC[D.course][1]*[1.2,1,.7][D.eco]*[1.25,1.1,1,.9,.8][D.deg]/5)*5;
const dleft=()=>D.st?Math.max(0,D.st[1]-D.t/DSEC):dryMin();
const count=m=>m.skins.length;
function put(m,key,wet=0){const L=LOAD[key],o=m.sim.add(key,...L.size,!!L.kit);if(!o)return false;const s=dress(key,o);s.wet.value=wet;m.skins.push(s);m.g.add(s.mesh);s.update(m.sim.p);return true}
function empty(m){const l=m.skins.map(s=>[s.key,s.wet.value]);for(const s of m.skins){m.g.remove(s.mesh);s.g.dispose()}m.skins=[];m.sim.clear();return l}
function start(m){if(!m.on)power(m);if(m.load)loaded();m.openTo=0;m.done=false;if(m==W){if(!W.st){W.q=plan();W.soap=true;W.hold=W.later*8;next()}}else if(!D.st){D.st=['dry',dryMin()];D.t=0;D.wet0=Math.max(0,...D.skins.map(s=>s.wet.value))}m.run=true}
function next(){W.st=W.q[0]||null;W.t=0;W.turn=0;if(W.st){if(W.st[0]=='fill')W.soap=W.st[2]<2;return}W.run=false;W.done=true;W.later=0;song()}
function stepOn(m){if(m==W){W.q.shift();next()}else D.t=1e9;ui()}
function power(m){m.on=!m.on;if(!m.on){m.run=false;m.st=null;m.q=[];m.done=false;m.stay=false;if(m==W)W.later=0}else if(m==W&&W.skins.some(s=>LOAD[s.key].big))course(2);else if(m==D&&D.skins.some(s=>LOAD[s.key].big))D.course=2;sfx(m.on?'on':'off')}
const toggle=m=>{if(m.run){m.run=false;sfx('pause')}else{start(m);sfx('go')}ui()};

/* ---------- 움직임 ---------- */
let view='room',near=false,time=0;
function runWash(dt){const s=W.st,go=W.run&&W.open<.05;let om=0,V=0,pour=0,k=s&&s[0];
 if(go&&s){if(W.hold>0)W.hold-=dt;else{W.t+=dt;
  if(k=='fill'){pour=1;const g=goal();W.level=Math.min(g,W.level+dt*.62);if(W.level>=g&&W.t>1){W.q.shift();next()}}
  else if(k=='drain'){W.level=Math.max(0,W.level-dt*1.9);if(W.level<=0&&W.t>1.5){W.q.shift();next()}}
  else if(k=='spin'){V=[9,13,17,21][s[1]==3?1:W.dry]*Math.min(1,W.t/7)*(W.t>secs(s)-3&&!W.stay?Math.max(0,(secs(s)-W.t)/3):1);W.level=0;if(W.stay)W.t=Math.min(W.t,secs(s)-3.1);if(W.t>=secs(s)){W.q.shift();next()}}
  else{// 세탁, 헹굼, 불림: 한쪽으로 한참 돌고 잠깐 쉬었다가 반대로 돈다
   const g=goal();if(W.level<g-.02){W.level=Math.min(g,W.level+dt*.9);pour=.7}else if(W.level>g+.02)W.level=Math.max(g,W.level-dt*1.2);
   W.turn+=dt;const len=W.course==2?9:6.5;if(W.turn>len){W.turn=0;W.dir*=-1}om=W.turn<len-1?W.dir*[5.2,3.9,2.6][W.flow]*(k=='soak'?.3:1):0;if(W.stay)W.t=Math.min(W.t,secs(s)-1);if(W.t>=secs(s)){W.q.shift();next()}}}}
 const spin=k=='spin'&&go;W.pour=mix(W.pour||0,pour,1-Math.exp(-dt*4));W.om=mix(W.om,W.level>0?om:0,1-Math.exp(-dt*(om?1.1:.75)));W.omA+=W.om*dt;
 // 통과 바닥판은 서로 반대로 돈다
 const pv=k=='spin'?V:om*1.15,dv=k=='spin'?V:-om*.28;W.V=mix(W.V,dv,1-Math.exp(-dt*2.2));W.pv=mix(W.pv||0,pv,1-Math.exp(-dt*3));W.A+=W.V*dt;W.pulA+=(W.pv-W.V)*dt;
 W.foam=mix(W.foam,W.level<.2?0:k=='wash'?.46:k=='soak'?.4:W.soap?.38:k=='rinse'?.13:.1,1-Math.exp(-dt*.5));
 const S=W.sim;S.level=yOf(W.level);S.om=W.om;S.stir=Math.min(.42,Math.abs(W.om)*.075);S.drumV=W.V;S.lid=W.open<.3;S.frame(k=='spin'&&W.level<=0,W.A);
 for(const q of W.skins){const y=W.level;q.wet.value=y>.5?Math.min(1,q.wet.value+dt/6):k=='spin'&&go?Math.max(.45,q.wet.value-dt*.03):q.wet.value}S.soak=W.skins.length?Math.min(1,W.skins[0].wet.value):0;
 W.shake=k=='spin'?Math.min(1,Math.abs(W.V)/20):0}
function runDry(dt){const go=D.run&&D.open<.05;let V=0;if(go&&D.st){D.t+=dt;const L=D.st[1]*DSEC;if(D.stay)D.t=Math.min(D.t,L-2);V=[5.1,5.6,6][D.eco];for(const s of D.skins)s.wet.value=Math.max(0,(D.wet0||0)*(1-D.t/(L*.85)));if(D.t>=L){D.st=null;D.run=false;D.done=true;D.rest=0;V=0;song()}}
 else if(D.done&&D.anti&&D.on&&D.open<.05){D.rest+=dt;if(D.rest%9>4)V=3.4}
 D.V=mix(D.V,-V,1-Math.exp(-dt*1.6));D.A+=D.V*dt;D.hot=mix(D.hot,go&&D.st?Math.min(1,D.t/8)*(DC[D.course][0]=='통살균'?1:.35+.5*Math.max(0,...D.skins.map(s=>s.wet.value),0)):0,1-Math.exp(-dt*.6));D.sim.drumV=D.V;D.sim.drum=D.A}
function pose(dt){for(const m of[W,D])m.open=mix(m.open,m.openTo,1-Math.exp(-dt*4.5));if(W.openTo==0&&W.open<.01)W.open=0;if(D.openTo==0&&D.open<.01)D.open=0;
 W3.lidIn.rotation.x=-W.open*1.72;D3.door.rotation.y=-D.open*2.05;W3.drum.rotation.y=W.A;W3.pul.rotation.y=W.pulA;W.g.rotation.y=W.sim.spin?W.A:0;D3.drum.rotation.z=D.A;
 const sh=W.shake*.0011;W3.G.position.x=-.42+Math.sin(time*61)*sh;W.g.position.x=W3.G.position.x;
 const y=yOf(W.level),dip=Math.min(.055,W.om*W.om*.0021);WATER.lv.value=y;WATER.dip.value=dip;WATER.mur.value=W.foam;WATER.tint.value.set(['#a9d6d3','#9acfd8','#8fc6dc'][W.temp]);water.mesh.visible=W.level>.02;water.mesh.position.y=y;const u=water.u;u.t.value=time;u.ang.value=W.omA;u.foam.value=W.foam;u.chop.value=Math.min(1,Math.abs(W.om)/4)*Math.sign(W.om||1);u.pour.value=W.pour;
 W3.stream.visible=W.pour>.02;if(W3.stream.visible){bendStream(W3.stream,Math.max(.46,y));W3.fall.uniforms.t.value=time;W3.fall.uniforms.o.value=W.pour}
 D3.fogM.uniforms.t.value=time;D3.fogM.uniforms.o.value=D.hot*.4;D3.lamp.intensity=mix(D3.lamp.intensity,D.on||D.open>.1?.75:.4,.08);D3.dial.rotation.z=-D.course*TAU/9}
const watch=m=>view=='room'||(m==W?view=='wash':view=='dry');
function simulate(dt){for(const m of[W,D])if(watch(m)&&m.skins.length&&!(m==W&&view=='room'&&W.open<.05)){m.sim.step(dt);for(const s of m.skins)s.update(m.sim.p)}}

/* ---------- 보는 곳 ---------- */
const VIEW={room:{t:[0,.6,.1],d:[0,.32,1],r:.74,w:.86},wash:{t:[-.42,.885,.0],d:[0,1,.44],r:.335,w:.34},washNear:{t:[-.42,.85,-.03],d:[0,1,.3],r:.275,w:.275},washOpen:{t:[-.42,.95,-.02],d:[0,1,.75],r:.4,w:.38},dry:{t:[.42,.555,.3],d:[0,.12,1],r:.335,w:.36},dryNear:{t:[.42,.53,.3],d:[0,.02,1],r:.232,w:.232},dryOpen:{t:[.36,.555,.3],d:[-.12,.18,1],r:.4,w:.5}};
const cam={t:new THREE.Vector3(0,.66,.1),p:new THREE.Vector3(0,1.6,4),yaw:0,pit:0,zoom:1,ox:0,oy:0,first:true};
function look(dt){const m=view=='wash'?W:view=='dry'?D:null,v=VIEW[view+(m&&m.openTo?'Open':near&&m?'Near':'')],w=innerWidth,h=innerHeight,el=$('tray').hidden?view=='wash'?$('wp'):view=='dry'?$('dp'):null:$('tray'),bot=el&&!el.hidden?h-el.getBoundingClientRect().top:12,top=near||h<560?12:w<900&&!$('say').hidden?$('say').getBoundingClientRect().bottom+8:84,free=Math.max(120,h-bot-top),side=w>=900&&!near?Math.max(0,288-(w-Math.min(w,free*1.1))/2):0,wide=w-side;
 const tan=Math.tan(camera.fov*Math.PI/360),dist=Math.max(v.r/(tan*free/h),v.w/(tan*wide/h))/cam.zoom,d=new THREE.Vector3(...v.d).normalize(),a=new THREE.Spherical().setFromVector3(d);a.theta+=cam.yaw;a.phi=clamp(a.phi+cam.pit,.12,1.62);d.setFromSpherical(a);const T=new THREE.Vector3(...v.t),P=T.clone().addScaledVector(d,dist),k=cam.first?1:1-Math.exp(-dt*3.6);cam.first=false;cam.t.lerp(T,k);cam.p.lerp(P,k);cam.p.y=Math.max(.12,cam.p.y);camera.position.copy(cam.p);camera.up.set(0,1,0);camera.lookAt(cam.t);
 cam.ox=mix(cam.ox,-side/2,k);cam.oy=mix(cam.oy,(bot-top)/2,k);camera.setViewOffset(w,h,cam.ox,cam.oy,w,h)}
function goTo(v){if(W.load||D.load)loaded();view=v;near=false;cam.yaw=cam.pit=0;cam.zoom=1;ui()}
const touch=new Map();let moved=0,pinch=0;const cv=$('c');
cv.addEventListener('pointerdown',e=>{audio();touch.set(e.pointerId,[e.clientX,e.clientY]);if(touch.size==1)moved=0;pinch=0;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{const t=touch.get(e.pointerId);if(!t)return;const dx=e.clientX-t[0],dy=e.clientY-t[1];t[0]=e.clientX;t[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(touch.size==1){const m=view=='room'?.5:view=='dry'?.7:9;cam.yaw=clamp(cam.yaw-dx*.004,-m,m);cam.pit=clamp(cam.pit-dy*.003,view=='room'?-.5:-.9,view=='wash'?.5:.12)}else{const[a,b]=[...touch.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.zoom=clamp(cam.zoom*d/pinch,.7,1.6);pinch=d}});
const ray=new THREE.Raycaster(),hitOf=e=>{ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);return ray.intersectObjects([W3.G,D3.G],true)[0]};
const inside=(o,g)=>{while(o){if(o==g)return true;o=o.parent}return false};
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{const was=touch.size;touch.delete(e.pointerId);pinch=0;if(n!='pointerup'||was!=1||moved>12)return;const h=hitOf(e);if(!h)return;const m=inside(h.object,W3.G)?W:D;if(view=='room'){sfx('tap');goTo(m==W?'wash':'dry')}else if(near){near=false;ui()}else if(m==(view=='wash'?W:D)&&!m.run&&!m.load&&inside(h.object,m==W?W3.lid:D3.door)){m.openTo=m.openTo?0:1;sfx(m.openTo?'open':'shut');ui()}});
cv.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=clamp(cam.zoom*Math.exp(-e.deltaY*.0012),.7,1.6)},{passive:false});

/* ---------- 버튼과 글 ---------- */
const COLS=[['flow','물살','waves',FLOW],['temp','온냉수','device_thermostat',TEMP],['high','물높이','water_full',HIGH,1],['wash','세탁 분','local_laundry_service',MINS,1],['rinse','헹굼 회','water_drop',[1,2,3,4]],['dry','탈수','cyclone',DRYS]];
const colEl={};for(const[k,name,ic,list,two]of COLS){const c=document.createElement('div');c.className='col';const L=list.map((v,i)=>[v,i]);if(k!='flow'&&k!='temp')L.reverse();let O=L;if(two)O=[0,1,2,3,4].flatMap(i=>[L[i*2+1],L[i*2]]);c.innerHTML=`<ul${two?' class="two"':''}>${O.map(([v,i])=>`<li data-n="${i}">${v}</li>`).join('')}</ul><button aria-label="${name}">${icon(ic)}</button><span>${name}</span>`;colEl[k]=c;$('cols').append(c);
 c.querySelector('button').addEventListener('click',()=>{audio();if(!W.on)power(W);W[k]=(W[k]+(k=='flow'||k=='temp'?1:-1)+list.length)%list.length;if(W.st)rePlan(k);sfx('key');ui()})}
for(const n of[0,4]){const c=document.createElement('div');c.className='col';c.innerHTML=`<ul>${CO.slice(n,n+4).map((v,i)=>`<li data-n="${n+i}">${v[0]}</li>`).join('')}</ul><button aria-label="코스 ${n?2:1}">${icon('checkroom')}</button><span>코스 ${n?2:1}</span>`;colEl['c'+n]=c;$('cols').append(c);
 c.querySelector('button').addEventListener('click',()=>{audio();if(!W.on)power(W);course(W.course>=n&&W.course<n+4?n+(W.course-n+1)%4:n);if(W.st)rePlan('all');sfx('key');ui()})}
// 돌아가는 중에 바꾸면 남은 순서만 새로 맞춘다
function rePlan(k){if(k=='high'||k=='flow'||k=='temp')return;const cur=W.q[0],rest=plan().map(s=>s.slice());if(cur[2]<=1){if(cur[0]=='wash')cur[1]=MINS[W.wash];const i=rest.findIndex(s=>s[0]==(cur[0]=='soak'?'soak':'drain'));if(cur[0]=='drain')W.q=[cur,...rest.slice(i+1)];else if(cur[0]=='wash')W.q=[cur,...rest.slice(rest.findIndex(s=>s[0]=='wash')+1)];else W.q=[cur,...rest.slice(cur[0]=='fill'?1:Math.max(1,i+1))]}else{const l=W.q.length,tail=[['spin',[3,5,7,9][W.dry],4]];if(l>1){W.q.splice(-1,1,...tail)}}}
const SEG=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
const digit=(ch,c)=>{const s=ch=='-'?'0001000':SEG[ch]||'0000000',P=['M3 1h12l-2 3H5z','M2 2l3 3v10l-2 2-1-1z','M16 2l-3 3v10l2 2 1-1z','M4 16h10l2 1.5-2 1.5H4l-2-1.5z','M2 19l1-1 2 2v9l-3 3z','M16 19l-1-1-2 2v9l3 3z','M5 30h8l2 3H3z'];return`<svg viewBox="0 0 18 34" aria-hidden="true">${P.map((d,i)=>`<path d="${d}" fill="${s[i]=='1'?c:'#ffffff14'}"/>`).join('')}</svg>`};
const clock=m=>{m=Math.max(0,Math.ceil(m));return[Math.floor(m/60),Math.floor(m%60/10),m%10]};
function led(el,m,on){const d=m.on?on:['','',''],txt=d.join('');if(el.dataset.t==txt)return;el.dataset.t=txt;const c=el.id=='wled'?'#7dff5a':'#f3e6f5';el.innerHTML=digit(d[0],c)+'<i></i>'+digit(d[1],c)+digit(d[2],c);el.classList.toggle('off',!m.on);el.setAttribute('aria-label',m.on&&d[0]!='-'?`${d[0]}시간 ${d[1]}${d[2]}분 남음`:'꺼짐')}
$('dcs').innerHTML=DC.slice(0,6).map((c,i)=>`<li data-n="${i}">${c[0]}</li>`).join('');
const OPTS=[['절약모드',()=>['에너지','자동','스피드'][D.eco],()=>D.eco=(D.eco+1)%3],['건조정도',()=>['강력','조금 강력','보통','조금 섬세','섬세'][D.deg],()=>D.deg=(D.deg+1)%5],['시간건조',()=>D.tim?dryMin()+'분':'자동',()=>D.tim=(D.tim+1)%6],['구김방지',()=>D.anti?'켜짐':'꺼짐',()=>D.anti=!D.anti],['통살균',null,6],['패딩리프레쉬',null,8]];
OPTS.forEach(([n,f,g])=>{const b=document.createElement('button');b.innerHTML='<b></b><span></span>';b.firstChild.textContent=n;b.addEventListener('click',()=>{audio();if(!D.on)power(D);if(f)g();else D.course=D.course==g?0:g;if(D.st&&n!='구김방지')D.st[1]=dryMin();sfx('key');ui()});$('opts').append(b)});
const turnDial=n=>{audio();if(!D.on)power(D);D.course=(D.course+n+9)%9;if(D.st)D.st[1]=dryMin();sfx('tick');ui()};
{const e=$('dial');let a0=null,sum=0,mv=0;const ang=v=>{const r=e.getBoundingClientRect();return Math.atan2(v.clientY-r.top-r.height/2,v.clientX-r.left-r.width/2)};e.addEventListener('pointerdown',v=>{a0=ang(v);sum=mv=0;try{e.setPointerCapture(v.pointerId)}catch{}});e.addEventListener('pointermove',v=>{if(a0==null)return;let d=ang(v)-a0;d=(d+3*Math.PI)%TAU-Math.PI;a0=ang(v);sum+=d;mv+=Math.abs(d);while(Math.abs(sum)>.5){turnDial(Math.sign(sum));sum-=.5*Math.sign(sum);mv=9}});for(const n of['pointerup','pointercancel'])e.addEventListener(n,()=>a0=null);e.addEventListener('click',()=>{if(mv<.4)turnDial(1);mv=0})}
const STAGE={fill:['물 받는 중','물이 콸콸 차오르고 있어요'],soak:['불리는 중','물에 푹 담가 때를 불려요'],wash:['세탁 중','빙글빙글 돌고 있어요'],rinse:['헹구는 중','깨끗한 물로 헹구고 있어요'],drain:['물 빼는 중','물이 쪼르르 내려가요'],spin:['탈수 중','통이 빙글빙글 빠르게 돌아요']};
let act=null,act2=null;
function text(){const m=view=='wash'?W:view=='dry'?D:null;if(!m)return['세탁실','세탁기나 건조기를 눌러 보세요'];
 if(m.load)return[m==W?'빨래 넣기':'건조할 빨래 넣기','넣고 싶은 것을 눌러 주세요'];if(m.st&&!m.run)return['잠깐 멈췄어요','동작 버튼을 누르면 다시 돌아요'];
 if(m==W){if(W.st)return W.hold>0?['예약했어요','조금 뒤에 저절로 시작해요']:STAGE[W.st[0]];if(W.done)return['다 됐어요',count(W)?'빨래를 건조기로 옮겨 볼까요?':'통이 깨끗해졌어요'];return['통돌이 세탁기',W.level>.1?'통에 물이 남아 있어요':count(W)?'동작 버튼을 누르면 시작해요':'빨래를 넣거나 물만 돌려 볼 수 있어요']}
 if(D.st)return['건조 중',count(D)?'따뜻한 바람에 데굴데굴 굴러요':'빈 통이 빙글빙글 돌아요'];if(D.done)return['다 말랐어요','보송보송하고 따뜻해요'];return['드럼건조기',count(D)?'동작 버튼을 누르면 시작해요':'빨래를 넣어 주세요']}
let shown='';
function ui(){const m=view=='wash'?W:view=='dry'?D:null,tray=W.load||D.load,[a,b]=text();$('what').textContent=a;if($('hint').textContent!=b)$('hint').textContent=b;
 document.querySelectorAll('[data-v]').forEach(e=>{const on=e.dataset.v==view;e.setAttribute('aria-checked',on);e.tabIndex=on?0:-1});for(const i of['views','say'])$(i).hidden=near;$('near').hidden=!m||tray||near;$('back').hidden=!near;
 $('wp').hidden=view!='wash'||tray||near;$('dp').hidden=view!='dry'||tray||near;$('tray').hidden=!tray;act=act2=null;
 const idle=m&&!m.st&&!tray;if(idle){if(m==W&&W.level>.1&&!W.st)act=['물 빼고 탈수하기','water_drop',()=>{if(!W.on)power(W);W.q=[['drain',2,3],['spin',5,4]];W.openTo=0;next();W.run=true}];
  else if(m==W&&W.done&&count(W))act=D.st?null:['건조기로 옮기기','arrow_forward',move];else if(count(m)&&(m==D&&m.done))act=['빨래 꺼내기','shopping_basket',()=>out(m)];
  else act=['빨래 넣기','shopping_basket',()=>{m.load=true;m.done=false;m.openTo=1;sfx('open')}];
  if(count(m)&&!(m==W&&W.level>.1)&&!(m==D&&m.done))act2=['빨래 꺼내기','logout',()=>out(m)]}
 for(const[id,x]of[['go',act],['more',act2]]){$(id).hidden=!x;if(x&&$(id).dataset.k!=x[0]){$(id).dataset.k=x[0];$(id).innerHTML=icon(x[1])+x[0]}}
 const run=m&&m.st&&m.run&&!(m==W&&W.hold>0),can=run&&(m==D||['wash','rinse','spin','soak'].includes(W.st[0]));$('stay').hidden=!can;$('skip').hidden=!run;if(m)$('stay').setAttribute('aria-pressed',!!m.stay);
 if(view=='wash'){for(const[k,c]of Object.entries(colEl)){const v=k[0]=='c'?W.course:W[k];c.querySelectorAll('li').forEach(e=>e.classList.toggle('on',W.on&&+e.dataset.n==v))}[...$('steps').children].forEach((e,i)=>e.classList.toggle('on',!!W.st&&W.st[2]==i));$('wpow').classList.toggle('lit',W.on);$('wgo').classList.toggle('lit',W.run);$('lateSay').textContent=W.later?W.later+'시간 뒤':'예약'}
 if(view=='dry'){$('dcs').querySelectorAll('li').forEach(e=>e.classList.toggle('on',D.on&&+e.dataset.n==D.course));$('dpow').classList.toggle('lit',D.on);$('dgo').classList.toggle('lit',D.run);$('dial').style.setProperty('--r',D.course*40+'deg');$('dial').setAttribute('aria-label','코스 고르기 다이얼. 지금 '+DC[D.course][0]);$('dmode').className=D.on?'on':'';$('dmode').textContent=D.course>5&&D.on?DC[D.course][0]:'건조';$('dtemp').textContent=!D.on?'':D.st?'건조 중':D.done?'끝':'준비';[...$('opts').children].forEach((e,i)=>{const[n,f,g]=OPTS[i];e.lastChild.textContent=f?f():'코스';e.classList.toggle('on',D.on&&(f?i==3?D.anti:i==2?!!D.tim:true:D.course==g))})}
 if(tray){const t=W.load?W:D;$('tsay').textContent=`${t==W?'세탁기':'건조기'}에 넣을 빨래예요. 여러 개 넣을 수 있어요.`;for(const b of $('bag').children){const k=b.dataset.k,w=W.skins.some(s=>s.key==k)?'세탁기 안':D.skins.some(s=>s.key==k)?'건조기 안':'';b.disabled=!!w;b.lastChild.textContent=w||LOAD[k].name}}
 faces()}
function tick(){led($('wled'),W,W.hold>0?[W.later,0,0]:clock(left()));led($('dled'),D,D.st||D.tim?clock(dleft()):D.on?clock(dryMin()):['','','']);const k=[text().join(),W.st&&W.st[0],W.run,D.run,!!D.st,W.level>.1].join();if(k!=shown){shown=k;ui()}const f=$('wled').dataset.t+$('dled').dataset.t;if(f!=tick.f){tick.f=f;faces()}}
// 기계에 그려진 화면
function faces(){let g=W3.face.g;g.fillStyle='#131416';g.fillRect(0,0,1024,320);g.textAlign='center';g.textBaseline='middle';const F='"Game Body",sans-serif';COLS.forEach(([k,n,,list],i)=>{const x=215+i*68;g.strokeStyle='#e4e7e9';g.lineWidth=2.5;g.beginPath();g.roundRect(x-22,190,44,36,6);g.stroke();g.fillStyle='#d5d9dc';g.font='500 14px '+F;g.fillText(n,x,240);g.fillStyle=W.on?'#ff9a2e':'#55595d';g.font='700 19px '+F;g.fillText(W.on?list[W[k]]:'·',x,168)});for(const i of[0,1]){const x=625+i*68;g.beginPath();g.roundRect(x-22,190,44,36,6);g.stroke();g.fillStyle='#d5d9dc';g.font='500 14px '+F;g.fillText('코스',x,240)}
 g.fillStyle=W.on?'#ff9a2e':'#55595d';g.font='700 19px '+F;g.fillText(W.on?CO[W.course][0]:'·',659,168);g.fillStyle='#050606';g.fillRect(470,84,130,50);g.fillStyle='#7dff5a';g.font='700 40px "Helvetica Neue",Arial';if(W.on){const c=clock(left());g.fillText(`${c[0]}:${c[1]}${c[2]}`,535,111)}
 for(const[x,y,r,on]of[[800,108,24,W.on],[800,190,38,W.run]]){g.strokeStyle=on?'#ffb35c':'#f1f3f4';g.lineWidth=4;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}g.fillStyle='#f1f3f4';g.beginPath();g.moveTo(785,174);g.lineTo(785,206);g.lineTo(803,190);g.fill();g.fillRect(806,175,5,30);g.fillRect(815,175,5,30);g.beginPath();g.arc(800,108,8,0,TAU);g.stroke();g.font='500 17px '+F;g.fillText('전원',858,108);g.fillText('동작/일시정지',900,190);W3.face.needsUpdate=true;
 g=D3.face.g;g.fillStyle='#0d1016';g.fillRect(0,0,1024,320);if(D.on){g.textAlign='left';DC.slice(0,6).forEach((c,i)=>{g.fillStyle=i==D.course?'#fff':'#6d7480';g.font=(i==D.course?700:500)+' 34px '+F;g.fillText(c[0],34,40+i*48)});g.fillStyle='#f3e6f5';g.font='700 84px "Helvetica Neue",Arial';const c=clock(dleft());g.fillText(`${c[0]}:${c[1]}${c[2]}`,320,150);['절약모드','건조정도','시간건조'].forEach((n,i)=>{g.fillStyle='#aab1bd';g.font='500 32px '+F;g.fillText(n,560+i*150,270)})}D3.face.needsUpdate=true}
function out(m){empty(m);m.done=false;m.openTo=1;sfx('flop');setTimeout(()=>{if(!m.load){m.openTo=0;sfx('shut')}},1100)}
function move(){const l=empty(W);W.done=false;W.openTo=1;sfx('flop');setTimeout(()=>{W.openTo=0},900);view='dry';near=false;cam.yaw=cam.pit=0;cam.zoom=1;D.openTo=1;D.done=false;l.forEach(([k,w],i)=>setTimeout(()=>{put(D,k,w);sfx('flop');ui()},700+i*500));setTimeout(()=>{if(!D.on)power(D);if(!D.load){D.openTo=0;sfx('shut')}ui()},1500+l.length*500)}
function loaded(){const m=W.load?W:D;m.load=false;m.openTo=0;if(count(m)&&!m.on)power(m);else if(m==W&&W.skins.some(s=>LOAD[s.key].big))course(2);sfx('shut')}
for(const k of Object.keys(LOAD)){const b=document.createElement('button');b.dataset.k=k;const i=new Image();i.alt='';i.src=thumb(k);b.append(i,document.createElement('span'));b.addEventListener('click',()=>{audio();const m=W.load?W:D;if(!put(m,k)){$('hint').textContent='통이 가득 찼어요';sfx('off');return}sfx('flop');ui()});$('bag').append(b)}
const on=(id,f)=>$(id).addEventListener('click',()=>{audio();f();ui()});
on('go',()=>act&&act[2]());on('more',()=>act2&&act2[2]());on('tdone',loaded);on('wpow',()=>power(W));on('dpow',()=>power(D));$('wgo').addEventListener('click',()=>{audio();toggle(W)});$('dgo').addEventListener('click',()=>{audio();toggle(D)});
on('wlater',()=>{if(!W.on)power(W);if(W.st)return;W.later=(W.later+1)%4;sfx('key')});on('stay',()=>{const m=view=='wash'?W:D;m.stay=!m.stay;sfx('key')});on('skip',()=>{const m=view=='wash'?W:D;m.stay=false;sfx('key');stepOn(m)});
on('near',()=>{near=true;sfx('tap')});on('back',()=>{near=false;sfx('tap')});
document.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>{audio();sfx('tap');goTo(b.dataset.v)}));
const snd=()=>{$('mute').innerHTML=icon(opt.mute?'volume_off':'volume_up');$('mute').setAttribute('aria-label',opt.mute?'소리 켜기':'소리 끄기');$('vol').value=opt.vol;document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-checked',!!+b.dataset.m==opt.music));save()};
$('mute').addEventListener('click',()=>{opt.mute=!opt.mute;audio();snd()});$('vol').addEventListener('input',e=>{opt.vol=+e.target.value;audio();snd()});document.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{opt.music=!!+b.dataset.m;audio();snd()}));
const menu=o=>{$('menu').hidden=$('shade').hidden=!o;(o?$('resume'):$('set')).focus({preventScroll:true})};$('set').addEventListener('click',()=>{audio();sfx('tap');menu(true)});$('resume').addEventListener('click',()=>menu(false));$('shade').addEventListener('click',()=>menu(false));addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('menu').hidden)menu(false)});snd();

/* ---------- 소리 ---------- */
let ac,mast,nb,L={},quiet=null,checking=0,beat=0,nextNote=0,lastHit=0,thumpAt=0;
function loud(){try{if(navigator.audioSession){if(navigator.audioSession.type!='playback')navigator.audioSession.type='playback';return}}catch{}
 if(!matchMedia('(pointer:coarse)').matches)return;if(!quiet){const n=8000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);quiet=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));quiet.loop=true;quiet.setAttribute('playsinline','')}if(quiet.paused)quiet.play().catch(()=>{})}
function check(){if(checking)return;const a=ac,t=a.currentTime;checking=setTimeout(()=>{checking=0;if(ac!==a||document.hidden||a.currentTime>t)return;try{a.close().catch(()=>{})}catch{}ac=null;nextNote=0;audio()},700)}
function audio(){loud();if(ac){if(ac.state!='running')ac.resume().catch(()=>{});check();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();if(ac.state!='running')ac.resume().catch(()=>{});const cp=ac.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=6;cp.connect(ac.destination);
 const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},F=(t,f,to,q=.7)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};mast=G(opt.mute?0:opt.vol/60,cp);const n=ac.sampleRate*5;nb=ac.createBuffer(1,n,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const N=(to,at,rate=1)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,at)},O=(t,f,to)=>{const o=ac.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o};L={};
 L.room=G(.012,mast);N(F('lowpass',420,L.room),0);L.fill=G(0,mast);N(F('bandpass',1250,L.fill,.5),1);N(F('lowpass',420,L.fill),1.6,.8);L.slosh=G(0,mast);L.sf=F('lowpass',500,L.slosh,1.2);N(L.sf,2);L.fizz=G(0,mast);N(F('bandpass',2600,L.fizz,.6),2.4);L.drain=G(0,mast);L.df=F('bandpass',340,L.drain,2.5);N(L.df,3);
 L.motor=G(0,mast);L.mf=F('lowpass',420,L.motor);L.mo=[O('triangle',70,L.mf),O('sine',141,G(.5,L.mf))];L.wind=G(0,mast);L.wf=F('bandpass',400,L.wind,1);N(L.wf,.5);L.dry=G(0,mast);N(F('lowpass',150,L.dry),1.2);N(F('bandpass',520,G(.22,L.dry),.6),3.3);L.dm=O('triangle',58,G(.16,L.dry))}
const tone=(hz,at,len,g,type='sine')=>{const t=ac.currentTime+at,o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.value=hz;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(q).connect(mast);o.start(t);o.stop(t+len+.05)};
const hiss=(at,len,hz,g,q=1)=>{const t=ac.currentTime+at,n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();n.buffer=nb;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+len*.2);v.gain.linearRampToValueAtTime(0,t+len);n.connect(f).connect(v).connect(mast);n.start(t,Math.random()*2,len+.05)};
function sfx(k){if(!ac)return;if(k=='tap')tone(880,0,.12,.1);if(k=='key'){tone(1568,0,.13,.09);tone(3136,0,.07,.012)}if(k=='tick'){hiss(0,.03,2200,.09,2);tone(1319,.005,.08,.06)}if(k=='on')[1047,1319,1568,2093].forEach((h,i)=>tone(h,i*.11,.3,.09));if(k=='off')[1568,1319,1047].forEach((h,i)=>tone(h,i*.12,.3,.08));if(k=='go'){tone(1319,0,.14,.1);tone(1760,.12,.3,.1)}if(k=='pause')tone(1175,0,.25,.09);
 if(k=='open'){hiss(0,.35,700,.06,.8);tone(180,0,.08,.08)}if(k=='shut'){hiss(.18,.12,260,.24,.7);tone(120,.2,.14,.12)}if(k=='flop'){hiss(0,.35,380,.13,.6);hiss(.16,.3,260,.12,.6)}}
// 끝날 때 나오는 노래: 슈베르트 '송어'의 첫머리
const FISH=[[0,1],[5,1],[5,1],[9,1],[9,1],[5,3],[0,1],[0,1.5],[0,.5],[7,.5],[5,.5],[4,.5],[2,.5],[0,3],[0,1],[5,1],[5,1],[9,1],[9,1],[5,3],[5,1],[4,1],[7,1],[10,1],[4,1],[5,3]];
function song(){if(!ac)return;let t=.4;for(const[n,l]of FISH){const h=784*2**(n/12);tone(h,t,Math.max(.3,l*.26),.085);tone(h*2,t,Math.max(.2,l*.16),.014);t+=l*.21}song.end=ac.currentTime+t+.6}
const CH=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]];
function hear(){if(!ac)return;const t=ac.currentTime,set=(p,v,k=.12)=>p.setTargetAtTime(v,t,k),s=W.st&&W.run?W.st[0]:'',w=view=='dry'?.4:1,d=view=='wash'?.4:1,o=Math.abs(W.om),V=Math.abs(W.V);set(mast.gain,opt.mute?0:opt.vol/60);
 set(L.fill.gain,(W.pour||0)*.17*w*(.85+.15*Math.sin(time*9)));const beatw=.62+.38*Math.sin(W.omA*2+Math.sin(time*2.3));set(L.slosh.gain,W.level>.3?Math.min(.34,o*.085)*beatw*w:0,.06);set(L.sf.frequency,380+o*70+160*beatw);set(L.fizz.gain,W.level>.3?Math.min(.03,o*.007)*beatw*w:0);
 set(L.drain.gain,s=='drain'?.5*w*(.55+.45*Math.sin(time*31)*Math.sin(time*7.3)):0,.03);set(L.df.frequency,300+130*Math.sin(time*11),.03);const sp=s=='spin'||W.sim.spin;set(L.motor.gain,(sp?Math.min(.085,V*.0045):s=='wash'||s=='rinse'||s=='soak'?Math.min(.035,Math.abs(W.pv||0)*.008):0)*w);L.mo.forEach((q,i)=>set(q.frequency,(sp?52+V*9:62+Math.abs(W.pv||0)*4)*(i?2.01:1),.2));set(L.wind.gain,sp?Math.min(.075,V*V*.00018)*w:0);set(L.wf.frequency,260+V*32,.2);
 const dv=Math.abs(D.V);set(L.dry.gain,Math.min(.3,dv*.055)*d*(.9+.1*Math.sin(D.A)),.15);set(L.dm.frequency,40+dv*4);
 // 건조기 안에서 빨래가 툭 떨어지는 소리
 if(dv>2&&count(D)){const f=Math.floor(D.A*3/TAU);if(f!=lastHit){lastHit=f;if(t>thumpAt){thumpAt=t+.3;const g=d*Math.min(.2,.05+D.sim.n*.00018);hiss(0,.16,130+Math.random()*50,g*1.6,.8);tone(70+Math.random()*14,0,.15,g*.6)}}}
 if(ac.state!='running')return;const busy=W.run||D.run||(song.end||0)>t;if(nextNote<t)nextNote=t+.1;while(nextNote<t+.3){if(opt.music&&!busy){const c=CH[Math.floor(beat/8)%4],i=beat%8,a=nextNote-t;if(i==0)c.forEach(h=>tone(h,a,2.8,.014,'triangle'));if([0,2,3,5,6].includes(i))tone(c[(beat*5)%3]*(i>4?4:2),a,.8,.022)}beat++;nextNote+=.4}}

/* ---------- 화면 돌리기 ---------- */
function size(){gl.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',size);size();
let last=performance.now(),slow=0;function step(dt){time+=dt;runWash(dt);runDry(dt);simulate(dt);pose(dt);look(dt);tick();hear()}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;step(dt);gl.render(scene,camera);if(dt>.03&&gl.getPixelRatio()>1){if(++slow>90){slow=0;gl.setPixelRatio(Math.max(1,gl.getPixelRatio()-.25));size()}}else slow=Math.max(0,slow-1)}
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){ac.suspend().catch(()=>{});quiet&&quiet.pause()}else{loud();ac.resume().catch(()=>{});last=performance.now()}});
document.fonts&&document.fonts.ready.then(faces);ui();requestAnimationFrame(frame);
window.laundry={W,D,step,put,start,goTo,ui,power,course,loaded,render:()=>gl.render(scene,camera),near:v=>{near=v;ui()},state:()=>({view,near,st:W.st,level:W.level,om:W.om,V:W.V,D:D.st,Dt:D.t})};
}
