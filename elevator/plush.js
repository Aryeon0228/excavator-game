// 털이 복슬복슬한 부엉이 인형. 납작한 쿠션 몸, 하트 모양 얼굴, V자 자수가 있는 배, 단추로 꿰맨 한쪽 눈
function owlKit(k){
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,mix=(a,b,t)=>a+(b-a)*t,V=(x,y,z)=>new THREE.Vector3(x,y,z);
// 높이마다 [높이, 반너비, 반두께]
const T=[[0,.2,.12],[.04,.33,.2],[.12,.405,.255],[.3,.435,.285],[.48,.415,.27],[.64,.365,.235],[.77,.325,.2],[.87,.35,.21],[1,.392,.235],[1.14,.4,.24],[1.26,.36,.2],[1.34,.3,.13],[1.375,.22,.05]];
const at=y=>{let i=1;while(i<T.length-1&&T[i][0]<y)i++;const a=T[i-1],b=T[i],t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0]))),s=t*t*(3-2*t);return[mix(a[1],b[1],s),mix(a[2],b[2],s)]};
const skin=(a,y)=>{const[w,d]=at(y),c=Math.cos(a),s=Math.sin(a);return V(Math.sign(c)*Math.abs(c)**.9*w,y,Math.sign(s)*Math.abs(s)**.9*d)};
const nor=(a,y)=>{const u=skin(a+.02,y).sub(skin(a-.02,y)),v=skin(a,Math.min(1.375,y+.02)).sub(skin(a,Math.max(0,y-.02)));return v.cross(u).normalize()};
const front=(x,y)=>{const[w,d]=at(y);return d*Math.max(0,1-Math.min(1,Math.abs(x)/w)**2.2)**.45};
const C={};const push=(p,n,c)=>{const q=C[c]||(C[c]=new THREE.Color(c)),l=Math.min(1,.78+.2*n.y+.1*n.z+.05*n.x);k.p.push(p.x+k.o[0],Math.max(.006,p.y)+k.o[1],p.z+k.o[2]);k.n.push(n.x,n.y,n.z);k.c.push(q.r*l,q.g*l,q.b*l)};
const tri=(a,b,c,n,ca,cb=ca,cc=ca)=>{push(a,n,ca);push(b,n,cb);push(c,n,cc)};
// 털 한 가닥: 뿌리는 어둡고 끝은 밝다. 아래로 살짝 처진다
const ROOT=['#acab9f','#b6b5a9','#a2a196'],TIP=['#e2e0d3','#d5d3c6','#ece9dc','#cac9bc'];
const tuft=(p,n,len=.05,wide=.012)=>{const side=V(n.z,0,-n.x);if(side.lengthSq()<.01)side.set(1,0,0);side.normalize();const a=rnd()*6.28,u=side.clone().multiplyScalar(Math.cos(a)).add(n.clone().cross(side).multiplyScalar(Math.sin(a))),v=n.clone().cross(u);
 const tip=p.clone().addScaledVector(n,len*(.5+rnd()*.4)).addScaledVector(side,(rnd()-.5)*len*1.7);tip.y-=len*(rnd()*1.25-.3);const r=ROOT[rnd()*3|0],t=TIP[rnd()*4|0],b=[0,2.1,4.2].map(q=>p.clone().addScaledVector(u,Math.cos(q)*wide).addScaledVector(v,Math.sin(q)*wide));
 for(let i=0;i<3;i++)tri(b[i],b[(i+1)%3],tip,n,r,r,t)};
// 천 조각의 테두리: 각도마다 가운데에서 떨어진 거리
const FC=[0,1.075],BC=[0,.435],oval=(w,h,e)=>a=>1/((Math.abs(Math.cos(a))/w)**e+(Math.abs(Math.sin(a))/h)**e)**(1/e);
const belly=oval(.245,.335,2.3),heart=a=>oval(.268,.182,2.15)(a)*(1-.38*Math.exp(-(((a-1.5)/.36)**2)))*(1-.13*Math.exp(-(((a-.75)/.5)**2))-.07*Math.exp(-(((a+.35)/.35)**2)));
const inside=(p,c,f,m)=>{const x=p.x-c[0],y=p.y-c[1];let a=Math.atan2(y,x);if(a<-Math.PI/2)a+=Math.PI*2;return p.z>0&&Math.hypot(x,y)<f(a)+m};
// 몸
const N=36,M=30;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,y=j/M*1.375,z=(j+1)/M*1.375,q=[[a,y],[b,y],[b,z],[a,z]].map(([a,y])=>[skin(a,y),nor(a,y)]);for(const[r,s,t]of[[0,2,1],[0,3,2]])for(const e of[r,s,t])push(q[e][0],q[e][1],'#b9b8ac')}
for(let i=0;i<N;i++)tri(skin(i/N*6.2832,1.375),V(0,1.385,0),skin((i+1)/N*6.2832,1.375),V(0,1,0),'#b7b6aa');
for(let i=0;i<4000;i++){const a=rnd()*6.2832,y=.02+rnd()*1.36,p=skin(a,y);if(inside(p,FC,heart,.012)||inside(p,BC,belly,.012))continue;tuft(p,nor(a,y),.052)}
for(let i=0;i<260;i++){const a=rnd()*6.2832,t=Math.sqrt(rnd());tuft(V(Math.cos(a)*.25*t,1.375,Math.sin(a)*.08*t),V(0,1,.25).normalize(),.052)}
// 양쪽 끝이 뾰족한 귀
for(const q of[-1,1]){const base=V(q*.255,1.27,0),tip=V(q*.365,1.515,-.01);for(let i=0;i<10;i++){const a=i*.62832,b=a+.62832,f=a=>V(base.x+Math.cos(a)*.12,base.y,Math.sin(a)*.09);const n=V(Math.cos(a+.3),.3,Math.sin(a+.3)).normalize();tri(f(b),f(a),tip,n,'#b9b8ac')}
 for(let i=0;i<260;i++){const t=rnd()*.95,a=rnd()*6.2832;tuft(V(mix(base.x+Math.cos(a)*.12,tip.x,t),mix(base.y,tip.y,t),mix(Math.sin(a)*.09,tip.z,t)),V(Math.cos(a),.25,Math.sin(a)).normalize(),.045-t*.022,.011)}}
// 얼굴과 배의 보드라운 천
const on=(x,y,o)=>V(x,y,front(x,y)+o),patch=(c,f,col,o)=>{const A=56,R=9,pt=(r,i)=>{const a=-Math.PI/2+i/A*6.2832,q=f(a)*r/R;return on(c[0]+Math.cos(a)*q,c[1]+Math.sin(a)*q,o*Math.sqrt(1-(r/R)**4*.8))};
 const nn=p=>{const e=.02,x=(front(p.x-e,p.y)-front(p.x+e,p.y))/(2*e),y=(front(p.x,p.y-e)-front(p.x,p.y+e))/(2*e);return V(Math.max(-1.5,Math.min(1.5,x)),y,1).normalize()};
 for(let r=0;r<R;r++)for(let i=0;i<A;i++){const a=pt(r,i),b=pt(r,i+1),d=pt(r+1,i),e=pt(r+1,i+1);for(const p of[a,d,e,a,e,b])push(p,nn(p),col)}};
patch(FC,heart,'#ddd6c6',.034);patch(BC,belly,'#dbd4c3',.034);
// 천 위의 실과 주름
const line=(ps,w0,w1,col,o)=>{for(let i=0;i<ps.length-1;i++){const[a,b]=[ps[i],ps[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),q=[-dy/l,dx/l],f=(p,t,s)=>on(p[0]+q[0]*s*mix(w0,w1,t),p[1]+q[1]*s*mix(w0,w1,t),o),t0=i/(ps.length-1),t1=(i+1)/(ps.length-1),n=V(0,.3,.95);const A=f(a,t0,-1),B=f(a,t0,1),D=f(b,t1,-1),E=f(b,t1,1);tri(A,D,E,n,col);tri(A,E,B,n,col)}};
const seg=(a,b,n=4)=>Array.from({length:n+1},(_,i)=>[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)]);
[[.63,3,.118],[.525,4,.109],[.405,4,.109],[.275,3,.118]].forEach(([y,n,g])=>{for(let i=0;i<n;i++){const x=(i-(n-1)/2)*g;for(const q of[-1,1])line(seg([x,y-.02],[x+q*.036,y+.026]),.0085,.003,'#7d5530',.041)}});
// 눈: 하나는 처음 그대로, 하나는 단추
k.ball(-.138,1.1,front(-.138,1.1)+.036,.029,'#1d1b1c',1,1.12,.7).ball(-.13,1.112,front(-.138,1.1)+.056,.007,'#fff');
const bx=.15,by=1.1,bz=front(bx,by)+.045;k.add(new THREE.CylinderGeometry(.032,.034,.018,24),'#262a35',bx,by,bz,.35,[1,1,1],Math.PI/2);for(const[u,v]of[[-1,1],[1,1],[-1,-1],[1,-1]])k.ball(bx+.007+u*.008,by+v*.008,bz+.008,.0034,'#767c8c');
for(const[a,b]of[[[.125,1.075],[.075,.985]],[[.145,1.062],[.12,.955]],[[.165,1.065],[.165,.96]]])line(seg(a,b),.0035,.001,'#b3a994',.0375);
for(const[a,b]of[[[.108,1.05],[.128,1.04]],[[.1,1.032],[.12,1.022]],[[.09,1.016],[.108,1.004]]])line(seg(a,b,1),.0022,.0022,'#8a8272',.04);
line([[.15,1.125],[.163,1.15],[.185,1.156],[.2,1.143]],.0016,.0012,'#f7f4ec',.045);
// 아래로 처진 부리
const wz=front(0,1.02);for(let i=0;i<9;i++){const t=i/8;k.ball(.012*t,1.045-t*.118,wz+.035+Math.sin(t*2.3)*.06,mix(.05,.02,t**1.6),'#93592c',1,1.05,1)}
// 어깨에 달린 납작한 날개
for(const q of[-1,1]){const L=.45,p0=V(q*.31,.82,.05),d=V(q*.5,-.86,.14).normalize(),w=V(.88*q,.46,0),wing=(t,a)=>{const r=.028+.075*Math.sin(Math.min(1,t*1.02)**1.5*Math.PI*.93)**.8;return p0.clone().addScaledVector(d,t*L).addScaledVector(w,Math.cos(a)*r).add(V(0,0,Math.sin(a)*(.022+r*.3)))};
 for(let j=0;j<9;j++)for(let i=0;i<12;i++){const a=i*.5236,b=a+.5236,A=wing(j/9,a),B=wing(j/9,b),D=wing((j+1)/9,a),E=wing((j+1)/9,b),n=w.clone().multiplyScalar(Math.cos(a+.26)).add(V(0,0,Math.sin(a+.26))).normalize();tri(A,B,E,n,'#b9b8ac');tri(A,E,D,n,'#b9b8ac')}
 for(let i=0;i<620;i++){const a=rnd()*6.2832;tuft(wing(rnd(),a),w.clone().multiplyScalar(Math.cos(a)*.6).add(V(0,0,Math.sin(a))).normalize(),.045,.012)}}
// 발가락이 셋인 갈색 발
for(const q of[-1,1]){const x=q*.25,z=.33;k.ball(x,.075,z-.04,.1,'#875029',.95,.72,1.05);for(const t of[-1,0,1])k.ball(x+q*.03+t*.066,.078+(t?0:.008),z+.065-(t?.018:0),.05,'#8f5830',.86,1.05,1.15)}
return k}
// 털인형을 만드는 도구: 털 한 가닥, 털 난 공, 털 난 팔다리
function plushTools(k,seed,SKIN,ROOT,TIP){
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,DOWN=V(0,-1,0);
const C={},push=(p,n,c)=>{const q=C[c]||(C[c]=new THREE.Color(c)),l=Math.min(1,.78+.2*n.y+.1*n.z+.05*n.x);k.p.push(p.x+k.o[0],Math.max(.006,p.y)+k.o[1],p.z+k.o[2]);k.n.push(n.x,n.y,n.z);k.c.push(q.r*l,q.g*l,q.b*l)};
// 털은 살에서 조금 뜬 다음 flow 쪽으로 눕는다
const lock=(p,n,flow,len,wide=.0105,R=ROOT,T=TIP)=>{const f=flow.clone().addScaledVector(n,-flow.dot(n));const s=n.clone().cross(f.lengthSq()>.01?f:V(1,0,0)).normalize(),d=n.clone().multiplyScalar(.42+rnd()*.3).addScaledVector(f,.55+rnd()*.35).addScaledVector(s,(rnd()-.5)*1.1),tip=p.clone().addScaledVector(d,len*(.75+rnd()*.5)),r=R[rnd()*R.length|0],t=T[rnd()*T.length|0],m=n.clone().addScaledVector(s,(rnd()-.5)*.7).normalize();
 const a=p.clone().addScaledVector(s,wide),b=p.clone().addScaledVector(s,-wide),c=p.clone().addScaledVector(n,wide*1.1);for(const[x,y]of[[a,c],[c,b],[b,a]]){push(x,m,r);push(y,m,r);push(tip,m,t)}};
const blob=(c,r,num,len,{skip,flow=DOWN,col=SKIN,wide,R,T}={})=>{if(typeof col!='function')k.ball(c[0],c[1],c[2],1,col,...r);else{const P=[];for(let j=0;j<=28;j++)for(let i=0;i<=44;i++){const a=i/44*6.2832,b=j/28*Math.PI,u=V(Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b));P.push([V(c[0]+u.x*r[0],c[1]+u.y*r[1],c[2]+u.z*r[2]),V(u.x/r[0],u.y/r[1],u.z/r[2]).normalize()])}
  for(let j=0;j<28;j++)for(let i=0;i<44;i++){const a=P[j*45+i],b=P[j*45+i+1],d=P[j*45+45+i],e=P[j*45+46+i];for(const t of[[a,b,e],[a,e,d]]){const m=col(t[0][0].clone().add(t[1][0]).add(t[2][0]).divideScalar(3));for(const[p,n]of t)push(p,n,m)}}}
 for(let i=0;i<num;i++){const y=rnd()*2-1,a=rnd()*6.2832,q=Math.sqrt(1-y*y),u=V(Math.cos(a)*q,y,Math.sin(a)*q),p=V(c[0]+u.x*r[0],c[1]+u.y*r[1],c[2]+u.z*r[2]);if(skip&&skip(p))continue;lock(p,V(u.x/r[0],u.y/r[1],u.z/r[2]).normalize(),typeof flow=='function'?flow(p):flow,len,wide,typeof R=='function'?R(p):R,typeof T=='function'?T(p):T)}};
// 팔과 다리: 양 끝이 둥근 통
const limb=(a,b,r0,r1,num,len)=>{const A=V(...a),d=V(...b).sub(A),L=d.length();d.normalize();const u=d.clone().cross(V(0,0,1).addScaledVector(d,-d.z).lengthSq()>.05?V(0,0,1):V(0,1,0)).normalize(),w=d.clone().cross(u),rad=t=>{const r=mix(r0,r1,t),e=Math.min(t*L,(1-t)*L);return e<r?r*Math.sqrt(Math.max(0,1-(1-e/r)**2)):r};
 const pt=(t,g)=>A.clone().addScaledVector(d,t*L).addScaledVector(u,Math.cos(g)*rad(t)).addScaledVector(w,Math.sin(g)*rad(t)),nn=(t,g)=>{const r=mix(r0,r1,t),x=t*L<r?-(1-t*L/r):(1-t)*L<r?1-(1-t)*L/r:0;return u.clone().multiplyScalar(Math.cos(g)).addScaledVector(w,Math.sin(g)).multiplyScalar(Math.sqrt(1-x*x)).addScaledVector(d,x).normalize()};
 const M=16,N=16;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const g=i/N*6.2832,h=(i+1)/N*6.2832,q=[[j/M,g],[j/M,h],[(j+1)/M,h],[(j+1)/M,g]];for(const e of[0,1,2,0,2,3])push(pt(...q[e]),nn(...q[e]),SKIN)}
 const flow=d.clone().multiplyScalar(.8).add(V(0,-.45,0));for(let i=0;i<num;i++){const t=rnd(),g=rnd()*6.2832;lock(pt(t,g),nn(t,g),flow,len)}};
return{V,mix,rnd,push,lock,blob,limb}}
// 긴 털이 늘어진 회색 곰돌이. 다리를 뻗고 앉아 있고, 주둥이는 하얗고 입을 살짝 벌렸다
function teddyKit(k){
const SKIN='#aaa199',ROOT=['#a59c94','#9a9189','#aea59c'],TIP=['#dcd4ca','#cec6bc','#e7e0d6','#c4bbb2'],R2=['#958c85','#8c837c','#9d948c'],T2=['#c9c0b7','#bbb2a9','#d3cbc1'];
const{V,mix,blob,limb}=plushTools(k,11,SKIN,ROOT,TIP);
const H=[0,1.05,.03],E=[.08,1.14],near=(p,x,y,r)=>p.z>.12&&Math.hypot(p.x-x,p.y-y)<r;
blob([0,.38,-.02],[.3,.39,.25],1400,.09,{col:'#988f87',R:R2,T:T2});blob([0,.72,0],[.2,.17,.17],460,.085,{col:'#988f87',R:R2,T:T2});
for(const q of[-1,1]){limb([q*.15,.79,.03],[q*.52,.24,.3],.1,.135,760,.085);limb([q*.16,.145,.02],[q*.33,.14,.72],.15,.135,760,.085);blob([q*.335,.17,.7],[.13,.16,.1],420,.07)}
// 머리털은 얼굴 가운데에서 바깥으로 눕는다
blob(H,[.285,.285,.26],1500,.075,{skip:p=>near(p,0,.965,.125)||near(p,E[0],E[1]+.01,.052)||near(p,-E[0],E[1]+.01,.052),flow:p=>V(p.x*3,(p.y-1.06)*3,-.5).normalize()});
for(const q of[-1,1]){blob([q*.285,1.285,-.01],[.125,.125,.07],460,.062,{flow:p=>V(p.x-q*.2,p.y-1.24,0).normalize()});k.ball(q*.285,1.28,.036,.082,'#8d8580',1,1,.45)}
// 주둥이, 코, 벌린 입
const CR=['#ddd6c7','#e6e0d3'],CT=['#f3efe5','#ece7da','#f8f5ec'];
blob([0,.965,.265],[.138,.125,.125],520,.017,{col:'#e4ddcf',wide:.006,R:CR,T:CT,skip:p=>p.y<.875});
for(let i=-8;i<=8;i++){const t=i/8;k.ball(t*.083,.866+t*t*.03,.285+.085*Math.sqrt(1-t*t*.8),.017,'#5f544a',1,mix(1,.45,t*t),.8)}k.ball(0,.855,.335,.04,'#a98a7c',1.1,.3,.8);blob([0,.832,.272],[.08,.036,.092],140,.014,{col:'#e4ddcf',wide:.006,R:CR,T:CT});
k.ball(0,1.008,.372,.068,'#675b50',1,.75,.5).ball(-.02,1.028,.398,.014,'#8b7f73',1.5,.6,.4);
for(const q of[-1,1])k.ball(q*E[0],E[1],.279,.032,'#1b191a').ball(q*E[0]+.01,E[1]+.013,.306,.009,'#fff');
return k}
// 작은 펭귄 인형. 머리부터 엉덩이까지 조롱박처럼 이어지고, 이마 털이 부리까지 내려온다. 발바닥은 앞을 본다
function pengKit(k){
const D='#544d54',DR=['#4a434a','#585157','#433d43'],DT=['#7a7278','#6b6369','#878086'],W='#f0eadd',WR=['#e9e2d4','#efe9dc','#e3dccf'],WT=['#fffdf6','#faf6ec','#fffefa'];
const{V,mix,rnd,push,lock,limb}=plushTools(k,23,D,DR,DT);
// [높이, 반너비, 앞쪽 두께, 뒤쪽 두께]
const T=[[0,.21,.23,.2],[.03,.268,.287,.255],[.1,.302,.315,.285],[.2,.305,.308,.29],[.3,.285,.274,.276],[.4,.25,.235,.25],[.5,.214,.203,.223],[.57,.203,.188,.212],[.63,.219,.192,.216],[.7,.245,.206,.228],[.78,.257,.209,.232],[.86,.244,.195,.223],[.93,.203,.158,.186],[.98,.137,.105,.123],[1.008,.055,.042,.048]],TOP=1.008;
// 표 사이를 매끄럽게 잇는다
const at=y=>{let i=1;while(i<T.length-1&&T[i][0]<y)i++;const a=T[i-1],b=T[i],o=T[Math.max(0,i-2)],e=T[Math.min(T.length-1,i+1)],h=b[0]-a[0],t=Math.min(1,Math.max(0,(y-a[0])/h));return[1,2,3].map(j=>{const m0=(b[j]-o[j])/(b[0]-o[0])*h,m1=(e[j]-a[j])/(e[0]-a[0])*h,u=t*t,v=u*t;return(2*v-3*u+1)*a[j]+(v-2*u+t)*m0+(3*u-2*v)*b[j]+(v-u)*m1})};
const skin=(a,y)=>{const[w,f,b]=at(y),c=Math.cos(a),s=Math.sin(a);return V(c*w,y,s*(s>0?f:b))},nor=(a,y)=>{const u=skin(a+.02,y).sub(skin(a-.02,y)),v=skin(a,Math.min(TOP,y+.012)).sub(skin(a,Math.max(0,y-.012)));return v.cross(u).normalize()},faceZ=(x,y)=>{const[w,f]=at(y);return f*Math.sqrt(Math.max(0,1-(x/w)**2))};
const white=p=>{const x=Math.abs(p.x),y=p.y;if(y>.665)return p.z>.025&&((x-.15)/.138)**2+((y-.735)/.152)**2<1&&x>.02+Math.max(0,y-.735)**1.25*.75;return p.z>.025+.15*Math.max(0,(.42-y)/.42)};
const EX=.127,EY=.782,eye=p=>p.z>.08&&Math.hypot(Math.abs(p.x)-EX,(p.y-EY)*.85)<.027;
const N=56,M=50;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const g=i/N*6.2832,h=(i+1)/N*6.2832,y=j/M*TOP,z=(j+1)/M*TOP,q=[[g,y],[h,y],[h,z],[g,z]].map(([a,y])=>[skin(a,y),nor(a,y)]);for(const t of[[0,2,1],[0,3,2]]){const c=white(q[t[0]][0].clone().add(q[t[1]][0]).add(q[t[2]][0]).divideScalar(3))?W:D;for(const e of t)push(q[e][0],q[e][1],c)}}
// 털은 정수리에서 퍼져 내려오고, 얼굴에서는 부리 둘레로 갈라진다
const fur=(a,y,len)=>{const p=skin(a,y);if(eye(p)||(p.z>.1&&Math.hypot(p.x,(p.y-.695)*1.2)<.055))return;const w=white(p),n=nor(a,y);let f;if(w&&y>.6)f=V(p.x*5,(y-.74)*3-.35,-.3);else if(y>.68&&p.z>.06)f=V(p.x*1.5,-1,.45);else f=V(p.x*(p.z<0?.9:.3),-1,p.z*.4);lock(p,n,f.normalize(),len,w?.0078:.0074,w?WR:DR,w?WT:DT)};
for(let i=0,c=0;c<5000&&i<20000;i++){const y=rnd()*TOP;if(rnd()>at(y)[0]/.31)continue;c++;fur(rnd()*6.2832,y,y>.62?.042:.046)}
for(let i=0;i<260;i++){const a=rnd()*6.2832,r=Math.sqrt(rnd())*.13;lock(V(Math.cos(a)*r,1.008-r*r*2.2,Math.sin(a)*r*.8),V(Math.cos(a)*r*4,1,Math.sin(a)*r*4).normalize(),V(Math.cos(a),-.2,Math.sin(a)),.036,.0074)}
// 옆으로 뻗은 날개
for(const q of[-1,1])limb([q*.14,.455,-.01],[q*.485,.475,.045],.07,.07,760,.043);
// 수놓은 눈: 실이 한 땀씩 지나간다
for(const q of[-1,1]){const z=faceZ(EX,EY)+.012,ry=q*.62,c=Math.cos(ry),s=Math.sin(ry);k.add(Kit.S,'#1b191b',q*EX,EY,z,ry,[.0215,.026,.011]);for(let i=-3;i<=3;i++){const h=.023*Math.sqrt(1-(i/4)**2);k.add(new THREE.SphereGeometry(1,8,8),i%2?'#2d2a2e':'#232023',q*EX+c*i*.0052+s*.0095,EY,z-s*i*.0052+c*.0095,ry,[.0024,h,.0024])}}
// 둥근 고깔 부리와 가운데 꿰맨 줄
const bz=faceZ(0,.7)-.03,beak=(u,a)=>{const r=Math.pow(1-u**2.1,.62);return V(Math.cos(a)*.073*r,.7+Math.sin(a)*(.058*r)-u*u*.008,bz+u*.125)};
for(let j=0;j<12;j++)for(let i=0;i<28;i++){const a=i/28*6.2832,b=(i+1)/28*6.2832,u=j/12,v=(j+1)/12,q=[[u,a],[u,b],[v,b],[v,a]].map(e=>beak(...e)),n=(e,a,u)=>V(Math.cos(a)*(1-u*.8),Math.sin(a)*(1-u*.8)+.05,.15+u).normalize(),m=[n(0,a,u),n(0,b,u),n(0,b,v),n(0,a,v)];for(const e of[0,1,2,0,2,3])push(q[e],m[e],Math.sin(a+.1)<-.05?'#ea8a55':'#f0935d')}
const DOT=new THREE.SphereGeometry(1,8,6);for(const q of[-1,1])for(let i=0;i<10;i++){const p=beak(.99-i*.088,q>0?0:Math.PI);k.add(DOT,'#b8623a',p.x+q*.0008,p.y-.001,p.z+.0012,0,[.0052,.0032,.0045])}
// 발: 양 끝이 뾰족한 도톰한 쿠션, 위쪽에 발가락 주름 두 줄
const pad=new THREE.SphereGeometry(1,30,20),pp=pad.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i);pp.setY(i,pp.getY(i)*(1-.3*x*x));pp.setZ(i,pp.getZ(i)*(1-.25*x*x))}pad.computeVertexNormals();
for(const q of[-1,1]){const ry=q*.42,rx=-.42,rz=q*.2,C=V(q*.178,.083,.315),E=new THREE.Euler(rx,ry,rz),S=[.132,.074,.05],put=(x,y,o)=>V(x*S[0],y*(1-.3*x*x)*S[1],(1-.25*x*x)*Math.sqrt(Math.max(0,1-x*x-y*y))*S[2]+o).applyEuler(E).add(C);
 k.add(pad,'#f0905a',C.x,C.y,C.z,ry,S,rx,rz);for(const e of[-.3,.3])for(let i=0;i<=8;i++){const t=i/8,p=put(e*(1-t*.35),.88-t*.62,.0005);const w=mix(.0052,.002,t);k.add(DOT,'#c56b3e',p.x,p.y,p.z,0,[w,w,w])}}
// 머리 위 까만 끈 고리
k.add(new THREE.TorusGeometry(.024,.0085,8,20),'#24222a',0,1.018,.01,.25,[1,.9,1.5],-.25);
return k}
