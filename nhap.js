/* Nhập và đồng bộ từ file .md hoặc .json.
   Mỗi bản ghi có dấu thời gian u; bản nào mới hơn thì giữ. Dấu xoá nằm ở project.del, dấu bỏ tích nằm ở checks.off. */
const SUBS=['tasks','notes','checks','specs','days'];
const clone=x=>JSON.parse(JSON.stringify(x));
const bare=x=>{const{id:_i,...d}=x;return d};
const canon=x=>JSON.stringify(x,(k,v)=>k==='u'||v===''||v===null?undefined:v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(q=>[q,v[q]])):v);
const same=(a,b)=>canon(a)===canon(b);
/* toàn bộ bản ghi của dự án đang mở; khoá '' là thông tin dự án */
const docsNow=()=>new Map([['',bare(P())],...S.tasks.map(t=>['tasks/'+t.id,bare(t)]),...allNotes().map(({pending:_p,...n})=>['notes/'+n.id,{...bare(n),photos:(n.photos||[]).filter(x=>x.id||x.art)}]),...Object.entries(S.checks).map(([k,c])=>['checks/'+k,bare(c)]),...S.specs.map(s=>['specs/'+s.id,bare(s)]),...Object.entries(S.days).map(([k,d])=>['days/'+k,bare(d)])].map(([k,v])=>[k,clone(v)]));
const once=c=>new Promise(ok=>{let u,done=false,last=[];const end=()=>{if(done)return;done=true;clearTimeout(t);setTimeout(()=>u?.(),0);ok(last)},t=setTimeout(end,5000);u=db.collection(c).onSnapshot(q=>{last=q.docs.map(d=>[d.id,d.data()]);if(!q.metadata?.fromCache)end()},end)});
async function docsOf(pid){if(pid===S.pid)return docsNow();const p=S.projects.find(x=>x.id===pid);if(!p)return null;const m=new Map([['',clone(bare(p))]]);for(const s of SUBS)(await once('projects/'+pid+'/'+s)).forEach(([i,d])=>m.set(s+'/'+i,clone(d)));return m}
/* vẽ lại văn bản .md từ một bộ bản ghi bất kỳ, để so với file người dùng có thể đã sửa tay */
function withDocs(pid,D,fn){const k=['projects','pid','tasks','notes','checks','specs','days','out'],o=Object.fromEntries(k.map(x=>[x,S[x]])),of=s=>[...D].filter(([p])=>p.startsWith(s+'/')).map(([p,d])=>({...d,id:p.slice(s.length+1)}));
 try{Object.assign(S,{projects:[{...D.get(''),id:pid}],pid,tasks:of('tasks').filter(t=>t.s&&t.d),notes:of('notes').filter(n=>n.at),checks:Object.fromEntries(of('checks').map(d=>[d.id,d])),specs:of('specs'),days:Object.fromEntries(of('days').map(d=>[d.id,d])),out:[]});sortT();return fn()}finally{Object.assign(S,o)}}
/* ---- khối dữ liệu nằm cuối file .md, ẩn khi xem ---- */
const mdBlock=()=>`\n<!-- so-cong-truong:du-lieu 1. Phần này để app đọc lại, không sửa tay.\n${JSON.stringify([...docsNow()]).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/--/g,'-\\u002d')}\n-->\n`;
/* ---- đọc phần chữ ---- */
const un=s=>String(s).replace(/\\([\\`*_\[\]<>|])/g,'$1').trim();
const isoD=s=>{const m=/^(\d\d)\.(\d\d)\.(\d{4})$/.exec(String(s).trim());return m?`${m[3]}-${m[2]}-${m[1]}`:''};
const cells=l=>l.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(un);
const lbl=r=>md1(r.t)+(r.c?` (cho phép: ${md1(r.c)})`:'');
function mdText(txt){const M={info:{},tasks:new Map(),specs:[],days:{},notes:[],todo:[],checks:new Map()};let h2='',day='',code='',note=null;
 for(const l of txt.split('\n')){let m;
  if(m=/^# (.+)/.exec(l)){M.title=un(m[1]);continue}
  if(m=/^## (.+)/.exec(l)){h2=m[1].trim();note=null;code='';continue}
  if(!h2){if(m=/^[-*+] ([^:]+): (.*)$/.exec(l))M.info[m[1]]=un(m[2]);continue}
  if(h2==='Việc cần xử lý'&&(m=/^\s*[-*+] \[(.)\] (.*)$/.exec(l)))M.todo.push([m[2].trim(),m[1]!==' ']);
  else if(h2==='Hạng mục và tiến độ'&&l.trim().startsWith('|')){const c=cells(l);if(/^\d\d\.\d\d\.\d+$/.test(c[0]))M.tasks.set(c[0],{n:c[1],zone:c[2]||'',s:isoD(c[3]),e:isoD(c[4]),pct:Math.max(0,Math.min(100,parseInt(c[5])||0))})}
  else if(h2==='Quyết định'&&l.trim().startsWith('|')){const c=cells(l);if(c.length>6&&c[0]!=='Hạng mục'&&!/^[-: ]+$/.test(c[0])&&c[0])M.specs.push({el:c[0],at:Object.keys(AT).find(k=>AT[k]===c[1])||'khac',val:c[2],zone:c[3],src:c[4],date:isoD(c[5]),st:c[6]==='Đã thay thế'?'old':''})}
  else if(h2==='Nhật ký'){if(m=/^### .*?(\d\d\.\d\d\.\d{4})/.exec(l)){day=isoD(m[1]);note=null;M.days[day]={}}
   else if(m=/^[-*+] \*\*(\d\d:\d\d) (.*?)\*\* \((.*)\)\s*$/.exec(l)){note={at:day+'T'+m[1],title:un(m[2]),tags:un(m[3]).split(', ')};M.notes.push(note)}
   else if(note&&(m=/^\s+[-*+] ([^:]+): (.*)$/.exec(l))){const k={'Tình trạng':'state','Đánh giá':'assess','Hướng xử lý':'fix','Việc cần làm':'todo','Phụ trách':'who','Hạn':'due','Đã xong':'done','Toạ độ':'gps'}[m[1]];if(k)note[k]=un(m[2])}
   else if(day&&(m=/^[-*+] ([^:]+): (.*)$/.exec(l))){const k=DF.find(x=>x[1]===m[1])?.[0];if(k)M.days[day][k]=un(m[2])}}
  else if(h2==='Checklist'){if(m=/^#### (\d\d\.\d\d\.\d+) /.exec(l)){code=m[1];M.checks.set(code,[])}
   else if(code&&(m=/^\s*[-*+] \[(.)\] (.*)$/.exec(l))){let t=m[2].trim(),at='',s='';const on=m[1]!==' ';if(/^\*\*KHÔNG ĐẠT\*\* /.test(t)){s=on?'ok':'ng';t=t.slice(15)}else if(t.startsWith('(không áp dụng) ')){s=on?'na':'';t=t.slice(16)}else s=on?'ok':'';
     const d=/, (\d\d)\.(\d\d)$/.exec(t);if(d){at=d[2]+'-'+d[1];t=t.slice(0,-7)}M.checks.get(code).push({l:t,s,at})}}}
 return M}
const keyed=L=>{const c={};return L.map(x=>{const n=c[x.l]=(c[x.l]||0)+1;return[x.l+'#'+n,x]})};
const todoLn=n=>`${md1(n.todo||n.title||n.state)}${[n.zone,n.who].filter(Boolean).map(x=>', '+md1(x)).join('')}${n.due?`, hạn ${dmy(n.due)}`:''}`;
const noteK=n=>n.at+'|'+(n.title||KIND[n.kind]);
const specK=s=>[s.el,s.at,s.zone,s.src,s.date].join('|');
/* áp phần chữ lên bộ bản ghi D. M0 là văn bản gốc của D, nên chỉ những chỗ đã sửa mới đổi */
function applyText(pid,D,M,M0,stamp,old){const iso=new Date(stamp-new Date(stamp).getTimezoneOffset()*6e4).toISOString().slice(0,16),of=s=>[...D].filter(([p])=>p.startsWith(s+'/')),mod=(p,o)=>D.set(p,{...D.get(p),...o,u:stamp});
 const byC=new Map(of('tasks').map(([p,t])=>[t.code,p]));
 for(const[c,t]of M.tasks){const p=byC.get(c),a=M0.tasks.get(c);if(p&&a){const o={};if(t.n&&t.n!==a.n)o.n=t.n;if(t.zone!==a.zone)o.zone=t.zone;if(t.pct!==a.pct)o.pct=t.pct;if(t.s&&t.s!==a.s)o.s=t.s;if(t.e&&t.e!==a.e){const d=diff(o.s||t.s,t.e)+1;if(d>0)o.d=d}if(Object.keys(o).length)mod(p,o)}
  else if(!p&&t.s){const L=(M.checks.get(c)||[]).map(x=>x.l),lb=libFrom(c,L),i='m'+hash(pid+c);D.set('tasks/'+i,{n:t.n||c,zone:t.zone,s:t.s,d:Math.max(1,t.e?diff(t.s,t.e)+1:1),pct:t.pct,code:c,pred:[],o:D.size,...lb,u:stamp});byC.set(c,'tasks/'+i)}}
 for(const[c,L]of M.checks){const p=byC.get(c);if(!p)continue;const i=p.slice(6),R=new Map(keyed(items(D.get(p)).map(r=>({l:lbl(r),r})))),A=new Map(keyed(M0.checks.get(c)||[])),k='checks/t-'+i,cur=clone(D.get(k)||{items:{}});let ch=false;cur.items=cur.items||{};
  for(const[q,x]of keyed(L)){const r=R.get(q)?.r,a=A.get(q)?.s||'';if(!r||x.s===a)continue;if(!x.s){if(old)continue;delete cur.items[r.k];cur.off={...(cur.off||{}),[r.k]:stamp}}else{const y=x.at?(x.at>iso.slice(5,10)?+iso.slice(0,4)-1:iso.slice(0,4))+'-'+x.at+'T12:00':iso;cur.items[r.k]={s:x.s,at:old?y:iso,t:r.t,u:stamp}}ch=true}
  if(ch)D.set(k,{...cur,u:stamp})}
 const was=new Set(M0.todo.map(x=>x[0]));for(const[l,on]of M.todo)if(on&&was.has(l)){const h=of('notes').find(([,n])=>isOpen(n)&&todoLn(n)===l);if(h)mod(h[0],{done:iso.slice(0,10)})}
 const S0=new Map(M0.specs.map(s=>[specK(s),s]));for(const s of M.specs){const a=S0.get(specK(s));if(a){if(a.val===s.val&&a.st===s.st)continue;const h=of('specs').find(([,x])=>x.el===s.el&&x.at===s.at&&(x.zone||ALL)===s.zone&&(x.date||'')===s.date&&x.val===a.val);if(h)mod(h[0],{val:s.val,st:s.st})}else if(s.val)D.set('specs/m'+hash(pid+specK(s)+s.val),{...s,by:'',u:stamp})}
 for(const[d,y]of Object.entries(M.days)){const a=M0.days[d]||{},o={};for(const[k]of DF)if((y[k]||'')!==(a[k]||'')&&(y[k]||!old))o[k]=k==='people'?(y[k]||'').replace(/; /g,'\n'):y[k]||'';if(Object.keys(o).length)mod('days/'+d,o)}
 const N0=new Map(M0.notes.map(n=>[noteK(n),n])),F=['state','assess','fix','todo','who','due','done'];
 for(const n of M.notes){if(!/^\d{4}-\d\d-\d\dT/.test(n.at))continue;const a=N0.get(noteK(n)),v=k=>k==='due'||k==='done'?isoD(n[k]||''):n[k]||'',h=of('notes').find(([,x])=>noteK(x)===noteK(n));
  if(h&&a){const o={};for(const k of F)if((n[k]||'')!==(a[k]||'')&&(n[k]||!old))o[k]=v(k);if(Object.keys(o).length)mod(h[0],o)}
  else if(!h){const kind=Object.keys(KIND).find(k=>KIND[k]===n.tags[0])||'info',cd=/(\d\d\.\d\d\.\d+) /.exec(n.tags.join(', '))?.[1],g=(n.gps||'').split(',').map(Number),t=byC.get(cd);
   D.set('notes/m'+hash(pid+noteK(n)),{...Object.fromEntries(F.map(k=>[k,v(k)])),at:n.at,title:n.title===KIND[kind]?'':n.title,kind,zone:zoneIn(n.tags.slice(1).join(', '),D.get('')?.zones),bm:Object.keys(BM).find(k=>n.tags.includes(BM[k]))||'',task:t?t.slice(6):'',lib:t?D.get(t).lib||'':'',photos:[],...(g.length===2&&g.every(isFinite)?{gps:g}:{}),u:stamp})}}
 return D}
const zoneIn=(s,Z)=>[ALL,...(Z||[])].sort((a,b)=>b.length-a.length).find(z=>s.startsWith(z))||s.split(', ')[0]||ALL;
/* dựng lại checklist của hạng mục từ mã và các dòng chữ */
let LBL;function libFrom(code,L){if(!LBL){LBL=new Map;LIB.forEach(l=>l.rows.forEach(r=>{const k=lbl(r);LBL.has(k)?LBL.get(k).push(l.id):LBL.set(k,[l.id])}))}
 const base=LIB.find(l=>l.code===code.slice(0,5))?.id||'',use=[],own=[];let hit=!base||!L.length;for(const x of L){const c=LBL.get(x);if(!c){own.push(un(x));continue}if(c.includes(base))hit=true;else if(!c.some(i=>use.includes(i)))use.push(c[0])}
 return{lib:[...(hit?[base]:[]),...use].filter(Boolean).join('+'),...(own.length?{extra:{own}}:{})}}
/* ---- chỉ nhận dữ liệu đúng dạng ---- */
const okId=s=>/^[\w-]{1,80}$/.test(s),dOk=s=>/^\d{4}-\d\d-\d\d/.test(s||'')&&/^[\dT:.\-]+$/.test(s)?s:'';
function sane(p,d){if(!d||typeof d!=='object'||Array.isArray(d))return null;const o=clone(d);delete o.id;if('u'in o)o.u=Math.min(+o.u||0,Date.now());const num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||a));
 if(p===''){if(!o.name)return null;o.name=String(o.name);o.start=dOk(o.start)||today();o.zones=(Array.isArray(o.zones)?o.zones:[]).map(String);if(o.type&&!TYX.has(o.type))o.type='';if(o.del)o.del=Object.fromEntries(Object.entries(o.del).map(([k,v])=>[k,+v||0]))}
 else if(p.startsWith('tasks/')){if(!dOk(o.s))return null;o.n=String(o.n||'');o.d=num(o.d,1,999);o.pct=num(o.pct,0,100);o.o=+o.o||0;o.pred=(Array.isArray(o.pred)?o.pred:[]).filter(okId);o.lib=String(o.lib||'').split('+').filter(i=>LIX.has(i)).join('+');if(o.code&&!/^\d\d\.\d\d\.\d+$/.test(o.code))o.code='';if(o.lag)o.lag=+o.lag||14}
 else if(p.startsWith('notes/')){if(!dOk(o.at))return null;for(const k of['due','done'])o[k]=dOk(o[k]);if(!KIND[o.kind])o.kind='info';o.photos=(Array.isArray(o.photos)?o.photos:[]).filter(x=>x&&(okId(x.id||'')||ART[x.art])).map(x=>x.id?{id:x.id,w:+x.w||0,h:+x.h||0}:{art:x.art});if(o.gps&&!(Array.isArray(o.gps)&&o.gps.length===2&&o.gps.every(isFinite)))delete o.gps;for(const k of['title','state','assess','fix','todo','who','zone'])o[k]=String(o[k]??'')}
 else if(p.startsWith('checks/')){const I={};for(const[k,i]of Object.entries(o.items||{}))if(i&&['ok','ng','na'].includes(i.s))I[k]={s:i.s,at:dOk(i.at),t:String(i.t||''),...(i.v?{v:String(i.v).slice(0,300)}:{}),...(i.u?{u:+i.u||0}:{})};o.items=I}
 else if(p.startsWith('specs/')){for(const k of['el','val','zone','src','by'])o[k]=String(o[k]??'');o.date=dOk(o.date);if(!AT[o.at])o.at='khac'}
 else if(p.startsWith('days/')){for(const[k]of DF)if(k in o)o[k]=String(o[k]??'');if(o.log&&(!dOk(o.log.at)||!Array.isArray(o.log.blocks)))delete o.log;else if(o.log)o.log.no=+o.log.no||0}
 return o}
const okPath=p=>p===''||/^(tasks|notes|checks|specs|days)\/[\w-]{1,120}$/.test(p);
/* ---- đọc file thành {pid, docs, ...} ---- */
function readFile(name,txt,mtime){txt=txt.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n');const R={name,photos:[],full:true,pid:'',time:mtime||Date.now()},add=L=>{const D=new Map;for(const[p,d]of L){if(!okPath(p))continue;const o=sane(p,d);if(o)D.set(p,o)}return D};
 if(/^\s*\{/.test(txt)){const j=JSON.parse(txt);let L;if(j.loai==='so-cong-truong'&&Array.isArray(j.docs)){R.pid=j.docs.map(([k])=>/^projects\/([\w-]+)$/.exec(k)?.[1]).find(Boolean);const pre='projects/'+R.pid;L=j.docs.filter(([k])=>k===pre||k.startsWith(pre+'/')).map(([k,v])=>[k.slice(pre.length+1),v]);R.photos=Array.isArray(j.anh)?j.anh:[]}
  else if(j.project?.id){R.pid=j.project.id;L=[['',j.project],...['tasks','notes','specs'].flatMap(s=>(j[s]||[]).map(x=>[s+'/'+x.id,x])),...['checks','days'].flatMap(s=>Object.entries(j[s]||{}).map(([k,v])=>[s+'/'+k,v]))]}else throw 0;
  if(!okId(R.pid||''))throw 0;R.docs=add(L);if(!R.docs.has(''))throw 0;return R}
 const head=/^---\n([\s\S]*?)\n---/.exec(txt)?.[1]||'';if(!/^nguon: so-cong-truong\s*$/m.test(head))throw 0;R.pid=(/^ma_du_an:\s*(\S+)/m.exec(head)||[])[1];if(!okId(R.pid||''))throw 0;
 const x=/^xuat_luc:\s*([\d\-T:]+)/m.exec(head),t=x&&Date.parse(x[1]);R.out=t||R.time;
 const b=/\n<!-- so-cong-truong:du-lieu[^\n]*\n(.*)\n-->/.exec(txt);R.M=mdText((b?txt.slice(0,b.index):txt).replace(/^---\n[\s\S]*?\n---\n/,''));
 if(b)try{R.docs=add(JSON.parse(b[1]));if(!R.docs.has(''))delete R.docs}catch{}
 if(R.docs)applyText(R.pid,R.docs,R.M,withDocs(R.pid,R.docs,()=>mdText(mdBody())),Math.max(R.time,R.out),false);else R.full=false;return R}
/* file cũ chỉ có chữ: dựa trên dữ liệu trong máy, hoặc dựng dự án mới */
function fillText(R,L){if(R.docs)return;const f=R.M.info,D=L?new Map([...L].map(([k,v])=>[k,clone(v)])):new Map([['',sane('',{name:R.M.title||'Công trình',start:isoD(f['Bắt đầu']||''),zones:(f['Khu vực']||'').replace('Sân, mặt tiền','Sân,mặt tiền').split(', ').map(z=>z.replace('Sân,mặt tiền','Sân, mặt tiền')).filter(Boolean),type:TYPES.find(t=>(f['Loại công trình']||'').startsWith(t[1]))?.[0]||'',floors:+f['Số tầng']||'',addr:f['Địa chỉ']||'',own:f['Chủ đầu tư']||'',con:f['Nhà thầu']||'',des:f['Thiết kế']||'',sup:f['Giám sát']||'',by:f['Người lập']||'',created:now(),v:2,u:R.out})]]);
 const M0=L?withDocs(R.pid,D,()=>mdText(mdBody())):mdText('');applyText(R.pid,D,R.M,M0,R.out,true);R.docs=new Map([...D].map(([k,v])=>[k,sane(k,v)]).filter(x=>x[1]))}
/* ---- so hai bên ---- */
const iT=i=>i.u||Date.parse(i.at)||0;
function mergeCk(a,b){const I={},fa=a.off||{},fb=b.off||{},off={...fa};for(const[k,v]of Object.entries(fb))off[k]=Math.max(off[k]||0,v);
 for(const k of new Set([...Object.keys(a.items||{}),...Object.keys(b.items||{})])){const x=a.items?.[k],y=b.items?.[k];let z=x&&y?(x.s!==y.s&&iT(y)>iT(x)?y:x):x||y;if((!y&&(fb[k]||0)>iT(x))||(!x&&(fa[k]||0)>iT(y)))continue;I[k]=z}
 return{...b,...a,items:I,...(Object.keys(off).length?{off}:{}),u:Math.max(a.u||0,b.u||0)}}
function planOps(L,D){const ops=[],keep=[],del0=L?.get('')?.del||{},del1=D.get('')?.del||{};
 for(const[p,b]of D){const a=L?.get(p);if(!a){if(L&&(del0[p]||0)>(b.u||0))continue;ops.push({p,d:b});continue}
  if(p===''){const nb=(b.u||0)>(a.u||0),m={...(nb?a:b),...(nb?b:a),ack:{...(a.ack||{}),...(b.ack||{})},del:{...del0}};for(const[k,v]of Object.entries(del1))m.del[k]=Math.max(m.del[k]||0,v);if(!Object.keys(m.ack).length)delete m.ack;if(!Object.keys(m.del).length)delete m.del;if(!same(m,a))ops.push({p,d:m,o:a,quiet:same({...m,ack:0,del:0},{...a,ack:0,del:0})});continue}
  if(same(a,b))continue;if(p.startsWith('checks/')){const m=mergeCk(a,b);if(!same(m,a))ops.push({p,d:m,o:a,quiet:same({...m,off:0},{...a,off:0})});continue}
  (b.u||0)>(a.u||0)?ops.push({p,d:b,o:a}):keep.push(p)}
 if(L)for(const[p,a]of L)if(p&&!D.has(p)&&(del1[p]||0)>(a.u||0))ops.push({p,d:null,o:a});
 return{ops,keep}}
const replOps=(L,D)=>{const u=Date.now(),del={...(L.get('').del||{})},ops=[];for(const[p,a]of L)if(p&&!D.has(p)){ops.push({p,d:null,o:a});del[p]=u}for(const[p,b]of D)if(p&&!(L.has(p)&&same(L.get(p),b)))ops.push({p,d:{...b,u},o:L.get(p)});ops.push({p:'',d:{...D.get(''),del,u},o:L.get('')});return ops};
/* ---- ghi ---- */
async function runOps(pid,ops){const at=p=>'projects/'+pid+(p?'/'+p:''),L=[...ops].sort((a,b)=>(b.p==='')-(a.p===''));for(let i=0;i<L.length;i+=8)await Promise.all(L.slice(i,i+8).map(o=>write(at(o.p),o.d,true)))}
async function addPhotos(R,ops){if(!R.photos.length)return;if(MAY)return MAY.photos(R.photos);if(!assets)return;
 /* bản trên Claude cấp mã ảnh mới, nên chỉ tải ảnh của ghi chú sắp thêm rồi đổi mã */
 const src=new Map(R.photos),map=new Map;for(const o of ops)if(o.p.startsWith('notes/')&&o.d&&!o.o)for(const x of o.d.photos||[]){const m=x.id&&!map.has(x.id)&&/^data:(image\/[a-z.+-]+);base64,(.+)$/.exec(src.get(x.id)||'');if(m){const a=await assets.upload(new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]}));map.set(x.id,a.id)}}
 ops.forEach(o=>{if(o.d?.photos)o.d={...o.d,photos:o.d.photos.map(x=>map.has(x.id)?{...x,id:map.get(x.id)}:x)}})}
/* ---- hộp thoại ---- */
const LOAI={tasks:'Hạng mục',checks:'Checklist',notes:'Ghi chú',specs:'Quyết định',days:'Ngày nhật ký'};
const opName=(o,D)=>{const d=o.d||o.o,[s,i]=o.p.split('/');if(!o.p)return'Thông tin dự án';if(s==='tasks')return tn(d);if(s==='checks'){const t=D.get('tasks/'+i.replace(/^t-/,''));return t?tn(t):/^g-/.test(i)?'Việc mỗi ngày '+dm(i.slice(2)):'Việc của tuần '+dm(i.slice(2))}if(s==='notes')return dm(d.at)+' '+(d.title||KIND[d.kind]);if(s==='specs')return d.el+': '+d.val;return dm(i)};
let imp=null;
async function impOpen(name,txt,mtime,exp){let R;try{R=readFile(name,txt,mtime)}catch{return toast('Không đọc được tệp này. Cần file .md hoặc .json do Sổ công trường xuất ra.')}
 try{const L=await docsOf(R.pid);fillText(R,L);const{ops,keep}=planOps(L,R.docs);imp={R,L,ops,keep,exp};impView()}catch(e){console.error(e);toast('Chưa đọc được dữ liệu trong tệp. Thử xuất lại tệp rồi nhập.')}}
function impView(){const{R,L,ops,keep,exp}=imp,p=R.docs.get(''),vis=ops.filter(o=>!o.quiet),n=(s,f)=>vis.filter(o=>o.p.startsWith(s+'/')&&f(o)).length,all=new Map([...(L||[]),...R.docs]),rows=Object.entries(LOAI).map(([s,l])=>[l,n(s,o=>!o.o),n(s,o=>o.o&&o.d),n(s,o=>!o.d)]).filter(r=>r[1]+r[2]+r[3]),names=vis.filter(o=>L).slice(0,12);
 S.peek=null;dlg(exp?'File trong thư mục mới hơn':'Nhập dữ liệu',`<div class="bd"><h1>${E(p.name)}</h1><p class="m">${!L?'Công trình này chưa có trong máy.':exp?'File trong thư mục có thay đổi chưa có trong máy này, có thể do máy khác ghi. Nên đồng bộ trước khi xuất.':vis.length?'Hai bên được gộp lại, chỗ nào khác nhau thì giữ bản mới hơn.':'Dữ liệu trong máy đã có đủ nội dung của tệp này.'}</p>
 ${rows.length||vis.some(o=>!o.p&&o.o)?`<div class="tbx imp">${vis.some(o=>!o.p&&o.o)?'<div class="tr"><span class="nm">Thông tin dự án</span><span class="m">cập nhật</span></div>':''}${rows.map(([l,a,b,c])=>`<div class="tr"><span class="nm">${l}</span><span class="m n">${[a&&a+' mới',b&&b+' cập nhật',c&&c+' xoá'].filter(Boolean).join(', ')}</span></div>`).join('')}</div>`:''}
 ${names.length?`<h2>Sẽ thay đổi</h2><ul>${names.map(o=>`<li>${E(opName(o,all))}${o.d?'':' <span class="r">xoá</span>'}</li>`).join('')}${vis.length>names.length?`<li class="m">và ${vis.length-names.length} mục nữa</li>`:''}</ul>`:''}
 ${keep.length?`<p class="m">${keep.length} mục khác nhau nhưng bản trong máy mới hơn hoặc không rõ bản nào mới hơn, nên được giữ nguyên.</p>`:''}${R.full?'':`<p class="m">Tệp này xuất từ bản cũ, chỉ có phần chữ. ${L?'App chỉ thêm và cập nhật, không xoá gì.':'Hạng mục, checklist, nhật ký và quyết định sẽ được dựng lại; liên kết “làm sau” và ảnh không có trong tệp.'}</p>`}${R.photos.length?`<p class="m">Kèm ${R.photos.length} ảnh.</p>`:/\.md$/i.test(R.name)?'<p class="m">File .md không chứa ảnh. Muốn chuyển ảnh, dùng file .json.</p>':''}</div>
 <div class="df">${exp?'<button class="p" data-a="impgo">Đồng bộ rồi xuất</button><button data-a="impover">Vẫn ghi đè file</button>':ops.length?`<button class="p" data-a="impgo">${L?'Đồng bộ':'Thêm công trình'}</button>`:R.photos.length?'<button class="p" data-a="impgo">Bổ sung ảnh</button>':'<button data-a="close">Đóng</button>'}${L&&R.full&&!exp&&(vis.length||keep.length)?'<button class="s" data-a="imprep">Thay toàn bộ bằng tệp</button>':''}</div>`)}
async function impRun(ops){const{R,L,exp}=imp,pid=R.pid;$$('#dlg .df button').forEach(b=>b.disabled=true);toast('Đang nhập…');
 try{await addPhotos(R,ops);await runOps(pid,ops);if(S.pid!==pid){S.pid=pid;LS.set('pid',pid);if(!P())S.projects.push({...R.docs.get(''),id:pid});sub1()}imp=null;close();render();
  if(exp)return setTimeout(()=>mdExport(),400);
  toast(L?`Đã đồng bộ ${ops.filter(o=>!o.quiet).length} mục.`:'Đã thêm công trình.',L&&ops.length?()=>runOps(pid,ops.map(o=>({p:o.p,d:o.o||null}))).then(()=>toast('Đã hoàn tác.')):null)}
 catch(e){$$('#dlg .df button').forEach(b=>b.disabled=false);toast(say[e?.code]||'Chưa nhập xong. Bấm lại để tiếp tục, phần đã nhập không bị lặp.')}}
/* trên điện thoại không lọc đuôi tệp, vì iPhone có thể không cho chọn file .md */
function impPick(){const i=document.createElement('input');i.type='file';if(!matchMedia('(pointer:coarse)').matches)i.accept='.md,.json,text/markdown,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;toast('Đang đọc tệp…');impOpen(f.name,await f.text(),f.lastModified)};i.click()}
