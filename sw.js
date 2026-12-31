/* Đổi số này mỗi lần cập nhật tệp */
const V='sct-2.5';
const F=['./','index.html','may.js','bm-1.js','bm-2.js','thu-vien.js','loi.js','ma.js','quoc-te.js','sua-loi.js','danh-gia.js','xuat.js','nhap.js','app.js','manifest.webmanifest','icon-192.png'];
const LIBS=['pdfmake.min.js','vfs_fonts.js','docx.js']; /* nặng, tải sau khi app đã mở */
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sct-')&&x!==V&&x!=='sct-libs').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='libs')e.waitUntil(caches.open('sct-libs').then(async c=>{for(const f of LIBS)if(!await c.match(f))await c.add(f)}).catch(()=>{}))});
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||caches.open('sct-libs').then(c=>c.match(e.request))).then(r=>r||fetch(e.request)))});
