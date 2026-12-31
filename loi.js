/* Sổ công trường, phần lõi: dữ liệu, checklist, tiến độ, mâu thuẫn, ảnh, báo cáo, xuất tệp */
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* ---- ngày tháng, luôn theo giờ máy ---- */
const p2=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const today=()=>dstr(new Date());
const now=()=>{const d=new Date();return dstr(d)+'T'+p2(d.getHours())+':'+p2(d.getMinutes())};
const num=s=>{const[y,m,d]=s.split('-');return Date.UTC(y,m-1,d)/864e5};
const add=(s,n)=>new Date((num(s)+n)*864e5).toISOString().slice(0,10);
const diff=(a,b)=>num(b)-num(a);
const wd=s=>new Date(num(s)*864e5).getUTCDay();
const WD=['CN','T2','T3','T4','T5','T6','T7'],WDL=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
const dm=s=>s?s.slice(8,10)+'.'+s.slice(5,7):'',dmy=s=>s?dm(s)+'.'+s.slice(0,4):'';
const monday=s=>add(s,-((wd(s)+6)%7));
/* ---- chữ ---- */
const strip=s=>String(s??'').toLowerCase().replace(/ø|⌀/g,'phi ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,' ').trim();
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const part=t=>{const hold=t[0]==='!',[a,b]=t.replace(/^!/,'').split('|').map(x=>x.trim());return{t:a,c:b||'',hold,k:hash(a)}};
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('sct.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sct.'+k,JSON.stringify(v))}catch{}}};
const VIEWS=['hom-nay','hang-muc','tien-do','nhat-ky','thong-nhat','bao-cao'];
const S={ready:false,mem:false,projects:[],pid:LS.get('pid'),tasks:[],notes:[],checks:{},specs:[],days:{},view:'hom-nay',date:today(),ppd:LS.get('ppd',9),open:{},f:{q:'',bm:'',st:''},hq:'',tab:'da',out:[],busy:{},peek:null,multi:false,sel:new Set};
const MAY=window.__may||null;
let db=null,assets=null,downloads=null,sample=null,sampleImg=false,dict=null,subs=[],draft=null;
const P=()=>S.projects.find(p=>p.id===S.pid);
const T=i=>S.tasks.find(t=>t.id===i);
const end=t=>add(t.s,t.d-1);
/* ---- kho dữ liệu; bản tạm trong bộ nhớ khi không có db ---- */
const memDb=(()=>{const m=new Map(),ls=new Set();const snap=(k,v)=>({id:k.split('/').pop(),exists:!!v,data:()=>v});
 const col=c=>({docs:[...m].filter(([k])=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/')).map(([k,v])=>snap(k,v)),metadata:{fromCache:false}});
 const fire=k=>ls.forEach(l=>k.startsWith(l.c+'/')&&l.f(col(l.c)));
 return{collection:c=>({onSnapshot(f){const l={c,f};ls.add(l);f(col(c));return()=>ls.delete(l)}}),doc:k=>({async set(v){m.set(k,JSON.parse(JSON.stringify(v)));fire(k)},async delete(){m.delete(k);fire(k)}})}})();
const chain={};
function write(path,data,keep){if(data&&!keep&&path.startsWith('projects/'))data={...data,u:Date.now()};const run=async()=>{for(let i=0;;i++)try{const r=db.doc(path);await(data===null?r.delete():r.set(JSON.parse(JSON.stringify(data))));return}catch(e){if(i<4&&(e?.code==='unavailable'||e?.code==='resource_exhausted')){await new Promise(r=>setTimeout(r,500*2**i+Math.random()*300));continue}throw e}};
 const p=(chain[path]||Promise.resolve()).catch(()=>{}).then(run);chain[path]=p;return p}
const say={quota_exceeded:'Bộ nhớ của sổ đã đầy. Xoá bớt dữ liệu cũ rồi lưu lại.',invalid_argument:'Không lưu được: tài khoản này chỉ có quyền xem.',unavailable:'Chưa lưu được vì mất kết nối. Thử lại khi có mạng.'};
const put=(sub,i,data)=>{if(data===null){const p=P();if(p){p.del={...(p.del||{}),[sub+'/'+i]:Date.now()};const{id:k,...d}=p;safe(write('projects/'+k,d,true))}}return write('projects/'+S.pid+'/'+sub+'/'+i,data).catch(e=>{toast(say[e?.code]||'Chưa lưu được. Thử lại sau ít phút.');throw e})};
const putP=p=>{const{id:i,...d}=p;return write('projects/'+i,d).catch(e=>{toast(say[e?.code]||'Chưa lưu được dự án.');throw e})};
const safe=pr=>pr.catch(()=>{});
/* ---- hàng chờ ngoại tuyến: ảnh và ghi chú nằm trong máy tới khi gửi được ---- */
const idb=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('so-cong-truong',1);r.onupgradeneeded=()=>r.result.createObjectStore('out',{keyPath:'id'});r.onerror=()=>no(r.error);r.onsuccess=()=>{const q=f(r.result.transaction('out',m).objectStore('out'));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}});
async function outLoad(){try{S.out=await idb('readonly',s=>s.getAll())}catch{S.out=[]}bar()}
let flushing=false;
async function flush(){if(flushing||S.mem||!S.out.length)return;flushing=true;bar();
 for(const o of[...S.out])try{const ph=[...o.note.photos];if(o.blobs.length&&!assets)throw{code:'no_assets'};for(const b of o.blobs){const a=await assets.upload(b.blob);ph.push({id:a.id,w:b.w,h:b.h})}
  await write('projects/'+o.pid+'/notes/'+o.id,{...o.note,photos:ph});await idb('readwrite',s=>s.delete(o.id));S.out=S.out.filter(x=>x!==o)}catch(e){S.outErr=e?.code==='no_assets'?'Tài khoản này không có quyền tải ảnh lên. Ảnh vẫn nằm trong máy.':e?.code==='quota_exceeded'?say.quota_exceeded:'';break}
 flushing=false;bar();render()}
function bar(){const b=$('#bar'),h=[];if(S.mem)h.push('<span>Bản xem thử: chưa kết nối được nơi lưu, dữ liệu sẽ mất khi đóng trang.</span>');
 if(S.out.length)h.push(`<span>${S.out.length} ghi chú đang nằm trong máy${flushing?', đang gửi…':', chờ gửi.'} ${E(S.outErr||'')}</span><button data-a="flush">Gửi lại</button>`);
 b.innerHTML=h.join('');b.hidden=!h.length;document.body.classList.toggle('hasbar',!!h.length)}
/* ---- thông báo ---- */
let tt;function toast(t,undo){const b=$('#toast');b.innerHTML=`<span>${E(t)}</span>${undo?'<button>Hoàn tác</button>':''}`;b.hidden=false;clearTimeout(tt);if(undo)$('button',b).onclick=()=>{b.hidden=true;undo()};tt=setTimeout(()=>b.hidden=true,undo?8000:4500);
 const d=$('#dlg');(d.open?d:document.body).append(b)}
/* ==== HẠNG MỤC VÀ CHECKLIST ====
   Khung chính là 66 hạng mục trong file BMCL. Phần file không có (pháp lý, cơ điện, bàn giao...) lấy từ thư viện bổ sung. */
const MAP={coc:'bm2+bm3','dao-dat':'bm15',mong:'bm16+bm17',nen:'bm19','cop-pha':'bm45','cot-thep':'bm46','be-tong':'bm47',xay:'bm48+bm49',trat:'bm50','chong-tham':'bm51','can-nen':'bm52','op-lat':'bm53+bm54',da:'bm55+bm56',tran:'bm59',cua:'bm63+bm64','lan-can':'bm66',son:'bm57+bm58','san-go':'bm60',mai:'bm61+bm62'};
const REV={bm3:'coc',bm15:'dao-dat',bm16:'mong',bm19:'nen',bm45:'cop-pha',bm46:'cot-thep',bm18:'be-tong',bm47:'be-tong',bm48:'xay',bm50:'trat',bm51:'chong-tham',bm52:'can-nen',bm54:'op-lat',bm55:'da',bm59:'tran',bm63:'cua',bm66:'lan-can',bm58:'son',bm60:'san-go',bm62:'mai'};
const KCS='bm42+bm43+bm44+bm45+bm46+bm47',SAME={bm26:KCS,bm41:KCS,bm30:'bm45+bm46+bm47',bm32:'bm45+bm46+bm47',bm29:'bm6+bm7+bm8+bm9+bm10+bm11+bm12+bm13'};
const NEWSTD=[[/3118/,'TCVN 3118:2022'],[/3106/,'TCVN 3106:2022'],[/QCVN 06/,'QCVN 06:2022 và Sửa đổi 1:2023'],[/4085/,'TCVN 4085:2025'],[/46\/2015/,'Nghị định 207/2026'],[/5574:2012/,'TCVN 5574:2018']];
const SEC=['Chuẩn bị','Cọc','Móng và tầng hầm','Phần thân thô','Cơ điện','Hoàn thiện','Kết thúc','Việc khác'];
const SECOF={'phap-ly':0,'hop-dong':0,'khoi-cong':0,'mat-bang':0,'pha-do':0,'dinh-vi':0,'ngam-nuoc':2,'thao-cop-pha':3,'thep-kc':3,'dien-am':4,'nuoc-cap':4,'nuoc-thoat':4,dhkk:4,'dien-day':4,'dien-nhe':4,'thiet-bi':4,pccc:4,go:5,'canh-quan':5,'chay-thu':6,'nghiem-thu':6,'ban-giao':6,'bao-hanh':6,'ke-hoach-cl':0,'duyet-vat-lieu':0,'thi-nghiem':0,'thay-doi':0,'xu-ly-loi':0,'su-co':0,'gian-giao':3,'be-tong-tran':3,'chong-set':4,'thang-may':4,'chong-tham-mai':5,'khe-keo':5};
const G0={pre:'Trước khi làm',dur:'Trong khi làm',acc:'Nghiệm thu'};
const row0=(x,g)=>{const p=part(x);return{k:p.k,g,t:p.t,how:'',c:p.c,std:'',hold:p.hold}};
const LIB=[];
{const o=Object.fromEntries(LIB0.map(l=>[l.id,l]));
 LIB0.forEach(l=>LIB.push({id:l.id,n:l.n,bm:l.bm,sec:SEC[SECOF[l.id]],sub:'',old:l.id in MAP,next:l.next||[],pic:l.pic||[],src:l.src,rows:['pre','dur','acc'].flatMap(p=>(l[p]||[]).map(x=>row0(x,G0[p])))}));
 BMF.forEach(b=>{const x=o[REV[b.id]]||{};LIB.push({id:b.id,n:b.n,no:b.id.slice(2),bm:b.sec==='Phần hoàn thiện'?'KT':'KC',sec:{'Cọc':SEC[1],'Móng':SEC[2],'Phần thân thô':SEC[3],'Phần hoàn thiện':SEC[5]}[b.sec],sub:b.sub,next:x.next||[],pic:x.pic||[],
  rows:b.r.map(([r,g,t,how,c,std])=>({k:b.id+'.'+r,g,t,how,c,std,hold:true}))})});
 LIB.sort((a,b)=>SEC.indexOf(a.sec)-SEC.indexOf(b.sec))}
const LIX=new Map(LIB.map(l=>[l.id,l])),COMB=new Map();
for(const[i,v]of Object.entries(SAME)){const l=LIX.get(i);l.like=v;l.rows=v.split('+').flatMap(x=>LIX.get(x).rows.map(r=>({...r,k:i+'~'+r.k,g:LIX.get(x).n})))}
/* một công tác có thể gộp nhiều checklist: "bm16+bm17" */
function lib(i){if(!i)return undefined;if(LIX.has(i))return LIX.get(i);if(COMB.has(i))return COMB.get(i);const L=String(i).split('+').map(x=>LIX.get(x)).filter(Boolean);if(!L.length)return undefined;
 const c={...L[0],id:i,n:L.map(l=>l.n).join(', '),rows:L.flatMap(l=>l.rows.map(r=>({...r,g:L.length>1?l.n+(r.g?' · '+r.g:''):r.g}))),next:[...new Set(L.flatMap(l=>l.next))],pic:[...new Set(L.flatMap(l=>l.pic))]};COMB.set(i,c);return c}
const items=t=>[...(lib(t.lib)?.rows||[]),...['pre','dur','acc','own'].flatMap(p=>(t.extra?.[p]||[]).map(x=>row0(x,'Mục riêng')))];
const cget=(doc,k)=>S.checks[doc]?.items?.[k]?.s||'';
const st=(t,r)=>cget('t-'+t.id,r.k);
function cset(doc,k,s,text,v){const c=JSON.parse(JSON.stringify(S.checks[doc]||{items:{}}));delete c.id;if(!s||c.items[k]?.s===s){delete c.items[k];c.off={...(c.off||{}),[k]:Date.now()}}else c.items[k]={s,at:S.date===today()?now():S.date+'T12:00',t:text,...(v||c.items[k]?.v?{v:v??c.items[k].v}:{}),u:Date.now()};S.checks[doc]=c;safe(put('checks',doc,c));render()}
function count(t){const L=items(t);let ok=0,ng=0;for(const r of L){const s=st(t,r);if(s==='ok'||s==='na')ok++;else if(s==='ng')ng++}return{n:L.length,ok,ng}}
const holds=t=>items(t).filter(r=>r.hold&&!['ok','na'].includes(st(t,r)));
const active=D=>S.tasks.filter(t=>t.s<=D&&(end(t)>=D||((t.pct||0)<100&&D<=today())));
/* dụng cụ cần mang, đọc từ cột "Phương pháp kiểm tra" */
const TOOLS=[['máy toàn đạc',/toan dac/],['máy thuỷ bình',/thuy binh/],['máy laser',/laser/],['thước tầm',/thuoc tam/],['thước ni vô',/ni ?vo/],['thước kẹp',/thuoc kep/],['dây dọi',/doi\b/],['bi gõ',/bi go/],['ke góc',/ke goc/],['cờ lê lực',/le luc/],['máy đo độ ẩm',/do do am/],['côn thử sụt',/rut sut/],['thước dây',/thuoc day|bang thuoc|thuoc (met|thep)/]];
function tools(L){const o=new Set();L.forEach(t=>items(t).forEach(r=>{if(st(t,r))return;const h=strip(r.how);TOOLS.forEach(([n,re])=>re.test(h)&&o.add(n))}));return[...o]}
/* ==== MÂU THUẪN ==== */
const AT={vl:'Vật liệu, mã hàng',mau:'Mã màu',kt:'Kích thước',day:'Chiều dày',cot:'Cao độ',doc:'Độ dốc',mac:'Mác bê tông',thep:'Đường kính thép',a:'Khoảng cách thép',bv:'Lớp bảo vệ',pp:'Cách thi công',tb:'Thiết bị',khac:'Khác'};
const MB={100:7.5,150:12.5,200:15,250:20,300:22.5,350:25,400:30,450:35,500:40};
const f=x=>parseFloat(String(x).replace(',','.'));
const mm=(n,u)=>+(f(n)*(u==='cm'?10:u==='m'?1000:1)).toFixed(1);
function norm(at,v){const s=strip(v);let m;
 if(at==='mac'){if(m=s.match(/m\s?(\d{3})/))return'B'+(MB[m[1]]??m[1]);if(m=s.match(/b\s?(\d+(?:[.,]\d)?)/))return'B'+f(m[1])}
 if(at==='kt'&&(m=s.match(/\d+(?:[.,]\d+)?/g))&&m.length>1){const u=(s.match(/\d\s?(mm|cm|m)\b/)||[])[1]||(m.some(x=>f(x)>=100)?'mm':'cm');return m.map(x=>mm(x,u)).sort((a,b)=>a-b).join('x')}
 if(['day','bv','a','thep'].includes(at)&&(m=s.match(/(\d+(?:[.,]\d+)?)\s?(mm|cm|m\b)?/)))return''+mm(m[1],m[2]);
 if(at==='doc'&&(m=s.match(/\d+(?:[.,]\d+)?/)))return''+f(m[0]);
 if(at==='cot'&&(m=s.match(/[+-]?\s?\d+(?:[.,]\d+)?/))){let x=f(m[0].replace(/\s/g,''));if(Math.abs(x)>=50)x/=1000;return''+x}
 return s.replace(/[^a-z0-9]/g,'')}
/* đọc thông số nằm trong câu chữ ghi chú */
function facts(txt){const s=strip(txt),o=[],g=(at,re,fn)=>{for(const m of s.matchAll(re))o.push({at,v:fn?fn(m):m[0].trim()})};
 g('mac',/\b(?:m\s?[1-5][05]0|b\s?(?:7[.,]5|1[25]|12[.,]5|2[025]|22[.,]5|3[05]|40))\b/g,m=>m[0].toUpperCase());
 g('thep',/\b(?:phi|d)\s?(\d{1,2})(?!\d)/g,m=>m[1]+' mm');
 g('a',/(?:\ba|@)\s?(\d{2,3})(?!\d)/g,m=>m[1]+' mm');
 g('kt',/\d{2,4}\s?[x×]\s?\d{2,4}(?:\s?[x×]\s?\d{1,4})?\s?(?:mm|cm)?/g);
 g('mau',/\bral\s?\d{4}\b|\bncs\s?s?\s?\d{4}-[a-z0-9]+/g,m=>m[0].toUpperCase());
 g('doc',/doc[^.;\d]{0,18}(\d+(?:[.,]\d+)?)\s?%/g,m=>m[1]+'%');
 g('bv',/bao ve[^.;\d]{0,18}(\d+(?:[.,]\d+)?)\s?(mm|cm)/g,m=>m[1]+' '+m[2]);
 g('day',/\bday[^.;\d]{0,14}(\d+(?:[.,]\d+)?)\s?(mm|cm)/g,m=>m[1]+' '+m[2]);
 g('cot',/\bcot[^.;\d+-]{0,14}([+-]\s?\d+[.,]\d+)/g,m=>m[1]);
 return o}
const ALL='Toàn công trình';
const tok=s=>strip(s).split(/[^a-z0-9]+/).filter(Boolean);
const sub=(a,b)=>a.length&&a.every(x=>b.includes(x));
const zo=(a,b)=>!a||!b||a===ALL||b===ALL||a===b;
const noteText=n=>[n.title,n.state,n.assess,n.fix,n.todo].filter(Boolean).join('. ');
function conflicts(){const o=[],ack=P()?.ack||{},live=S.specs.filter(s=>s.st!=='old'),D=today();
 live.forEach((a,i)=>live.slice(i+1).forEach(b=>{if(a.at!==b.at||!zo(a.zone,b.zone))return;const x=tok(a.el),y=tok(b.el);if(!sub(x,y)&&!sub(y,x))return;if(norm(a.at,a.val)===norm(b.at,b.val))return;
  const ex=(a.zone||ALL)!==(b.zone||ALL)||x.length!==y.length;
  o.push({k:'s'+[a.id,b.id].sort().join('-'),ty:'spec',a,b,t:`${a.el}: ${AT[a.at].toLowerCase()} ghi hai giá trị`,A:[a.val,srcOf(a)],B:[b.val,srcOf(b)],why:ex?'Hai quyết định khác phạm vi. Có thể một bên là ngoại lệ, cần ghi rõ.':'Cùng hạng mục, cùng khu vực, cả hai đang có hiệu lực.'})}));
 S.notes.forEach(n=>{const txt=noteText(n.def?{...n,assess:"",fix:""}:n);if(!txt)return;const w=tok(txt+' '+(T(n.task)?.n||'')+' '+(lib(n.lib)?.n||''));const fs=facts(txt);
  live.forEach(s=>{if(!zo(n.zone,s.zone)||!sub(tok(s.el),w))return;const same=fs.filter(x=>x.at===s.at);if(!same.length||same.some(x=>norm(x.at,x.v)===norm(s.at,s.val)))return;
   o.push({k:'n'+n.id+'-'+s.id+'-'+hash(norm(s.at,same[0].v)+norm(s.at,s.val)),ty:'note',n,s,t:`${s.el}: hiện trường khác quyết định`,A:[s.val,'Sổ quyết định. '+srcOf(s)],B:[same[0].v,`Ghi chú ${dm(n.at)}, ${n.zone||ALL}`],why:'Thông số trong ghi chú công trường không khớp quyết định đang có hiệu lực.'})})});
 S.tasks.forEach(t=>(t.pred||[]).map(T).filter(Boolean).forEach(p=>{const g=diff(end(p),t.s);
  if(g<1)o.push({k:'o'+t.id+p.id+g,ty:'plan',task:t.id,t:`${t.n} bắt đầu khi ${p.n.toLowerCase()} chưa xong`,A:[dm(end(p)),p.n+' kết thúc'],B:[dm(t.s),t.n+' bắt đầu'],why:'Hai công tác phụ thuộc nhau đang chồng ngày trên tiến độ.'});
  else if(t.lib==='thao-cop-pha'&&/^(be-tong|bm18|bm47)$/.test(p.lib)&&g<7)o.push({k:'c'+t.id+g,ty:'plan',task:t.id,t:`${t.n} quá sớm`,A:[g+' ngày','Tuổi bê tông theo tiến độ'],B:['7–23 ngày','TCVN 4453:1995, tuỳ nhịp'],why:'Tháo đáy dầm sàn phải theo cường độ thực tế và ý kiến kết cấu.'});
  const h=holds(p);if(t.s<=D&&(t.pct||0)<100&&h.length)o.push({k:'h'+t.id+p.id,ty:'hold',task:p.id,t:`${t.n} đã tới ngày làm, ${p.n.toLowerCase()} chưa kiểm xong`,A:[h.length+' mục','Chưa đạt: '+h.slice(0,2).map(i=>i.t).join('; ')],B:[dm(t.s),t.n+' bắt đầu'],why:'Bước sau sẽ che mất phần chưa nghiệm thu.'})}));
 (P()?.ai?.list||[]).forEach(x=>o.push({k:'a'+hash(x.t+x.a+x.b),ty:'ai',t:x.t,A:[x.a,x.as],B:[x.b,x.bs],why:x.why}));
 return o.filter(c=>!ack[c.k])}
const srcOf=s=>[s.src,s.by,dmy(s.date),s.zone].filter(Boolean).join(', ');
/* ==== ẢNH ==== */
const ART={thep:'<rect width="400" height="300" fill="#b9b4a8"/><g stroke="#5b3a29" stroke-width="7">'+[...Array(9)].map((_,i)=>`<path d="M${20+i*45} 0V300"/>`).join('')+[...Array(7)].map((_,i)=>`<path d="M0 ${22+i*43}H400"/>`).join('')+'</g><path d="M0 262h400v26H0z" fill="#ffd21f" stroke="#121212"/>',
 gach:'<rect width="400" height="300" fill="#c9c2b4"/>'+[...Array(11)].map((_,r)=>[...Array(6)].map((_,c)=>`<rect x="${c*76-(r%2)*38}" y="${r*28}" width="71" height="23" fill="${(r+c)%3?'#a9502f':'#94432a'}"/>`).join('')).join('')+'<rect x="250" y="0" width="54" height="300" fill="#a8a69f"/>',
 ong:'<rect width="400" height="300" fill="#9d9a92"/><path d="M0 120L400 146" stroke="#e8e8e4" stroke-width="44"/><path d="M0 112L400 138" stroke="#fff" stroke-width="8"/><rect x="180" y="100" width="46" height="66" fill="#d5d5d0"/><rect y="225" width="400" height="75" fill="#6f5a45"/>',
 san:'<rect width="400" height="300" fill="#8e9aa0"/><rect width="400" height="62" fill="#a9a79f"/><rect y="62" width="400" height="16" fill="#b27a3f"/><g fill="#c8201a">'+[...Array(8)].map((_,i)=>`<rect x="${22+i*50}" y="78" width="9" height="200"/>`).join('')+'</g><rect y="272" width="400" height="28" fill="#77756e"/>'};
const art=k=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 400 300">${ART[k]||''}<text x="10" y="20" font-size="13" font-family="Arial" fill="#121212">Hình minh hoạ</text></svg>`);
const locals=new Map();
const NOPIC='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e9e8e5"/><text x="200" y="155" text-anchor="middle" font-size="16" font-family="Arial" fill="#72706b">Ảnh đang ở máy khác</text></svg>');
const purl=p=>p.art?art(p.art):p.id?(MAY?MAY.url(p.id)||NOPIC:'/_blob/'+encodeURIComponent(p.id)):p.blob?(locals.get(p.blob)||(locals.set(p.blob,URL.createObjectURL(p.blob)),locals.get(p.blob))):'';
async function shrink(file){let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{bmp=await new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no({code:'img'});i.src=URL.createObjectURL(file)})}
 const W=bmp.width,H=bmp.height,k=Math.min(1,1800/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));return{blob,w:c.width,h:c.height}}
/* giờ chụp và toạ độ nằm trong ảnh JPEG, nếu máy còn giữ */
async function exif(file){try{const v=new DataView(await file.slice(0,262144).arrayBuffer());if(v.getUint16(0)!==0xFFD8)return{};let o=2;
 while(o<v.byteLength-4){const mk=v.getUint16(o),len=v.getUint16(o+2);if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966){const b=o+10,le=v.getUint16(b)===0x4949,u16=x=>v.getUint16(b+x,le),u32=x=>v.getUint32(b+x,le);
  const dir=x=>{const r={};for(let i=0,n=u16(x);i<n;i++){const e=x+2+i*12;r[u16(e)]={ty:u16(e+2),n:u32(e+4),e:e+8}}return r},str=t=>{let s='';const at=t.n>4?u32(t.e):t.e;for(let i=0;i<t.n-1;i++)s+=String.fromCharCode(v.getUint8(b+at+i));return s},rat=t=>{const a=u32(t.e);return[0,1,2].map(i=>u32(a+i*8)/(u32(a+i*8+4)||1))};
  const d0=dir(u32(4)),r={};const ex=d0[0x8769]&&dir(u32(d0[0x8769].e)),dt=ex?.[0x9003]||d0[0x132];if(dt){const m=str(dt).match(/(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/);if(m&&+m[1]>2000)r.at=`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`}
  const g=d0[0x8825]&&dir(u32(d0[0x8825].e));if(g?.[2]&&g?.[4]){const c=(t,ref,neg)=>{const[a,m,s]=rat(t);return(a+m/60+s/3600)*(str(ref)[0]===neg?-1:1)};const la=c(g[2],g[1],'S'),lo=c(g[4],g[3],'W');if(la||lo)r.gps=[+la.toFixed(6),+lo.toFixed(6)]}
  return r}o+=2+len}}catch{}return{}}
const KIND={ok:'Đạt',info:'Ghi nhận',fix:'Cần sửa',danger:'Nguy hiểm',ask:'Cần hỏi'};
const isOpen=n=>!n.done&&(n.todo||['fix','danger','ask'].includes(n.kind));
const gx=()=>{const a=add([P().start,...S.tasks.map(t=>t.s)].sort()[0],-3),b=add([add(P().start,30),...S.tasks.map(end)].sort().pop(),10);return{a,b,n:diff(a,b)+1}};
/* dời công tác và đẩy các công tác phụ thuộc nếu bị chồng */
async function shift(t,s,d){const before=[],mv=(x,o)=>{before.push({...x});Object.assign(x,o)};const old=diff(t.s,s);mv(t,{s,d:d||t.d});let n=0,go=[t],guard=0;
 while(go.length&&guard++<2000){const p=go.shift();S.tasks.filter(x=>(x.pred||[]).includes(p.id)).forEach(x=>{const lag=x.lib==='thao-cop-pha'?(x.lag||14):1,min=add(end(p),lag);if(x.s<min){if(!before.some(b=>b.id===x.id)){before.push({...x});n++}x.s=min;go.push(x)}})}
 sortT();render();await Promise.all(before.map(b=>safe(saveT(T(b.id)))));toast(`Đã dời ${t.n.toLowerCase()} ${old?Math.abs(old)+' ngày':''}${n?`, kéo theo ${n} công tác`:''}.`,()=>{before.forEach(b=>{const x=T(b.id);if(x){Object.assign(x,b);safe(saveT(x))}});sortT();render()})}
/* dời nhiều hạng mục cùng lúc: nhóm đã chọn giữ nguyên khoảng cách, hạng mục làm sau ngoài nhóm bị chồng thì lùi theo */
async function shiftMany(ids,n){const G=S.tasks.filter(t=>ids.has(t.id));if(!G.length||!n)return;const before=G.map(t=>({...t}));G.forEach(t=>t.s=add(t.s,n));let k=0,go=[...G],guard=0;
 while(go.length&&guard++<5000){const p=go.shift();S.tasks.filter(x=>!ids.has(x.id)&&(x.pred||[]).includes(p.id)).forEach(x=>{const lag=x.lib==='thao-cop-pha'?(x.lag||14):1,min=add(end(p),lag);if(x.s<min){if(!before.some(b=>b.id===x.id)){before.push({...x});k++}x.s=min;go.push(x)}})}
 const ov=G.filter(t=>(t.pred||[]).some(i=>{const p=T(i);return p&&!ids.has(i)&&t.s<=end(p)})).length;sortT();render();/* chép dữ liệu ra hết rồi mới ghi, vì mỗi lần ghi xong danh sách được nạp lại */
 await Promise.all(before.map(b=>safe(saveT(T(b.id)))));
 toast(`Đã dời ${G.length} hạng mục ${n>0?'lùi':'sớm'} ${Math.abs(n)} ngày${k?`, kéo theo ${k} hạng mục làm sau`:''}.${ov?` ${ov} hạng mục đang chồng ngày với việc trước đó.`:''}`,()=>{before.forEach(b=>{const x=T(b.id);if(x){Object.assign(x,b);safe(saveT(x))}});sortT();render()})}
const saveT=t=>{setCode(t,S.tasks);codeMem.set(S.pid+'/'+t.id,t.code);const{id:i,...d}=t;return put('tasks',i,d)};
const sortT=()=>S.tasks.sort((a,b)=>a.s.localeCompare(b.s)||(a.o||0)-(b.o||0));
/* ==== BÁO CÁO: một danh sách khối, dựng ra màn hình, PDF và Word ==== */
const DF=[['wx','Thời tiết','Nắng, 33°C, chiều mưa nhỏ'],['people','Nhân công','Thợ thép 6, phụ hồ 2'],['equip','Thiết bị','Máy trộn, máy cắt'],['present','Người có mặt','Chỉ huy trưởng, giám sát'],['incident','Sự cố, tai nạn, cách xử lý','Không có'],['contractor','Kiến nghị của nhà thầu',''],['opinion','Ý kiến của giám sát, thiết kế',''],['plan','Kế hoạch ngày mai','Để trống thì lấy theo tiến độ']];
function blocks(D){const p=P(),y=S.days[D]||{},b=[],A=active(D),N=S.notes.filter(n=>n.at.startsWith(D)).sort((a,c)=>a.at.localeCompare(c.at));
 b.push({kv:[['Công trình',p.name],['Loại công trình',typeName(p.type)],['Địa chỉ',p.addr],['Chủ đầu tư',p.own],['Nhà thầu',p.con],['Thiết kế',p.des],['Giám sát',p.sup],['Người lập',p.by],['Ngày thi công thứ',D>=p.start?diff(p.start,D)+1:'']].filter(x=>x[1])});
 b.push({h:'Điều kiện thi công'},{kv:DF.slice(0,4).map(([k,l])=>[l,y[k]||'Chưa ghi'])});
 b.push({h:'Công việc trong ngày'},{ul:A.length?A.map(t=>`${tn(t)}: ${t.pct||0}%${end(t)<D&&(t.pct||0)<100?`, trễ ${diff(end(t),D)} ngày`:`, kế hoạch xong ${dm(end(t))}`}`):['Không có công tác theo tiến độ']});
 const ck=[];Object.entries(S.checks).forEach(([doc,c])=>Object.values(c.items||{}).forEach(i=>{if(i.at?.startsWith(D)&&i.s!=='na'){const t=T(doc.replace(/^[td]-/,'').replace(/-\d{4}-\d\d-\d\d$/,''));ck.push({s:i.s,t:(t?tn(t)+': ':'')+i.t+(i.v?', đo được: '+i.v:''),id:t?.id})}}));
 if(ck.length){const ng=ck.filter(x=>x.s==='ng');b.push({h:'Kết quả kiểm tra'},{p:`${ck.length} mục đã kiểm tra, ${ck.length-ng.length} đạt, ${ng.length} không đạt.`});if(ng.length)b.push({ul:ng.map(x=>'Không đạt. '+x.t)});const ok=ck.filter(x=>x.s==='ok');if(ok.length)b.push({ul:ok.map(x=>'Đạt. '+x.t)})}
 const vd=[...new Set([...ck.map(x=>x.id),...A.map(t=>t.id)])].map(T).filter(t=>t&&(items(t).length||dgRows(t.lib).length)).map(t=>[t,verdict(t)]).filter(x=>x[1].s!=='Chưa đánh giá');if(vd.length)b.push({h:'Đánh giá chất lượng'},{kv:vd.map(([t,v])=>[v.s,tn(t)+'. '+v.w])});
 if(N.length)b.push({h:'Hình ảnh và ghi nhận'},...N.map((n,i)=>({note:{i:i+1,ph:n.photos||[],cap:[n.at.slice(11,16)+' '+dmy(n.at),n.zone||ALL,BM[n.bm],tn(T(n.task)),n.gps?.join(', ')].filter(Boolean).join(' · '),title:n.title||'',kv:[['Phân loại',KIND[n.kind]],['Tình trạng',n.state],['Đánh giá',n.assess],['Đề xuất xử lý',n.fix],['Việc cần làm',[n.todo,n.who&&'phụ trách: '+n.who,n.due&&'hạn '+dmy(n.due),n.done&&'đã xong'].filter(Boolean).join(', ')]].filter(x=>x[1])}})));
 const op=S.notes.filter(n=>isOpen(n)&&n.at.slice(0,10)<D);if(op.length)b.push({h:'Việc tồn từ những ngày trước'},{ul:op.map(n=>`${n.todo||n.title||n.state}${n.who?', '+n.who:''}${n.due?`, ${n.due<D?'quá hạn':'hạn'} ${dm(n.due)}`:''}`)});
 const cf=conflicts();if(cf.length&&D===today())b.push({h:'Thông tin chưa thống nhất'},{ul:cf.map(c=>`${c.t}: ${c.A[0]} và ${c.B[0]}`)});
 b.push({h:'Sự cố, kiến nghị, ý kiến'},{kv:DF.slice(4,7).map(([k,l])=>[l,y[k]||'Chưa ghi'])});
 const nx=active(add(D,1)).filter(t=>t.s>D||end(t)>D);b.push({h:'Kế hoạch ngày mai'},y.plan?{p:y.plan}:{ul:nx.length?nx.map(tn):['Chưa có công tác theo tiến độ']});return b}
const kvH=kv=>`<dl>${kv.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join('')}</dl>`;
const bH=b=>b.h?`<h2>${E(b.h)}</h2>`:b.kv?kvH(b.kv):b.ul?`<ul>${b.ul.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`:b.p?`<p style="white-space:pre-line">${E(b.p)}</p>`:`<div class="rn"><div>${b.note.ph.map(p=>`<img src="${E(purl(p))}" alt="Ảnh ${b.note.i}">`).join('')||'<span class="m">Không có ảnh</span>'}</div><div><p class="m">${b.note.i}. ${E(b.note.cap)}</p>${b.note.title?`<h3>${E(b.note.title)}</h3>`:''}${kvH(b.note.kv)}</div></div>`;
const repNo=D=>S.days[D]?.log?.no||Math.max(0,...Object.values(S.days).map(d=>d.log?.no||0))+1;
/* xuất tệp */
const loadJs=u=>new Promise((ok,no)=>{if($(`script[src="${u}"]`))return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no({code:'lib'})};document.head.append(s)});
async function raster(p,max=1100){const u=purl(p);let src=u,rv;if(p.id)try{const r=await fetch(u);if(r.ok)src=rv=URL.createObjectURL(await r.blob())}catch{}
 try{const i=await new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return{data:c.toDataURL('image/jpeg',.8),w:c.width,h:c.height}}catch{return null}finally{rv&&URL.revokeObjectURL(rv)}}
async function pics(bs){const m=new Map();let bad=0;for(const b of bs)for(const p of b.note?.ph||[]){const r=await raster(p);r?m.set(p,r):bad++}return{m,bad}}
const CDN=MAY?['pdfmake.min.js','vfs_fonts.js','docx.js']:['https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.min.js','https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js'];
const kvP=kv=>({table:{widths:[110,'*'],body:kv.map(([k,v])=>[{text:k,color:'#666'},{text:String(v)}])},layout:'noBorders',margin:[0,2,0,6]});
function pdfBody(D,no,bs,m,brk){return[{text:'Số '+no,color:'#666',pageBreak:brk?'before':undefined},{text:`Báo cáo công trường, ${WDL[wd(D)].toLowerCase()} ${dmy(D)}`,fontSize:18,bold:true,margin:[0,2,0,10]},...bs.map(b=>b.h?{text:b.h,fontSize:13,bold:true,margin:[0,12,0,5]}:b.kv?kvP(b.kv):b.ul?{ul:b.ul,margin:[0,0,0,4]}:b.p?{text:b.p,margin:[0,0,0,4]}:{columns:[{width:210,stack:b.note.ph.map(p=>m.get(p)).filter(Boolean).map(r=>({image:r.data,fit:[205,240],margin:[0,0,0,5]}))},{width:'*',stack:[{text:`${b.note.i}. ${b.note.cap}`,color:'#666',fontSize:9},{text:b.note.title,bold:true,margin:[0,2]},{...kvP(b.note.kv),table:{widths:[78,'*'],body:b.note.kv.map(([k,v])=>[{text:k,color:'#666'},{text:String(v)}])}}]}],columnGap:12,unbreakable:b.note.ph.length<3,margin:[0,4,0,8]}),{columns:['Đại diện nhà thầu','Giám sát','Chủ đầu tư'].map(t=>({text:t+'\n\n\n\n……………………',alignment:'center'})),margin:[0,26,0,0],unbreakable:true}]}
async function makePdf(list){await loadJs(CDN[0]);await loadJs(CDN[1]);let bad=0;const c=[];for(const[i,x]of list.entries()){const r=await pics(x.bs);bad+=r.bad;c.push(...pdfBody(x.D,x.no,x.bs,r.m,i>0))}
 const blob=await new Promise((ok,no)=>{try{window.pdfMake.createPdf({pageSize:'A4',pageMargins:[42,42,42,48],defaultStyle:{fontSize:10,lineHeight:1.15},info:{title:P().name},content:c,footer:(a,b)=>({text:`${P().name}   ${a}/${b}`,alignment:'right',margin:[42,14],fontSize:8,color:'#666'})}).getBlob(ok)}catch(e){no(e)}});return{blob,bad}}
async function makeDocx(D){await loadJs(CDN[2]);const X=window.docx,bs=blocks(D),{m,bad}=await pics(bs),P1=(t,o={})=>new X.Paragraph({spacing:{after:80},...o,children:[new X.TextRun({text:t,...(o.run||{})})]}),nb={style:X.BorderStyle.NONE,size:0,color:'FFFFFF'};
 const tab=kv=>new X.Table({width:{size:100,type:X.WidthType.PERCENTAGE},columnWidths:[2400,7200],rows:kv.map(([k,v])=>new X.TableRow({children:[[k,2400,'666666'],[v,7200]].map(([t,w,col])=>new X.TableCell({width:{size:w,type:X.WidthType.DXA},borders:{top:nb,bottom:nb,left:nb,right:nb},children:String(t).split('\n').map(l=>P1(l,{run:col?{color:col}:{},spacing:{after:30}}))}))}))});
 const img=r=>{const w=Math.min(420,r.w*340/r.h),b=atob(r.data.split(',')[1]),u=Uint8Array.from(b,c=>c.charCodeAt(0));return new X.Paragraph({keepNext:true,children:[new X.ImageRun({data:u,transformation:{width:Math.round(w),height:Math.round(w*r.h/r.w)}})]})};
 const H=(t,l)=>new X.Paragraph({text:t,heading:l,spacing:{before:l===X.HeadingLevel.TITLE?0:240,after:100}});
 const ch=[P1('Số '+repNo(D),{run:{color:'666666'}}),H(`Báo cáo công trường, ${WDL[wd(D)].toLowerCase()} ${dmy(D)}`,X.HeadingLevel.HEADING_1),...bs.flatMap(b=>b.h?[H(b.h,X.HeadingLevel.HEADING_2)]:b.kv?[tab(b.kv)]:b.ul?b.ul.map(t=>P1(t,{bullet:{level:0},spacing:{after:40}})):b.p?b.p.split('\n').map(t=>P1(t)):[...b.note.ph.map(p=>m.get(p)).filter(Boolean).map(img),P1(`${b.note.i}. ${b.note.cap}`,{run:{color:'666666',size:19},keepNext:true}),...(b.note.title?[P1(b.note.title,{run:{bold:true},keepNext:true})]:[]),tab(b.note.kv),P1('')]),P1(''),P1('Đại diện nhà thầu                    Giám sát                    Chủ đầu tư',{alignment:X.AlignmentType.CENTER})];
 const hs=s=>({run:{font:'Arial',size:s,bold:true,color:'121212'}});
 return{blob:await X.Packer.toBlob(new X.Document({styles:{default:{document:{run:{font:'Arial',size:22}},heading1:hs(34),heading2:hs(25)}},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1100,bottom:1100,left:1100,right:1100}}},children:ch}]})),bad}}
const slug=s=>strip(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cong-trinh';
async function save(filename,data){try{await downloads.save({filename,data});return true}catch(e){if(e?.code!=='declined')toast(e?.code==='host_unavailable'?'Ứng dụng này chưa lưu được tệp. Mở sổ bằng trình duyệt để tải.':'Chưa lưu được tệp. Thử lại.');return false}}
async function exp(name,fn){if(S.busy.exp)return;S.busy.exp=true;render();toast('Đang dựng tệp…');try{const{blob,bad}=await fn();const okk=await save(name,blob);if(okk)$('#toast').hidden=true;if(okk&&bad)toast(`${bad} ảnh không đọc được nên không có trong tệp.`)}catch(e){console.error(e);toast(e?.code==='lib'?'Cần mạng để dựng tệp. Thử lại khi có kết nối.':'Chưa dựng được tệp. Thử lại.')}S.busy.exp=false;render()}
/* ==== DỰ ÁN ==== */
/* Mẫu tiến độ: [khoá, checklist, tên, số ngày, làm sau, khu vực, cách bao nhiêu ngày]. Ngày bắt đầu tự tính. */
function sanTang(o,p0,n=3){o=[...o];let p=p0;[...Array(n)].forEach((_,i)=>{const z='Tầng '+(i+1),s=i===n-1?'sàn mái':'sàn tầng '+(i+2),k='t'+(i+1),z2=i===n-1?'Mái':'Tầng '+(i+2);
 o.push([k+'a','bm42','Cốt thép cột, vách '+z.toLowerCase(),2,p,z],[k+'b','bm43','Ván khuôn cột, vách '+z.toLowerCase(),2,k+'a',z],[k+'c','bm44','Bê tông cột, vách '+z.toLowerCase(),1,k+'b',z],[k+'d','bm45','Ván khuôn dầm, '+s,5,k+'c',z2],[k+'e','bm46','Cốt thép dầm, '+s,4,k+'d',z2],[k+'f','bm47','Bê tông dầm, '+s,1,k+'e',z2],[k+'g','thao-cop-pha','Tháo ván khuôn '+s,2,k+'f',z2,15]);p=k+'f'});return o}
const HT=[['x1','bm48+bm49','Xây tường tầng 1, 2',12,'t1g,t2g','Tầng 1'],['x2','bm48+bm49','Xây tường tầng 3',7,'t3g,x1','Tầng 3'],['m1','dien-am','Ống điện âm tường',8,'x2'],['m2','nuoc-cap','Ống cấp nước, thử áp',7,'x2'],['m3','nuoc-thoat','Ống thoát, thông hơi',7,'x2'],['m4','dhkk','Ống điều hoà, thông gió',6,'x2'],
 ['h1','bm50','Trát trong và ngoài',16,'m1,m2,m3,m4'],['h2','bm51','Chống thấm nền vệ sinh',7,'h1','WC'],['h3','bm52','Láng nền sàn',6,'h2'],['h4','bm53','Ốp gạch',8,'h3'],['h5','bm54','Lát gạch',10,'h3'],['h6','bm59','Trần thạch cao',10,'h1'],['h7','dien-day','Kéo dây, tủ điện',8,'h1'],['h8','bm63','Cửa nhôm, vách kính',7,'h1'],['h9','bm55','Lát đá bậc thang, bếp',6,'h5'],['i1','bm57','Bả',8,'h6,h8'],['i2','bm58','Sơn',9,'i1'],['i3','bm66','Lan can',5,'h9','Cầu thang'],['i4','bm64','Cửa gỗ',5,'i1,h5'],['i5','bm60','Sàn gỗ',5,'i2'],['i6','go','Tủ bếp, đồ gỗ liền tường',10,'h9,h4'],['k1','thiet-bi','Đèn, thiết bị vệ sinh',5,'i2,i6'],['k2','pccc','Phòng cháy, thoát nạn',3,'i2'],['l1','chay-thu','Chạy thử hệ thống',3,'k1,k2,h7'],['l2','nghiem-thu','Rà lỗi, nghiệm thu',6,'l1,i5,i4,i3'],['l3','ban-giao','Bàn giao, hoàn công',3,'l2']];
const CB=[['a1','phap-ly','Pháp lý, giấy phép',10],['a2','hop-dong','Chọn thầu, hợp đồng',10],['a3','khoi-cong','Họp triển khai, duyệt biện pháp',4,'a1,a2'],['a4','mat-bang','Mặt bằng, công trình tạm',4,'a3'],['a5','dinh-vi','Định vị trục, cốt',2,'a4']];
const MG=p=>[['b4','bm15','Đào đất móng',5,p],['b5',p==='b3'?'bm4+bm5':'bm5','Cắt, phá đầu cọc',2,'b4'],['b6','bm16','Cốt thép móng, cổ cột',5,'b5'],['b7','bm17','Ván khuôn móng',3,'b6'],['b8','bm18','Bê tông móng',1,'b7'],['b9','ngam-nuoc','Bể tự hoại, ống ngầm',6,'b8'],['b0','bm19','Lấp đất móng',4,'b9']];
const NHOI=[['b1','bm6','Định vị tim cọc, hạ casing',2,'a5'],['b2','bm7+bm9','Khoan tạo lỗ, vét lắng',6,'b1'],['b3n','bm8+bm10','Lồng thép: nghiệm thu và hạ',3,'b2'],['b3m','bm11+bm12','Ống đổ, thổi rửa, đổ bê tông cọc',3,'b3n']];
const NOITHAT=()=>[['a2','hop-dong','Hợp đồng, chốt vật liệu',7],['a3','khoi-cong','Họp triển khai',2,'a2'],['a6','pha-do','Phá dỡ, dọn mặt bằng',5,'a3'],['x1','bm48+bm49','Xây tường mới',6,'a6']].concat(HT.filter(x=>!['x1','x2','i3'].includes(x[0])).map(x=>{x=[...x];x[4]=(x[4]||'').split(',').map(p=>p==='x2'?'x1':p).filter(p=>p!=='i3').join();x[3]=Math.max(1,Math.round(x[3]*.6));return x}));
function xep(t,start){const o=[],by={};t.forEach(([k,l,n,d,pr,z,lag],i)=>{const pred=pr?pr.split(','):[];const s=pred.length?pred.map(p=>add(end(by[p]),lag||1)).sort().pop():start;o.push(by[k]={id:k,lib:l,n,s,d,pred,pct:0,zone:z||'',o:i})});return o}
async function mkProject(o){const pid=id(),fl=o.form==='moi'?Math.max(1,Math.min(40,Math.round(+o.floors)||TYX.get(o.type)?.[3]||1)):'',pj={id:pid,by:'',zones:TYX.get(o.type)?.[5]==='cq'?['Lối đi','Bãi xe','Khu cây xanh','Hồ nước','Khu kỹ thuật']:zonesFor(fl||3),created:now(),v:2,...o,floors:fl,found:o.form==='moi'?o.found:''};await putP(pj);S.pid=pid;LS.set('pid',pid);if(!S.projects.some(p=>p.id===pid))S.projects.push(pj);sub1();const ts=xep(planOf(pj),pj.start);ts.forEach(t=>setCode(t,ts));
 for(let i=0;i<ts.length;i+=8)await Promise.all(ts.slice(i,i+8).map(({id:k,...t})=>write(`projects/${pid}/tasks/${k}`,t)));return{pid,ts}}
const MAU={type:'nha-pho',form:'moi',found:'ep',floors:3};
async function demo(){const td=today(),x0=xep(planOf(MAU),td).find(t=>t.id==='t2e'),st=add(td,-diff(td,x0.s)-1);try{const{pid,ts}=await mkProject({...MAU,name:'Nhà mẫu 3 tầng (dữ liệu mẫu)',start:st,addr:'Địa chỉ mẫu',own:'Chủ nhà mẫu',con:'Nhà thầu mẫu',des:'Thiết kế mẫu',sup:'Giám sát mẫu',by:'Người lập mẫu',demo:true});
 const W=[];for(const{id:k,...t}of ts){const e=add(t.s,t.d-1);t.pct=e<td?100:t.s<=td?Math.round((diff(t.s,td)+1)/t.d*100/5)*5:0;if(t.pct)W.push([`tasks/${k}`,t]);if(e<td){const it={};items(t).forEach(i=>it[i.k]={s:'ok',at:e+'T16:00',t:i.t});if(k==='t2d')['bm45.16','bm45.18'].forEach(q=>delete it[q]);W.push([`checks/t-${k}`,{items:it}])}}
 const N=(i,dd,h,o)=>W.push([`notes/m${i}`,{at:add(td,-dd)+'T'+h,assess:'',fix:'',todo:'',who:'',due:'',title:'',...o}]);
 N(1,0,'08:40',{zone:'Tầng 3',task:'t2e',lib:'bm46',bm:'KC',kind:'fix',title:'Thép sàn thưa hơn bản vẽ',state:'Thép sàn tầng 3 lớp dưới đang buộc phi 10 a200, đo ba điểm gần trục B.',assess:'Khoảng cách lớn hơn bản vẽ kết cấu, giảm khả năng chịu lực của sàn.',fix:'Bổ sung thanh để về đúng khoảng cách, nghiệm thu lại trước khi đổ.',todo:'Bổ sung thép sàn tầng 3',who:'Tổ thép',due:add(td,1),photos:[{art:'thep'}]});
 N(2,1,'09:15',{zone:'Tầng 2',task:'t1g',lib:'thao-cop-pha',bm:'KC',kind:'info',title:'Cây chống sàn tầng 2 còn đủ',state:'Hệ cây chống giữ nguyên, chưa tháo.',photos:[{art:'san'}]});
 N(3,3,'15:20',{zone:'Tầng 1',task:'b9',lib:'ngam-nuoc',bm:'NU',kind:'ok',title:'Ống thoát ngầm trước khi lấp',state:'Ống thoát 100 dốc 2%, đã thử nước không rò.',photos:[{art:'ong'}]});
 N(4,5,'10:05',{zone:'Tầng 1',task:'',bm:'KT',kind:'ask',title:'Mẫu tường gạch lộ',state:'Thợ xây một mảng mẫu, mạch chưa đều.',assess:'Màu gạch đạt, mạch cần đều hơn.',fix:'Làm lại mảng mẫu 1 m² với mạch 10 mm.',todo:'Duyệt lại mảng gạch mẫu',who:'Thiết kế',due:add(td,-1),photos:[{art:'gach'}]});
 [['Thép sàn','a','a150','Tầng 3','Bản vẽ kết cấu',40],['Bê tông sàn','mac','B25 (M350)',ALL,'Bản vẽ kết cấu',40],['Bê tông sàn','mac','M300','Tầng 3','Phiếu đặt bê tông',2],['Ống thoát','doc','2%',ALL,'Bản vẽ nước',40],['Gạch WC','kt','300x600 mm',ALL,'Bảng vật liệu',30],['Gạch WC','kt','60x60 cm',ALL,'Biên bản họp',6],['Tường mặt tiền','mau','RAL 9010',ALL,'Bảng vật liệu',30]].forEach(([el,at,val,zone,src,dd],i)=>W.push([`specs/s${i}`,{el,at,val,zone,src,by:'',date:add(td,-dd),st:''}]));
 W.push([`days/${add(td,-1)}`,{wx:'Nắng',people:'Thợ thép 6\nThợ cốp pha 4\nPhụ hồ 2',equip:'Máy cắt thép, máy uốn'}],[`days/${td}`,{wx:'Nhiều mây'}]);
 for(let i=0;i<W.length;i+=6)await Promise.all(W.slice(i,i+6).map(([k,v])=>write(`projects/${pid}/${k}`,v)));S.date=td;toast('Dự án mẫu đã sẵn sàng. Xoá được trong Thiết lập.');render()}catch(e){toast(say[e?.code]||'Chưa tạo được dự án mẫu.')}}
function sub1(){S.multi=false;S.sel.clear();subs.forEach(u=>u());subs=[];Object.assign(S,{tasks:[],notes:[],checks:{},specs:[],days:{}});if(!S.pid)return;const pid=S.pid,on=(c,fn)=>subs.push(db.collection('projects/'+pid+'/'+c).onSnapshot(q=>{if(S.pid!==pid)return;fn(q.docs.map(d=>({...d.data(),id:d.id})));render()},e=>toast(e?.code==='revoked'?'Sổ mất kết nối. Tải lại trang để tiếp tục.':'Không đọc được một phần dữ liệu.')));
 on('tasks',L=>{S.tasks=L.filter(t=>t.s&&t.d);sortT();numberAll()});on('notes',L=>S.notes=L.filter(n=>n.at).map(n=>memPh[n.id]?{...n,photos:memPh[n.id]}:n));on('checks',L=>S.checks=Object.fromEntries(L.map(d=>[d.id,d])));on('specs',L=>S.specs=L);on('days',L=>S.days=Object.fromEntries(L.map(d=>[d.id,d])))}
function boot(d){db=d;let first=true;const tm=setTimeout(()=>{if(first)$('#main').innerHTML='<p class="empty">Chưa đọc được dữ liệu. Kiểm tra mạng, sổ sẽ tự mở khi có kết nối.</p>'},10000);
 db.collection('projects').onSnapshot(q=>{S.projects=q.docs.map(x=>({...x.data(),id:x.id})).sort((a,b)=>(b.created||'').localeCompare(a.created||''));if(first&&(S.projects.length||!q.metadata?.fromCache)){first=false;clearTimeout(tm);S.ready=true;if(!P())S.pid=S.projects[0]?.id;sub1()}else if(!first&&!P()&&S.projects.length){S.pid=S.projects[0].id;sub1()}render()},()=>{clearTimeout(tm);first=false;$('#main').innerHTML='<p>Không mở được sổ. Tải lại trang để thử lần nữa.</p>'})}
const setDay=(k,v,D=S.date)=>{const y={...(S.days[D]||{}),[k]:v};delete y.id;S.days[D]=y;return safe(put('days',D,y))};
