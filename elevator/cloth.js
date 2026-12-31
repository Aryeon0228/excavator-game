// 왕관 쓴 사자 무늬 천. 그림 좌표(px)로 모양을 적으면 솜이 든 천 위에 그대로 붙는다
function clothTools(k,U,cx,cy,place,lit){
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,cols={},L=([x,y])=>[(x-cx)*U,(cy-y)*U];
const put=(p,n,c,s=1)=>{const w=place(p,0),m=place(n,1),q=cols[c]||(cols[c]=new THREE.Color(c)),l=Math.min(1.12,(lit+.1*m.y+.06*m.z+.04*m.x)*s);k.p.push(w.x+k.o[0],Math.max(.004,w.y)+k.o[1],w.z+k.o[2]);k.n.push(m.x,m.y,m.z);k.c.push(Math.min(1,q.r*l),Math.min(1,q.g*l),Math.min(1,q.b*l))};
// 둘레를 고른 간격의 점으로 바꾼다. sharp면 모서리를 살린다
const ring=(pts,n=96,sharp)=>{const P=pts.map(p=>V(...L(p)));let Q;if(sharp){Q=[];const m=Math.ceil(n/P.length);P.forEach((a,i)=>{const b=P[(i+1)%P.length];for(let j=0;j<m;j++)Q.push(a.clone().lerp(b,j/m))})}else Q=new THREE.CatmullRomCurve3(P,true,'centripetal').getSpacedPoints(n).slice(0,-1);
 let A=0;Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length];A+=a.x*b.y-b.x*a.y});return A<0?Q.reverse():Q};
const oval=(x,y,a,b=a,n=32)=>ring(Array.from({length:16},(_,i)=>[x+Math.cos(i/16*TAU)*a,y+Math.sin(i/16*TAU)*b]),n),star=(x,y,R,t)=>ring(Array.from({length:40},(_,i)=>{const a=i/40*TAU,r=R*(.76+.26*Math.cos(5*(a-t)));return[x+Math.cos(a)*r,y+Math.sin(a)*r]}),60);
// 솜이 든 천 하나: 가운데가 볼록하고 가장자리에 잔주름이 진다
const puff=(Q,c,T,{p=4,z0=0,pk=30}={})=>{const C=V(...L(c)),tab=new Float32Array(720),A=Q.map(q=>[Math.atan2(q.y-C.y,q.x-C.x),Math.hypot(q.x-C.x,q.y-C.y)]);for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length];let d=b[0]-a[0];if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const m=Math.max(1,Math.ceil(Math.abs(d)/TAU*1440)),X=[Math.cos(a[0])*a[1],Math.sin(a[0])*a[1],Math.cos(b[0])*b[1],Math.sin(b[0])*b[1]];for(let j=0;j<=m;j++){const x=mix(X[0],X[2],j/m),y=mix(X[1],X[3],j/m);tab[(Math.round(Math.atan2(y,x)/TAU*720)+1440)%720]=Math.hypot(x,y)}}
 for(let i=0;i<720;i++)if(!tab[i])tab[i]=tab[(i+719)%720]||tab[(i+1)%720];
 const f=(x,y)=>{const a=((Math.atan2(y-C.y,x-C.x)/TAU*720)+720)%720,i=a|0;return Math.hypot(x-C.x,y-C.y)/mix(tab[i%720],tab[(i+1)%720],a-i)},wr=(x,y)=>{const a=Math.atan2(y-C.y,x-C.x);return Math.sin(a*pk)*.6+Math.sin(a*pk*1.7+1)*.4};
 const z=(x,y)=>{const r=Math.min(1,f(x,y));return z0+T*Math.sqrt(Math.max(0,1-r**p))*(1+.05*Math.sin(x*4.3+y*3)+.1*wr(x,y)*r**8)},shade=(x,y)=>{const r=Math.min(1,f(x,y));return 1-.13*r**12-.07*Math.max(0,-wr(x,y))*r**9},e=.006,nor=(x,y)=>V((z(x-e,y)-z(x+e,y))/(2*e),(z(x,y-e)-z(x,y+e))/(2*e),1).clampScalar(-1.6,1.6).normalize();return{Q,C,z,f,shade,nor,z0}};
const vert=(S,x,y,o,c,q)=>{if(o){const r=S.f(x,y);if(r>.985){x=S.C.x+(x-S.C.x)*.985/r;y=S.C.y+(y-S.C.y)*.985/r}}const n=S.nor(x,y);if(q<0){n.z*=-1;put(V(x,y,2*S.z0-S.z(x,y)-o),n,c,S.shade(x,y))}else put(V(x,y,S.z(x,y)+o),n,c,S.shade(x,y))};
const fan=(S,Q,c,o=0,R=6,q=1,ctr)=>{const C=ctr?V(...L(ctr)):Q.reduce((a,b)=>a.add(b),V(0,0)).divideScalar(Q.length),n=Q.length,at=(r,i)=>{const p=Q[i%n];return[mix(C.x,p.x,r),mix(C.y,p.y,r)]};for(let j=0;j<R;j++)for(let i=0;i<n;i++){const g=t=>o?t:1-(1-t)**1.6,a=at(g(j/R),i),b=at(g((j+1)/R),i),d=at(g((j+1)/R),i+1),e=at(g(j/R),i+1);for(const[x,y]of(q>0?j?[a,b,d,a,d,e]:[a,b,d]:j?[a,d,b,a,e,d]:[a,d,b]))vert(S,x,y,o,c,q)}};
const strip=(S,A,B,c,o,n=40,m=6)=>{const f=P=>new THREE.CatmullRomCurve3(P.map(p=>V(...L(p))),false,'centripetal').getSpacedPoints(n),a=f(A),b=f(B),g=(i,j)=>{const p=a[i].clone().lerp(b[i],j/m);return[p.x,p.y]},s=(b[0].x-a[0].x)*(a[n].y-a[0].y)-(b[0].y-a[0].y)*(a[n].x-a[0].x)>0?1:-1;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const P=[g(i,j),g(i,j+1),g(i+1,j+1),g(i+1,j)];for(const e of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])vert(S,...P[e],o,c,1)}};
// 갈기 줄무늬: [끝 각도, 색]을 차례로
const mane=(S,c,rx,ry,from,list,o,full)=>{const C=V(...L(c)),D=Math.PI/180;let a0=from;for(const[a1,col]of list){const n=Math.max(2,Math.ceil((a1-a0)/4)),far=a=>{const x=Math.cos(a),y=Math.sin(a);let r=1/Math.hypot(x/(rx*U),y/(ry*U));if(full&&a>full[0]*D&&a<full[1]*D)r*=1.4;while(S.f(C.x+x*r,C.y+y*r)>.992)r-=.004;return r};for(let i=0;i<n;i++){const u=mix(a0,a1,i/n)*D,v=mix(a0,a1,(i+1)/n)*D,ru=far(u),rv=far(v);for(let j=0;j<7;j++){const g=(a,r,t)=>{const q=r*mix(.42,1,t);return[C.x+Math.cos(a)*q,C.y+Math.sin(a)*q]},P=[g(u,ru,j/7),g(u,ru,(j+1)/7),g(v,rv,(j+1)/7),g(v,rv,j/7)];for(const e of[0,1,2,0,2,3])vert(S,...P[e],o,col,1)}}a0=a1}};
// 가는 선
const line=(S,pts,w,c,o=.004)=>{const P=pts.map(L);w*=U/2;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d*w,ny=(b[0]-a[0])/d*w,m=Math.max(1,Math.ceil(d/.09));for(let j=0;j<m;j++){const A=[mix(a[0],b[0],j/m),mix(a[1],b[1],j/m)],B=[mix(a[0],b[0],(j+1)/m),mix(a[1],b[1],(j+1)/m)],Q=[[A[0]-nx,A[1]-ny],[B[0]-nx,B[1]-ny],[B[0]+nx,B[1]+ny],[A[0]+nx,A[1]+ny]];for(const e of[0,1,2,0,2,3])vert(S,...Q[e],o,c,1)}}};
// 꼬리: 납작한 통
const tube=(pts,r,c,z,flat=.75)=>{const C=new THREE.CatmullRomCurve3(pts.map(p=>V(...L(p)))),n=22,m=14,g=(i,j)=>{const t=i/n,p=C.getPoint(t),d=C.getTangent(t),a=j/m*TAU,q=(typeof r=='function'?r(t):r)*U;return[V(p.x-d.y*Math.cos(a)*q,p.y+d.x*Math.cos(a)*q,z+Math.sin(a)*q*flat),V(-d.y*Math.cos(a),d.x*Math.cos(a),Math.sin(a)).normalize()]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const P=[g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)];for(const e of[0,2,1,0,3,2])put(...P[e],c)}};
const both=(S,c,back=c,R=9)=>{fan(S,S.Q,c,0,R,1,null);fan(S,S.Q,back,0,R,-1,null)};
return{V,L,ring,oval,star,puff,fan,strip,mane,tube,both,line,put}}
const LION={red:'#dd4a3d',org:'#ee8650',yel:'#f8c94f',brn:'#6b3a32',wht:'#fffdf6'};
// 네 발로 선 사자 베개
function lionPillow(k){
const c=Math.cos(-.16),s=Math.sin(-.16),T=clothTools(k,.00142,620,1078,(p,n)=>p.clone().set(p.x,p.y*c-p.z*s+(n?0:.02),p.y*s+p.z*c),.94),{ring,oval,star,puff,fan,strip,mane,tube,both}=T,{red,org,yel,brn,wht}=LION,teal='#74cbd8';
// 다리와 발가락
for(const[q,toe]of[[[[125,935],[240,925],[338,918],[336,990],[345,1030],[322,1056],[215,1077],[188,1063],[172,1015],[150,970]],[[212,1056],[267,1050],[320,1032]]],[[[375,915],[480,905],[580,905],[575,975],[575,1040],[550,1058],[435,1060],[418,1035],[410,980]],[[436,1040],[494,1037],[553,1031]]],[[[612,905],[720,910],[826,918],[808,965],[796,1035],[770,1051],[655,1046],[636,1022],[635,960]],[[662,1026],[720,1028],[778,1027]]],[[[848,918],[960,915],[1075,920],[1052,965],[1042,1035],[1020,1057],[905,1056],[882,1035],[882,975]],[[902,1032],[960,1034],[1015,1031]]]]){const S=puff(ring(q,64),[(q[0][0]+q[2][0])/2,985],.075,{pk:14});both(S,yel,yel,7);for(const[x,y]of toe)fan(S,oval(x,y,18,29),org,.004,4)}
// 꼬리는 몸 뒤에서 나온다
tube([[1050,500],[1070,590],[1088,690],[1128,745],[1165,780]],t=>18+12*Math.sin(t*2.4),yel,0);both(puff(ring([[1152,775],[1170,750],[1210,752],[1255,790],[1296,858],[1284,870],[1238,862],[1192,833],[1160,800]],48),[1212,805],.05,{pk:9}),red,red,5);
const cr=puff(ring([[247,208],[312,176],[380,142],[450,170],[517,196],[503,240],[486,290],[380,292],[277,290],[262,245]],80),[382,225],.055,{pk:12});both(cr,org,yel,7);fan(cr,ring([[254,216],[332,214],[380,146],[434,212],[512,204],[486,284],[277,284]],70,1),yel,.004,7,1,[380,240]);fan(cr,ring([[380,183],[402,212],[381,242],[361,212]],24,1),wht,.008,3);for(const x of[301,461])fan(cr,oval(x,241,11,11,20),wht,.008,2);
// 몸
const B=puff(ring([[250,276],[330,270],[410,278],[495,285],[560,291],[685,297],[770,290],[848,288],[930,292],[985,310],[1032,345],[1054,400],[1050,480],[1061,560],[1055,650],[1060,740],[1060,830],[1074,924],[960,922],[820,918],[690,915],[520,912],[380,920],[250,932],[121,944],[110,850],[114,740],[110,660],[118,600],[107,540],[119,490],[98,440],[101,390],[125,335],[165,308],[208,298]],150),[590,610],.17,{p:5,pk:34});both(B,teal,teal,14);
strip(B,[[690,290],[700,420],[694,540],[655,680],[600,765],[560,840],[518,918]],[[846,284],[846,400],[828,530],[796,680],[765,785],[730,860],[694,918]],wht,.009,60,10);
for(const[p,x,y]of[[[[810,603],[895,605],[895,623],[806,621]],915,618],[[[774,732],[892,737],[892,751],[768,749]],915,750]]){fan(B,ring(p,28,1),brn,.007,4);fan(B,star(x,y,38,.15),yel,.01,4)}
mane(B,[405,548],308,279,-12,[[9,org],[20,red],[29,org],[41,red],[53,org],[69,red],[85,org],[108,red],[123,org],[139,red],[149,org],[163,red],[173,org],[185,red],[198,org],[208,red],[225,org],[239,red],[247,org],[264,red],[277,org],[312,red],[333,org],[348,red]],.011,[84,196]);
for(const q of[-1,1])fan(B,oval(381+q*147,364,42,44),yel,.013,4);fan(B,oval(387,515,203,193,80),yel,.014,10);
fan(B,ring([[219,380],[220,354],[238,338],[269,351],[238,364]],30),brn,.018,3);fan(B,ring([[484,351],[512,342],[537,352],[535,382],[520,364]],30),brn,.018,3);
fan(B,ring([[352,324],[389,324],[408,382],[418,450],[421,512],[338,512],[339,450],[343,382]],60,1),org,.018,8);
for(const x of[331,432])fan(B,oval(x,577,50,47,40),wht,.018,5);fan(B,oval(381,560,40,36,30),wht,.019,4);
fan(B,ring([[334,520],[350,507],[381,502],[412,507],[428,520],[424,545],[405,568],[381,578],[357,568],[338,545]],44),brn,.023,5);
for(const[x,y]of[[281,466],[478,463]])fan(B,oval(x,y,13,13,24),brn,.018,3);
return k}
// 바닥에 펴는 사자 낮잠이불. 0: 이불을 덮은 모습, 1: 이불을 벗겨 순면 요가 나온 모습, 2: 뒤집어서 여름용 인견패드가 나온 모습
const PADTOP=.17;
function lionMat(k,way=0){
const T=clothTools(k,.0022,435,660,(p,n)=>p.clone().set(p.x,p.z,-p.y),.9),{ring,oval,star,puff,fan,strip,mane,tube,both,line}=T,{red,org,yel,brn,wht}=LION,teal='#93d8e4',X=way==2?x=>870-x:x=>x,M=l=>l.map(([x,y])=>[X(x),y]);
tube(M([[690,1145],[740,1148],[785,1125],[815,1085]]),t=>27+4*Math.sin(t*3),yel,.07);both(puff(ring(M([[794,1072],[806,1036],[848,1000],[893,987],[891,1030],[868,1082],[840,1104],[815,1096]]),46),[X(843),1050],.06,{z0:.07,pk:9}),red,red,5);
const cr=puff(ring([[327,112],[370,86],[413,65],[460,84],[505,106],[492,138],[478,180],[355,180],[342,142]],72),[415,125],.06,{z0:.07,pk:12});both(cr,org,yel,7);fan(cr,ring([[334,121],[388,130],[413,69],[440,126],[499,114],[478,176],[355,176]],64,1),yel,.004,6,1,[414,145]);fan(cr,ring([[415,129],[428,145],[415,161],[403,145]],20,1),wht,.008,2);for(const x of[370,462])fan(cr,oval(x,153,7,6,16),wht,.008,2);
// 베개가 되는 머리
const H=puff(ring([[136,384],[146,335],[138,262],[142,215],[162,188],[205,174],[290,168],[415,170],[490,168],[560,160],[640,168],[685,190],[706,225],[701,258],[718,300],[717,384],[430,390]],130),[430,285],.22,{p:4,z0:.06,pk:26});both(H,yel,red,11);
mane(H,[427,388],420,300,-2,[[7,red],[17,org],[30,red],[46,org],[58,red],[70,org],[84,red],[113,org],[127,red],[150,org],[159,red],[173,org],[182,red]],.009);
for(const x of[268,573])fan(H,oval(x,225,38,40),yel,.012,4);fan(H,ring([[216,384],[216,350],[226,300],[250,253],[295,212],[350,190],[425,184],[498,190],[555,212],[598,250],[624,300],[634,350],[634,384],[425,387]],90),yel,.013,10,1,[425,310]);
fan(H,ring([[252,236],[251,210],[270,200],[294,211],[272,221]],28),brn,.017,3);fan(H,ring([[547,211],[570,198],[588,210],[589,236],[569,221]],28),brn,.017,3);
fan(H,ring([[393,172],[441,172],[455,235],[459,305],[384,305],[386,235]],54,1),org,.017,7);for(const x of[383,460])fan(H,oval(x,335,43,32,36),wht,.017,4);fan(H,oval(421,325,34,24,28),wht,.018,3);
fan(H,ring([[384,304],[398,293],[421,291],[444,293],[457,304],[452,319],[434,335],[421,341],[407,335],[390,319]],40),brn,.022,4);for(const x of[330,508])fan(H,oval(x,273,9,9,20),brn,.017,2);
// 도톰한 요
const out=ring(M([[134,378],[280,380],[435,381],[590,380],[736,378],[733,500],[734,700],[732,900],[730,1055],[714,1120],[680,1170],[630,1197],[540,1207],[420,1206],[290,1205],[216,1186],[166,1142],[141,1070],[137,900],[139,700],[136,500]]),150),B=puff(out,[435,790],PADTOP/2,{p:12,z0:PADTOP/2,pk:40});
both(B,way==2?'#f6f6f8':'#ffffff','#f1f1f4',way?18:6);
if(way==2)padPrint(T,B);else{
 // 요 둘레의 하얀 지퍼
 for(const l of[[[140,384],[141,560],[142,760],[141,960],[146,1070],[170,1136],[220,1180],[292,1199],[440,1201]],[[730,384],[728,560],[729,760],[727,960],[724,1060],[709,1116],[676,1164],[628,1191],[540,1201],[440,1201]]])tube(l,5,'#e4e6ec',PADTOP*.78,1);
 if(way)for(const l of[[[210,470],[290,520],[360,610]],[[660,440],[600,540],[570,660]],[[250,760],[340,800],[400,900]],[[620,780],[540,850],[500,950]],[[420,520],[440,640],[425,720]]])line(B,new THREE.CatmullRomCurve3(l.map(p=>T.V(...p))).getPoints(12).map(p=>[p.x,p.y]),5,'#eeeef2',.003);
 // 지퍼로 이어진 이불. 앞발도 이불에 달려 있다
 const from=k.p.length/3,Z=PADTOP+.045,Q=puff(ring([[137,380],[280,384],[435,385],[590,384],[733,380],[730,500],[731,700],[729,900],[727,1052],[711,1117],[677,1167],[628,1194],[540,1204],[420,1203],[290,1202],[218,1183],[169,1140],[144,1068],[140,900],[142,700],[139,500]],150),[435,790],.045,{p:14,z0:Z,pk:40});both(Q,teal,'#ffffff',22);
 strip(Q,[[384,385],[330,438],[262,505],[200,583],[138,664]],[[484,385],[440,455],[395,523],[330,614],[138,872]],wht,.008,60,10);
 for(const[p,x,y]of[[[[335,612],[404,613],[404,627],[326,627]],427,620],[[[253,716],[400,716],[400,731],[243,732]],417,727]]){fan(Q,ring(p,28,1),brn,.011,5);fan(Q,star(x,y,37,.12),yel,.014,4)}
 for(const[x,y]of[[0,0],[355,-9]]){fan(Q,ring([[180,1100],[198,1074],[225,1071],[248,1051],[276,1052],[291,1072],[320,1076],[338,1100],[324,1128],[300,1163],[256,1172],[216,1164],[202,1128]].map(p=>[p[0]+x,p[1]+y]),64),yel,.007,6);for(const[a,b,c,d]of[[212,1100,17,16],[257,1080,18,17],[305,1090,17,17],[261,1133,43,26]])fan(Q,oval(a+x,b+y,c,d,30),brn,.012,4)}
 for(const[q,toe]of[[[[200,388],[290,384],[383,388],[372,425],[374,470],[353,491],[285,496],[225,490],[210,465],[208,425]],[[236,468],[288,468],[337,464]]],[[[485,388],[580,384],[672,390],[660,425],[660,475],[639,497],[572,502],[512,495],[494,470],[494,425]],[[525,472],[577,474],[630,472]]]]){const f=puff(ring(q,60),[(q[0][0]+q[2][0])/2,440],.075,{z0:Z+.055,pk:12});both(f,yel,yel,7);for(const[x,y]of toe)fan(f,oval(x,y,14,27),org,.004,4)}
 k.quilt={from,to:k.p.length/3};if(way)lionRoll(k.p,k.c,k.p.slice(from*3),k.c.slice(from*3),from*3,1)}
return k}
// 이불이 머리 쪽부터 발치로 돌돌 말린다. t: 0은 덮은 모습, 1은 다 벗긴 모습
function lionRoll(P,C,p0,c0,j,t){const R=.19,th=.0095,zc=-.66+t*1.42;for(let i=0;i<p0.length;i+=3){const y=p0[i+1],z=p0[i+2],s=zc-z;let g=1;P[j+i]=p0[i];if(s>0&&t>0){const a=(R-Math.sqrt(Math.max(0,R*R-2*th*s)))/th,r=R-th*a-(y-PADTOP),c=Math.cos(a);P[j+i+1]=PADTOP+R-r*c;P[j+i+2]=zc-r*Math.sin(a);g=1.1-.12*(1+c)/2*Math.min(1,a)}else{P[j+i+1]=y;P[j+i+2]=z;g=t>0&&s>-.25?1-.12*(1+s/.25):1}for(let q=0;q<3;q++)C[j+i+q]=Math.min(1,c0[i+q]*g)}}
// 인견패드: 누빔 줄과 여행 그림
function padPrint(T,B){const{ring,oval,fan,line}=T,g='#8a8f9c',R='#d8604a',O='#f0b03f',W='#fffdfa',K='#5b5f6b',box=(x,y,w,h,c,o=.006)=>fan(B,ring([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],8,1),c,o,2),arc=(x,y,r,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
for(let y=425,i=0;y<1190;y+=47,i++){const e=y>1090?(y-1090)**2/115:0;line(B,Array.from({length:19},(_,j)=>{const x=152+e+j/18*(566-2*e);return[x,y+Math.sin(x*.021+i*1.7)*5]}),2.6,'#d9dbe2',.003)}
// 빨간 이층 버스
for(const[x,y]of[[336,440],[336,850]]){box(x,y,48,34,R);for(const q of[-15,0,15]){box(x+q,y-8,10,8,W,.01);box(x+q,y+5,10,7,W,.01)}for(const q of[-14,14])fan(B,oval(x+q,y+18,6,6,14),K,.01,2);for(let q=0;q<4;q++)box(x+44+q*16,y+17,8,3,'#c8ccd6',.004)}
// 시계탑
for(const[x,y]of[[206,680],[668,690],[214,1068],[664,1064]]){box(x,y+14,22,82,R);box(x,y-36,26,24,g);fan(B,oval(x,y-36,9,9,18),W,.01,2);line(B,[[x,y-36],[x,y-42]],2,K,.013);line(B,[[x,y-36],[x+4,y-34]],2,K,.013);fan(B,ring([[x-13,y-48],[x,y-78],[x+13,y-48]],12,1),g,.006,2);for(const q of[0,20,40])for(const w of[-5,5])box(x+w,y-6+q,4,11,W,.01)}
// 다리
for(const[x,y]of[[380,770],[430,1138]]){for(const q of[-26,26]){box(x+q,y,13,54,'#aeb3bf');fan(B,ring([[x+q-8,y-27],[x+q,y-42],[x+q+8,y-27]],9,1),g,.007,2);box(x+q,y-8,4,14,W,.01)}line(B,[[x-72,y+14],[x+72,y+14]],5,g,.008);line(B,[[x-26,y-14],[x+26,y-14]],3,g,.008);for(const q of[-1,1])line(B,arc(x+q*72,y-22,46,q>0?Math.PI:0,Math.PI/2,8),2.4,g,.008)}
// 대관람차
for(const[x,y]of[[606,560],[560,950]]){line(B,arc(x,y,27,0,Math.PI*2,28),2.8,g,.006);line(B,arc(x,y,6,0,Math.PI*2,10),2.4,g,.006);for(let q=0;q<8;q++){const a=q*Math.PI/4;line(B,[[x,y],[x+Math.cos(a)*27,y+Math.sin(a)*27]],1.6,g,.005);fan(B,oval(x+Math.cos(a)*30,y+Math.sin(a)*30,4,4,10),q%2?R:g,.009,2)}line(B,[[x-17,y+42],[x,y],[x+17,y+42]],2.8,g,.007)}
// 꼬마 사자
for(const[x,y,c]of[[600,430,g],[352,590,R],[590,822,g],[330,980,R]]){box(x,y+20,20,24,c);for(const q of[-5,5])box(x+q,y+38,6,13,K,.006);for(const q of[-1,1])line(B,[[x+q*9,y+14],[x+q*18,y+24]],5,O,.007);fan(B,oval(x,y,17,16,24),'#e07b45',.009,3);fan(B,oval(x,y+1,11,11,20),O,.012,2);for(const q of[-4,4])fan(B,oval(x+q,y-1,1.7,1.7,8),K,.016,1);fan(B,oval(x,y+5,3,2.3,8),K,.016,1);box(x,y-17,15,12,K,.013);box(x,y-11,24,3.5,K,.014)}
// 우산과 우표
for(const[x,y]of[[486,664],[480,1050]]){fan(B,ring([...arc(x,y,20,Math.PI,Math.PI*2,12)],14,1),R,.007,3);line(B,[[x,y-2],[x,y+20],[x+4,y+23],[x+7,y+19]],2.6,K,.008)}
for(const[x,y]of[[474,530],[462,880]]){box(x,y,42,28,'#a9aebb');box(x,y,42,8,W,.009);box(x,y,9,28,W,.009);box(x,y,42,4.5,R,.012);box(x,y,5,28,R,.012)}}
