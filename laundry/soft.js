// 빨래의 움직임. 천을 점과 실로 나누어 물살, 통의 회전, 중력에 따라 구겨지고 펴지게 한다. 단위는 미터.
const GAP=.05,SKIN=.041;
class Soft{
 // kind: 'wash'는 통이 위로 열린 세탁기, 'dry'는 통이 옆으로 누운 건조기
 constructor(kind){this.kind=kind;this.items=[];this.n=0;this.max=1500;const f=()=>new Float32Array(this.max*3);this.p=f();this.q=f();this.v=f();this.id=new Int16Array(this.max);this.rad=new Float32Array(this.max);this.next=new Int32Array(this.max);this.head=new Int32Array(32768);this.time=0;
  this.R=kind=='wash'?.252:.285;this.lo=kind=='wash'?.455:-.25;this.hi=kind=='wash'?.9:.2;
  this.level=0;this.om=0;this.stir=0;this.soak=0;this.drum=0;this.drumV=0;this.spin=false;this.lid=true;this.hit=0}
 // nx×ny 점으로 된 천을 넣는다. thick이면 솜이 든 베개처럼 모양을 지킨다
 add(key,nx,ny,thick){const n=nx*ny;if(this.n+n>this.max)return null;const o={key,nx,ny,thick,at:this.n,n,a:[],l:[],k:[]},I=(i,j)=>o.at+j*nx+i;
  const tie=(a,b,l,k)=>{o.a.push(a,b);o.l.push(l);o.k.push(k)};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(i+1<nx)tie(I(i,j),I(i+1,j),GAP,.9);if(j+1<ny)tie(I(i,j),I(i,j+1),GAP,.9);
   if(i+1<nx&&j+1<ny){tie(I(i,j),I(i+1,j+1),GAP*1.4142,thick?.8:.3);tie(I(i+1,j),I(i,j+1),GAP*1.4142,thick?.8:.3)}
   if(i+2<nx)tie(I(i,j),I(i+2,j),GAP*2,thick?.5:.05);if(j+2<ny)tie(I(i,j),I(i,j+2),GAP*2,thick?.5:.05);
   if(thick){if(i+4<nx)tie(I(i,j),I(i+4,j),GAP*4,.4);if(j+4<ny)tie(I(i,j),I(i,j+4),GAP*4,.4)}}
  o.a=Int32Array.from(o.a);this.n+=n;this.items.push(o);
  // 접힌 모양으로 통 위(또는 문 앞)에 놓는다
  const s=Math.random()*.4-.2,wide=Math.min(.36,(nx-1)*GAP),fold=.3;let y=0,dir=1,u=0;
  for(let j=0;j<ny;j++){for(let i=0;i<nx;i++){const c=I(i,j)*3,x=(i/(nx-1||1)-.5)*wide,w=Math.sin(i*1.9)*.022*(thick?0:1);
    if(this.kind=='wash'){this.p[c]=x+s*.2;this.p[c+1]=1.02+y+w+this.items.length*.02;this.p[c+2]=u-fold/2}else{this.p[c]=x+s*.2;this.p[c+1]=.02+y*.5+w;this.p[c+2]=.16-u*.8}
    this.id[I(i,j)]=this.items.length;this.rad[I(i,j)]=thick?.034:SKIN/2;for(let e=0;e<3;e++){this.q[c+e]=this.p[c+e];this.v[c+e]=0}}
   u+=dir*GAP*.92;if(u>fold||u<0){dir*=-1;u+=dir*GAP*.92;y+=.034}}
  return o}
 clear(){this.items=[];this.n=0}
 // 탈수할 때는 통과 함께 도는 자리에서 셈한다. 자리를 바꿀 때 각도만큼 돌려 준다
 frame(spin,a){if(spin==this.spin)return;this.spin=spin;const c=Math.cos(spin?-a:a),s=Math.sin(spin?-a:a);for(const A of[this.p,this.v])for(let i=0;i<this.n*3;i+=3){const x=A[i],z=A[i+2];A[i]=x*c+z*s;A[i+2]=-x*s+z*c}}
 step(dt){if(!this.n)return;const N=2,h=Math.min(dt,.033)/N;for(let k=0;k<N;k++)this.sub(h);}
 sub(h){const{p,q,v,n,R}=this,wash=this.kind=='wash',T=this.time+=h,cw=1-Math.exp(-7*h),ca=1-Math.exp(-(wash?.8:.35)*h),lv=this.level,H=Math.max(.06,lv-this.lo),om=this.om,k=this.stir,cen=this.spin?Math.min(70,this.drumV*this.drumV):0;
  for(let i=0;i<n;i++){const c=i*3,x=p[c],y=p[c+1],z=p[c+2];let ax=0,ay=-9.8,az=0,u=0,b=0,w=0,m=ca;
   if(wash){const r=Math.hypot(x,z)+1e-5;if(this.spin){ax=x*cen;az=z*cen;m=1-Math.exp(-5*h)}
    if(y<lv&&!this.spin){const s=Math.min(1,r/R),t=Math.min(1,(y-this.lo)/H),turn=om*(s<.75?1:1-(s-.75)*.9),ph=i*.37;
     const out=k*Math.cos(Math.PI*t)*Math.sin(Math.PI*s),up=-k*1.15*Math.sin(Math.PI*t)*Math.cos(Math.PI*s),g=k*.55+.015;
     u=z*turn+x/r*out+g*Math.sin(y*17+T*1.7+x*9);w=-x*turn+z/r*out+g*Math.sin(x*15-T*1.4+y*11);b=up+g*Math.sin(z*16+T*1.9+x*7);
     ay=1.6-this.soak*1.85;m=cw}}
   v[c]+=ax*h;v[c+1]+=ay*h;v[c+2]+=az*h;v[c]+=(u-v[c])*m;v[c+1]+=(b-v[c+1])*m;v[c+2]+=(w-v[c+2])*m;
   q[c]=x;q[c+1]=y;q[c+2]=z;p[c]=x+v[c]*h;p[c+1]=y+v[c+1]*h;p[c+2]=z+v[c+2]*h}
  this.touch();
  for(let it=0;it<4;it++){for(const o of this.items){const A=o.a,L=o.l,K=o.k;for(let e=0,j=0;j<L.length;j++,e+=2){const a=A[e]*3,b=A[e+1]*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=Math.sqrt(x*x+y*y+z*z)+1e-9,f=(d-L[j])/d*.5*K[j];p[a]+=x*f;p[a+1]+=y*f;p[a+2]+=z*f;p[b]-=x*f;p[b+1]-=y*f;p[b+2]-=z*f}}
   wash?this.tub(h,it==3):this.barrel(h,it==3)}
  let imp=0;const lim=this.spin?4:3.2;for(let i=0;i<n*3;i+=3){let x=(p[i]-q[i])/h,y=(p[i+1]-q[i+1])/h,z=(p[i+2]-q[i+2])/h;const s=Math.hypot(x,y,z);if(s>lim){x*=lim/s;y*=lim/s;z*=lim/s;p[i]=q[i]+x*h;p[i+1]=q[i+1]+y*h;p[i+2]=q[i+2]+z*h}
   if(v[i+1]<-1&&y>-.35)imp++;v[i]=x;v[i+1]=y;v[i+2]=z}
  this.hit=this.hit*.94+imp/n}
 // 겹친 천끼리 밀어낸다
 touch(){const{p,n,next,head,id,rad}=this,C=.07,G=32,cell=i=>{const f=(a,o)=>Math.min(G-1,Math.max(0,((a+o)/C)|0));return f(p[i*3],1.1)+G*(f(p[i*3+1],.8)+G*f(p[i*3+2],1.1))};head.fill(-1);
  for(let i=0;i<n;i++){const c=cell(i),X=p[i*3],Y=p[i*3+1],Z=p[i*3+2],a=c%G,b=((c/G)|0)%G,d=(c/G/G)|0;
   for(let zz=Math.max(0,d-1);zz<=Math.min(G-1,d+1);zz++)for(let yy=Math.max(0,b-1);yy<=Math.min(G-1,b+1);yy++)for(let xx=Math.max(0,a-1);xx<=Math.min(G-1,a+1);xx++)for(let j=head[xx+G*(yy+G*zz)];j>=0;j=next[j]){
    const thick=rad[i]>.03&&id[i]==id[j];if(thick)continue;const m=rad[i]+rad[j],x=X-p[j*3],y=Y-p[j*3+1],z=Z-p[j*3+2],s=x*x+y*y+z*z;if(s<m*m&&s>1e-10){const e=Math.sqrt(s),f=(m-e)/e*.35;p[i*3]+=x*f;p[i*3+1]+=y*f;p[i*3+2]+=z*f;p[j*3]-=x*f;p[j*3+1]-=y*f;p[j*3+2]-=z*f}}
   next[i]=head[c];head[c]=i}}
 // 세탁통의 벽과 바닥
 tub(h,last){const{p,q,n,R,rad}=this,mu=this.spin?.5:this.level>this.lo+.05?.03:.25,w=this.spin?0:this.drumV*h,top=this.lid?.9:9;for(let i=0;i<n;i++){const c=i*3,e=rad[i]*.8;let x=p[c],z=p[c+2],r=Math.hypot(x,z);const lim=R-e;
   if(r>lim){const f=lim/r;x*=f;z*=f;if(last){const tx=q[c]+z*w,tz=q[c+2]-x*w;x+=(tx-x)*mu;z+=(tz-z)*mu}r=lim}
   const fl=this.lo+e+Math.max(0,.05-r)*.7;if(p[c+1]<fl){p[c+1]=fl;if(last){x+=(q[c]-x)*mu;z+=(q[c+2]-z)*mu}}if(p[c+1]>top-e)p[c+1]=top-e;p[c]=x;p[c+2]=z}}
 // 건조기 통: 옆으로 누워 돌고, 안쪽 날개 세 개가 빨래를 들어 올린다
 barrel(h,last){const{p,q,n,R,rad}=this,w=this.drumV*h;for(let i=0;i<n;i++){const c=i*3,e=rad[i]*.8;let x=p[c],y=p[c+1],r=Math.hypot(x,y),a=Math.atan2(y,x)-this.drum;a=a-Math.PI*2/3*Math.round(a/(Math.PI*2/3));const bump=.06*Math.exp(-a*a*60),lim=R-e-bump;
   if(r>lim){const f=lim/r;x*=f;y*=f;if(last){const g=bump>.012?.85:.3,tx=q[c]-y*w,ty=q[c+1]+x*w;x+=(tx-x)*g;y+=(ty-y)*g}}
   p[c]=x;p[c+1]=y;if(p[c+2]<this.lo+e)p[c+2]=this.lo+e;if(p[c+2]>this.hi-e)p[c+2]=this.hi-e}}
}
// 천의 겉모습: 점 사이를 부드럽게 이어 두 배로 촘촘하게 그린다
class Sheet{
 constructor(o,front,back){this.o=o;const X=this.X=o.nx*2-1,Y=this.Y=o.ny*2-1,g=this.g=new THREE.BufferGeometry(),uv=[],ix=[];this.P=new Float32Array(X*Y*3);this.N=new Float32Array(X*Y*3);
  for(let j=0;j<Y;j++)for(let i=0;i<X;i++){uv.push(i/(X-1),1-j/(Y-1));if(i+1<X&&j+1<Y){const a=j*X+i;ix.push(a,a+X,a+1,a+1,a+X,a+X+1)}}
  g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(this.N,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  this.mesh=new THREE.Group();for(const m of[front,back]){const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.castShadow=q.receiveShadow=true;this.mesh.add(q)}}
 update(p){const{X,Y,P,N,o}=this,{nx,ny,at}=o,s=at*3,W=nx*3;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)for(let e=0;e<3;e++)P[(j*2*X+i*2)*3+e]=p[s+(j*nx+i)*3+e];
  // 이웃 네 점으로 사이 점을 곡선으로 채운다
  for(let j=0;j<Y;j+=2)for(let i=1;i<X;i+=2){const c=(j*X+i)*3,a=c-3,b=c+3,l=i>1?c-9:a,r=i+3<X?c+9:b;for(let e=0;e<3;e++)P[c+e]=(9*(P[a+e]+P[b+e])-P[l+e]-P[r+e])/16}
  const Z=X*3;for(let j=1;j<Y;j+=2)for(let i=0;i<X;i++){const c=(j*X+i)*3,a=c-Z,b=c+Z,l=j>1?c-3*Z:a,r=j+3<Y?c+3*Z:b;for(let e=0;e<3;e++)P[c+e]=(9*(P[a+e]+P[b+e])-P[l+e]-P[r+e])/16}
  for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const c=(j*X+i)*3,a=i?c-3:c,b=i+1<X?c+3:c,d=j?c-Z:c,f=j+1<Y?c+Z:c,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[f]-P[d],vy=P[f+1]-P[d+1],vz=P[f+2]-P[d+2];let x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux;const l=Math.hypot(x,y,z)||1;N[c]=x/l;N[c+1]=y/l;N[c+2]=z/l}
  this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}
}
// 베개의 겉모습: 솜 든 모양 전체를 작은 천 한 장에 붙여 함께 휘게 한다
class Plush{
 constructor(o,kit,mat){this.o=o;const P=kit.p,N=kit.n,C=kit.c,seen=new Map(),ix=[],pos=[],nor=[],col=[];let lo=[9,9,9],hi=[-9,-9,-9];
  for(let i=0;i<P.length;i+=3){const k=P[i].toFixed(3)+P[i+1].toFixed(3)+P[i+2].toFixed(3)+C[i].toFixed(1)+C[i+2].toFixed(1)+(N[i+2]>0);let j=seen.get(k);if(j==null){j=pos.length/3;seen.set(k,j);for(let e=0;e<3;e++){pos.push(P[i+e]);nor.push(N[i+e]);col.push(C[i+e]);lo[e]=Math.min(lo[e],P[i+e]);hi[e]=Math.max(hi[e],P[i+e])}}ix.push(j)}
  const w=hi[0]-lo[0],hh=hi[1]-lo[1],zc=(lo[2]+hi[2])/2,S=(o.nx-1)*GAP/w,n=pos.length/3;this.n=n;this.r=new Float32Array(n*3);this.nn=new Float32Array(nor);this.P=new Float32Array(n*3);this.N=new Float32Array(n*3);
  for(let i=0;i<n;i++){this.r[i*3]=(pos[i*3]-lo[0])/w*(o.nx-1);this.r[i*3+1]=(1-(pos[i*3+1]-lo[1])/hh)*(o.ny-1);this.r[i*3+2]=(pos[i*3+2]-zc)*S}
  const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(this.N,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);
  this.mesh=new THREE.Mesh(g,mat);this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;this.t=new Float32Array(o.n*9)}
 update(p){const{o,t,r,nn,P,N}=this,{nx,ny,at}=o,s=at*3,unit=(b,c,x,y,z)=>{const l=Math.hypot(x,y,z)||1;t[c+b]=x/l;t[c+b+1]=y/l;t[c+b+2]=z/l};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,A=s+(i?k-1:k)*3,B=s+(i+1<nx?k+1:k)*3,D=s+(j?k-nx:k)*3,F=s+(j+1<ny?k+nx:k)*3,ux=p[B]-p[A],uy=p[B+1]-p[A+1],uz=p[B+2]-p[A+2],vx=p[D]-p[F],vy=p[D+1]-p[F+1],vz=p[D+2]-p[F+2],c=k*9;unit(0,c,ux,uy,uz);unit(3,c,vx,vy,vz);unit(6,c,uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)}
  for(let i=0;i<this.n;i++){const c=i*3,x=r[c],y=r[c+1],z=r[c+2],a=Math.min(nx-2,x|0),b=Math.min(ny-2,y|0),fx=x-a,fy=y-b,k=b*nx+a,w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy,k0=k*9,k1=k0+9,k2=k0+nx*9,k3=k2+9,m=s+k*3,m2=m+nx*3,X=nn[c],Yy=nn[c+1],Z=nn[c+2];
   for(let e=0;e<3;e++){const n=t[k0+6+e]*w0+t[k1+6+e]*w1+t[k2+6+e]*w2+t[k3+6+e]*w3;P[c+e]=p[m+e]*w0+p[m+3+e]*w1+p[m2+e]*w2+p[m2+3+e]*w3+n*z;N[c+e]=t[k0+e]*X+t[k0+3+e]*Yy+n*Z}}
  this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}
}
