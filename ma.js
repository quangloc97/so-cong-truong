/* Mã mục và loại công trình.
   Mã gồm ba cấp: nhóm . công việc . lần làm. Ví dụ 04.05.2 là nhóm 04 Phần thân thô, công việc 05, lần làm thứ hai.
   Cách chia theo khung TCVN 14176-2:2024 (ISO 12006-2). Mã nhóm định mức lấy theo Thông tư 38/2026/TT-BXD, chỉ để tra, chưa phải mã chi tiết. */
const ORDER=['phap-ly hop-dong khoi-cong mat-bang pha-do dinh-vi ke-hoach-cl duyet-vat-lieu thi-nghiem thay-doi xu-ly-loi su-co','bm1 bm2 bm3 bm4 bm5 bm6 bm7 bm8 bm9 bm10 bm11 bm12 bm13 bm14',
'bm15 bm16 bm17 bm18 ngam-nuoc bm19 bm20 bm21 bm22 bm23 bm24 bm25 bm26 bm27 bm28 bm29 bm30 bm31 bm32 bm33 bm34 bm35 bm36 bm37 bm38 bm39 bm40 bm41',
'bm42 bm43 bm44 bm45 bm46 bm47 thao-cop-pha thep-kc gian-giao be-tong-tran','dien-am nuoc-cap nuoc-thoat dhkk dien-day dien-nhe thiet-bi pccc chong-set thang-may',
'bm48 bm49 bm50 bm51 bm52 bm53 bm54 bm55 bm56 bm57 bm58 bm59 bm60 bm61 bm62 bm63 bm64 bm65 bm66 go canh-quan chong-tham-mai khe-keo','chay-thu nghiem-thu ban-giao bao-hanh'].map(x=>x.split(' '));
const DM={'pha-do':'AA.20000, AA.30000',bm1:'AG',bm3:'AC.25000, AC.26000',bm4:'AA.22400',bm5:'AA.22400',bm6:'AC.30000',bm7:'AC.30000',bm8:'AF.67000',bm9:'AC.32000',bm10:'AF.67000',bm12:'AF.25000, AF.35000',bm13:'AC.22000',bm14:'AB.13000',
bm15:'AB.11000, AB.20000',bm16:'AF.61100',bm17:'AF.81000, AF.82000',bm18:'AF.11000, AF.33000','ngam-nuoc':'AF.16000, BB.92000',bm19:'AB.13000',bm20:'AC.35000',bm21:'AC.35000',bm22:'AF.67000',bm23:'AF.67000',bm24:'AF.35000',bm25:'AB.20000',bm26:'AF',bm27:'AC.35000',bm29:'AC.30000',bm30:'AF',bm31:'AB.20000',bm32:'AF',bm33:'AF.33000',bm34:'AC.22000, AC.23000',bm35:'AB.20000',bm36:'AF.11000',bm37:'AF.60000',bm38:'AF.80000',bm39:'AF.30000',bm41:'AF',
bm42:'AF.61400',bm43:'AF.83400',bm44:'AF.12200',bm45:'AF.83100',bm46:'AF.61500, AF.61700',bm47:'AF.22300','thao-cop-pha':'AF.80000','thep-kc':'AI.11000, AI.60000',
'dien-am':'BA.14000','nuoc-cap':'BB.42000','nuoc-thoat':'BB.41000',dhkk:'BB.50000, BB.60000','dien-day':'BA.16000, BA.17000, BA.18000','thiet-bi':'BA.13000, BB.91000',pccc:'BB.84000',
bm48:'AE',bm50:'AK.20000',bm51:'AK.92100',bm52:'AK.40000',bm53:'AK.30000',bm54:'AK.50000',bm55:'AK.50000',bm56:'AK.32000',bm57:'AK.82000',bm58:'AK.84000',bm59:'AK.66000',bm60:'AK.70000',bm61:'AI.11200, AK.10000',bm62:'AK.10000',bm63:'AI.63100, AI.63200',bm64:'AH.30000',bm65:'AI.63100',bm66:'AI.11400, AI.63200',go:'AK.70000'};
/* tên gọn, cùng một kiểu; tên gốc trong file vẫn tra được bằng số biểu BMCL */
const TEN={bm7:'Khoan tạo lỗ',bm8:'Nghiệm thu lồng thép',bm9:'Vét lắng, dung dịch giữ thành',bm10:'Hạ lồng thép',bm11:'Hạ ống đổ, thổi rửa lần 2',bm12:'Đổ bê tông cọc, dung dịch giữ thành',bm13:'Hạ kingpost',bm14:'Lấp đất đầu cọc có kingpost',bm20:'Khoan dẫn',bm26:'Bê tông cốt thép cột, dầm, sàn',bm27:'Tường vây barrette',bm29:'Cọc khoan nhồi, trụ thép cột',bm30:'Bê tông dầm, sàn hầm B1',bm32:'Bê tông dầm, sàn hầm B2, B3',bm33:'Móng và nền hầm cuối cùng',bm41:'Bê tông cốt thép cột, dầm, sàn',bm44:'Bê tông cột, vách',bm45:'Ván khuôn dầm, sàn',bm46:'Cốt thép dầm, sàn',bm47:'Bê tông dầm, sàn',bm42:'Cốt thép cột, vách',bm43:'Ván khuôn cột, vách',bm16:'Cốt thép móng, cổ cột',bm17:'Ván khuôn móng',bm18:'Bê tông móng',bm37:'Cốt thép tường vây',bm38:'Ván khuôn tường vây',bm39:'Bê tông tường vây',bm61:'Xà gồ, mái tôn',bm62:'Mái ngói trên sàn bê tông',bm63:'Cửa nhôm, vách kính',bm64:'Cửa gỗ',bm65:'Cửa chống cháy',bm66:'Lan can'};
const secNo=s=>p2(SEC.indexOf(s)+1);
ORDER.forEach((L,i)=>L.forEach((k,j)=>{const l=LIX.get(k);l.code=p2(i+1)+'.'+p2(j+1);l.dm=DM[k]||'';if(TEN[k])l.n=TEN[k]}));
LIB.sort((a,b)=>(a.code||'99').localeCompare(b.code||'99'));
/* ---- mã của hạng mục trong dự án: giữ nguyên khi dời ngày, chỉ đổi khi đổi checklist hoặc bấm "Đánh số lại" ---- */
const baseOf=t=>{const i=String(t.lib||'').split('+')[0];return LIX.get((MAP[i]||i).split('+')[0])?.code||p2(SEC.length)+'.00'};
const seqOf=t=>+String(t.code||'').split('.')[2]||0;
const codeOk=t=>!!t.code&&t.code.startsWith(baseOf(t)+'.');
const setCode=(t,L)=>{if(!codeOk(t)){const b=baseOf(t);t.code=b+'.'+(Math.max(0,...L.filter(x=>x!==t&&x.id!==t.id&&codeOk(x)&&baseOf(x)===b).map(seqOf))+1)}return t};
const codeMem=new Map();
/* dự án cũ chưa có mã: gán một lần rồi lưu lại */
function numberAll(){const nw=[],seen=new Set();for(const t of S.tasks){const k=S.pid+'/'+t.id;if(!codeOk(t)&&codeMem.has(k)){t.code=codeMem.get(k);if(codeOk(t)){seen.add(t.code);continue}}if(codeOk(t)&&!seen.has(t.code)){seen.add(t.code);codeMem.set(k,t.code);continue}
  nw.push(t)}
 nw.forEach(t=>{t.code='';setCode(t,S.tasks);codeMem.set(S.pid+'/'+t.id,t.code);const{id:i,...d}=t;safe(write('projects/'+S.pid+'/tasks/'+i,d,true))})}
function renumber(L){const c={};return L.map(t=>{const b=baseOf(t);return[t,b+'.'+(c[b]=(c[b]||0)+1)]}).filter(([t,k])=>t.code!==k)}
const cd=t=>t?.code?`<span class="cd">${E(t.code)}</span>`:'';
const tn=t=>t?(t.code?t.code+' ':'')+t.n:'';
/* ==== LOẠI CÔNG TRÌNH ====
   Nhóm theo Phụ lục I Nghị định 207/2026/NĐ-CP. [khoá, tên, nhóm, số tầng gợi ý, móng gợi ý, khung] */
const TYPES=[['nha-pho','Nhà phố, nhà liền kề','Nhà ở',3,'ep'],['biet-thu','Biệt thự, nhà vườn','Nhà ở',2,'ep'],['cap-4','Nhà một tầng','Nhà ở',1,'nong'],['chung-cu','Chung cư, nhà ở tập thể','Nhà ở',12,'nhoi'],
['van-phong','Văn phòng, trụ sở','Công trình công cộng',7,'nhoi'],['khach-san','Khách sạn, resort, homestay','Công trình công cộng',7,'nhoi'],['nha-hang','Nhà hàng, quán cà phê','Công trình công cộng',2,'nong'],['cua-hang','Cửa hàng, showroom','Công trình công cộng',2,'nong'],['tttm','Trung tâm thương mại, siêu thị, chợ','Công trình công cộng',4,'nhoi'],['giao-duc','Trường học, nhà trẻ','Công trình công cộng',4,'ep'],['y-te','Bệnh viện, phòng khám','Công trình công cộng',5,'nhoi'],['van-hoa','Bảo tàng, nhà hát, thư viện','Công trình công cộng',2,'ep'],['the-thao','Nhà thi đấu, hồ bơi, sân thể thao','Công trình công cộng',1,'ep'],['ton-giao','Chùa, nhà thờ, đình, đền','Công trình công cộng',1,'nong'],['hon-hop','Công trình hỗn hợp','Công trình công cộng',12,'nhoi'],
['nha-xuong','Nhà xưởng, nhà kho','Công nghiệp, nông nghiệp',1,'ep','thep'],['trang-trai','Trang trại, nhà kính','Công nghiệp, nông nghiệp',1,'nong','thep'],
['cong-vien','Công viên, quảng trường','Hạ tầng, cảnh quan',1,'nong','cq'],['ha-tang','Đường nội khu, hạ tầng kỹ thuật','Hạ tầng, cảnh quan',1,'nong','cq'],['khac','Loại khác','Khác',2,'nong']];
const TYX=new Map(TYPES.map(t=>[t[0],t]));
const typeName=k=>TYX.get(k)?.[1]||'';
const FORMS=[['moi','Xây mới'],['caitao','Cải tạo, nội thất'],['trong','Để trống, tự thêm']];
const FOUND=[['nong','Móng nông, không cọc'],['ep','Cọc ép'],['nhoi','Cọc khoan nhồi']];
const zonesFor=n=>[...Array(n)].map((_,i)=>'Tầng '+(i+1)).concat(['Mái','Sân, mặt tiền','WC','Bếp','Cầu thang','Hộp kỹ thuật']);
/* dựng danh sách hạng mục ban đầu; số ngày là ước lượng, sửa được */
function planOf({type,form,found,floors}){const ty=TYX.get(type)||TYX.get('khac'),k=ty[5],n=Math.max(1,Math.min(40,Math.round(+floors)||ty[3]));
 if(form==='trong')return[];if(form==='caitao')return NOITHAT();
 if(k==='cq')return[...CB,['b4','bm15','Đào đất, san nền',8,'a5'],['b9','ngam-nuoc','Ống ngầm, bể kỹ thuật',10,'b4'],['b0','bm19','Lấp đất, đầm chặt',6,'b9'],['m1','dien-am','Ống điện ngầm',6,'b9'],['h4','bm55','Lát đá, sân đường',14,'b0,m1'],['h7','dien-day','Kéo dây, đèn cảnh quan',6,'h4'],['i7','canh-quan','Sân vườn, cây xanh',14,'h4'],['l1','chay-thu','Chạy thử hệ thống',2,'h7,i7'],['l2','nghiem-thu','Rà lỗi, nghiệm thu',4,'l1'],['l3','ban-giao','Bàn giao, hoàn công',3,'l2']];
 const pre=found==='ep'?[...CB,['b1','bm2','Nhận cọc đúc sẵn',1,'a5'],['b3','bm3','Ép cọc',6,'b1'],...MG('b3')]:found==='nhoi'?[...CB,...NHOI,...MG('b3m')]:[...CB,...MG('a5').filter(x=>x[0]!=='b5').map(x=>x[0]==='b6'?[...x.slice(0,4),'b4']:x)];
 if(k==='thep'){const drop=['x1','x2','h3','h6','h9','i1','i3','i4','i5','i6'],to={x2:'x1',h3:'h2',h6:'h1',i1:'h1',i5:'i2',i6:'i2',i4:'h8',i3:'i2',h9:'h5'};
  return[...pre,['s1','thep-kc','Gia công, lắp dựng khung thép',20,'b0'],['s2','bm61','Xà gồ, mái tôn',12,'s1'],['x1','bm48+bm49','Xây tường bao',10,'s2'],...HT.filter(x=>!drop.includes(x[0])).map(x=>{x=[...x];x[4]=[...new Set((x[4]||'').split(',').map(p=>to[p]||p))].join();return x})]}
 return sanTang(pre,'b0',n).concat(hoanThien(n))}
function hoanThien(n){if(n===3)return HT;const q=.4+.2*n,o=[];let last='';
 for(let i=1;i<=n;i++){const k=i===n?'x2':'x1'+(i>1?'_'+i:'');o.push([k,'bm48+bm49','Xây tường tầng '+i,7,'t'+i+'g'+(last?','+last:''),'Tầng '+i]);last=k}
 return o.concat(HT.filter(x=>x[0]!=='x1'&&x[0]!=='x2').filter(x=>n>1||x[0]!=='i3').map(x=>{x=[...x];x[3]=Math.max(1,Math.round(x[3]*q));if(n<2)x[4]=(x[4]||'').split(',').filter(p=>p!=='i3').join();return x}))}
