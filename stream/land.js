// 분당천 둘레 풍경. 물길을 따라 잰 거리 s, 물길 가운데에서 잰 거리 d(북쪽이 +)로 자리를 정한다
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{sin,cos,abs,min,max,hypot,floor,atan2,PI,sqrt}=Math,clamp=(x,a,b)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},R=(a,b)=>a+(b-a)*rnd();
const LINE=MAP.line,LEN=580,TOP=5.4,ROAD=1.4;
// s 자리의 점과 흐르는 방향
function at(s){const f=clamp((s+40)/2,0,LINE.length-1.001),i=floor(f),u=f-i,a=LINE[i],b=LINE[i+1],p=LINE[max(0,i-1)],q=LINE[min(LINE.length-1,i+2)];let tx=lerp(b[0]-p[0],q[0]-a[0],u),tz=lerp(b[1]-p[1],q[1]-a[1],u);const l=hypot(tx,tz);return{x:lerp(a[0],b[0],u),z:lerp(a[1],b[1],u),tx:tx/l,tz:tz/l}}
const spot=(s,d,y=0,o=V(0,0,0))=>{const p=at(s);return o.set(p.x-p.tz*d,y,p.z+p.tx*d)};
const locate=(x,z)=>{let b=1e9,i=0;for(let k=0;k<LINE.length;k+=4){const e=(LINE[k][0]-x)**2+(LINE[k][1]-z)**2;if(e<b){b=e;i=k}}for(let k=max(0,i-4);k<=min(LINE.length-1,i+4);k++){const e=(LINE[k][0]-x)**2+(LINE[k][1]-z)**2;if(e<b){b=e;i=k}}const p=LINE[max(0,i-1)],q=LINE[min(LINE.length-1,i+1)],l=hypot(q[0]-p[0],q[1]-p[1]),tx=(q[0]-p[0])/l,tz=(q[1]-p[1])/l,ex=x-LINE[i][0],ez=z-LINE[i][1];return{s:i*2-40+ex*tx+ez*tz,d:-ex*tz+ez*tx,far:sqrt(b)}};
// 지도에서 잰 산책로 간격(40m마다)
const GAP=[[7.4,7.3,7.6,7.4,6.9,6.5,6.3,6.2,6.4,7.2,6.9,6.5,6.5,7.1,7],[8.4,8.7,9.3,9.9,10.4,10.8,11,10.8,9.8,8.6,8.6,8.9,9.2,9.3,9.2]];
const road=(s,d)=>{const g=GAP[d>0?1:0],f=clamp((s-20)/40,0,13.999),i=floor(f),u=f-i;return lerp(g[i],g[i+1],u*u*(3-2*u))};
const wide=(s,d=1)=>2.55+.4*sin(s*.045)+.25*sin(s*.13+(d>0?0:2));
// 여울: 물이 얕아져 빨라지고 하얗게 부서지는 곳
const RIF=[38,104,172,258,336,420,508],riffle=s=>RIF.reduce((m,r)=>max(m,1-abs(s-r)/7),0);
function high(s,d){const a=abs(d),w=wide(s,d),p=road(s,d);if(a<w)return-.55+.45*(a/w)**4;if(a<p-1.9)return lerp(-.1,ROAD-.02,smooth(w,min(p-1.9,w+2.6),a));if(a<p+2)return ROAD;return lerp(ROAD,TOP,smooth(p+1.6,17.6,a))}
const ground=(s,d)=>high(s,d)+(abs(abs(d)-road(s,d))<2||abs(d)>17?0:.07*sin(s*1.7+d*2.1)*sin(d*1.3-s*.6));
function makeLand(scene,gl){
const col=c=>new THREE.Color(c),std=(c,r=.9,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}),add=(g,m,s=true,p=scene)=>{const o=new THREE.Mesh(g,m);o.castShadow=s;o.receiveShadow=true;p.add(o);return o};
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const buf=(P,C,N,I,U)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(C)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));if(U)g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(I)g.setIndex(I);if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));else g.computeVertexNormals();return g};
/* ---------- 땅 ---------- */
const G1=col('#7f9f4a'),G2=col('#5f8a3c'),G3=col('#96aa58'),SOIL=col('#8a7a5c'),MUD=col('#6e6a52'),tc=col('#fff');
const paint=(s,d,x,z)=>{const a=abs(d),n=.5+.5*sin(x*.31+sin(z*.23)*2)*cos(z*.27+sin(x*.19)),m=.5+.5*sin(x*1.9+z*1.3)*sin(z*2.3-x*.7);tc.copy(G1).lerp(G2,n).lerp(G3,m*.45);const w=wide(s,d);if(a<w+1.5)tc.lerp(a<w?MUD:SOIL,1-smooth(w+.3,w+1.5,a)*.9);const e=abs(a-road(s,d));if(e>1.5&&e<2.3)tc.lerp(SOIL,.35);return tc};
{const T=8,M=10,tiles=new Map(),P=[],C=[],I=[];const ground8=(i,j)=>{const x=i*T,z=j*T;P.push(x,TOP,z);paint(0,40,x,z);C.push(tc.r,tc.g,tc.b)};
 for(let j=-42;j<=36;j++)for(let i=-46;i<=46;i++){const q=locate(i*T+4,j*T+4);if(q.far>235)continue;if(q.far>27){const k=P.length/3;ground8(i,j);ground8(i,j+1);ground8(i+1,j);ground8(i+1,j+1);I.push(k,k+1,k+2,k+2,k+1,k+3);continue}
  const key=clamp(floor((q.s+40)/70),0,9);if(!tiles.has(key))tiles.set(key,{P:[],C:[],I:[]});const t=tiles.get(key),k=t.P.length/3;for(let b=0;b<=M;b++)for(let a=0;a<=M;a++){const x=i*T+a*T/M,z=j*T+b*T/M,l=locate(x,z);t.P.push(x,l.far>18?TOP:ground(l.s,l.d),z);paint(l.s,l.far>18?40:l.d,x,z);t.C.push(tc.r,tc.g,tc.b)}
  for(let b=0;b<M;b++)for(let a=0;a<M;a++){const v=k+b*(M+1)+a;t.I.push(v,v+M+1,v+1,v+1,v+M+1,v+M+2)}}
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});add(buf(P,C,null,I),m,false);for(const t of tiles.values())add(buf(t.P,t.C,null,t.I),m,false)}
// 물길을 따라 난 띠
function strip(d0,d1,y,mat,ul=4,s0=-38,s1=LEN+38,n=1,shade=false){const P=[],U=[],I=[];let k=0;for(let s=s0;s<=s1;s+=1.5,k++)for(let j=0;j<=n;j++){const a=d0(s),b=d1(s),d=lerp(a,b,j/n),p=spot(s,d,typeof y=='function'?y(s,d):y);P.push(p.x,p.y,p.z);U.push(j/n,s/ul)}
 for(let i=0;i<k-1;i++)for(let j=0;j<n;j++){const v=i*(n+1)+j;I.push(v,v+1,v+n+1,v+1,v+n+2,v+n+1)}const g=buf(P,null,null,I,U);return add(g,mat,shade)}
/* ---------- 산책로 ---------- */
const speck=(x,w,h,c,n,k)=>{for(let i=0;i<n;i++){x.fillStyle=c[i%c.length];x.globalAlpha=k*rnd();x.fillRect(rnd()*w,rnd()*h,1+rnd()*2.4,1+rnd()*2.4)}x.globalAlpha=1};
const wrap=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const path=wrap(canvas(256,512,(x,w,h)=>{x.fillStyle='#8a7d78';x.fillRect(0,0,w,h);speck(x,w,h,['#6e625e','#a3958f','#786c68','#b3a69f'],5200,.5);x.fillStyle='#e8e5dc';x.fillRect(16,0,9,h);x.fillStyle='#c9c4b8';x.fillRect(0,0,9,h);x.fillRect(w-9,0,9,h);for(let i=0;i<2;i++){x.beginPath();x.fillStyle='#f4f2ea';x.arc(38,h*(.25+i*.5),4,0,7);x.fill()}}));
const plain=wrap(canvas(256,512,(x,w,h)=>{x.fillStyle='#b0a89a';x.fillRect(0,0,w,h);speck(x,w,h,['#948c7f','#c8c0b2','#a39b8d'],5200,.5);x.fillStyle='#cdc7ba';x.fillRect(0,0,9,h);x.fillRect(w-9,0,9,h);x.fillStyle='#8f877a';x.fillRect(9,h-3,w-18,3)}));
strip(s=>-road(s,-1)+1.6,s=>-road(s,-1)-1.6,ROAD+.035,new THREE.MeshStandardMaterial({map:path,roughness:.95,side:2}),5);
strip(s=>road(s,1)+1.6,s=>road(s,1)-1.6,ROAD+.035,new THREE.MeshStandardMaterial({map:plain,roughness:.95,side:2}),5);
/* ---------- 물 ---------- */
const uT={value:0};{const n=128,D=new Uint8Array(n*n*4),W=[];for(let i=0;i<26;i++)W.push([floor(R(1,9)),floor(R(-9,9)),R(0,6.3),R(.4,1)]);let lo=9,hi=-9;const f=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0;for(const[a,b,p,k]of W)v+=k*sin((a*x+b*y)/n*2*PI+p)/sqrt(a*a+b*b);f[y*n+x]=v;lo=min(lo,v);hi=max(hi,v)}
 for(let i=0;i<n*n;i++){const x=i%n,y=i/n|0,g=(a,b)=>(f[((b+n)%n)*n+(a+n)%n]-lo)/(hi-lo);D[i*4]=g(x,y)*255;D[i*4+1]=128+(g(x+1,y)-g(x-1,y))*900;D[i*4+2]=128+(g(x,y+1)-g(x,y-1))*900;D[i*4+3]=255}
 const t=new THREE.DataTexture(D,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;
 const m=new THREE.MeshStandardMaterial({color:'#5b8a80',roughness:.12,metalness:0,transparent:true,opacity:.74,side:2}),rs=RIF.map(r=>r.toFixed(1));
 m.onBeforeCompile=q=>{q.uniforms.uT=uT;q.uniforms.uN={value:t};q.vertexShader='varying vec2 vS;varying vec3 vW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;vW=(modelMatrix*vec4(position,1.)).xyz;');
  q.fragmentShader='varying vec2 vS;varying vec3 vW;uniform float uT;uniform sampler2D uN;vec3 wn;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float s=vS.y,d=(vS.x-.5)*2.,rf=0.;${rs.map(r=>`rf=max(rf,1.-abs(s-${r})/7.);`).join('')}
 float v=mix(1.,.45,d*d);vec2 p=vec2(d*.42,s*.085);
 // 두 겹으로 흘려서 무늬가 끊기지 않게 한다
 float a=fract(uT*.11),b=fract(uT*.11+.5),k=abs(a*2.-1.);vec2 f=vec2(0.,v*(.75+rf*.7));
 vec3 n1=mix(texture2D(uN,p-f*a).xyz,texture2D(uN,p+.37-f*b).xyz,k),n2=mix(texture2D(uN,p*2.7-f*a*2.7).xyz,texture2D(uN,p*2.7+.61-f*b*2.7).xyz,k);
 wn=(n1+n2*.8-.9)*(.55+rf*.9);float edge=smoothstep(.8,1.,abs(d)),c=n1.x*.55+n2.x*.45;
 float foam=smoothstep(.60-rf*.13,.70-rf*.05,c+edge*.07)*(.12+rf*.75+edge*.25);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.24,.21),(1.-abs(d))*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.98,.97),foam);diffuseColor.a=max(diffuseColor.a-edge*.3,foam);`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 up=normalize((viewMatrix*vec4(wn.y*.55,1.,wn.z*.55,0.)).xyz);normal=up;}')
  .replace('#include <opaque_fragment>',`{vec3 vd=normalize(cameraPosition-vW),nn=normalize(vec3(wn.y*.3,1.,wn.z*.3));float fr=.04+.72*pow(1.-max(dot(vd,nn),0.),3.);outgoingLight=mix(outgoingLight,mix(vec3(.42,.55,.50),vec3(.78,.88,.93),smoothstep(.1,.75,reflect(-vd,nn).y)),fr*(1.-foam));diffuseColor.a=max(diffuseColor.a,fr);}
#include <opaque_fragment>`)};
 const w=strip(s=>-wide(s,-1)-.45,s=>wide(s,1)+.45,0,m,1,-38,LEN+38,6);w.renderOrder=1}
/* ---------- 나누어 그리기 ---------- */
// 물길 60m마다 묶어서, 멀리 있는 것은 그리지 않는다
const chunks=[],O=new THREE.Object3D();
function scatter(g,m,list,o={}){const by=new Map();for(const a of list){const k=clamp(floor(a.s/60),-1,10);by.has(k)||by.set(k,[]);by.get(k).push(a)}
 for(const[k,L]of by){const q=new THREE.InstancedMesh(g,m,L.length);q.castShadow=!!o.cast;q.receiveShadow=o.get!==false;L.forEach((a,i)=>{const p=spot(a.s,a.d);O.position.set(p.x,(a.y??ground(a.s,a.d))+(a.up||0),p.z);O.rotation.set(a.rx||0,a.r??rnd()*6.28,a.rz||0);O.scale.set(a.k*(a.kx||1),a.k*(a.ky||1),a.k*(a.kz||1));O.updateMatrix();q.setMatrixAt(i,O.matrix);if(a.c)q.setColorAt(i,a.c)});q.computeBoundingSphere();scene.add(q);chunks.push({q,s:k*60+30,far:o.far||190,g,low:o.low})}}
const BR=MAP.bridge.map(b=>({s:b[4],w:b[1]/2})),under=(s,m=0)=>BR.some(b=>abs(s-b.s)<b.w+m),STAIR=[[190,1],[222,-1],[300,1],[322,-1],[406,1],[112,-1],[492,1]],stairy=(s,d)=>STAIR.some(([a,q])=>q*d>0&&abs(s-a)<2.6);
const inHouse=(x,z,m)=>MAP.build.some(([p])=>{let c=false,n=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[e,f]=p[j];if((b>z)!=(f>z)&&x<(e-a)*(z-b)/(f-b)+a)c=!c;const t=clamp(((x-a)*(e-a)+(z-b)*(f-b))/((e-a)**2+(f-b)**2),0,1);n=min(n,hypot(x-a-t*(e-a),z-b-t*(f-b)))}return c||n<m});
/* 잎 뭉치: 바깥을 향한 작은 잎을 둥글게 붙인다 */
const merge=L=>{const P=[],N=[],C=[];for(const g0 of L){const g=g0.index?g0.toNonIndexed():g0;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);C.push(...g.attributes.color.array)}return buf(P,C,N)};
const tint=(g,f)=>{const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i));c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
function leafy(balls,n,size,star,lo,hi,dark){const P=[],N=[],C=[],a=V(0,0,0),u=V(0,0,0),v=V(0,0,0),p=V(0,0,0),c=col('#fff'),A=col(lo),B=col(hi),ys=balls.map(b=>b[1]-b[3]),y0=min(...ys),y1=max(...balls.map(b=>b[1]+b[3]));
 for(const[x,y,z,r]of balls)for(let i=0;i<n*r*r;i++){const h=R(-.75,1),t=R(0,6.28),q=sqrt(1-h*h);a.set(q*cos(t),h,q*sin(t));const k=R(.86,1.1);p.copy(a).multiplyScalar(r*k).add(v.set(x,y,z));u.set(R(-1,1),R(-.4,.4),R(-1,1)).cross(a).normalize();v.crossVectors(a,u).addScaledVector(a,R(-.1,.7)).normalize();const s=size*R(.75,1.3);c.copy(A).lerp(B,clamp((p.y-y0)/(y1-y0)*.75+R(-.15,.3)+(k-1)*1.5,0,1));
  const pt=(e,f,w=0)=>{P.push(p.x+u.x*e*s+v.x*f*s+a.x*w*s,p.y+u.y*e*s+v.y*f*s+a.y*w*s,p.z+u.z*e*s+v.z*f*s+a.z*w*s);N.push(a.x*.8,a.y*.8+.35,a.z*.8);C.push(c.r,c.g,c.b)};
  if(star){const q=[[0,-.5],[.5,-.3],[.28,0],[.62,.35],[.2,.35],[0,.85],[-.2,.35],[-.62,.35],[-.28,0],[-.5,-.3]];for(let j=0;j<q.length;j++){pt(0,.1,.12);pt(...q[j]);pt(...q[(j+1)%q.length])}}else{pt(0,-.6);pt(.38,0,.1);pt(0,.7);pt(0,-.6);pt(0,.7);pt(-.38,0,.1)}}
 const core=balls.map(([x,y,z,r])=>{const g=new THREE.IcosahedronGeometry(r*.84,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=1+.13*sin(X*7/r+Z*3)*cos(Y*6/r+X*2);p.setXYZ(i,X*k,Y*k,Z*k)}g.computeVertexNormals();g.translate(x,y,z);return tint(g,(X,Y)=>col(dark).lerp(A,clamp((Y-y0)/(y1-y0),0,1)*.9))});
 // 멀리서 볼 때 쓰는 것: 잎을 셋 중 하나만 남기고 그만큼 키운다
 const m=star?90:18,p2=[],c2=[],n2=[];for(let i=0;i<P.length;i+=m*3){const q=P.slice(i,i+m),o=[0,1,2].map(a=>{let s=0;for(let j=a;j<m;j+=3)s+=q[j];return s/(m/3)}),k=[];if(star)for(const j of[0,8,4,0,6,8]){const v=j==0?0:(j*3-2);k.push(v)}else k.push(0,1,2,3,4,5);for(const v of k){for(let a=0;a<3;a++)p2.push(o[a]+(q[v*3+a]-o[a])*1.75);c2.push(...C.slice(i+v*3,i+v*3+3));n2.push(...N.slice(i+v*3,i+v*3+3))}}
 return[buf(P,C,N),merge(core),buf(p2,c2,n2),merge(balls.map(([x,y,z,r])=>tint(new THREE.IcosahedronGeometry(r*.92).translate(x,y,z),(X,Y)=>col(dark).lerp(A,clamp((Y-y0)/(y1-y0),0,1)*.9))))]}
const LEAFM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:2}),KEEPN=LEAFM.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);// 얇은 잎은 뒷면도 앞면처럼 밝게')},COREM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),BARK=std('#6d5a48',1);
const trunk=h=>{const g=new THREE.CylinderGeometry(.1,.19,h,7,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+h/2;p.setXYZ(i,p.getX(i)+sin(y*.9)*.12,y,p.getZ(i)+cos(y*.7)*.1)}g.computeVertexNormals();return g};
// 길가 비탈의 큰 나무
{const kinds=[leafy([[0,4.6,0,1.9],[1.5,3.7,.4,1.45],[-1.3,3.9,-.6,1.5],[.2,5.9,.3,1.35],[-.3,3.4,1.4,1.3]],58,.56,false,'#35602c','#8fb34e','#2c5228'),
  leafy([[0,4,0,1.7],[.9,5.1,.5,1.4],[-.9,5.2,-.4,1.35],[0,6.5,0,1.15],[.3,3.3,-1.2,1.2]],58,.54,false,'#3f6b30','#a5c25a','#33592b'),
  leafy([[0,3.9,0,2],[1.9,4.1,-.3,1.5],[-1.8,4,.5,1.55],[.4,5.1,-.9,1.4]],58,.58,false,'#2f5a33','#79a14c','#274c2b')],L=[[],[],[]];
 for(const q of[-1,1])for(let s=-36;s<LEN+36;s+=3.1){for(const row of[0,1,2]){if(rnd()<(row?.34:.5))continue;const p=road(s,q),d=q*(row==0?R(p+4.2,p+5.6):row==1?R(14,17):R(18,20.5)),x=s+R(-1.4,1.4);if(abs(d)<p+4||under(x,3.5)||stairy(x,d))continue;const w=spot(x,d);if(inHouse(w.x,w.z,2.6))continue;const c=col('#fff').multiplyScalar(R(.86,1.1));c.g*=R(.97,1.03);L[floor(rnd()*3)].push({s:x,d,k:R(.8,1.25)*(row?1.1:.85),ky:R(.9,1.15),c,up:-.15})}}
  // 이 구간의 양끝은 나무로 가려, 물길이 굽어 사라지는 것처럼 보이게 한다
 for(const e of[-34,LEN+34])for(let d=-17;d<=17;d+=2.6)for(const j of[0,1])L[floor(rnd()*3)].push({s:e+Math.sign(e)*j*2.5+R(-1,1),d:d+R(-.8,.8),y:R(-1.6,-.6),k:R(1,1.35),c:col('#fff').multiplyScalar(R(.8,1))});
 // 단지 안쪽의 먼 나무
 for(let i=0;i<260;i++){const s=R(-30,LEN+30),d=(rnd()<.5?-1:1)*R(24,70),w=spot(s,d),l=locate(w.x,w.z);if(abs(l.far-abs(d))>3||inHouse(w.x,w.z,3.5)||onRoad(w.x,w.z))continue;L[i%3].push({s,d,y:TOP,k:R(.9,1.3),up:-.1,c:col('#fff').multiplyScalar(R(.85,1.05))})}
 kinds.forEach(([a,b,a2,b2],i)=>{scatter(a,LEAFM,L[i],{low:a2});scatter(b,COREM,L[i],{cast:true,low:b2});scatter(trunk(4),BARK,L[i],{cast:true})})}
// 물가의 잎 넓은 어린나무. 걷는 쪽은 낮고 드문드문하게 두어 물이 보인다
{const k=[leafy([[0,.75,0,.62],[.5,.6,.25,.45],[-.45,.62,-.2,.48],[.05,1.3,0,.42]],130,.24,true,'#55802f','#c8d85c','#4b6f2b'),leafy([[0,.5,0,.55],[.55,.42,0,.42],[-.5,.4,.2,.4]],190,.19,false,'#4c7a34','#9cc060','#3c632d')],L=[[],[]];
 for(const q of[-1,1])for(let s=-30;s<LEN+30;s+=q>0?2.1:4.6){if(rnd()<.3||under(s,1.5))continue;const w=wide(s,q),p=road(s,q),a=w+.9,b=p-2.3;if(b<a)continue;L[rnd()<(q>0?.55:.2)?0:1].push({s:s+R(-.8,.8),d:q*R(a,b),k:q>0?R(.75,1.5):R(.45,.72),up:-.1,c:col('#fff').multiplyScalar(R(.88,1.08))})}
 for(const q of[-1,1])for(let s=-30;s<LEN+30;s+=2.4){if(rnd()<.25||under(s,1)||stairy(s,q))continue;const p=road(s,q);L[1].push({s:s+R(-1,1),d:q*R(p+3,p+4.6),k:R(.7,1.3),up:-.1,c:col('#dfe9d2').multiplyScalar(R(.85,1.05))})}
 k.forEach(([a,b,a2,b2],i)=>{scatter(a,LEAFM,L[i],{far:150,low:a2});scatter(b,COREM,L[i],{cast:true,far:150,low:b2})})}
// 물가 바위
{const L=[[],[],[]],mk=i=>{const g=new THREE.IcosahedronGeometry(.5,1),p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),h=1+.22*sin(x*5+i*2)*cos(y*6+i)+.14*sin(z*9+i*3);p.setXYZ(j,x*h*1.25,y*h*.8,z*h)}g.computeVertexNormals();return g},m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.95,flatShading:true});
 const put=(s,d,k,u)=>{const c=col(['#a5a29a','#8f8e89','#b4afa3','#9a958a'][floor(rnd()*4)]).multiplyScalar(R(.82,1.06));L[floor(rnd()*3)].push({s,d,k,up:u*k,c,rx:R(-.35,.35),rz:R(-.35,.35)})};
 for(const q of[-1,1])for(let s=-36;s<LEN+36;s+=.82){const w=wide(s,q);put(s+R(-.2,.2),q*(w+R(-.05,.25)),R(.75,1.3),.06);const p=road(s,q)-2.2;if(rnd()<.62&&p>w+1)put(s+R(-.3,.3),q*(w+R(.75,1.15)),R(.6,1.1),.1);if(rnd()<.2&&p>w+2)put(s,q*R(w+1.4,p),R(.35,.7),.05)}
 for(const r of RIF)for(let i=0;i<15;i++){const s=r+R(-5,5),q=rnd()<.5?-1:1;put(s,q*R(wide(s,q)*.62,wide(s,q)-.2),R(.3,.6),.5)}
 const low=new THREE.IcosahedronGeometry(.56).scale(1.25,.8,1);L.forEach((l,i)=>scatter(mk(i),m,l,{cast:true,far:160,low}))}
// 풀
{const P=[],C=[],N=[];for(let i=0;i<9;i++){const a=i*2.4,r=.05+.1*(i%3)/2,h=R(.24,.5),lx=cos(a)*r,lz=sin(a)*r,bx=cos(a)*h*.42,bz=sin(a)*h*.42,w=.022,x=-sin(a)*w,z=cos(a)*w,A=col('#4f7a33'),B=col('#a9c864');P.push(lx-x,0,lz-z,lx+x,0,lz+z,lx+bx,h,lz+bz);for(const c of[A,A,B])C.push(c.r,c.g,c.b);for(let j=0;j<3;j++)N.push(0,1,0)}
 const L=[];for(const q of[-1,1])for(let s=-30;s<LEN+30;s+=.17){const w=wide(s,q),p=road(s,q),u=rnd();let d=u<.55?R(w+.5,p-1.75):R(p+1.75,p+(u<.9?2.6:5));if(under(s,.5)&&rnd()<.8||stairy(s,q)&&d>p)continue;L.push({s,d:q*d,k:R(.55,1.25),c:col('#fff').multiplyScalar(R(.85,1.12))})}scatter(buf(P,C,N),LEAFM,L,{far:95})}
// 흰 들꽃
{const g=[];for(let i=0;i<5;i++){const a=i*2.5,r=.05+.05*i,h=.22+.05*(i%3),x=cos(a)*r,z=sin(a)*r;g.push(tint(new THREE.CylinderGeometry(.006,.008,h,4).translate(x,h/2,z),()=>col('#5d8a3c')));for(let j=0;j<5;j++){const b=j*1.257;g.push(tint(new THREE.CircleGeometry(.021,6).rotateX(-PI/2+.25).translate(0,0,.024).rotateY(b).translate(x,h,z),()=>col('#fbfbf4')))}g.push(tint(new THREE.SphereGeometry(.012,6,4).translate(x,h+.004,z),()=>col('#f0c93a')))}
 const L=[];for(const q of[-1,1])for(let s=-20;s<LEN+20;s+=R(3,7)){const p=road(s,q),n=R(2,6),c=rnd()<.5?R(wide(s,q)+1.3,p-1.8):R(p+2,p+4);for(let i=0;i<n;i++){const x=s+R(-.8,.8);if(!stairy(x,q)&&!under(x))L.push({s:x,d:q*(c+R(-.3,.3)),k:R(.8,1.3)})}}scatter(merge(g),LEAFM,L,{far:60})}
/* ---------- 길과 다리 ---------- */
function onRoad(x,z){return MAP.road.some(([p,w])=>p.some((a,i)=>{if(!i)return false;const b=p[i-1],t=clamp(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),0,1);return hypot(x-a[0]-t*(b[0]-a[0]),z-a[1]-t*(b[1]-a[1]))<w/2+1.5}))}
const ASPH=std('#77787a',1),EDGE=std('#c9c4b8',.9),WHITE=std('#f1f0ea',.6),CONC=std('#bdb8ac',.95),GREEN=std('#3f7d5a',.6);
const beam=(a,b,w,h,y,m,sh=true)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),o=add(new THREE.BoxGeometry(w,h,l),m,sh);o.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);o.rotation.y=atan2(b[0]-a[0],b[1]-a[1]);return o};
for(const[p,w]of MAP.road)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=hypot(b[0]-a[0],b[1]-a[1])||1,n=max(1,Math.ceil(l/6)),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let from=-w*.2;const clear=t=>locate(a[0]+ux*t,a[1]+uz*t).far>18.2;
 // 물길을 지나는 부분은 다리가 대신한다
 for(let t=-w*.2;t<l+w*.2;t+=2){const ok=clear(t);if(!ok){if(t-2>from)beam([a[0]+ux*from,a[1]+uz*from],[a[0]+ux*(t-2),a[1]+uz*(t-2)],w,.06,TOP+.02+i*.002,ASPH,false);from=t+2}}if(l+w*.2>from)beam([a[0]+ux*from,a[1]+uz*from],[a[0]+ux*(l+w*.2),a[1]+uz*(l+w*.2)],w,.06,TOP+.02+i*.002,ASPH,false)}
function wheel(g,x,r,m){const o=new THREE.Mesh(new THREE.TorusGeometry(r,.075,8,36),m);o.position.set(x,r+.1,0);o.castShadow=true;g.add(o);for(let i=0;i<3;i++){const q=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,r*2,6),m);q.position.copy(o.position);q.rotation.z=i*PI/3;g.add(q)}}
// 사람만 다니는 다리 난간의 자전거 조형물
function bicycle(c){const g=new THREE.Group(),m=std(c,.45);wheel(g,-1.15,.78,m);wheel(g,1.15,.78,m);const T=(pts,r=.08)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0))),40,r,8),m);o.castShadow=true;g.add(o)};
 T([[-1.15,.88],[-.75,1.25],[-.3,1.62],[.35,1.72],[.72,1.5],[.95,1.2],[1.15,.88]]);T([[-1.15,.88],[-.5,.8],[-.05,.82],[.35,1.25],[.7,1.62],[.9,2.02],[1.28,2.08]]);T([[-.1,.82],[-.3,1.3],[-.42,1.85],[-.72,1.95],[-.3,2],[-.05,1.9]]);return g}
for(const[p,w,kind]of MAP.bridge){const a=p[0],b=p[p.length-1],l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,e=1.5,A=[a[0]-ux*e,a[1]-uz*e],B=[b[0]+ux*e,b[1]+uz*e],foot=kind=='pedestrian';
 beam(A,B,w,.62,TOP-.3,foot?GREEN:CONC);beam(A,B,w-1.2,.08,TOP+.05,foot?EDGE:ASPH,false);
 for(const q of[-1,1]){const nx=-uz*q*(w/2-.15),nz=ux*q*(w/2-.15),sh=(c,t)=>[c[0]+nx+ux*t,c[1]+nz+uz*t];beam(sh(A,0),sh(B,0),.3,.2,TOP+.12,EDGE);for(const y of[.55,.85,1.15])beam(sh(A,0),sh(B,0),.055,.055,TOP+y,WHITE);
  const n=floor(l/1.6),g=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,1,.07),WHITE,n+1);for(let i=0;i<=n;i++){const c=sh(A,(l+e*2)*i/n);O.position.set(c[0],TOP+.7,c[1]);O.rotation.set(0,0,0);O.scale.set(1,1,1);O.updateMatrix();g.setMatrixAt(i,O.matrix)}g.castShadow=true;scene.add(g);
  if(foot)['#3f9a55','#c5d52a','#d8453a'].forEach((c,i)=>{const o=bicycle(c),t=(l+e*2)*(.5+(i-1)*.13),m=sh(A,t);o.position.set(m[0]+nx*.02,TOP+.2,m[1]+nz*.02);o.rotation.y=atan2(-uz,ux);scene.add(o)})}
 // 기둥과 들보
 for(const q of[-1,1]){const n=max(2,Math.round(w/5)),foot2=j=>{let t=0,bd=1e9;for(let k=-3;k<=l+3;k+=.25){const q=locate(a[0]+ux*k-uz*j,a[1]+uz*k+ux*j),e=abs(q.d-q0(q.s));if(e<bd){bd=e;t=k}}return[a[0]+ux*t-uz*j,a[1]+uz*t+ux*j]},q0=s=>q*(road(s,q)+2.9);for(let i=0;i<n;i++){const c=foot2((i/(n-1)-.5)*(w-1.4)),o=add(new THREE.CylinderGeometry(.32,.32,4.6,14),CONC);o.position.set(c[0],TOP-2.7,c[1])}beam(foot2(-w*.48),foot2(w*.48),.8,.45,TOP-.8,CONC)}}
// 큰길에서 산책로로 내려오는 계단
for(const[s,q]of STAIR){const p=road(s,q)+1.7,n=24,L=17.9-p,g=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,.34,L/n+.06),CONC,n);for(let i=0;i<n;i++){const d=p+L*(i+.5)/n,w=spot(s,q*d),h=at(s);O.position.set(w.x,lerp(ROAD,TOP,(i+1)/n)-.17,w.z);O.rotation.set(0,atan2(h.tz,-h.tx)+PI,0);O.scale.set(1,1,1);O.updateMatrix();g.setMatrixAt(i,O.matrix)}g.castShadow=g.receiveShadow=true;scene.add(g);
 for(const k of[-.85,.85]){const a=spot(s+k,q*p,ROAD+.95),b=spot(s+k,q*17.9,TOP+.95),c=a.clone().add(b).multiplyScalar(.5),o=add(new THREE.CylinderGeometry(.035,.035,a.distanceTo(b),8),WHITE);o.position.copy(c);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());for(const e of[a,c,b]){const f=add(new THREE.CylinderGeometry(.03,.03,.95,8),WHITE);f.position.set(e.x,e.y-.47,e.z)}}}
// 산책로 가로등: 주황색 기둥
{const L=[];for(let s=10;s<LEN;s+=34)for(const q of[-1,1]){const x=s+(q>0?17:0);if(under(x,2)||stairy(x,q))continue;L.push({s:x,d:q*(road(x,q)+2.05),k:1,r:(h=>atan2(-h.tx*q,-h.tz*q)+0)(at(x))})}
 const m=std('#c8553a',.55);scatter(new THREE.CylinderGeometry(.055,.075,3.4,10).translate(0,1.7,0),m,L,{cast:true});scatter(new THREE.CylinderGeometry(.05,.05,.8,8).rotateZ(PI/2).translate(.35,3.36,0),m,L);scatter(new THREE.BoxGeometry(.42,.07,.17).translate(.62,3.33,0),std('#f6f2e2',.5,{emissive:'#fff3cf',emissiveIntensity:.35}),L)}
/* ---------- 아파트 ---------- */
{const TINT={5:['#e3e8ee','#5d7fa8'],6:['#e9e6df','#a8a9a4'],3:['#efeae0','#a5564a'],2:['#f0ece2','#8fa38c'],1:['#ece7dd','#8c8f98']},mats={};
 const face=(c,a)=>wrap(canvas(512,512,(x)=>{x.fillStyle=c;x.fillRect(0,0,512,512);for(let f=0;f<4;f++)for(let b=0;b<4;b++){const X=b*128,Y=f*128,o=b%4;if(o==3){x.fillStyle=a;x.globalAlpha=.5;x.fillRect(X,Y,128,128);x.globalAlpha=1;x.fillStyle='#5d6b75';x.fillRect(X+44,Y+34,40,50);x.fillStyle='#8fa5b0';x.fillRect(X+47,Y+37,16,44);continue}
   x.fillStyle='#c9c9c4';x.fillRect(X+6,Y+26,116,82);x.fillStyle=['#4e5f6b','#566a72','#47616a'][(f*3+b)%3];x.fillRect(X+10,Y+30,108,56);x.fillStyle=['#7f97a3','#9db2b8','#6f8d8c'][(f+b*2)%3];x.fillRect(X+10,Y+30,52,56);x.fillStyle='#e8e8e4';x.fillRect(X+61,Y+30,5,56);x.fillRect(X+10,Y+56,108,3);x.fillStyle=c;x.fillRect(X+10,Y+88,108,18);x.fillStyle='#00000018';x.fillRect(X+6,Y+106,116,5)}
   for(let f=0;f<4;f++){x.fillStyle='#0000001c';x.fillRect(0,f*128,512,3)}})),blank=c=>wrap(canvas(128,128,x=>{x.fillStyle=c;x.fillRect(0,0,128,128);x.fillStyle='#00000018';x.fillRect(0,0,128,3)}));
 const M=k=>mats[k]??=(([c,a])=>({a,w:new THREE.MeshStandardMaterial({map:face(c,a),roughness:.8}),b:new THREE.MeshStandardMaterial({map:blank(c),roughness:.95}),r:std('#a9a79f',1),cap:std(a,.8)}))(TINT[k]),sign={};
 for(const[p,lv,h,no,kind]of MAP.build){const k=kind?(kind==2?2:1):TINT[no[0]]?no[0]:1,m=M(k),n=p.length,P=[[],[]],U=[[],[]],I=[[],[]],cx=p.reduce((s,a)=>s+a[0],0)/n,cz=p.reduce((s,a)=>s+a[1],0)/n;let best=null,ends=[];
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)continue;const q=!kind&&l<14.5&&l>7?1:0,v=P[q].length/3,u=max(1,Math.round(l/3.4))/4;P[q].push(a[0],TOP,a[1],b[0],TOP,b[1],a[0],TOP+h,a[1],b[0],TOP+h,b[1]);U[q].push(0,0,u,0,0,lv/4,u,lv/4);I[q].push(v,v+2,v+1,v+1,v+2,v+3);if(q)ends.push([a,b,l])}
  for(const q of[0,1])if(P[q].length){const g=buf(P[q],null,null,I[q],U[q]),f=g.attributes.normal;add(g,q?m.b:m.w,true)}
  const s=new THREE.Shape(p.map(a=>new THREE.Vector2(a[0],-a[1]))),c=new THREE.ExtrudeGeometry(s,{depth:.9,bevelEnabled:false}).rotateX(-PI/2);add(c,m.cap).position.y=TOP+h;if(!kind){const o=add(new THREE.BoxGeometry(5,4.6,5),m.b);o.position.set(cx,TOP+h+2.9,cz);o.rotation.y=atan2(p[1][0]-p[0][0],p[1][1]-p[0][1])}
  // 옆벽 위쪽의 동 번호
  if(no&&lv>8)for(const[a,b,l]of ends){sign[no]??=new THREE.MeshStandardMaterial({map:canvas(256,128,x=>{x.font='700 104px "Game Body",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=m.a;x.fillText(no,128,70)}),transparent:true,roughness:.9});let nx=b[1]-a[1],nz=a[0]-b[0];nx/=l;nz/=l;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if((mx-cx)*nx+(mz-cz)*nz<0){nx=-nx;nz=-nz}const o=add(new THREE.PlaneGeometry(min(8,l*.75),min(4,l*.375)),sign[no],false);o.position.set(mx+nx*.08,TOP+h-7,mz+nz*.08);o.rotation.y=atan2(nx,nz)}}}
/* ---------- 하늘 ---------- */
const sky=new THREE.Mesh(new THREE.SphereGeometry(520,32,20),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,map:canvas(2048,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h*.53);g.addColorStop(0,'#5f9fd6');g.addColorStop(.55,'#a3cbe8');g.addColorStop(1,'#e3eef2');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<34;i++){const X=rnd()*w,Y=h*R(.2,.43),k=R(.5,1.5);for(let j=0;j<22;j++){const a=X+R(-120,120)*k,b=Y+R(-16,14)*k,r=R(14,44)*k;for(const o of[-w,0,w]){const q=x.createRadialGradient(a+o,b,0,a+o,b,r);q.addColorStop(0,'rgba(255,255,255,.3)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(a+o-r,b-r,r*2,r*2)}}}})}));sky.renderOrder=-1;scene.add(sky);scene.fog=new THREE.Fog('#dbe8ec',70,360);
return{step(dt,cam,s){uT.value+=dt;sky.position.copy(cam.position);for(const c of chunks){const e=abs(c.s-s);c.q.visible=e<c.far;if(c.low)c.q.geometry=e>72?c.low:c.g}},scatter,merge,tint,LEAFM,under,stairy}}
