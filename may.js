/* Bản chạy riêng: dữ liệu và ảnh lưu trong máy (IndexedDB). Tệp này thay cho nơi lưu của bản trên Claude. */
{
const open=new Promise((ok,no)=>{const r=indexedDB.open('so-cong-truong-du-lieu',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('blobs')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(st,mode,fn)=>{const d=await open;return new Promise((ok,no)=>{const t=d.transaction(st,mode),q=fn(t.objectStore(st));t.oncomplete=()=>ok(q?.result);t.onabort=t.onerror=()=>no({code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'unavailable'})})};
const all=async st=>{const[k,v]=await Promise.all([tx(st,'readonly',s=>s.getAllKeys()),tx(st,'readonly',s=>s.getAll())]);return k.map((x,i)=>[x,v[i]])};
const m=new Map(),url=new Map(),ls=new Set();
const snap=(k,v)=>({id:k.split('/').pop(),exists:true,data:()=>structuredClone(v)});
const col=c=>({metadata:{fromCache:false},docs:[...m].filter(([k])=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/')).map(([k,v])=>snap(k,v))});
const fire=k=>ls.forEach(l=>k.startsWith(l.c+'/')&&l.f(col(l.c)));
const db={collection:c=>({onSnapshot(f){const l={c,f};ls.add(l);queueMicrotask(()=>ls.has(l)&&f(col(c)));return()=>ls.delete(l)}}),
 doc:k=>({async set(v){await tx('docs','readwrite',s=>s.put(v,k));m.set(k,v);fire(k)},async delete(){await tx('docs','readwrite',s=>s.delete(k));m.delete(k);fire(k)}})};
/* Safari cũ hay lỗi khi lưu Blob, nên cất ảnh dạng ArrayBuffer */
const addBlob=(id,buf,type)=>tx('blobs','readwrite',s=>s.put({buf,type},id)).then(()=>url.set(id,URL.createObjectURL(new Blob([buf],{type}))));
const assets={async upload(b){const id='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await addBlob(id,await b.arrayBuffer(),b.type||'image/jpeg');return{id}},
 async delete(id){await tx('blobs','readwrite',s=>s.delete(id));URL.revokeObjectURL(url.get(id));url.delete(id)}};
const link=(file)=>{const a=document.createElement('a'),u=URL.createObjectURL(file);a.href=u;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
const touch=matchMedia('(pointer:coarse)').matches;
const downloads={async save({filename,data}){const type={pdf:'application/pdf',json:'application/json',ics:'text/calendar',md:'text/markdown',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}[filename.split('.').pop()]||'',file=new File([data],filename,{type});
 if(!touch||!navigator.canShare?.({files:[file]})){link(file);return{status:'saved'}}
 /* điện thoại: cần một lần chạm mới để mở bảng chia sẻ */
 return new Promise((ok,no)=>{const d=document.createElement('dialog');d.innerHTML='<div class="dlg"><h2>Tệp đã sẵn sàng</h2><p></p><button class="p">Lưu hoặc chia sẻ</button><button class="t">Để sau</button></div>';d.querySelector('p').textContent=filename;d.style.height='auto';d.style.margin='auto';const[y,n]=d.querySelectorAll('button'),end=()=>{d.close();d.remove()};
  y.onclick=()=>navigator.share({files:[file]}).then(()=>{end();ok({status:'saved'})},e=>{if(e.name==='AbortError')return;end();link(file);ok({status:'saved'})});n.onclick=()=>{end();no({code:'declined'})};d.oncancel=n.onclick;document.body.append(d);d.showModal()})}};
const ready=(async()=>{for(const[k,v]of await all('docs'))m.set(k,v);for(const[k,v]of await all('blobs'))url.set(k,URL.createObjectURL(new Blob([v.buf],{type:v.type})))})();
window.claude={use:async n=>{await ready;return{db,assets,downloads}[n]||null}};
/* thư mục riêng của từng dự án: trình duyệt cho giữ lại quyền trỏ tới thư mục đã chọn */
const dk=pid=>'thu-muc/'+pid;
const dir={ok:typeof showDirectoryPicker==='function',name:pid=>m.get(dk(pid))?.name||'',async forget(pid){m.delete(dk(pid));await tx('docs','readwrite',s=>s.delete(dk(pid)))},
 async write(pid,file,text,pick){let h=!pick&&m.get(dk(pid));if(!h){h=await showDirectoryPicker({id:'so-cong-truong',mode:'readwrite'});await tx('docs','readwrite',s=>s.put(h,dk(pid)));m.set(dk(pid),h)}
  if(h.queryPermission&&await h.queryPermission({mode:'readwrite'})!=='granted'&&await h.requestPermission({mode:'readwrite'})!=='granted')throw{code:'denied'};
  /* không ghi đè file cùng tên của dự án khác */
  let old=null;try{old=await(await(await h.getFileHandle(file)).getFile()).text()}catch(e){if(e.name!=='NotFoundError')throw e}
  if(old!==null&&!old.includes('ma_du_an: '+pid))file=file.replace(/\.md$/,'-'+pid+'.md');
  const w=await(await h.getFileHandle(file,{create:true})).createWritable();await w.write(text);await w.close();return{file,dir:h.name}}};
window.__may={dir,touch,url:id=>url.get(id)||'',
 async backup(pid,name){const ds=[...m].filter(([k])=>k==='projects/'+pid||k.startsWith('projects/'+pid+'/')),ids=new Set();JSON.stringify(ds,(k,v)=>{if(k==='photos'&&Array.isArray(v))v.forEach(p=>p.id&&ids.add(p.id));return v});
  const out=['{"loai":"so-cong-truong","ban":1,"docs":',JSON.stringify(ds),',"anh":['];let first=true;for(const i of ids){const r=await tx('blobs','readonly',s=>s.get(i));if(!r)continue;const s=await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([r.buf],{type:r.type}))});out.push(first?'':',',JSON.stringify([i,s]));first=false}out.push(']}');return downloads.save({filename:name,data:new Blob(out)})},
 async restore(file){const j=JSON.parse(await file.text());if(j.loai!=='so-cong-truong'||!Array.isArray(j.docs))throw 0;
  for(const[i,s]of j.anh||[]){const m2=/^data:(image\/[a-z.+-]+);base64,(.+)$/.exec(s);if(m2&&!url.has(i))await addBlob(i,Uint8Array.from(atob(m2[2]),c=>c.charCodeAt(0)).buffer,m2[1])}
  const L=j.docs.filter(([k])=>/^projects\/[\w-]+(\/(tasks|notes|checks|specs|days)\/[\w-]+)?$/.test(k));await tx('docs','readwrite',s=>{L.forEach(([k,v])=>s.put(v,k))});return L.find(([k])=>k.split('/').length===2)?.[0].split('/')[1]},
 where:()=>new Promise(ok=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([+p.coords.latitude.toFixed(6),+p.coords.longitude.toFixed(6)]),()=>ok(null),{enableHighAccuracy:true,timeout:15000,maximumAge:60000}):ok(null))};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.ready.then(r=>setTimeout(()=>r.active?.postMessage('libs'),4000));
 navigator.serviceWorker.addEventListener('controllerchange',()=>had&&typeof toast==='function'&&toast('Đã có bản mới. Tắt app rồi mở lại để dùng.'))}
}
