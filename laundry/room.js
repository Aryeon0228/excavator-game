// 세탁실과 두 기계의 모양. 세탁기는 x=-.42, 건조기는 x=.42에 놓인다. 앞은 +z. 단위는 미터.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const canvasTex=(w,h,draw,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.g=g;return t};
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.45,metalness:0,...o});
const add=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q};
const lathe=(pts,n=64)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
const rrect=(w,h,r,cx=0,cy=0,P=new THREE.Shape())=>{const x=w/2,y=h/2;P.moveTo(cx-x+r,cy-y);P.lineTo(cx+x-r,cy-y);P.quadraticCurveTo(cx+x,cy-y,cx+x,cy-y+r);P.lineTo(cx+x,cy+y-r);P.quadraticCurveTo(cx+x,cy+y,cx+x-r,cy+y);P.lineTo(cx-x+r,cy+y);P.quadraticCurveTo(cx-x,cy+y,cx-x,cy+y-r);P.lineTo(cx-x,cy-y+r);P.quadraticCurveTo(cx-x,cy-y,cx-x+r,cy-y);return P};
const holeOf=(r,x=0,y=0)=>new THREE.Path().absarc(x,y,r,0,TAU,true);

function makeRoom(scene,env){
 const wall=canvasTex(512,512,(g)=>{g.fillStyle='#f3f7f3';g.fillRect(0,0,512,512);g.strokeStyle='#dbe5de';g.lineWidth=4;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*128);g.lineTo(512,i*128);g.moveTo(i*128,0);g.lineTo(i*128,512);g.stroke()}});wall.wrapS=wall.wrapT=THREE.RepeatWrapping;wall.repeat.set(7,4);
 const floor=canvasTex(512,512,g=>{for(let i=0;i<4;i++){g.fillStyle=['#d9bd94','#d3b589','#dec39b','#d6b98f'][i];g.fillRect(0,i*128,512,128);g.fillStyle='#c2a479';g.fillRect(0,i*128,512,3);g.fillRect((i*190)%512,i*128,3,128)}});floor.wrapS=floor.wrapT=THREE.RepeatWrapping;floor.repeat.set(5,5);
 add(scene,new THREE.PlaneGeometry(7,4),std('#fff',{map:wall,roughness:.6}),0,2,-.42);
 const f=add(scene,new THREE.PlaneGeometry(8,6),std('#fff',{map:floor,roughness:.7}),0,0,2.4);f.rotation.x=-Math.PI/2;f.receiveShadow=true;
 // 선반과 세제통
 add(scene,new THREE.BoxGeometry(1.9,.035,.24),std('#c89f6c'),0,1.72,-.29);
 const bottle=(x,c,cap,h=.24)=>{add(scene,lathe([[0,0],[.062,0],[.066,.02],[.066,h*.7],[.03,h*.88],[.03,h],[0,h]],28),std(c),x,1.738,-.29);add(scene,new THREE.CylinderGeometry(.036,.036,.05,24),std(cap),x,1.738+h+.02,-.29);add(scene,new THREE.CylinderGeometry(.0672,.0672,h*.34,28,1,true),std('#fffdf5'),x,1.738+h*.36,-.29)};
 bottle(-.78,'#5fa8d8','#fff');bottle(-.6,'#f3b9c8','#fff',.2);bottle(-.44,'#8fc79a','#f6d35c',.27);
 for(let i=0;i<3;i++)add(scene,new THREE.ExtrudeGeometry(rrect(.3-.01*i,.055,.024),{depth:.17,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3}),std(['#f7d98a','#f7f4ec','#a9d3e0'][i],{roughness:.95}),.6,1.776+i*.07,-.38);
}

/* ---------- 통돌이 세탁기 ---------- */
function makeWasher(scene){
 const G=new THREE.Group();G.position.x=-.42;scene.add(G);const W={G},white=std('#f6f7f8',{roughness:.28}),black=std('#17191c',{roughness:.22}),gray=std('#a9adb1',{roughness:.4}),dark=std('#7e8387',{roughness:.45});
 // 위에서 본 테두리: 앞이 살짝 둥글게 나왔다. 도형의 y는 뒤쪽(-z)
 const X=.316,B=.3,F=-.3,bow=.035,out=(P=new THREE.Shape(),i=0)=>{const x=X-i,b=B-i,f=F+i,r=.035;P.moveTo(-x+r,b);P.quadraticCurveTo(-x,b,-x,b-r);P.lineTo(-x,f+r);P.quadraticCurveTo(-x,f,-x+r,f-.004);P.quadraticCurveTo(0,f-bow*2,x-r,f-.004);P.quadraticCurveTo(x,f,x,f+r);P.lineTo(x,b-r);P.quadraticCurveTo(x,b,x-r,b);P.closePath();return P};
 const slope=z=>z<.17?mix(1.005,.94,(z+.3)/.47):mix(.94,.89,(z-.17)/.17);
 const lay=g=>g.rotateX(-Math.PI/2);
 let s=out();s.holes.push(holeOf(.275,0,.02));const body=add(G,lay(new THREE.ExtrudeGeometry(s,{depth:.83,bevelEnabled:false,curveSegments:40})),white,0,.05,0);body.castShadow=true;
 add(G,lay(new THREE.ExtrudeGeometry(out(new THREE.Shape(),.012),{depth:.05,bevelEnabled:false})),std('#3a3d40'),0,.02,0);
 // 위쪽 테. 뒤가 높고 앞이 낮다
 s=out();s.holes.push(rrect(.535,.45,.09,0,.035,new THREE.Path()));const c=lay(new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:40})),p=c.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setY(i,p.getY(i)>.5?slope(z):.88)}c.computeVertexNormals();add(G,c,white);
 // 안쪽 흰 바닥과 통 입구
 s=rrect(.545,.46,.09,0,.035);s.holes.push(holeOf(.262,0,.02));add(G,lay(new THREE.ShapeGeometry(s,48)),std('#eef0f2',{roughness:.3}),0,.883,0);
 const T=new THREE.Group();T.position.set(0,0,-.02);G.add(T);W.T=T;
 add(T,lathe([[.262,.884],[.268,.87],[.274,.8],[.274,.42]]),std('#c9cdd1',{side:THREE.DoubleSide}));
 // 도는 통
 const D=W.drum=new THREE.Group();T.add(D);
 const holes=canvasTex(2048,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#e4e8eb');q.addColorStop(.5,'#c7cdd2');q.addColorStop(1,'#b7bec4');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<24;i++){const x=(i+.5)*w/24;if(i%2){for(let j=0;j<6;j++){g.fillStyle='#8f979d';g.beginPath();g.ellipse(x,60+j*78,9,24,0,0,TAU);g.fill();g.fillStyle='#eff2f4';g.beginPath();g.ellipse(x-4,56+j*78,4,18,0,0,TAU);g.fill()}}else for(let j=0;j<13;j++)for(const d of[-18,0,18]){g.fillStyle='#4e565c';g.beginPath();g.arc(x+d,24+j*38+(d?19:0),5,0,TAU);g.fill()}}});
 const steel=W.steel=std('#fff',{map:holes,metalness:.75,roughness:.3,side:THREE.BackSide});W.deep=[steel];
 add(D,new THREE.CylinderGeometry(.254,.254,.36,72,1,true),steel,0,.64,0);
 const ring=std('#b4b9bd',{roughness:.35,side:THREE.DoubleSide});W.deep.push(ring);add(D,lathe([[.254,.8],[.244,.806],[.24,.83],[.243,.856],[.256,.862],[.262,.85]]),ring);
 const low=std('#9da2a6',{side:THREE.DoubleSide});W.deep.push(low);add(D,lathe([[.254,.5],[.246,.49],[.225,.45],[.2,.44],[0,.44]]),low);
 for(let i=0;i<12;i++){const a=i/12*TAU,b=add(D,new THREE.BoxGeometry(.03,.02,.034),low,Math.sin(a)*.24,.482,Math.cos(a)*.24);b.rotation.y=a}
 // 파란 먼지 거름망 두 개
 const blue=std('#1c86a8',{roughness:.35}),cas=std('#b3b7ba');W.deep.push(blue,cas);for(const a of[Math.PI/2,-Math.PI/2]){const g=new THREE.Group();g.rotation.y=a;D.add(g);add(g,new THREE.BoxGeometry(.092,.17,.02),cas,0,.555,.243);const b=add(g,new THREE.SphereGeometry(.048,20,12),blue,0,.585,.234);b.scale.set(1,1.25,.25)}
 // 바닥 날개판
 const A=W.pul=new THREE.Group();D.add(A);const plate=std('#b9bdc0',{roughness:.38}),pit=std('#8b9094',{roughness:.45}),chrome=std('#f3f6f8',{metalness:1,roughness:.12});W.deep.push(plate,pit,chrome);
 add(A,lathe([[.2,.444],[.198,.452],[.12,.449],[.055,.456],[0,.456]]),plate);
 for(let i=0;i<3;i++){const a=i*TAU/3,g=new THREE.Group();g.rotation.y=a;A.add(g);
  const r=add(g,new THREE.SphereGeometry(1,28,16),plate,0,.45,-.122);r.scale.set(.026,.026,.076);const t=add(g,new THREE.SphereGeometry(1,16,10),pit,0,.466,-.12);t.scale.set(.006,.013,.062);
  const q=new THREE.Group();q.rotation.y=Math.PI;g.add(q);add(q,new THREE.CylinderGeometry(.052,.052,.006,36),pit,0,.453,-.122);
  const m=new THREE.Group();m.position.set(0,.457,-.122);q.add(m);for(let j=0;j<4;j++){const e=j*TAU/4,P=[];for(let u=0;u<=5;u++){const d=u/5,b=e+d*1.1;P.push(new THREE.Vector3(Math.cos(b)*d*.043,.004*Math.sin(d*Math.PI),Math.sin(b)*d*.043))}add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),12,.007,8),plate)}
  for(const e of[-1,1])for(let j=-1;j<2;j++){const b=e*.52+j*.13,h=new THREE.Mesh(new THREE.CapsuleGeometry(.0055,.05,4,8),dark);h.position.set(Math.sin(b)*.155,.4515,-Math.cos(b)*.155);h.rotation.set(Math.PI/2,0,b,'YXZ');h.rotation.set(-Math.PI/2,0,-b,'YXZ');g.add(h)}}
 add(A,new THREE.CylinderGeometry(.036,.044,.014,40),pit,0,.46,0);add(A,new THREE.SphereGeometry(.026,28,16,0,TAU,0,Math.PI/2),chrome,0,.466,0);
 for(let i=0;i<3;i++){const b=add(A,new THREE.TorusGeometry(.0095,.0026,8,20),pit,Math.sin(i*TAU/3)*.017,.487,Math.cos(i*TAU/3)*.017);b.rotation.x=-Math.PI/2}
 // 조작부: 앞쪽 검은 판
 const cs=new THREE.Shape(),x=.302;cs.moveTo(-x,-.182);cs.quadraticCurveTo(0,-.215,x,-.182);cs.lineTo(x-.006,-.29);cs.quadraticCurveTo(0,-.355,-x+.006,-.29);cs.closePath();
 W.face=canvasTex(1024,320,g=>{g.fillStyle='#131416';g.fillRect(0,0,1024,320)});const pg=lay(new THREE.ShapeGeometry(cs,30)),pp=pg.attributes.position,uv=pg.attributes.uv;for(let i=0;i<pp.count;i++){const z=pp.getZ(i);pp.setY(i,slope(z)+.003);uv.setXY(i,(pp.getX(i)+.305)/.61,1-(z-.178)/.17)}pg.computeVertexNormals();add(G,pg,std('#fff',{map:W.face,roughness:.25,emissive:'#fff',emissiveMap:W.face,emissiveIntensity:.35}));
 // 투명창 뚜껑
 const tilt=Math.atan2(.065,.47),L=W.lid=new THREE.Group();L.position.set(0,1.0,-.27);G.add(L);const l=W.lidIn=new THREE.Group();L.add(l);L.rotation.x=tilt;
 s=rrect(.6,.452,.04,0,-.226);s.holes.push(rrect(.5,.345,.05,0,-.232,new THREE.Path()));const fr=add(l,lay(new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:3,curveSegments:16})),black,0,.004,0);fr.castShadow=true;
 W.glass=new THREE.MeshStandardMaterial({color:'#dfe9ee',transparent:true,opacity:.1,roughness:.04,metalness:.1,envMapIntensity:1.5,side:THREE.DoubleSide,depthWrite:false});const gl=add(l,lay(new THREE.ShapeGeometry(rrect(.51,.355,.05,0,-.232),16)),W.glass,0,.018,0);gl.renderOrder=6;
 const grip=add(l,new THREE.BoxGeometry(.3,.012,.018),std('#5b6167',{metalness:.5,roughness:.3}),0,.022,.435);grip.renderOrder=1;
 // 물줄기
 W.fall=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 u;uniform float t,o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float s=n(vec2(u.x*22.,u.y*3.+t*7.)),e=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);gl_FragColor=vec4(mix(vec3(.62,.82,.92),vec3(1.),s),o*e*(.45+.5*s));\n#include <colorspace_fragment>\n}'});
 W.stream=add(T,new THREE.PlaneGeometry(.17,1,8,12),W.fall);W.stream.renderOrder=3;add(G,new THREE.BoxGeometry(.24,.05,.03),white,0,.925,-.252);
 return W}
// 물줄기를 물 높이에 맞춰 휘어지게 떨어뜨린다
function bendStream(m,y){const p=m.geometry.attributes.position,top=.915;for(let j=0;j<=12;j++)for(let i=0;i<=8;i++){const t=j/12,k=j*9+i;p.setXYZ(k,(i/8-.5)*(.17-.05*t),mix(top,y,t*t*.8+t*.2),-.212+t*.1)}p.needsUpdate=true}

/* ---------- 물 ---------- */
const NOISE='float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.15+ns(p*8.7)*.07;}';
// 물에 잠긴 것은 깊을수록 물빛이 돈다. u.lv는 세계 좌표의 물 높이
const WATER={lv:{value:-9},dip:{value:0},c:{value:new THREE.Vector3(-.42,0,-.02)},tint:{value:new THREE.Color('#8fc4d6')},mur:{value:0}};
function sink(m,wet){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{wLv:WATER.lv,wDip:WATER.dip,wC:WATER.c,wT:WATER.tint,wM:WATER.mur,wet:wet||{value:0}});
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='varying vec3 vW;uniform float wLv,wDip,wM,wet;uniform vec3 wC,wT;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=1.-.26*wet;').replace('#include <opaque_fragment>','vec2 wr=(vW.xz-wC.xz)/.25;float wd=wLv+wDip*(dot(wr,wr)-.5)-vW.y;if(wd>0.&&dot(wr,wr)<1.15)outgoingLight=mix(outgoingLight,wT*.82,1.-exp(-wd*(2.6+wM*5.)));\n#include <opaque_fragment>')};return m}
function makeWater(T){const pos=[],ix=[],R=26,S=72;for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const a=i/S*TAU,r=j/R;pos.push(Math.cos(a)*r,0,Math.sin(a)*r);if(j<R&&i<S){const b=j*(S+1)+i;ix.push(b,b+1,b+S+1,b+1,b+S+2,b+S+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);
 const u={t:{value:0},ang:{value:0},dip:WATER.dip,foam:{value:0},chop:{value:0},pour:{value:0},night:{value:1}},m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:'varying vec2 p;varying float hgt;uniform float t,ang,dip,chop,pour;void main(){vec3 q=position;p=q.xz;float r=length(p),a=atan(p.y,p.x)+ang;float w=chop*(.5*sin(a*3.+t*2.3)*r+.35*sin(a*5.-t*3.1+r*7.)*r+.3*sin(r*17.-t*7.));float d=length(p-vec2(0.,-.45));w+=pour*.9*sin(d*30.-t*17.)*exp(-d*3.2);hgt=w;q.xz*=.2535;q.y=dip*(r*r-.5)+w*.011;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
 fragmentShader:NOISE+'varying vec2 p;varying float hgt;uniform float t,ang,foam,chop,pour;void main(){float r=length(p),c=cos(ang),s=sin(ang);vec2 q=mat2(c,s,-s,c)*p;float sw=r*2.4*sign(chop+.001);vec2 k=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*q;float e=.07;vec2 m=k*3.6+vec2(t*.13,-t*.1);float a=fb(m),dx=fb(m+vec2(e,0.))-a,dy=fb(m+vec2(0.,e))-a;vec3 n=normalize(vec3(-dx*(1.3+chop*2.),e*2.6,-dy*(1.3+chop*2.)));float sp=pow(max(0.,dot(n,normalize(vec3(-.25,.9,-.35)))),60.);float fr=fb(k*4.2+9.)+.22*r*r+.1*hgt;float d2=length(p-vec2(0.,-.45));float f=smoothstep(1.02-foam*.86,1.16-foam*.72,fr+.12*foam);f=max(f,pour*smoothstep(.34,.05,d2+.12*fb(p*9.+t*3.)));vec2 b=fract(k*17.+fb(k*5.)*2.)-.5;float bub=smoothstep(.5,.2,length(b))*.13;vec3 w=mix(vec3(.45,.74,.87),vec3(.68,.88,.95),a);vec3 col=mix(w+sp*.55,vec3(.90,.94,.965)+bub*.8,f);float al=mix(.26+.18*a+sp*.6,.84,f);gl_FragColor=vec4(col,al);\n#include <colorspace_fragment>\n}'});
 const q=new THREE.Mesh(g,m);q.renderOrder=2;T.add(q);return{mesh:q,u}}

/* ---------- 드럼 건조기 ---------- */
function makeDryer(scene){
 const G=new THREE.Group();G.position.x=.42;scene.add(G);const D={G},cream=std('#f4efe5',{roughness:.5}),black=std('#17181b',{roughness:.3}),cy=.53,z0=.3;
 // 옆과 위는 검정, 앞판은 베이지
 const box=(w,h,d,x,y,z)=>{const q=add(G,new THREE.BoxGeometry(w,h,d),black,x,y,z);q.castShadow=true;return q};box(.02,.95,.6,-.335,.505,-.005);box(.02,.95,.6,.335,.505,-.005);box(.69,.02,.6,0,.975,-.005);box(.69,.95,.02,0,.505,-.3);box(.65,.03,.56,0,.045,0);
 for(const x of[-.28,.28])for(const z of[-.24,.24])add(G,new THREE.CylinderGeometry(.022,.026,.03,16),black,x,.015,z);
 let s=rrect(.7,.955,.02,0,.505);s.holes.push(holeOf(.222,0,cy));const fr=add(G,new THREE.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:3,curveSegments:64}),cream,0,0,z0-.022);fr.castShadow=true;
 const rot=g=>g.rotateX(Math.PI/2);
 add(G,rot(lathe([[.262,.002],[.262,.012],[.25,.014],[.232,.006],[.222,-.004]],72)),std('#efeae1',{side:THREE.DoubleSide}),0,cy,z0+.004);
 // 물통, 전원, 다이얼, 시작, 화면
 add(G,new THREE.ExtrudeGeometry(rrect(.19,.105,.008),{depth:.006,bevelEnabled:true,bevelSize:.002,bevelThickness:.002}),cream,-.235,.905,z0);add(G,new THREE.BoxGeometry(.125,.022,.012),std('#b9b1a4'),-.235,.885,z0+.006);
 const dial=D.dial=new THREE.Group();dial.position.set(-.005,.905,z0);G.add(dial);const dg=add(dial,new THREE.CylinderGeometry(.036,.038,.034,48),std('#22252a',{metalness:.6,roughness:.35}),0,0,.017);dg.rotation.x=Math.PI/2;add(dial,new THREE.BoxGeometry(.003,.014,.002),std('#dfe3e8'),0,.024,.035);
 const icon=(x,d)=>{const t=canvasTex(128,128,g=>{g.fillStyle='#e9e4da';g.fillRect(0,0,128,128);g.strokeStyle='#c9c1b3';g.lineWidth=4;g.beginPath();g.arc(64,64,58,0,TAU);g.stroke();g.strokeStyle=g.fillStyle='#8b8375';g.lineWidth=7;g.lineCap='round';d(g)});const q=add(G,new THREE.CircleGeometry(.018,32),std('#fff',{map:t}),x,.905,z0+.0055)};
 icon(-.085,g=>{g.beginPath();g.arc(64,66,24,-1,4.14);g.stroke();g.beginPath();g.moveTo(64,34);g.lineTo(64,62);g.stroke()});icon(.075,g=>{g.beginPath();g.moveTo(38,42);g.lineTo(38,86);g.lineTo(68,64);g.fill();g.fillRect(74,42,7,44);g.fillRect(88,42,7,44)});
 D.face=canvasTex(1024,320,g=>{g.fillStyle='#0d1016';g.fillRect(0,0,1024,320)});add(G,new THREE.PlaneGeometry(.2,.0625),new THREE.MeshStandardMaterial({map:D.face,emissive:'#fff',emissiveMap:D.face,emissiveIntensity:.7,roughness:.2}),.22,.905,z0+.006);
 // 통 입구와 도는 통
 add(G,rot(lathe([[.222,0],[.215,-.03],[.215,-.075],[.3,-.08]],72)),std('#dcdad5',{side:THREE.DoubleSide}),0,cy,z0);
 const N=D.drum=new THREE.Group();N.position.set(0,cy,0);G.add(N);
 const dots=canvasTex(2048,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#d5d9dc');q.addColorStop(.5,'#eef1f3');q.addColorStop(1,'#c5cacd');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<3;i++)for(let a=0;a<15;a++)for(let b=0;b<11;b++){const x=(i+.14)*w/3+a*33+(b%2?16:0),y=44+b*42;g.fillStyle='#596066';g.beginPath();g.arc(x,y,8,0,TAU);g.fill();g.fillStyle='#fbfcfd';g.beginPath();g.arc(x-3,y+7,3,0,TAU);g.fill()}});
 const steel=std('#fff',{map:dots,metalness:.65,roughness:.32,side:THREE.BackSide});const w=add(N,new THREE.CylinderGeometry(.287,.287,.49,72,1,true),steel,0,0,-.03);w.rotation.x=Math.PI/2;
 const back=std('#d9dde0',{metalness:.85,roughness:.26,side:THREE.DoubleSide});add(N,rot(lathe([[.287,-.275],[.27,-.268],[.2,-.262],[.19,-.278],[.12,-.284],[.112,-.262],[.06,-.258],[.05,-.27],[0,-.27]].map(p=>[p[0],p[1]]),72)),back);
 const bolt=add(N,new THREE.CylinderGeometry(.01,.01,.01,6),black,0,0,-.262);bolt.rotation.x=Math.PI/2;
 // 빨래를 들어 올리는 날개
 const fin=std('#8d959b',{metalness:.5,roughness:.4});for(let i=0;i<3;i++){const g=new THREE.Group();g.rotation.z=i*TAU/3;N.add(g);const f=add(g,new THREE.ExtrudeGeometry(new THREE.Shape([[-.046,0],[-.018,.052],[0,.058],[.018,.052],[.046,0]].map(p=>new THREE.Vector2(...p))),{depth:.44,bevelEnabled:true,bevelSize:.004,bevelThickness:.004}),fin,.29,0,-.26);f.rotation.z=Math.PI/2}
 D.lamp=new THREE.PointLight('#fff4e2',0,1.4,1.2);D.lamp.position.set(0,cy+.17,.17);G.add(D.lamp);
 // 문: 왼쪽 경첩
 const H=D.door=new THREE.Group();H.position.set(-.29,cy,z0+.012);G.add(H);const dr=new THREE.Group();dr.position.x=.29;H.add(dr);
 const rim=add(dr,rot(lathe([[.2,.002],[.296,.002],[.298,.018],[.285,.034],[.23,.042],[.205,.03],[.2,.012]],96)),std('#101114',{roughness:.18}),0,0,0);rim.castShadow=true;
 add(dr,rot(lathe([[.2,.012],[.2,-.03],[.19,-.06],[.185,-.06]],72)),std('#6e7378',{side:THREE.DoubleSide,roughness:.4}));
 D.glass=new THREE.MeshStandardMaterial({color:'#9fb0ba',transparent:true,opacity:.09,roughness:.05,metalness:.1,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:.7});const gg=add(dr,rot(lathe([[0,.034],[.08,.032],[.15,.024],[.204,.014]],64)),D.glass);gg.renderOrder=6;
 // 김
 D.fogM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:0}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+'varying vec2 u;uniform float t,o;void main(){float n=fb(u*9.+vec2(t*.1,-t*.25));float r=length(u)/.2;gl_FragColor=vec4(vec3(1.),o*smoothstep(.3,.8,n)*(.25+.75*r*r)*smoothstep(1.,.9,r));}'});const fg=add(dr,new THREE.CircleGeometry(.2,48),D.fogM,0,0,.008);fg.renderOrder=5;
 D.cy=cy;return D}
