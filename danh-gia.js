/* Phương pháp và tiêu chí đánh giá chất lượng theo hạng mục.
   Q_(checklist, dụng cụ, các phép kiểm, hồ sơ). Mỗi dòng phép kiểm: chỉ tiêu | cách đo | mức đạt | số lượng | nguồn
   Dấu ! ở đầu: phép kiểm quyết định, không đạt thì hạng mục không đạt. "Gợi ý:" là số lượng tự đề xuất, không phải quy định. */
const QS={
 a:['TCVN 4453:1995','https://qlda.gxd.vn/van-ban/chat-luong/tcvn-4453-1995.html'],
 d:['Dự thảo TCVN 4453:202X','https://ibst.vn/upload/documents/file_upload/1755656610DU-THAO-TIEU-CHUAN.-TCVN-4453-202X.pdf'],
 e:['TCVN 9394:2012','https://caselaw.vn/van-ban-phap-luat/251555-tieu-chuan-quoc-gia-tcvn-9394-2012-ve-dong-va-ep-coc-thi-cong-va-nghiem-thu-nam-2012'],
 n:['TCVN 9395:2012','https://caselaw.vn/van-ban-phap-luat/251566-tieu-chuan-quoc-gia-tcvn-9395-2012-ve-coc-khoan-nhoi-thi-cong-va-nghiem-thu-nam-2012'],
 x:['TCVN 4085:2011, đã có bản 2025 thay, đối chiếu lại khi áp dụng','https://hieuluat.vn/xay-dung/tcvn-4085-2011-tieu-chuan-thi-cong-va-nghiem-thu-ket-cau-gach-da-27756.html'],
 l:['TCVN 9377-1:2012, lát và láng','https://caselaw.vn/van-ban-phap-luat/251463-tieu-chuan-quoc-gia-tcvn-9377-1-2012-ve-cong-tac-hoan-thien-trong-xay-dung-thi-cong-va-nghiem-thu-phan-1-cong-tac-lat-va-lang-trong-xay-dung-nam-2012'],
 t:['TCVN 9377-2:2012, trát','https://luatminhkhue.vn/tieu-chuan-quoc-gia-tcvn-9377-2-2012-ve-cong-tac-hoan-thien-trong-xay-dung-thi-cong-va-nghiem-thu-phan-2-cong-tac-trat-trong-xay-dung.aspx'],
 w:['TCVN 4519:1988','https://thuvienphapluat.vn/TCVN/Xay-dung/TCVN-4519-1988-he-thong-cap-thoat-nuoc-ben-trong-nha-va-cong-trinh-901942.aspx'],
 c:['CONQUAS, ấn bản 9 (BCA Singapore)','https://www1.bca.gov.sg/docs/default-source/docs-corp-buildsg/quality/conquas9.pdf'],
 i:['Hướng dẫn thử nghiệm theo IEC 60364-6','https://www.scribd.com/document/505714072/A-Practical-Guide-200802'],
 r:['ACI RAP-1','https://www.concrete.org/Portals/0/Files/PDF/RAP-1.pdf'],
 g:['TileLetter, theo ANSI A108','https://www.tileletter.com/?p=41314'],
 s:['Thi công sơn nước (VietCons)','https://vietcons.edu.vn/upload/files/202404/sonnuoc.pdf'],
 q:['Nghị định 207/2026/NĐ-CP','https://luatnguyen.vn/van-ban-phap-luat/nghi-dinh-207-2026-nd-cp-quy-dinh-chi-tiet-ve-quan-ly-chat-luong-thi-cong-xay-dung-va-bao-tri-cong-trinh-xay-dung-3813.html'],
 p:['TCVN 9394 và 9395:2012','https://caselaw.vn/van-ban-phap-luat/251566-tieu-chuan-quoc-gia-tcvn-9395-2012-ve-coc-khoan-nhoi-thi-cong-va-nghiem-thu-nam-2012']};
const DGL=[],Q_=(l,dc,tx,hs)=>DGL.push({l:l.split(' '),dc,hs,r:tx.trim().split('\n').map(x=>{const[t,how,c,f,s]=x.split('|').map(y=>y.trim());return{k:'q'+hash(l.split(' ')[0]+t.replace(/^!/,'')),t:t.replace(/^!/,''),hold:t[0]==='!',how,c,f,std:QS[s]?.[0]||'',url:QS[s]?.[1]||'',q:true}})});

/* ---- quản lý ---- */
Q_('phap-ly hop-dong khoi-cong thay-doi ke-hoach-cl','Danh mục hồ sơ, danh mục bản vẽ hiện hành',`
!Đủ văn bản bắt buộc|Đối chiếu từng mục trong danh mục với bản gốc hoặc bản ký số|Đủ, còn hiệu lực, đúng tên công trình|Toàn bộ
!Khớp giữa các hồ sơ|So số tầng, diện tích, cao độ, vật liệu giữa giấy phép, hợp đồng và bản vẽ|Không có điểm lệch chưa được giải thích|Toàn bộ bản vẽ chính
Truy được người duyệt|Mở ngẫu nhiên văn bản, tìm người ký và ngày|Có chữ ký, ngày, số phiên bản|Gợi ý: 5 văn bản bất kỳ`,'Danh mục hồ sơ, biên bản họp, bảng theo dõi thay đổi');
Q_('duyet-vat-lieu','Thước cặp, cân, mẫu lưu, điện thoại chụp nhãn',`
!Hồ sơ vật liệu|Đối chiếu chứng nhận, số lô, ngày sản xuất với nhãn trên hàng|Khớp, còn hạn, đúng mã đã duyệt|Mỗi lô hàng về|q
!So với mẫu lưu|Đặt cạnh mẫu đã ký, xem dưới ánh sáng ban ngày|Cùng màu, bề mặt, kích thước trong dung sai của hãng|Mỗi lô, Gợi ý: 3 đến 5 kiện
Bảo quản|Xem kho, kê cao, che mưa, thứ tự nhập trước dùng trước|Khô, sạch, không biến dạng|Hằng tuần`,'Biên bản nghiệm thu vật liệu, chứng chỉ, ảnh nhãn');
Q_('thi-nghiem','Bảng theo dõi mẫu',`
!Kết quả so với thiết kế|So từng phiếu với yêu cầu, không chỉ xem số trung bình|Mọi chỉ tiêu bắt buộc đạt|Toàn bộ phiếu
!Mẫu đại diện|Đối chiếu vị trí, ngày lấy, người chứng kiến|Truy được mẫu về đúng cấu kiện, đúng xe|Toàn bộ mẫu
Đủ số lượng|So số tổ mẫu với khối lượng đã làm|Không thiếu so với kế hoạch thí nghiệm|Hằng tuần`,'Phiếu kết quả, biên bản lấy mẫu, hồ sơ năng lực phòng thí nghiệm');
Q_('xu-ly-loi su-co','Ảnh trước và sau, thước, phiếu lỗi',`
!Nguyên nhân đã xác định|Xem bằng chứng: đo, thử, ảnh, lời kể|Giải thích được vì sao lỗi xảy ra và vì sao không lặp lại|Mỗi lỗi
!Kiểm lại sau sửa|Dùng đúng phép đo đã phát hiện lỗi|Đạt mức ban đầu, hoặc mức do thiết kế chấp thuận|Toàn bộ chỗ đã sửa
Lỗi lặp lại|Đếm lỗi cùng loại theo tổ đội, theo tầng|Giảm dần. Lặp từ ba lần thì đổi cách làm hoặc đổi tổ|Hằng tuần`,'Phiếu lỗi, phương án được duyệt, biên bản kiểm lại');
Q_('mat-bang gian-giao','Thước, dọi, cờ lê, danh sách kiểm an toàn',`
!Ổn định và neo|Lắc thử từng khung, đếm neo, xem chân đế|Không rung lắc bất thường, đủ neo theo hướng dẫn lắp|Trước lần dùng đầu và sau mưa bão
!Chống rơi ngã|Đi hết mép sàn, lỗ mở, đo lan can|Không còn mép hở, lan can và tấm chắn chân liên tục|Hằng ngày
Điện tạm|Bấm nút thử chống giật, xem dây|Nhảy ngay khi bấm, dây không dập|Hằng tuần`,'Biên bản nghiệm thu giàn giáo, sổ an toàn');
Q_('pha-do','Máy ảnh, thước, mốc theo dõi nứt',`
!Phần giữ lại|So ảnh trước và sau, gõ kiểm, đo nứt|Không nứt, không lệch thêm|Mọi cấu kiện giữ lại
Hiện trạng đo lại|Đo laser từng phòng, cao độ, độ vuông|Đủ để vẽ lại bản hiện trạng|Toàn bộ`,'Ảnh trước và sau, bản vẽ hiện trạng cập nhật');
Q_('dinh-vi bm28','Máy toàn đạc, máy thuỷ bình, thước thép',`
!Khoảng cách trục|Đo từ mốc gốc, đo đi và đo về|Theo dung sai trắc đạc của thiết kế. Trục móng cọc không lệch quá 1 cm trên 100 m tuyến|Toàn bộ trục biên và trục chính|e
!Độ vuông|So hai đường chéo của lưới trục|Hai đường chéo bằng nhau trong sai số của máy|Mỗi ô lưới biên
!Cao độ ±0.000|Dẫn từ mốc gốc, khép về mốc|Sai số khép trong giới hạn của tuyến đo|Ít nhất hai mốc gửi`,'Biên bản bàn giao mốc, sơ đồ mốc gửi, giấy kiểm định máy');
/* ---- cọc ---- */
Q_('bm1 bm2 coc','Thước thép, thước cặp, thước đo nứt, ê ke',`
!Cường độ bê tông cọc|Nén mẫu theo lô đúc|Đạt mác thiết kế trước khi vận chuyển, ép|Theo lô đúc và kế hoạch thí nghiệm
!Vết nứt|Xem bốn mặt khi ướt, đo bằng thước nứt|Không vượt mức trong checklist. Không có nứt chạy quanh thân|100% cọc
Mặt đầu cọc|Áp ê ke vào đầu cọc|Nghiêng không quá 1% với cọc đa giác, 0,5% với cọc tròn|100% cọc|e
Kích thước|Đo cạnh, chiều dài, độ cong|Theo cột “Cho phép” của checklist|Gợi ý: 10% số cọc, ít nhất 3 cọc mỗi lô`,'Chứng chỉ xuất xưởng, phiếu nén, biên bản nghiệm thu cọc');
Q_('bm3 bm34','Máy toàn đạc, nivô, đồng hồ áp có kiểm định, đồng hồ bấm giờ',`
!Điều kiện dừng ép|Đọc đồng hồ lực và chiều sâu, ghi từng mét|Chiều dài nằm giữa Lmin và Lmax, lực nằm giữa Pmin và Pmax. Giữ lực khi cọc xuống không quá 1 cm/s trên đoạn ít nhất ba lần cạnh cọc|100% cọc|e
!Độ lệch tim cọc|Đo toạ độ đầu cọc sau khi ép và đào lộ|Cọc cạnh đến 0,5 m: cọc biên 0,2d, cọc giữa 0,3d đến 0,4d, cọc đơn 5 cm|100% cọc|e
Độ nghiêng|Nivô hoặc máy theo hai phương khi nối đoạn|Không quá 1%|Mỗi đoạn cọc|e
!Mối hàn nối|Xem bằng mắt sau khi gõ xỉ, đo chiều cao đường hàn|Đủ kích thước, không rỗ, không lẫn xỉ, không nứt|100% mối|e
Tốc độ ép|Bấm giờ mỗi mét|Lúc đầu không quá 1 cm/s, sau đó không quá 2 cm/s|Mỗi cọc|e
!Sức chịu tải|Thử nén tĩnh TCVN 9393|Đạt theo đề cương thử của thiết kế|Số cọc do thiết kế quy định|e`,'Lý lịch từng cọc, bản vẽ hoàn công, báo cáo thử tải');
Q_('bm4 bm5 bm14','Máy thuỷ bình, thước, búa gõ',`
!Cao độ đầu cọc|Bắn cốt từng đầu cọc|Đúng cốt thiết kế, đoạn ngàm vào đài đủ|100% cọc
!Bê tông đầu cọc|Gõ búa, xem mặt cắt|Đặc, không nứt dọc, không lẫn bùn|100% cọc
Thép neo|Đo chiều dài thép lộ|Theo thiết kế, thép không gãy, không cắt cụt|100% cọc`,'Biên bản nghiệm thu đầu cọc, ảnh từng nhóm cọc');
Q_('bm6 bm7 bm9 bm11 bm20 bm21','Thước dây có quả dọi, phễu đo nhớt, cân tỷ trọng, bộ rây cát, giấy pH',`
!Bentonite trước khi khoan|Lấy mẫu, đo tỷ trọng, độ nhớt, cát, pH|Khối lượng riêng 1,05 đến 1,15; nhớt 18 đến 45 giây; cát dưới 6%; pH 7 đến 9. Polyme theo hãng|Mỗi mẻ trộn và mỗi cọc|n
!Dung dịch trước khi đổ bê tông|Lấy mẫu cách đáy khoảng 0,5 m|Thổi rửa lại nếu khối lượng riêng trên 1,25, cát trên 8% hoặc nhớt trên 28 giây|Mỗi cọc|n
!Cặn lắng đáy|Thả dọi trước và sau thổi rửa|Cọc chống không quá 5 cm; cọc ma sát kết hợp chống không quá 10 cm|Mỗi cọc, đo ngay trước khi đổ|n
Chiều sâu hố|Thước dây có dọi, ít nhất hai điểm|Sai số ±10 cm so với thiết kế|Mỗi cọc|n
Độ thẳng đứng|Đo cần khoan hoặc siêu âm thành hố|Theo cột “Cho phép” của checklist|Mỗi cọc; siêu âm theo chỉ định`,'Nhật ký khoan, phiếu thử dung dịch, mặt cắt địa chất thực tế');
Q_('bm8 bm10 bm22 bm23 bm37','Thước thép, thước cặp, máy thuỷ bình',`
!Kích thước lồng thép|Đo trước khi hạ, tại ba mặt cắt|Cốt chủ ±10 mm, cốt đai ±20 mm, đường kính lồng ±10 mm, chiều dài ±50 mm|100% lồng|n
!Mối nối lồng|Đếm mối buộc, đo chiều dài nối, đo mối hàn|Theo thiết kế, không tuột khi nhấc|100% mối nối
Ống siêu âm|Đếm ống, đổ nước thử kín, thả dưỡng|2 ống cho cọc 60 cm, 3 ống cho 60 đến 100 cm, 4 ống khi lớn hơn; thông suốt|100% cọc có đặt ống|n
Cao độ lồng|Bắn cốt đầu lồng trước và sau khi đổ|Không trồi, không tụt quá mức thiết kế cho phép|Mỗi cọc`,'Biên bản nghiệm thu lồng thép, ảnh con kê và mối nối');
Q_('bm12 bm24 bm27 bm29 bm39 bm40','Côn đo sụt, khuôn mẫu, thước dây dọi, máy siêu âm',`
!Độ sụt|Côn Abrams, từng xe|18 đến 20 cm, hoặc theo cấp phối được duyệt|Mỗi xe|n
!Ống đổ ngập trong bê tông|Đo mặt bê tông bằng dọi, trừ chiều dài ống|Tối thiểu 1,5 m. File checklist yêu cầu chặt hơn thì theo file|Sau mỗi xe|n
Khối lượng bê tông|So thực tế với lý thuyết theo từng cao độ|Vượt không quá 20%. File checklist dùng mức 10%|Mỗi cọc|n
!Cường độ|3 tổ mẫu mỗi cọc: đầu, giữa, mũi|Đạt mác thiết kế|Mỗi tổ 3 viên|n
!Độ toàn khối|Siêu âm qua ống đặt sẵn, PIT, khoan lõi khi nghi ngờ|Không có khuyết tật ảnh hưởng chịu lực theo kết luận của đơn vị thử và thiết kế|Siêu âm 10 đến 25%, PIT 50%, khoan lõi 1 đến 2% số cọc|n
!Sức chịu tải|Thử nén tĩnh|Đạt theo đề cương thiết kế|Mỗi loại đường kính ít nhất 1 cọc, tối đa 2% tổng số|n`,'Phiếu bê tông, biểu đồ đổ, báo cáo siêu âm, báo cáo thử tải');
Q_('bm13','Máy toàn đạc, máy thuỷ bình, nivô',`
!Tim và phương|Đo hai phương ở đầu kingpost|Theo cột “Cho phép” của checklist|100%
!Cao độ, độ đứng|Bắn cốt, đo đứng hai phương trước khi bê tông ninh kết|Theo cột “Cho phép”, giữ nguyên sau 24 giờ|100%`,'Biên bản hạ kingpost, bản vẽ hoàn công');
/* ---- đất ---- */
Q_('bm15 bm25 bm31 bm35 dao-dat','Máy thuỷ bình, thước, mốc quan trắc',`
!Đất đáy móng|So lớp đất lộ ra với báo cáo khảo sát, xuyên tay hoặc nén bàn khi thiết kế yêu cầu|Đúng lớp đất đặt móng, không nhão, không lẫn đất lấp|Mỗi hố móng; móng bè theo lưới
!Cao độ, kích thước đáy|Bắn cốt bốn góc và tâm|Theo biện pháp được duyệt, không đào quá cốt rồi lấp bù bằng đất|Mỗi hố, 5 điểm
!Ổn định vách|Quan trắc chuyển vị, xem vết nứt mép hố|Chuyển vị trong ngưỡng của thiết kế, không tăng nhanh|Hằng ngày, sau mỗi trận mưa
Nhà bên cạnh|Đo mốc lún và mốc nứt|Trong ngưỡng báo động đã thống nhất|Hằng ngày khi đào`,'Biên bản nghiệm thu đáy móng, sổ quan trắc, ảnh');
Q_('bm19 nen','Dao vòng hoặc phễu rót cát, thước, máy thuỷ bình',`
!Độ chặt K|Dao vòng cho đất dính, rót cát cho đất rời, so với đầm nén tiêu chuẩn trong phòng|K không nhỏ hơn thiết kế|Mỗi lớp đầm. Số điểm theo thiết kế; Gợi ý: ít nhất 3 điểm mỗi lớp
Chiều dày lớp|Đo trước khi đầm bằng cọc mốc|Không dày hơn lớp đã đầm thử|Mỗi lớp
Độ ẩm|Nắm đất trong tay, sấy mẫu khi nghi ngờ|Gần độ ẩm tốt nhất của phép thử đầm nén|Mỗi ca
Cao độ hoàn thiện|Bắn cốt theo lưới|Theo thiết kế|Gợi ý: lưới 5 m`,'Phiếu thử độ chặt từng lớp, sơ đồ điểm thử');
/* ---- thép, ván khuôn, bê tông ---- */
Q_('bm16 bm42 bm46 bm26 bm30 bm32 bm33 bm41 cot-thep mong','Thước thép, thước cặp, phấn đánh dấu',`
!Đường kính, số thanh|Đếm và đo bằng thước cặp, so bản vẽ|Đúng 100%, không thay đổi khi chưa có văn bản|100% cột, dầm; sàn mỗi ô
!Khoảng cách thép chủ|Đo 10 khoảng liên tiếp rồi chia trung bình, xem cả khoảng lớn nhất|Cột, dầm ±10 mm; sàn, tường, móng ±20 mm|Mỗi cấu kiện; sàn 3 chỗ mỗi ô|a
Vị trí cốt đai|Đo khoảng cách đai ở gối và giữa nhịp|±10 mm|Hai đầu và giữa mỗi dầm, cột|a
!Lớp bảo vệ|Đo từ thép ngoài cùng tới ván khuôn|Lệch không quá 3 mm khi lớp bảo vệ dưới 15 mm, 5 mm khi dày hơn; con kê cách nhau không quá 1 m|Gợi ý: 5 điểm mỗi cấu kiện|a
!Chiều dài nối, neo|Đo từng mối, xem tỷ lệ nối trên một mặt cắt|Theo thiết kế|100% mối nối thép chủ
!Mẫu thép|Kéo, uốn tại phòng thí nghiệm|Đạt tiêu chuẩn sản phẩm|Theo lô và kế hoạch thí nghiệm`,'Chứng chỉ thép, phiếu kéo uốn, biên bản nghiệm thu trước khi đổ');
Q_('bm17 bm43 bm45 bm38 cop-pha bm26 bm30 bm32 bm41','Thước 2 m, dọi hoặc laser, máy thuỷ bình, đèn pin',`
!Tim, trục|Đo từ mực gửi|Móng 15 mm, tường và cột 8 mm, dầm 10 mm|Mỗi cấu kiện|a
!Độ thẳng đứng|Dọi hoặc laser hai phương|5 mm trên 1 m; toàn cao: tường, cột dưới 5 m 10 mm, trên 5 m 15 mm, móng 20 mm, dầm 5 mm|100% cột; tường mỗi 3 m|a
Gồ ghề giữa các tấm|Áp thước, đo gờ|Không quá 3 mm|Gợi ý: 3 chỗ mỗi mảng|a
!Cây chống|Đo khoảng cách, xem chân kê và giằng|Lệch không quá 25 mm trên 1 m, 75 mm trên cả khẩu độ; không cây nào hẫng chân|Đi hết hệ chống|a
Kín khít, sạch|Soi đèn, tưới nước|Không lọt sáng, không còn rác|Toàn bộ|a`,'Biên bản nghiệm thu ván khuôn, bản tính hệ chống');
Q_('bm18 bm44 bm47 bm26 bm30 bm32 bm33 bm41 be-tong be-tong-tran','Côn đo sụt, khuôn 150 mm, thước 2 m, máy thuỷ bình, súng bật nảy',`
!Độ sụt|Côn Abrams tại chỗ đổ|Theo cấp phối được duyệt|Xe đầu tiên và mỗi xe khi nghi ngờ; Gợi ý: đo mọi xe|a
!Mẫu nén|Tổ 3 viên 150 mm lấy cùng lúc, cùng chỗ|Trung bình mỗi tổ không nhỏ hơn mác thiết kế, không viên nào dưới 85%|Cột, dầm, sàn 1 tổ mỗi 20 m³; móng lớn 1 tổ mỗi 100 m³; nền 1 tổ mỗi 200 m³|a
!Thẳng đứng sau tháo|Dọi, laser|5 mm trên 1 m; khung cột 10 mm, tường và cột liền sàn 15 mm, móng 20 mm trên toàn cao|100% cột, vách|a
Mặt phẳng ngang|Máy thuỷ bình, thước|5 mm trên 1 m; toàn mặt 20 mm|Lưới 3 đến 5 m|a
!Tiết diện|Đo cạnh sau tháo|±8 mm|Mỗi cấu kiện|a
!Bề mặt|Xem và gõ, vẽ lại vị trí rỗ, nứt|Không hở thép, không rỗ sâu, không nứt vượt mức thiết kế|100% bề mặt trước khi trát|a
Kiểm tra nhanh cường độ|Súng bật nảy, siêu âm|Chỉ để so các vùng với nhau, không thay mẫu nén|Khi nghi ngờ`,'Phiếu xe, phiếu nén 7 và 28 ngày, bản vẽ hoàn công, ảnh bề mặt');
Q_('bm36','Thước, máy thuỷ bình',`
!Nền trước khi đổ|Xem và bắn cốt đáy|Sạch, khô, đúng cao độ, đã nghiệm thu đất đáy|Toàn bộ
Chiều dày|Đo theo cọc mốc|Không mỏng hơn thiết kế|Lưới 3 m
Độ phẳng|Thước 2 m|Đủ phẳng để kê thép, bật mực rõ|Mỗi 5 m dài`,'Biên bản nghiệm thu đáy, ảnh');
Q_('thao-cop-pha','Phiếu nén mẫu, thước, máy thuỷ bình',`
!Cường độ khi tháo đáy|Nén mẫu dưỡng cạnh cấu kiện|Nhịp dưới 2 m 50%, từ 2 đến 8 m 70%, trên 8 m 90% cường độ thiết kế, khi chưa chất tải|Mỗi đợt đổ|a
!Độ võng|Bắn cốt đáy dầm giữa nhịp trước và sau tháo|Trong giới hạn thiết kế, không tăng theo thời gian|Dầm, sàn nhịp lớn
Khuyết tật|Đi hết bề mặt trong ngày tháo|Có danh sách rỗ, nứt kèm ảnh, chưa bị trát che|100%`,'Phiếu nén trước khi tháo, văn bản cho tháo');
Q_('thep-kc bm61 bm62 mai','Máy toàn đạc, cờ lê lực, thước đo hàn, máy đo chiều dày sơn',`
!Độ thẳng đứng cột|Toàn đạc hai phương|H/600 hoặc 5 mm, tối đa 25 mm|100% cột|c
Cao độ dầm|Đo hai đầu|5 mm mỗi đầu|100% dầm chính|c
!Mối hàn|Xem 100%, sau đó siêu âm hoặc thẩm thấu theo chỉ định|Không nứt, không rỗ, đủ chiều cao|Tỷ lệ kiểm không phá huỷ do thiết kế quy định
!Lực siết bu lông|Cờ lê lực có kiểm định|Đạt lực thiết kế, khe hở bản ghép không quá 2 mm|Gợi ý: 10% mỗi cụm, ít nhất 1 bu lông|c
Chiều dày sơn|Máy đo từ tính|Trung bình không nhỏ hơn thiết kế, không điểm nào dưới 80%|Gợi ý: 5 điểm mỗi cấu kiện
!Mái kín nước|Phun nước hoặc đổ nước máng, xem mặt dưới|Không có giọt, không ẩm|Toàn bộ úp nóc, máng, chỗ giáp tường`,'Chứng chỉ thép, bu lông, que hàn, báo cáo kiểm mối hàn');
/* ---- xây, trát, láng ---- */
Q_('bm48 bm49 xay','Thước 2 m, dọi, dây căng, ke, thước cuộn',`
!Độ thẳng đứng|Dọi hoặc laser, đọc ở chân, giữa, đỉnh|Không quá 10 mm mỗi tầng|Gợi ý: mỗi mảng tường 2 chỗ|x
Độ phẳng|Thước 2 m đặt đứng, ngang, chéo|Mặt sẽ trát không quá 5 mm|Mỗi mảng 3 lần đặt thước|x
Mạch vữa|Đo 5 hàng liên tiếp rồi chia|Mạch ngang 8 đến 15 mm, trung bình 12; mạch đứng trung bình 10; so le ít nhất 50 mm|Mỗi mảng 1 chỗ|x
Độ no vữa|Gỡ thử một viên khi vữa còn ướt|Vữa phủ kín, mạch lõm không quá 15 mm|Mỗi tổ, mỗi ngày|x
!Râu, giằng, lanh tô|Đếm, đo chiều dài gối|Theo thiết kế và checklist|100% cửa, 100% chỗ giáp cột
!Vị trí cửa|Đo từ mực cốt hoàn thiện|Đúng rộng, cao, cốt bệ theo bản vẽ cửa|100% ô cửa
Cường độ vữa|Lấy mẫu tại chỗ trộn|Đạt mác thiết kế|Theo kế hoạch thí nghiệm|x`,'Phiếu gạch, phiếu vữa, ảnh râu thép');
Q_('bm50 trat','Thước 2 m, nivô, ke vuông, búa gõ, đèn rọi',`
!Độ bám dính|Gõ nhẹ khắp mặt, nghe tiếng rỗng|Không bộp. Chỗ bộp phải phá ra trát lại|100% trần, chỗ giáp bê tông; tường theo ô 1 m|t
!Độ phẳng|Thước 2 m|Trát thường: không quá 3 chỗ lồi lõm, sâu dưới 5 mm. Trát chất lượng cao: không quá 2 chỗ, dưới 3 mm|Mỗi mảng 3 lần đặt thước|t
Độ thẳng đứng|Dọi, laser|Trát chất lượng cao: dưới 2 mm trên 1 m và 10 mm suốt chiều cao|Mỗi mảng 2 chỗ|t
Góc vuông|Ke 300 mm|Hở không quá 4 mm trên 300 mm|Góc đặt tủ, góc ốp gạch: 100%|c
Chiều dày|Đo tại mốc hoặc khoan nhỏ|Lệch không quá 3 mm so với thiết kế|Mỗi phòng 1 chỗ|t
Vết nứt|Xem sau khi khô, làm ướt mặt để dễ thấy|Không có nứt chân chim, không nứt giáp hai vật liệu|100%|t`,'Phiếu vữa, biên bản vật liệu, ảnh lưới giáp mí');
Q_('bm52 can-nen','Thước 3 m, máy thuỷ bình, bi thép 10 mm, búa gỗ',`
!Độ đặc chắc|Gõ thanh gỗ theo ô 1 m|Tiếng đều, không bộp|100% diện tích|l
!Độ phẳng|Thước 3 m|Khe hở không quá 3 mm|Mỗi phòng 3 lần đặt thước|l
Cao độ|Bắn cốt lưới|±1 cm|Lưới 3 m, và ở mọi cửa|l
!Độ dốc|Đổ nước hoặc thả bi thép|Lệch không quá 0,3%, nước về phễu|100% khu ướt|l`,'Biên bản nghiệm thu nền trước khi lát');
/* ---- chống thấm ---- */
Q_('bm51 chong-tham chong-tham-mai ngam-nuoc','Bút đánh dấu mực nước, thước, máy đo ẩm, cân vật liệu',`
!Ngâm nước|Bịt phễu, ngâm, đánh dấu mực, trừ bay hơi bằng một chậu đối chứng|Mặt dưới khô, mực không tụt bất thường|Ít nhất 24 giờ, 100% khu ướt|c
!Ngâm lại sau hoàn thiện|Như trên, sau khi lát|Không thấm|Gợi ý: 100% nhà ở; CONQUAS lấy ít nhất 30% số phòng tắm nhà ở|c
Định mức vật liệu|Cân lượng đã dùng chia diện tích|Không thấp hơn định mức của hãng|Mỗi phòng hoặc mỗi khu
!Chỗ yếu|Xem cổ ống, góc, chân tường, phễu|Có xử lý riêng, màng vén lên đủ cao theo chi tiết|100% cổ ống`,'Biên bản ngâm nước có giờ đầu và cuối, ảnh mực nước, bảo hành');
/* ---- ốp lát ---- */
Q_('bm53 bm54 op-lat','Thước 1,2 m, 2 m, 3 m, thước lá, búa gõ, ke',`
!Độ phẳng|Thước đặt hai phương và chéo|Lát: hở không quá 3 mm dưới thước 3 m. Mức cao hơn để so: 3 mm trên 1,2 m|Mỗi phòng 3 lần đặt thước|l
!Gờ mép|Đặt thước thẳng ngang mạch, đo bằng thước lá|Không quá 0,5 mm|Gợi ý: 10 mạch mỗi phòng, ưu tiên lối đi|l
!Bám dính|Gõ từng viên, bốn góc và giữa|Không bộp ở góc, mép; không bộp khi ốp tường|100% tường, sàn khu ướt|l
Độ phủ vữa|Gỡ thử một viên ngay sau khi lát|80% khu khô, 95% khu ướt và ngoài trời|Mỗi tổ, mỗi ngày 1 viên|g
Độ dốc|Đổ nước hoặc thả bi thép|Lệch không quá 0,3%, không đọng|100% khu ướt|l
Mạch|Đo bề rộng, căng dây 3 m|Đều, thẳng, đúng bản vẽ chia gạch|Mỗi phòng 1 hàng, 1 cột
Màu, vân|Đứng cách 1,5 m dưới ánh sáng ngày|Không thấy viên lạc màu|100%|l`,'Mẫu gạch đã ký, bản chia gạch, biên bản nền');
Q_('bm55 bm56 da','Thước 2 m, thước lá, cờ lê lực, máy thử kéo neo',`
!Độ phẳng, gờ mép|Thước 2 m và thước lá|Theo cột “Cho phép” của checklist. Đá mài bóng nên giữ gờ mép 0,5 mm|Mỗi phòng 3 chỗ; mặt dựng mỗi 10 m²|l
!Neo đá treo|Kéo thử bu lông nở tại nền thật|Đạt lực thiết kế, không tuột|Số neo do thiết kế quy định; Gợi ý: ít nhất 3 neo mỗi loại nền
!Pát, chốt|Xem trước khi treo viên sau|Đủ số lượng, chốt vào lỗ, inox đúng mác|100% viên
Vân, màu|Trải khô, chụp ảnh, đánh số viên|Theo bảng phối vân đã duyệt|100% trước khi lắp
Bám dính đá lát|Gõ từng viên|Không bộp ở góc và mép|100%|l`,'Mẫu đá đã ký, biên bản kéo neo, bản đánh số viên');
/* ---- bả sơn, trần, cửa ---- */
Q_('bm57 bm58 son','Máy đo ẩm, thước 1,2 m, đèn rọi, băng keo, dao rạch',`
!Độ ẩm tường|Máy đo ẩm trước bả và trước sơn|Dưới 16%|Mỗi mảng 3 điểm, thêm chân tường và quanh cửa|s
!Độ phẳng|Thước 1,2 m và rọi đèn sát tường|Không quá 3 mm trên 1,2 m; không thấy sóng dưới đèn thật|Mỗi mảng 2 lần|c
Bám dính|Rạch ô nhỏ, dán băng keo rồi giật|Sơn không tróc theo băng|Gợi ý: mỗi tầng 2 chỗ khuất
Màu, độ phủ|So với mẫu đã ký, cách 1,5 m|Đều, không vết lăn, không loang|100%
Số lớp|Chụp ảnh từng lớp, đếm thùng đã dùng|Đủ lớp lót và phủ, khối lượng khớp định mức|Mỗi tầng`,'Mẫu sơn đã ký, phiếu lô sơn, ảnh từng lớp');
Q_('bm59 tran','Laser, thước 2 m, đèn rọi',`
!Khung và ty|Đo khoảng cách, kéo thử tay, xem tắc kê|Theo checklist, không rung|100% trước khi đóng tấm
!Phần che khuất|Đi cùng cơ điện: thử áp, thử thoát, bịt lỗ chống cháy|Đủ biên bản mới được đóng tấm|100% khoang trần
Cao độ|Laser theo lưới|Theo bản vẽ, mép tường thẳng|Lưới 2 đến 3 m
Độ phẳng, mối nối|Thước 2 m và rọi đèn|Nhẵn, không gợn, không thấy mối nối|100%|c`,'Biên bản cơ điện trên trần, ảnh khung');
Q_('bm63 bm64 bm65 cua','Laser, thước lá, súng phun nước, ke',`
!Kín nước cửa ngoài|Phun nước cửa đã hoàn thiện, xem mặt trong|Không thấm. CONQUAS phun 10 phút, 1 lít mỗi phút trên mỗi mét khe, áp gió 240 Pa|Gợi ý: mỗi loại cửa 1 bộ mẫu trước, sau đó ít nhất 25%|c
!Độ đứng, vuông khung|Laser, so hai đường chéo|Theo cột “Cho phép” của checklist|100% khung trước khi chèn
Khe cánh và khung|Thước lá ở ba cạnh|Đều, không quá 5 mm|100% cửa|c
!Vận hành|Đóng mở 10 lần, thả ở nhiều góc|Êm, khoá ăn, cánh không tự chạy|100% cửa
!Cửa chống cháy|Thử tự đóng từ góc nhỏ và góc lớn, xem tem|Tự sập khoá, phụ kiện đúng bộ chứng nhận|100%
Kính|Xem dấu trên kính, đo chiều dày|Đúng loại, đúng chiều dày thiết kế|100% kính an toàn`,'Chứng chỉ kính, chứng nhận cửa chống cháy, biên bản thử nước');
Q_('bm66 lan-can','Thước, lực kế kéo, laser',`
!Chiều cao|Đo từ mặt sàn hoàn thiện, cả ở cầu thang|Không thấp hơn thiết kế và quy chuẩn áp dụng|Mỗi nhịp
!Chắc chắn|Kéo ngang tay vịn bằng lực kế theo tải thiết kế|Không lung lay, không để lại chuyển vị|Mỗi loại 1 mẫu, đẩy tay 100%
!Khe hở|Đưa quả cầu hoặc dưỡng theo quy chuẩn|Không lọt|Mỗi nhịp`,'Bản tính lan can, chứng chỉ kính, ảnh chân trụ');
Q_('bm60 san-go','Máy đo ẩm, thước 2 m, thước lá',`
!Độ ẩm nền|Máy đo ẩm, hoặc dán tấm ni lông 24 giờ|Trong mức của hãng sàn, không đọng nước dưới tấm|Mỗi phòng 3 điểm
!Rung, kêu|Đi hết sàn|Không rung, không kêu|100%|l
Độ phẳng|Thước 2 m trước và sau khi lát|Theo hãng sàn và checklist|Mỗi phòng 3 lần
Khe chu vi|Tháo thử một đoạn len|Đủ khe theo hãng, không bị chèn|Mỗi phòng 1 chỗ`,'Phiếu đo ẩm, hướng dẫn của hãng');
Q_('go','Thước, laser, ke, tải thử',`
!Kích thước, vị trí|Đo so với bản vẽ gia công đã duyệt|Vừa khít, thiết bị lắp lọt|100%
Khe cánh|Thước lá, nhìn thẳng|Đều, thẳng hàng|100%
!Tải trọng tủ treo|Chất tải theo thiết kế, xem liên kết|Không xệ, liên kết vào nền chắc|Mỗi loại 1 tủ
Vân, màu, cạnh|So mẫu đã ký, sờ mép|Vân đúng hướng, cạnh kín, không sứt|100%`,'Mẫu gỗ, bản vẽ gia công có chữ ký');
Q_('khe-keo','Thước lá, dao cắt mẫu',`
!Bám dính keo|Cắt một đoạn, kéo bằng tay|Keo giãn hoặc rách trong keo, không bong khỏi mép|Gợi ý: mỗi 300 m khe hoặc mỗi loại nền 1 chỗ
Kích thước khe|Đo rộng và sâu trước khi bơm|Theo thiết kế và hãng keo|Mỗi tuyến 3 chỗ
Liền mạch|Ấn, soi dọc khe|Không bọt, không hở mép|100%`,'Phiếu keo, kết quả thử bám dính');
/* ---- cơ điện ---- */
Q_('dien-am','Dây mồi, thước, laser, máy ảnh',`
!Thông ống|Luồn dây mồi từng tuyến|Kéo nhẹ, không kẹt|100% tuyến trước khi trát, đổ
!Vị trí đế|Laser cao độ, so bản vẽ nội thất|Đúng cao độ, thẳng hàng khi đứng cạnh nhau|100% đế
Ảnh hoàn công|Chụp thẳng mảng tường có thước|Đọc được khoảng cách tới góc và sàn|100% mảng tường có ống`,'Bản vẽ hoàn công tuyến, ảnh trước khi che');
Q_('dien-day chong-set thang-may','Đồng hồ đo cách điện, đồng hồ thử chống giật, đo điện trở đất, camera nhiệt',`
!Cách điện|Đo 500 V một chiều giữa các dây và với đất, đã tháo thiết bị|Không dưới 1 MΩ với mạch 230/400 V|100% mạch trước khi đóng điện|i
!Liên tục dây bảo vệ|Đo từ thanh tiếp địa tới từng ổ, vỏ thiết bị|Thông, điện trở thấp và đều giữa các ổ|100% ổ cắm, vỏ kim loại|i
!Chống dòng rò|Đồng hồ thử tạo dòng rò, đọc thời gian nhảy|Trong thời gian của nhà sản xuất và tiêu chuẩn áp dụng|100% thiết bị chống giật
!Điện trở nối đất|Đo ba cực, trước khi nối với hệ|Không lớn hơn trị số thiết kế|Mỗi hệ nối đất, đo lại mùa khô
Phát nóng|Chạy tải ít nhất 1 giờ, soi đầu cốt|Không điểm nào nóng hơn hẳn các pha còn lại|100% tủ điện`,'Biên bản đo, sơ đồ tủ hoàn công, giấy kiểm định thang máy');
Q_('dien-nhe','Máy thử cáp, máy đo sóng',`
!Thông cáp|Máy thử hai đầu|Đủ 8 sợi, đúng thứ tự, đạt cấp cáp thiết kế|100% đầu ra
Phủ sóng|Đi từng phòng đo mức tín hiệu|Đạt mức thống nhất với chủ nhà|Mỗi phòng 1 điểm
Camera|Xem ban ngày và ban đêm|Rõ, đúng vùng, có ghi hình|100%`,'Bảng nhãn cáp, kết quả thử, mật khẩu bàn giao');
Q_('nuoc-cap','Bơm thử áp, đồng hồ áp có kiểm định',`
!Thử áp|Nạp đầy, xả hết khí, bơm lên áp thử|Áp làm việc cộng 5 bar, không quá 10 bar; giữ 10 phút, tụt không quá 0,5 bar|100% tuyến, trước khi che|w
Vị trí đầu chờ|Đo từ cốt hoàn thiện|Lệch không quá 20 mm|100% đầu chờ|w
Ống đứng lộ|Dọi|Không quá 2 mm trên 1 m|Mỗi tầng|w
!Lưu lượng cùng lúc|Mở các vòi xa nhất đồng thời|Dòng đều, nóng lạnh ổn định|Tầng cao nhất
Súc rửa|Xả đến khi nước trong|Không cặn, không mùi|Toàn hệ trước khi lắp vòi`,'Biên bản thử áp có ảnh đồng hồ, bản vẽ hoàn công');
Q_('nuoc-thoat','Bi, bóng bịt ống, nivô, camera ống',`
!Thử kín|Bịt đầu dưới, đổ đầy nước|Giữ 10 phút, mực không tụt, mối nối khô|100% tuyến trước khi che|w
!Ống thoát mưa|Đổ nước tới mép phễu|Giữ 10 phút, không rò|100% ống đứng|w
!Độ dốc|Nivô đặt trên ống|Theo checklist, không đoạn nào ngược|Mỗi đoạn giữa hai giá đỡ
Thông suốt|Xả mạnh nhiều thiết bị cùng lúc, thả bi hoặc soi camera|Không ục khí, không tụt nước bẫy|Mỗi trục đứng`,'Biên bản thử kín, bản vẽ hoàn công tuyến ngầm');
Q_('dhkk','Đồng hồ áp, đồng hồ chân không, nhiệt kế, máy đo gió',`
!Kín ống môi chất|Nạp nitơ khô tới áp thử của hãng, đọc đầu và cuối, hiệu chỉnh nhiệt độ|Không tụt áp|100% tuyến; thời gian theo hãng, thường 24 giờ
!Hút chân không|Đồng hồ chân không, khoá van chờ|Giữ được mức chân không của hãng|100% tuyến
!Thoát nước ngưng|Đổ nước vào khay, xem đầu ra|Chảy hết, không rỉ|100% dàn lạnh
Lưu lượng gió|Đo tại miệng gió|Theo thiết kế, cân bằng giữa các phòng|100% miệng gió
Hiệu quả lạnh|Đo gió ra và gió hồi sau 30 phút chạy|Đạt nhiệt độ phòng thiết kế|100% máy`,'Biên bản thử áp, hút chân không, bảng cân gió');
Q_('thiet-bi','Khăn khô, giấy màu, thước, máy đo sáng',`
!Rò nước|Xả nhiều lần, lau khô, xem lại sau 1 giờ|Khô hoàn toàn|100% thiết bị|w
Độ cao lắp|Đo từ sàn hoàn thiện|Theo thiết kế, lệch không quá 20 mm|100%|w
Chắc chắn|Lắc tay, ngồi thử|Không xê dịch|100%
Ánh sáng|Đo độ rọi tại mặt làm việc ban đêm|Theo thiết kế chiếu sáng, đồng màu|Mỗi phòng 3 điểm`,'Phiếu bảo hành, bảng kiểm từng thiết bị');
Q_('pccc','Bình khói thử, đồng hồ áp, đồng hồ bấm giờ',`
!Báo cháy|Thử từng đầu báo, nút ấn, xem đúng địa chỉ|Chuông, đèn, trung tâm báo đúng vùng|100% đầu báo
!Chữa cháy bằng nước|Chạy bơm chính, bơm dự phòng, đo áp ở điểm bất lợi nhất|Đạt lưu lượng, áp theo hồ sơ phòng cháy|Mỗi hệ
!Thoát nạn|Đi hết lối ra khi tắt điện|Đèn sáng đủ thời gian thiết kế, cửa mở được từ trong|100% lối thoát
!Liên động|Kích một đầu báo, xem quạt, thang máy, cửa|Đúng kịch bản được duyệt|Mỗi kịch bản
!Bịt lỗ xuyên|Đi theo danh sách lỗ có số|Đúng hệ vật liệu, đủ hai mặt|100% lỗ`,'Biên bản thử liên động, chứng nhận kiểm định thiết bị');
Q_('canh-quan','Thước, ống nhòm mực, đồng hồ bấm giờ',`
!Thoát nước mặt|Xem sau mưa hoặc xả nước|Không vũng sau 1 giờ, nước chảy ra xa nhà|Toàn sân
Cây|Đo đường kính thân, chiều cao, xem bầu|Đúng loại, đúng cỡ, không sâu bệnh|100% cây lớn; cây bụi theo ô mẫu
Độ phẳng mặt lát|Thước 3 m|Đá không mài 3 mm, chênh mép không quá 3 mm|Mỗi 50 m² 1 chỗ|l
Tưới|Chạy từng vùng|Phủ đều, không phun lên tường|100% vùng`,'Danh mục cây, bảo hành cây, sơ đồ tưới');
/* ---- kết thúc ---- */
Q_('chay-thu','Đồng hồ điện, áp kế, nhiệt kế',`
!Chạy đồng thời|Bật toàn bộ tải như khi ở thật|Không nhảy, không rò, không ồn bất thường|Gợi ý: 24 đến 72 giờ liên tục
!Mất điện|Cắt nguồn tổng rồi đóng lại|Hệ thống tự trở lại, đèn sự cố sáng|1 lần
Nước mưa|Xem sau mưa lớn hoặc phun nước|Mái, cửa, ban công khô phía trong|100% cửa ngoài`,'Biên bản chạy thử, danh sách tồn tại');
Q_('nghiem-thu ban-giao','Danh sách phòng, đèn rọi, thước, giấy dán đánh dấu',`
!Rà từng phòng|Cùng một thứ tự: trần, tường, cửa, sàn, thiết bị; cách mặt 1,5 m rồi rọi đèn|Lỗi được ghi, có ảnh, người sửa, hạn|100% phòng
!Hồ sơ nghiệm thu|Đối chiếu danh mục với bản lưu|Đủ biên bản công việc, thí nghiệm, bản vẽ hoàn công|Toàn bộ|q
!Lỗi còn lại|Phân loại: chịu lực, công năng, thẩm mỹ|Không còn lỗi ảnh hưởng chịu lực, tuổi thọ, công năng|Toàn bộ|q
Tỷ lệ sửa đạt ngay lần đầu|Số lỗi đóng ở lần kiểm lại đầu chia tổng số|Gợi ý: từ 90%. Thấp hơn thì họp với tổ đội|Mỗi đợt`,'Danh sách lỗi đã đóng, biên bản nghiệm thu, hồ sơ hoàn công');
Q_('bao-hanh','Máy đo ẩm, thước đo nứt, ảnh lúc bàn giao',`
!Thấm|Đo ẩm trần dưới khu ướt, quanh cửa|Không cao hơn vùng khô bên cạnh|Sau mùa mưa đầu
!Nứt|So ảnh cũ, đo lại bề rộng|Không có nứt mới ở kết cấu, nứt cũ không rộng thêm|6 và 12 tháng
Vận hành|Mở thử cửa, vòi, máy|Như lúc bàn giao|Mỗi lần thăm`,'Biên bản thăm, ảnh so sánh');

/* ---- ghép với hạng mục ---- */
const dgOf=i=>{const L=libsOf(i),own=String(i||'').split('+'),D=DGL.filter(g=>g.l.some(x=>own.includes(x))),E1=D.length?D:DGL.filter(g=>g.l.some(x=>L.includes(x)));return E1};
const dgRows=i=>[...new Map(dgOf(i).flatMap(g=>g.r).map(r=>[r.k,r])).values()];
const dgText=l=>l._q??=strip(dgOf(l.id).flatMap(g=>[g.dc,...g.r.map(r=>[r.t,r.how,r.c].join(' '))]).join(' '));
/* kết luận: mục quyết định không đạt thì hạng mục không đạt; mục khác không đạt thì đạt có điều kiện */
function verdict(t){const L=items(t),Q=dgRows(t.lib),all=[...L,...Q],bad=all.filter(r=>st(t,r)==='ng'),key=bad.filter(r=>r.hold),left=L.filter(r=>!st(t,r)).length,ql=Q.filter(r=>!st(t,r)).length,open=S.notes.filter(n=>n.task===t.id&&isOpen(n)&&['fix','danger'].includes(n.kind)).length,ok=all.filter(r=>st(t,r)==='ok').length,done=all.filter(r=>st(t,r)).length,o={ok,bad:bad.length,left,ql,q:Q.length,open,rate:ok+bad.length?Math.round(ok/(ok+bad.length)*100):0};
 if(!done&&!open)return{...o,s:'Chưa đánh giá',c:'gy',w:'Đánh dấu checklist và ghi kết quả đo để có kết luận.'};
 if(key.length)return{...o,s:'Không đạt',c:'rd',w:`${key.length} mục quyết định không đạt: ${key.slice(0,2).map(r=>r.t.split('\n')[0].slice(0,70)).join('; ')}${key.length>2?'…':''}. Sửa và kiểm lại trước khi làm tiếp.`};
 if(left)return{...o,s:'Đang kiểm',c:'bl',w:`Còn ${left} mục checklist${ql?` và ${ql} phép kiểm`:''} chưa kiểm.${bad.length?` Có ${bad.length} mục không đạt.`:''}`};
 if(bad.length||open)return{...o,s:'Đạt có điều kiện',c:'yl',w:`${[bad.length&&bad.length+' mục phụ không đạt',open&&open+' ghi chú cần sửa chưa xong'].filter(Boolean).join(', ')}. Ghi hạn sửa rồi mới nghiệm thu.`};
 return ql?{...o,s:'Đạt checklist',c:'gr',w:`Còn ${ql} phép kiểm chưa ghi kết quả. Ghi nốt để đủ căn cứ nghiệm thu.`}:{...o,s:'Đạt',c:'gr',w:'Đủ checklist và kết quả đo. Có thể mời nghiệm thu.'}}
