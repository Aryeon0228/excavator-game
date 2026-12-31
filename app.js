// 세 화면이 함께 쓰는 것: 인터넷 없이 열 준비, 저장한 내용이 지워지지 않게 부탁하기
{const at=document.currentScript.src,show=()=>document.querySelectorAll('.offline').forEach(e=>e.hidden=false);
 if('serviceWorker'in navigator&&(location.protocol=='https:'||new URLSearchParams(location.search).has('sw')))addEventListener('load',()=>{navigator.serviceWorker.register(new URL('sw.js',at)).then(()=>navigator.serviceWorker.ready).then(show,()=>{})});
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch{}}
