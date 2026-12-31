/* Tiêu chuẩn nước ngoài để đối chiếu. Số hiệu và năm ban hành tra trên trang của tổ chức phát hành hoặc nơi bán tiêu chuẩn, tháng 12/2026.
   Chỉ dẫn số hiệu và phạm vi; toàn văn là tài liệu bán, app không chép mức cho phép từ đó. */
const INTL={
iso4463:['ISO 4463-1:1989','định vị, truyền trục và cao độ, sai số cho phép khi đo','https://www.iso.org/standard/10356.html'],
en12699:['EN 12699:2015','thi công cọc ép, cọc đóng','https://webstore.ansi.org/preview-pages/BSI/preview_30280741.pdf'],
en1536:['EN 1536:2010+A1:2015','thi công cọc khoan nhồi, cọc barrette','https://knowledge.bsigroup.com/products/execution-of-special-geotechnical-work-bored-piles/standard'],
en1538:['EN 1538:2010+A1:2015','thi công tường vây','https://shop.standards.ie/en-ie/standards/en-1536-2010-a1-2015-345630_saig_cen_cen_790573'],
iso22966:['ISO 22966:2009','thi công kết cấu bê tông, đổ tại chỗ và lắp ghép','https://www.iso.org/standard/41262.html'],
en13670:['EN 13670:2009','thi công kết cấu bê tông ở châu Âu, đang có dự thảo thay thế','https://genorma.com/en/standards/en-13670-2009/amp'],
aci301:['ACI 301-20','yêu cầu kỹ thuật thi công bê tông: cốp pha, cốt thép, trộn, đổ, bảo dưỡng','https://www.concrete.org/Portals/0/Files/PDF/Previews/MNL-15(20)_preview.pdf'],
aci117:['ACI 117-10 (R2015)','dung sai kích thước, vị trí, độ phẳng của bê tông và cốt thép','https://shop.standards.ie/en-ie/standards/aci-117-2010-r2015--2609_saig_aci_aci_2628946'],
aci318:['ACI CODE-318-25','thiết kế kết cấu bê tông, để đối chiếu với kỹ sư kết cấu','https://www.concrete.org/ACI318'],
en1090:['EN 1090-2:2018+A1:2024','gia công, hàn, lắp dựng và dung sai kết cấu thép','https://knowledge.bsigroup.com/products/execution-of-steel-structures-and-aluminium-structures-technical-requirements-for-steel-structures-2?version=standard'],
en1996:['EN 1996-2:2024','chọn vật liệu và thi công khối xây','https://shop.standards.ie/en-ie/standards/en-1996-2-2024-331526_saig_cen_cen_3456996'],
en13914a:['EN 13914-1:2016','trát ngoài','https://din.de/en/wdc-beuth:din21:240321140'],
en13914b:['EN 13914-2:2016','trát trong','https://shop.standards.ie/en-ie/standards/en-13914-2-2016-332440_saig_cen_cen_764192'],
bs8102:['BS 8102:2022','chống nước cho phần ngầm','https://cis.ihs.com//CIS/document/335939'],
d5957:['ASTM D5957-98(2021)','ngâm nước thử chống thấm mặt ngang, cột nước không quá 100 mm','https://store.astm.org/standards/d5957'],
bs5385a:['BS 5385-1:2018','ốp gạch, đá, mosaic lên tường trong nhà','https://webstore.ansi.org/preview-pages/BSI/preview_30356790.pdf'],
bs5385c:['BS 5385-3:2024','lát gạch, đá, terrazzo trong và ngoài nhà','https://knowledge.bsigroup.com/products/wall-and-floor-tiling-design-and-installation-of-internal-and-external-ceramic-and-mosaic-natural-stone-and-terrazzo-flooring-and-internal-agglomerated-stone-flooring-in-normal-conditions-code-of-practice/standard'],
bs6150:['BS 6150:2019','chuẩn bị bề mặt và sơn nhà','https://knowledge.bsigroup.com/products/painting-of-buildings-code-of-practice/standard'],
c840:['ASTM C840-25','lắp và hoàn thiện tấm thạch cao','https://store.astm.org/c0840-25.html'],
e1105:['ASTM E1105-26','phun nước thử kín cửa, vách kính đã lắp tại công trường','https://store.astm.org/e1105-26.html'],
nfpa80:['NFPA 80:2025','cửa chống cháy: lắp đặt, kiểm tra, bảo trì','https://shop.standards.ie/en-ie/standards/nfpa-80-2025-829574_saig_nfpa_nfpa_3458291'],
en806:['EN 806-4:2010','lắp đặt đường ống nước sinh hoạt trong nhà','https://knowledge.bsigroup.com/products/specifications-for-installations-inside-buildings-conveying-water-for-human-consumption-installation/standard'],
en12056:['EN 12056-5:2000','lắp đặt và thử ống thoát tự chảy trong nhà','https://knowledge.bsigroup.com/products/gravity-drainage-systems-inside-buildings-installation-and-testing-instructions-for-operation-maintenance-and-use'],
en12599:['EN 12599:2026','đo kiểm để bàn giao thông gió, điều hoà công trình không phải nhà ở','https://genorma.com/en/standards/en-12599-2026/amp'],
iec60364:['IEC 60364-6:2016','kiểm tra hệ thống điện hạ áp trước khi đóng điện và định kỳ','https://webstore.iec.ch/en/publication/24656'],
nfpa13:['NFPA 13:2025','lắp đặt và thử hệ chữa cháy sprinkler','https://shop.iccsafe.org/nfpa-13-2025-standard-for-the-installation-of-sprinkler-systems.html'],
nfpa72:['NFPA 72:2025','báo cháy: lắp đặt, thử, bảo trì','https://webstore.ansi.org/standards/nfpa-fire/nfpa722025'],
iso9001:['ISO 9001:2026','hệ thống quản lý chất lượng, bản mới thay bản 2015','https://www.iso.org/quality-management/iso-9001-2026'],
iso45001:['ISO 45001:2018','hệ thống quản lý an toàn lao động, đang soát xét','https://www.iso.org/standard/63787.html']};
const NN={};{const g=(k,l)=>l.split(' ').forEach(i=>(NN[i]=NN[i]||[]).push(...k.split(' ')));
g('iso4463','dinh-vi bm6 bm28');g('iso9001','ke-hoach-cl duyet-vat-lieu thi-nghiem thay-doi xu-ly-loi hop-dong khoi-cong nghiem-thu ban-giao');g('iso45001','gian-giao su-co khoi-cong mat-bang pha-do');
g('en12699','bm1 bm2 bm3 bm4 bm5');g('en1536','bm6 bm7 bm8 bm9 bm10 bm11 bm12 bm13 bm14 bm20 bm21 bm22 bm23 bm24 bm28 bm29');g('en1538','bm27 bm36 bm37 bm38 bm39 bm40');
g('iso22966 en13670 aci301 aci117','bm16 bm17 bm18 bm26 bm30 bm32 bm33 bm41 bm42 bm43 bm44 bm45 bm46 bm47 thao-cop-pha');g('iso22966 en13670 aci301 aci117','be-tong-tran');g('d5957','chong-tham-mai');g('aci318','bm16 bm42 bm46');g('bs8102','bm30 bm32 bm33');
g('en1090','thep-kc');g('en1996','bm48 bm49');g('en13914a en13914b','bm50');g('d5957','bm51');g('bs5385a','bm53');g('bs5385c','bm54 bm55');g('bs6150','bm57 bm58');g('c840','bm59');g('e1105','bm63');g('nfpa80','bm65');
g('iec60364','dien-am dien-day thiet-bi chay-thu');g('en806','nuoc-cap');g('en12056','nuoc-thoat');g('en12599','dhkk chay-thu');g('nfpa13 nfpa72','pccc')}
const nnOf=lib=>[...new Set(String(lib||'').split('+').flatMap(i=>(MAP[i]||i).split('+')).flatMap(i=>NN[i]||[]))];
const nnLi=k=>{const[a,b,u]=INTL[k];return`<li><a href="${E(u)}" target="_blank" rel="noopener">${E(a)}</a>, ${E(b)}</li>`};
const nnView=lib=>{const L=nnOf(lib);return L.length?`<h2>Tiêu chuẩn nước ngoài để đối chiếu</h2><ul class="m">${L.map(nnLi).join('')}</ul>`:''};
