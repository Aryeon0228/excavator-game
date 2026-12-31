// 꾸민 방을 파일로 보관하고 다시 불러온다. 열쇠도 함께 담아서 새 기기에서도 이름과 오리 소리가 나온다
{const $=id=>document.getElementById(id),K={rooms:'elevator-rooms',lift:'elevator',dig:'excavator'},say=t=>{$('kmsg').textContent=t;$('kmsg').hidden=!t};
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},obj=v=>v&&typeof v=='object'&&!Array.isArray(v);
const num=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d,color=v=>/^#[0-9a-f]{6}$/i.test(v)?v:null;
// 파일 내용은 아는 물건과 숫자만 골라 쓴다
function clean(R){const out={};for(const F of FLOORS){const r=R[F[0]];if(!obj(r)||!Array.isArray(r.i))continue;out[F[0]]={i:r.i.filter(a=>Array.isArray(a)&&Object.hasOwn(ITEMS,a[0])).slice(0,40).map(a=>[a[0],num(a[1],-6.5,2.5,-2),ITEMS[a[0]][1]=='w'?num(a[2],0,3.6,2):num(a[2],-9.9,-4,-7),num(a[3],0,360,0),[.75,1,1.35].includes(a[4])?a[4]:1,...([1,2].includes(a[5])&&ITEMS[a[0]][4]?[a[5]]:[])]),w:color(r.w),f:color(r.f),b:r.b===0?0:1}}return out}
$('ksave').addEventListener('click',async()=>{let key=null;try{key=localStorage.getItem('duck-key')}catch{}
 const d=new Date(),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),text=JSON.stringify({app:'glass-elevator',v:1,day,rooms:read(K.rooms)||{},lift:read(K.lift),dig:read(K.dig),key}),name=`꾸민 방 ${day}.json`,file=new File([text],name,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});say('보관했어요.')}catch(e){say(e.name=='AbortError'?'보관하지 않았어요.':'보관하지 못했어요. 다시 눌러 주세요.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);say('파일로 저장했어요.')});
let got=null;const ask=o=>{$('kask').hidden=!o;$('krow').hidden=o};
$('kload').addEventListener('click',()=>{say('');$('kfile').value='';$('kfile').click()});
$('kfile').addEventListener('change',async()=>{const f=$('kfile').files[0];if(!f)return;try{if(f.size>3e6)throw 0;const d=JSON.parse(await f.text());if(d.app!='glass-elevator'||!obj(d.rooms))throw 0;got=d;const n=Object.keys(clean(d.rooms)).length;say(`꾸민 방 ${n}개가 들어 있어요. 불러오면 지금 꾸민 방은 사라지고 파일의 방으로 바뀝니다.`);ask(true)}catch{got=null;say('꾸민 방 파일이 아니에요. 다른 파일을 골라 주세요.')}});
$('kno').addEventListener('click',()=>{got=null;ask(false);say('')});
$('kyes').addEventListener('click',()=>{if(!got)return;try{localStorage.setItem(K.rooms,JSON.stringify(clean(got.rooms)));for(const k of['lift','dig'])if(obj(got[k]))localStorage.setItem(K[k],JSON.stringify(got[k]));if(/^[\w-]{22}$/.test(got.key))localStorage.setItem('duck-key',got.key);location.reload()}catch{ask(false);say('불러오지 못했어요. 다시 해 주세요.')}});
}
