/* Xuất cả dự án thành một file .md, ghi thẳng vào thư mục đã chọn của dự án */
const md1=s=>String(s??'').replace(/\s*\n\s*/g,'; ').replace(/([\\`*_\[\]<>|])/g,'\\$1').trim();
const mdT=(h,R)=>R.length?[`| ${h.join(' | ')} |`,`|${h.map(()=>' --- ').join('|')}|`,...R.map(r=>`| ${r.map(x=>md1(x)||' ').join(' | ')} |`),'']:[];
const mdKV=L=>L.filter(x=>x[1]!==''&&x[1]!=null).map(([k,v])=>`- ${k}: ${md1(v)}`);
const mdProject=()=>mdBody()+mdBlock();
function mdBody(){const p=P(),o=[],N=allNotes(),C=conflicts(),op=N.filter(isOpen),L=S.tasks,sum=L.reduce((s,t)=>s+t.d,0)||1,pct=Math.round(L.reduce((s,t)=>s+t.d*(t.pct||0),0)/sum),mark={ok:'x',na:'-',ng:'!'};
 const chk=(r,c)=>{const s=c?.s||'';return`- [${s==='ok'||s==='na'?'x':' '}] ${s==='ng'?'**KHÔNG ĐẠT** ':s==='na'?'(không áp dụng) ':''}${md1(r.t)}${r.c?` (cho phép: ${md1(r.c)})`:''}${c?.at?`, ${dm(c.at)}`:''}`};
 const byCode=[...L].sort(cmpCode);
 o.push('---',`ten: ${JSON.stringify(p.name)}`,`ma_du_an: ${p.id}`,'nguon: so-cong-truong',`xuat_luc: ${now()}`,'---','',`# ${md1(p.name)}`,'');
 o.push(...mdKV([['Loại công trình',[typeName(p.type),TYX.get(p.type)?.[2]].filter(Boolean).join(', ')],['Số tầng',p.floors||''],['Địa chỉ',p.addr],['Bắt đầu',dmy(p.start)],['Chủ đầu tư',p.own],['Nhà thầu',p.con],['Thiết kế',p.des],['Giám sát',p.sup],['Người lập',p.by],['Khu vực',(p.zones||[]).join(', ')],['Tiến độ chung',L.length?pct+'%':'']]),'');
 if(C.length)o.push('## Chưa thống nhất','',...C.map(c=>`- ${md1(c.t)}: ${md1(c.A[0])} (${md1(c.A[1])}) và ${md1(c.B[0])} (${md1(c.B[1])})`),'');
 if(op.length)o.push('## Việc cần xử lý','',...op.map(n=>`- [ ] ${md1(n.todo||n.title||n.state)}${[n.zone,n.who].filter(Boolean).map(x=>', '+md1(x)).join('')}${n.due?`, hạn ${dmy(n.due)}`:''}`),'');
 if(L.length)o.push('## Hạng mục và tiến độ','',...mdT(['Mã','Hạng mục','Khu vực','Bắt đầu','Xong','Đã làm','Trạng thái','Đã kiểm'],byCode.map(t=>{const c=count(t);return[t.code,t.n,t.zone,dmy(t.s),dmy(end(t)),(t.pct||0)+'%',stat(t)[0],c.n?`${c.ok+c.ng}/${c.n}`:'']})));
 const sp=S.specs;if(sp.length)o.push('## Quyết định','',...mdT(['Hạng mục','Loại','Giá trị','Khu vực','Nguồn','Ngày','Hiệu lực'],[...sp].sort((a,b)=>strip(a.el).localeCompare(strip(b.el))).map(s=>[s.el,AT[s.at],s.val,s.zone||ALL,s.src,dmy(s.date),s.st==='old'?'Đã thay thế':'Đang dùng'])));
 const ds=[...new Set([...N.map(n=>n.at.slice(0,10)),...Object.keys(S.days)])].sort().reverse();
 if(ds.length){o.push('## Nhật ký','');for(const d of ds){const y=S.days[d]||{},g=S.checks['g-'+d]?.items;o.push(`### ${WDL[wd(d)]}, ${dmy(d)}`,'',...mdKV([['Báo cáo',y.log?'số '+y.log.no:''],...DF.map(([k,l])=>[l,y[k]||'']),['An toàn và ghi chép',g?`${Object.keys(g).length} mục đã đánh dấu`:'']]));
   for(const n of N.filter(n=>n.at.startsWith(d)).sort((a,b)=>a.at.localeCompare(b.at)))o.push(`- **${n.at.slice(11,16)} ${md1(n.title||KIND[n.kind])}** (${[KIND[n.kind],n.zone||ALL,BM[n.bm],tn(T(n.task))].filter(Boolean).map(md1).join(', ')})`,...[['Tình trạng',n.state],['Đánh giá',n.assess],['Hướng xử lý',n.fix],['Việc cần làm',n.todo],['Phụ trách',n.who],['Hạn',dmy(n.due)],['Đã xong',dmy(n.done)],['Toạ độ',n.gps?.join(', ')],['Ảnh',n.photos?.length?n.photos.length+' ảnh, xem trong app':'']].filter(x=>x[1]).map(([k,v])=>`  - ${k}: ${md1(v)}`));o.push('')}}
 if(L.length){o.push('## Checklist','');let sc='';for(const t of byCode){const s=secOf(t),R=items(t);if(s!==sc)o.push(`### ${secNo(s)} ${s}`,''),sc=s;if(!R.length)continue;const c=S.checks['t-'+t.id]?.items||{};o.push(`#### ${md1(tn(t))}`,'');let g=null;for(const r of R){if(r.g&&r.g!==g)o.push(...(g===null?[]:['']),`${md1(r.g)}:`,'');g=r.g||g;o.push(chk(r,c[r.k]))}o.push('')}}
 return o.join('\n').replace(/\n{3,}/g,'\n\n')+'\n'}
const mdName=()=>slug(P().name)+'-so-cong-truong.md';
/* bản trên máy tính (Chrome, Edge) nhớ thư mục riêng cho từng dự án; nơi khác thì tải hoặc mở bảng chia sẻ */
async function mdExport(pick,over){const p=P(),name=mdName(),txt=mdProject();if(!MAY?.dir?.ok)return save(name,txt).then(r=>r&&!MAY?.touch&&toast('Đã tải '+name+'.'));
 /* file trong thư mục có thể đã được máy khác ghi thêm: hỏi trước khi ghi đè */
 const check=(old,mt)=>{if(over||!old.includes('so-cong-truong:du-lieu'))return false;try{const R=readFile(name,old,mt);return R.pid===p.id&&planOps(docsNow(),R.docs).ops.some(o=>!o.quiet)}catch{return false}};
 try{const r=await MAY.dir.write(p.id,name,txt,pick,check);if(r.newer)return impOpen(r.file,r.newer,r.mtime,true);toast(`Đã ghi ${r.file} vào thư mục ${r.dir}.`);render();if($('#dlg').open&&$('#mdd'))$('#mdd').innerHTML=mdWhere()}
 catch(e){if(e?.name==='AbortError')return;if(e?.name==='NotFoundError'&&!pick){await MAY.dir.forget(p.id);if($('#mdd'))$('#mdd').innerHTML=mdWhere();return toast('Không còn thấy thư mục đã chọn. Bấm xuất lần nữa để chọn lại.')}
  toast(e?.name==='NotAllowedError'||e?.code==='denied'?'Chưa được phép ghi vào thư mục này. Bấm lại và chọn Cho phép.':'Chưa ghi được file. Thử lại hoặc chọn thư mục khác.')}}
const mdWhere=()=>{const d=MAY?.dir?.ok&&MAY.dir.name(S.pid);return MAY?.dir?.ok?`<p class="m">${d?`Thư mục của dự án này: <b>${E(d)}</b>. Mỗi lần xuất sẽ cập nhật file ${E(mdName())}, có hỏi lại nếu file đó mới hơn.`:'Lần xuất đầu tiên sẽ hỏi thư mục. Những lần sau ghi thẳng vào đó.'}</p><div class="row"><button data-a="md">${ic('doc')}Xuất .md</button><button class="s" data-a="mddir">${d?'Đổi thư mục':'Chọn thư mục'}</button></div>`
 :`<p class="m">${MAY?.touch?'Bấm xuất rồi chọn Lưu vào Tệp. Điện thoại không cho web ghi thẳng vào thư mục.':MAY?'Trình duyệt này không cho web ghi thẳng vào thư mục, file sẽ vào mục Tải xuống. Mở sổ bằng Chrome hoặc Edge trên máy tính để chọn thư mục riêng cho dự án.':'File sẽ vào mục Tải xuống của máy.'}</p><div class="row"><button data-a="md">${ic('doc')}Xuất .md</button></div>`};
