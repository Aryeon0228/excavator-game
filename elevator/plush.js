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
