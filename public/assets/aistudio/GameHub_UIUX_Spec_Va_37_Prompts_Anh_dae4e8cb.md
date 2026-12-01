# GAMEHUB CHIẾN BINH — UI/UX SPEC + BỘ PROMPT TẠO ẢNH

**Tình trạng:** Bản thiết kế và câu lệnh; **CHƯA tạo hình ảnh**.
**Phiên bản:** Concept v1.0 · 09/11/2026.
**Tên thương hiệu (dự kiến):** GAMEHUB CHIẾN BINH · Thư viện game học tập.
**Đối tượng:** Giáo viên, học sinh tiểu học lớp 1–5, phụ huynh; có khả năng mở rộng nhiều khối lớp và chương trình.

## A. Phạm vi UX và luồng sử dụng

1. **Học sinh chơi tự do:** Trang chủ → chọn lớp/môn/tìm kiếm → Thư viện → Chi tiết game → Chơi → Kết quả → Chơi lại/khám phá game khác. Không yêu cầu đăng nhập, không thu thập họ tên.
2. **Giáo viên quản lý nội dung:** Đăng nhập được phân quyền → Dashboard quản trị → tạo bộ câu hỏi/tải trò chơi → gắn phân loại → xem trước → kiểm duyệt → xuất bản → chia sẻ/giao bài. Luồng này là yêu cầu phiên bản sản xuất, chưa kết nối backend trong demo.
3. **Quản trị viên:** duyệt game, xuất bản/ẩn, kiểm tra tệp và quyền sử dụng, quản lý tag, lớp, môn, trò chơi, bộ câu hỏi, phiên bản nội dung.

**5 màn hình bắt buộc:**

### 01 — Trang chủ `/`
- **Desktop ≥1200 px:** Header cao khoảng 76 px gồm logo trái, điều hướng giữa/phải, nút tài khoản/giáo viên. Hero 2 cột: bên trái là tagline, tiêu đề 2 dòng, đoạn giới thiệu + CTA “Khám phá trò chơi” / “Góc giáo viên”; bên phải là mascot 3D. Tìm kiếm nổi trên/dưới hero. Sau đó chọn lớp 1–5, bộ môn 6 thẻ, Game nổi bật, Game mới, Bộ sưu tập theo chủ đề, Thử thách tuần, footer.
- **Tablet 768–1199 px:** thẻ môn 3 cột, game 3 cột; hero cân đối.
- **Mobile 360–767 px:** menu rút gọn, hero xếp cột; CTA rộng, khối lớp 5 nút nhỏ hoặc cuộn ngang; môn 2–3 cột; game 2 cột.
- **Tương tác:** tìm kiếm → thư viện với từ khóa giữ nguyên; chọn khối lớp/môn → áp bộ lọc tương ứng; game card → chi tiết.
- **Trạng thái:** ô tìm kiếm không có kết quả sẽ có nút “Xóa bộ lọc”; hero có text là HTML, không in vào ảnh nền.

### 02 — Thư viện game `/games`
- **Desktop:** tiêu đề & giới thiệu, tìm kiếm toàn thư viện, sort “Nổi bật / Mới nhất / A–Z / Dễ đến khó”, sidebar trái khoảng 240 px, danh sách 3 cột. Chip hiển thị lớp/môn/kỹ năng, số kết quả và phân trang/infinite scroll có kiểm soát.
- **Bộ lọc:** khối lớp, môn, chương trình (Cambridge / Global Success / SGK), chủ đề/bài, kỹ năng, dạng game, mức độ, cá nhân/đội, thời lượng. Không dồn tất cả filter lên trang chủ.
- **Mobile:** một nút “Bộ lọc” mở drawer dạng modal; các bộ lọc đã chọn thành chip có thể xóa; game card 2 cột.
- **Tương tác:** filter giữ trạng thái trong URL để chia sẻ; tìm kiếm hỗ trợ từ khóa có dấu và không dấu; card có “Xem game”, các trò yêu thích dành cho tài khoản đã đăng nhập.
- **Trạng thái:** loading skeleton; empty state kèm nút đặt lại; lỗi mạng kèm nút thử lại.

### 03 — Chi tiết game `/games/:slug`
- **Desktop:** breadcrumb → cột trái ảnh cover 16:9 và có thể thêm preview; cột phải tên game, tag, thời lượng, số câu, mục tiêu học tập, CTA nổi bật “Chơi ngay”; CTA phụ “Sao chép link”, “Yêu thích”. Dưới là luật chơi, kỹ năng/bài học, yêu cầu thiết bị, đề xuất game tương tự.
- **Mobile:** cover trên → tiêu đề/tag → CTA full-width → mô tả/hướng dẫn. Nút chơi luôn nhìn thấy gần đầu màn hình.
- **Tương tác:** chơi, chia sẻ, chọn chế độ dễ/khó nếu game hỗ trợ, tắt/bật âm thanh, và giáo viên có thể “Giao bài” trong giai đoạn 2.
- **Dữ liệu hiển thị:** không ghi số lượt chơi/đánh giá nếu backend chưa có số liệu tin cậy; “Môn/Khoá học/Bài/Kỹ năng/Loại game/Độ khó” lấy từ dữ liệu thực.

### 04 — Trang chơi game `/play/:id`
- **Desktop:** vùng chơi tập trung max-width khoảng 960 px; ít yếu tố gây phân tâm; thanh trên gồm Quay lại, Điểm, Tiến độ, Âm thanh, Toàn màn hình. Nội dung là template game tương ứng. Chữ to, 4 phương án dạng thẻ tối thiểu 48 px chiều cao.
- **Mobile:** phương án xếp một cột; giao diện chạm dễ dàng; không ép theo chiều ngang; không để nội dung quan trọng dưới các nút hệ thống.
- **Tương tác chuẩn:** Bắt đầu → câu hỏi → trả lời → phản hồi + lời giải thích → câu tiếp theo → kết quả → Chơi lại/Trở về. Mặc định không bắt buộc đồng hồ đếm ngược.
- **Trạng thái:** đúng, sai, hoàn thành, tạm dừng, mất mạng (nếu có backend), tải lỗi. Có lựa chọn giảm chuyển động, tắt âm thanh và không ghi dữ liệu người chơi tự do.

### 05 — Trang quản trị `/admin`
- **Desktop:** sidebar trái 220–240 px (Dashboard, Trò chơi, Bộ câu hỏi, Danh mục, Tài nguyên, Báo cáo, Cài đặt); trên là tiêu đề/trạng thái; KPI cards; danh sách game dạng bảng; bộ lọc trạng thái; nút “Thêm trò chơi”.
- **Mobile:** sidebar chuyển thành menu ngang cuộn hoặc drawer; bảng có cuộn ngang hoặc chuyển thành thẻ để không làm gãy cột.
- **Wizard thêm game trong bản sản xuất:** (1) Chọn nguồn: HTML URL / tải file được duyệt / mẫu game (2) Nhập metadata (3) Gắn bộ câu hỏi hoặc nội dung (4) Tải cover, thử trên desktop/mobile (5) Gửi duyệt/đăng. Các trạng thái: Bản nháp → Chờ duyệt → Đã xuất bản → Đã ẩn.
- **Quyền:** Admin/Editor được quản trị; giáo viên thường không thể xem/sửa dữ liệu của lớp người khác. Trong bản HTML demo không có bảo mật thật.
- **Quản lý phiên bản:** có game_id, question_bank_id, version; khi cập nhật câu hỏi phải giữ snapshot của lượt chơi/bài tập trước đó.

## B. Thiết kế thương hiệu & UI tokens

| Token | Giá trị | Dùng cho |
|---|---|---|
| Primary Blue | `#287BD6` | Điều hướng, CTA phụ, icon nền |
| Deep Blue | `#183B72` | Tiêu đề, tương phản, quản trị |
| Orange | `#FF983D` | CTA chính, năng lượng, điểm nhấn |
| Mint | `#2FBCA9` | Kết quả đúng, khoa học, tiến độ |
| Violet | `#8A72E9` | Trò chơi sáng tạo, STEM |
| Cream | `#FFF8EB` | Nền dịu, không gian học tập |
| Surface | `#FFFFFF` | Thẻ, hộp thoại |
| Page background | `#F5F8FF` | Nền trang |
| Text | `#213650` | Chữ chính |
| Secondary Text | `#6F8196` | Chữ phụ, metadata |
| Border | `#DDE7F2` | Đường viền nhẹ |

- **Typography:** headline dùng font tròn thân thiện (ví dụ Baloo 2, Nunito ExtraBold nếu có bản quyền/khả dụng), body dùng Nunito hoặc font sans hỗ trợ tiếng Việt. Kích thước: H1 desktop 40–46 px, mobile 30–34 px; H2 24–28; body 15–16; tối thiểu 12 px cho metadata ít quan trọng.
- **Layout:** nội dung tối đa 1200–1240 px; lưới 12 cột; khoảng cách 8/12/16/24/32; card radius 18–24 px; button radius 12–15 px; vùng chạm mục tiêu khoảng 44–48 px.
- **Chuyển động:** hiệu ứng nảy rất nhẹ khi hover/tap; ưu tiên `prefers-reduced-motion`; không tạo nhấp nháy mạnh.
- **Quy tắc ảnh:** mascot/icon có thể 3D bóng mềm; nền UI sáng, sạch; không dùng texture quá dày; không biến chữ nút thành hình vì cần đọc được, đổi ngôn ngữ và hỗ trợ trợ năng.

## C. Quy tắc hình ảnh dùng chung

- **Hai mascot thống nhất:** Bé trai tóc nâu ngắn hơi bồng, băng đô xanh có ngôi sao vàng, áo trắng phối xanh, áo choàng xanh nhỏ, ba lô; bé gái tóc nâu đuôi ngựa buộc nơ vàng cam, áo trắng phối cam, áo choàng cam, ba lô xanh ngọc. Mắt nâu to, nụ cười thân thiện, cơ thể nguyên vẹn, 5 ngón tay ở các tay nhìn thấy, không méo hình.
- **Phong cách:** 3D Cartoon mềm như mô hình đồ chơi cao cấp, bề mặt nhựa mờ mịn pha highlights bóng nhẹ, ánh sáng studio dịu, nét bo tròn, nhiều khối rõ, ít họa tiết nhỏ. Tuyệt đối tránh hình đáng sợ, vũ khí, bạo lực, hình người thực.
- **Palette cố định:** xanh dương `#287BD6`, xanh đậm `#183B72`, cam `#FF983D`, vàng `#FFC947`, xanh ngọc `#2FBCA9`, tím `#8A72E9`, trắng/kem.
- **Tệp gốc:** PNG có alpha cho mascot, logo biểu tượng, icon, vật phẩm, nút trang trí. Nền và banner là ảnh ngang/dọc có màu, có thể xuất PNG hoặc WebP; không giả lập nền trong suốt bằng họa tiết caro.
- **Chữ:** logo chữ có thể phải được vẽ bổ sung bằng HTML/SVG để đảm bảo dấu tiếng Việt; banner, nút bấm và card không đặt chữ trực tiếp trong ảnh AI. Chữ là thành phần giao diện web.
- **Chuẩn web:** tạo tài nguyên gốc ở kích thước lớn rồi tối ưu WebP/AVIF cho ảnh nền/thumbnails, giữ PNG alpha cho nhân vật/icon; thêm `alt`, lazy-load và kích thước cố định tránh layout shift.

## D. Danh mục asset và vị trí sử dụng

**Quy ước:** mỗi mã asset là một file riêng; bản AI tạo lần lượt từng file để kiểm duyệt, không gộp nhiều icon thành collage. Kích thước là mục tiêu xuất file cuối, có thể cần hậu kỳ resize.

| Mã | Asset | Kích thước mục tiêu | Nền | Ưu tiên | Vị trí |
|---|---|---:|---|---|---|
| L01 | Logo biểu tượng không chữ | 1024×1024 | Trong suốt | P0 | Favicon, app icon, header |
| L02 | Logo đầy đủ tên | 1600×1200 | Trong suốt | P0 | Branding, giới thiệu |
| M01 | Mascot bé trai | 1024×1536 | Trong suốt | P0 | Hero, game, empty state |
| M02 | Mascot bé gái | 1024×1536 | Trong suốt | P0 | Hero, hướng dẫn, kết quả |
| M03 | Cặp mascot chung | 1536×1024 | Trong suốt | P0 | Banner, quảng bá |
| M04 | Bé trai tư thế suy nghĩ | 1024×1536 | Trong suốt | P1 | Gợi ý, câu hỏi |
| M05 | Bé gái chúc mừng | 1024×1536 | Trong suốt | P1 | Kết quả, huy hiệu |
| BG01 | Nền hero desktop | 1920×800 | Có nền | P0 | Trang chủ |
| BG02 | Nền hero mobile | 1080×1350 | Có nền | P1 | Trang chủ mobile |
| B01 | Banner giáo viên | 1600×500 | Có nền | P1 | CTA giáo viên |
| B02 | Banner thử thách tuần | 1600×500 | Có nền | P1 | Trang chủ |
| B03 | Banner game mới | 1600×500 | Có nền | P1 | Trang chủ, thư viện |
| S01–S06 | Sáu icon môn học | 1024×1024 mỗi ảnh | Trong suốt | P0 | Chọn môn, bộ lọc |
| G01–G08 | Tám icon/thumbnail game | 1024×1024 mỗi ảnh | Trong suốt | P0 | Card game, chi tiết |
| U01–U07 | Bảy nút trang trí 3D | 900×320 mỗi ảnh | Trong suốt | P1 | CTA/panel, text bằng HTML |
| R01 | Sao phần thưởng | 1024×1024 | Trong suốt | P1 | Game và kết quả |
| R02 | Cúp chiến thắng | 1024×1024 | Trong suốt | P1 | Hoàn thành thử thách |
| R03 | Rương kho báu | 1024×1024 | Trong suốt | P1 | Nhiệm vụ và thưởng |
| R04 | Minh họa không có kết quả | 1200×900 | Trong suốt | P1 | Empty state thư viện |

**Tổng:** 37 tài nguyên ảnh độc lập: 2 logo + 5 mascot + 2 nền + 3 banner + 6 icon môn + 8 icon game + 7 nút trang trí + 4 tài nguyên phần thưởng/trạng thái. Mỗi tài nguyên có prompt riêng bên dưới.

## E. PROMPT RIÊNG CHO TỪNG TÀI NGUYÊN

**Cách dùng:** Sao chép nguyên khối prompt của từng mã, tạo **một ảnh duy nhất mỗi lần**, gửi duyệt rồi mới tạo mã tiếp theo. Với các mascot sau M01, dùng ảnh M01 hoặc ảnh logo đã duyệt làm ảnh tham chiếu nhất quán; với M02–M05 dùng ảnh đã duyệt để khóa đặc điểm nhân vật.

### L01 — Logo biểu tượng không chữ

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Logo huy hiệu 3D hình khiên bo tròn viền vàng, lõi xanh dương; kết hợp một quyển sách mở nhỏ, ngôi sao vàng rực và tay cầm game đơn giản màu trắng-xanh-cam. Nhận diện gọn, đọc rõ ở 64px, không có nhân vật và không có chữ. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### L02 — Logo đầy đủ

**Đầu ra:** 1600×1200 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thiết kế logo thương hiệu với huy hiệu khiên xanh viền vàng, cuốn sách, tay cầm chơi game, ngôi sao vàng; hai mascot chiến binh học sinh dễ thương bên trên: bé trai tóc nâu băng đô xanh ngôi sao vàng, bé gái tóc nâu đuôi ngựa nơ vàng cam. Bên dưới đặt chữ chính xác “GAMEHUB CHIẾN BINH” to, rõ, dạng chữ 3D mềm. Có dòng phụ “Thư viện game học tập”. Đảm bảo dấu tiếng Việt đúng và chữ không vỡ; nếu không thể dựng chữ chính xác, hãy ưu tiên một phiên bản emblem sạch không chữ để bổ sung chữ bằng thiết kế vector. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1600×1200 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền. Chỉ có phần chữ thương hiệu được yêu cầu ở trên; không tự thêm chữ khác. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### M01 — Mascot bé trai — chuẩn nhân vật

**Đầu ra:** 1024×1536 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Một nhân vật nam học sinh tiểu học 8–10 tuổi thân thiện, dáng chibi 3D, toàn thân từ đỉnh tóc tới giày, tóc nâu bồng ngắn, mắt nâu tròn, má hồng nhẹ, băng đô xanh ngọc sao vàng, áo trắng phối xanh dương, áo choàng xanh ngắn, ba lô nhỏ, giày thể thao trắng xanh. Giơ tay phải chào vui vẻ, tay trái đặt bên ba lô, 2 tay rõ và đúng giải phẫu, biểu cảm hào hứng khám phá. Không cầm vũ khí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1536 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### M02 — Mascot bé gái — chuẩn nhân vật

**Đầu ra:** 1024×1536 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Một nhân vật nữ học sinh tiểu học 8–10 tuổi thân thiện, dáng chibi 3D, toàn thân từ đỉnh tóc tới giày, tóc nâu buộc đuôi ngựa cao với nơ vàng cam, mắt nâu to, má hồng nhẹ, áo trắng phối cam, áo choàng cam ngắn, ba lô xanh ngọc, giày trắng cam. Một tay vẫy chào, tay kia ôm sách xanh ngọc, cười tươi và tinh nghịch nhẹ, đúng hai tay, bàn tay tự nhiên. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1536 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### M03 — Hai mascot đứng cạnh nhau

**Đầu ra:** 1536×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Cặp mascot đồng bộ thiết kế M01/M02: bên trái bé trai tóc nâu băng đô xanh sao vàng áo choàng xanh; bên phải bé gái tóc nâu đuôi ngựa nơ cam áo choàng cam. Cả hai cùng đứng trên nền trong suốt, tư thế hào hứng giơ tay cổ vũ và cầm một cuốn sách nhỏ, có một ngôi sao vàng lơ lửng giữa họ. Nhìn thẳng, chiều cao tương đương, toàn thân không bị cắt. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1536×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### M04 — Mascot bé trai suy nghĩ

**Đầu ra:** 1024×1536 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Đúng mascot bé trai thương hiệu: tóc nâu băng đô xanh sao vàng, áo trắng-xanh, áo choàng xanh ngắn và ba lô. Tư thế suy nghĩ một tay chống cằm, tay kia cầm thẻ dấu hỏi 3D màu vàng, biểu cảm tò mò đáng yêu, toàn thân từ tóc đến giày, đúng hình học tay và chân. Dùng cho gợi ý câu hỏi. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1536 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### M05 — Mascot bé gái chúc mừng

**Đầu ra:** 1024×1536 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Đúng mascot bé gái thương hiệu: tóc nâu đuôi ngựa nơ vàng cam, áo trắng-cam, áo choàng cam ngắn và ba lô xanh ngọc. Tư thế nhảy vui vẻ nhẹ, giơ cao một cúp sao vàng, biểu cảm hạnh phúc chúc mừng hoàn thành trò chơi, toàn thân từ tóc đến giày, đúng hình học tay chân. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1536 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### BG01 — Nền hero trang chủ desktop

**Đầu ra:** 1920×800 PNG/WebP · Ảnh có nền.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Một thế giới học tập phiêu lưu với những đám mây bồng bềnh xanh lam dịu, những hòn đảo sách lơ lửng, sao vàng, cây xanh hình khối tròn, đường mòn dẫn tới lâu đài tri thức ở phía phải xa. Vùng bên trái rộng 58% phải sáng, sạch, ít chi tiết để đặt tiêu đề và nút bằng HTML. Góc nhìn ngang, tạo chiều sâu 3D dịu, không có nhân vật hoặc chữ trong ảnh. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1920×800 PNG/WebP. Nền là hình ảnh đầy đủ, không có chữ tích hợp; bố cục đủ vùng trống để chèn chữ HTML sau này. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### BG02 — Nền hero trang chủ mobile

**Đầu ra:** 1080×1350 PNG/WebP · Ảnh có nền.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Biến thể dọc của thế giới học tập phiêu lưu xanh dương sáng, mây mềm, ngôi sao, những cuốn sách 3D nhỏ lơ lửng, thảm cỏ và các hòn đảo ở phần dưới. Phần trên khoảng 55% để trống, sáng, độ tương phản thấp dành cho tiêu đề và CTA phủ HTML. Không có mascot hoặc chữ trong ảnh. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1080×1350 PNG/WebP. Nền là hình ảnh đầy đủ, không có chữ tích hợp; bố cục đủ vùng trống để chèn chữ HTML sau này. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### B01 — Banner dành cho giáo viên

**Đầu ra:** 1600×500 PNG/WebP · Ảnh có nền.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Banner ngang giới thiệu góc giáo viên; bối cảnh phòng học 3D tươi sáng với bảng trắng, sách nhiều màu, tablet và bút chì, vài ngôi sao; cụm minh họa đặt bên phải, bên trái 55% trống với nền xanh dương nhạt/kem để overlay chữ HTML “Dành cho giáo viên”. Không tạo bất kỳ chữ nào vào ảnh. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1600×500 PNG/WebP. Nền là hình ảnh đầy đủ, không có chữ tích hợp; bố cục đủ vùng trống để chèn chữ HTML sau này. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### B02 — Banner thử thách tuần

**Đầu ra:** 1600×500 PNG/WebP · Ảnh có nền.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Banner ngang cho mục thử thách học tập hằng tuần, minh họa đường đua học tập uốn lượn, cúp vàng 3D, cờ đích, ngôi sao và hộp quà, năng lượng vui tươi, các vật thể tập trung phía phải và dưới cùng, để trống 55% phía trái nhằm đặt nội dung giao diện. Nền xanh dương chuyển sắc, cam vàng bổ trợ; không chữ. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1600×500 PNG/WebP. Nền là hình ảnh đầy đủ, không có chữ tích hợp; bố cục đủ vùng trống để chèn chữ HTML sau này. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### B03 — Banner game mới

**Đầu ra:** 1600×500 PNG/WebP · Ảnh có nền.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Banner ngang chủ đề trò chơi mới; thế giới arcade giáo dục thân thiện với máy game nhỏ, thẻ trò chơi, tia sáng, quyển sách và bong bóng sao, khối 3D nhiều lớp, màu chính xanh ngọc pha xanh dương và cam. Gom cảnh chính bên phải, vùng bên trái 55% sạch để đặt tiêu đề, không chữ. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1600×500 PNG/WebP. Nền là hình ảnh đầy đủ, không có chữ tích hợp; bố cục đủ vùng trống để chèn chữ HTML sau này. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### S01 — Icon Tiếng Anh

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Icon môn học đứng riêng trên nền trong suốt, khối chính đặt giữa và chiếm 75–80% khung; quả địa cầu nhỏ, sách tiếng Anh mở, hai thẻ chữ A và B lớn, bóng hội thoại và bút chì; tập trung biểu tượng tiếng Anh dễ nhận biết; chữ duy nhất là A, B. Không đổ nền thẻ phía sau icon, nhìn rõ khi thu về 88px. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền. Chỉ dùng chữ cái/chữ số/ký hiệu nêu trong phần mô tả, không thêm nhãn dài. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### S02 — Icon Toán

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Icon môn học đứng riêng trên nền trong suốt, khối chính đặt giữa và chiếm 75–80% khung; bàn tính nhỏ, khối số 1 2 3 và dấu cộng nổi 3D, vài hình khối toán học, nhấn xanh và cam; số thật rõ. Không đổ nền thẻ phía sau icon, nhìn rõ khi thu về 88px. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền. Chỉ dùng chữ cái/chữ số/ký hiệu nêu trong phần mô tả, không thêm nhãn dài. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### S03 — Icon Khoa học

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Icon môn học đứng riêng trên nền trong suốt, khối chính đặt giữa và chiếm 75–80% khung; kính hiển vi đồ chơi màu xanh ngọc, bình thí nghiệm an toàn có bọt sủi và chiếc lá nhỏ, lấp lánh ngôi sao; cảm giác khám phá. Không đổ nền thẻ phía sau icon, nhìn rõ khi thu về 88px. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### S04 — Icon Tiếng Việt

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Icon môn học đứng riêng trên nền trong suốt, khối chính đặt giữa và chiếm 75–80% khung; quyển vở mở, bút chì màu cam, các dấu thanh và chữ cái tiếng Việt được thể hiện chính xác hoặc dùng hình khối không chữ nếu không chắc chính tả. Không đổ nền thẻ phía sau icon, nhìn rõ khi thu về 88px. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền. Chỉ dùng chữ cái/chữ số/ký hiệu nêu trong phần mô tả, không thêm nhãn dài. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### S05 — Icon Lịch sử & Địa lí

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Icon môn học đứng riêng trên nền trong suốt, khối chính đặt giữa và chiếm 75–80% khung; quả địa cầu xanh dương, bản đồ cuộn giấy, la bàn nhỏ màu vàng, biểu tượng đồi núi xanh ngọc; gọn rõ. Không đổ nền thẻ phía sau icon, nhìn rõ khi thu về 88px. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### S06 — Icon Tin học & STEM

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Icon môn học đứng riêng trên nền trong suốt, khối chính đặt giữa và chiếm 75–80% khung; robot đồ chơi nhỏ hiền lành, bánh răng xanh ngọc, khối xếp hình và mạch điện thân thiện; không quá nhiều chi tiết. Không đổ nền thẻ phía sau icon, nhìn rõ khi thu về 88px. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G01 — Thỏ đào cà rốt

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; một chú thỏ trắng 3D tai dài đáng yêu đang đào củ cà rốt cam to giữa mảnh đất tròn nhỏ, gương mặt vui nhộn, lá xanh tươi, vài ngôi sao; đại diện game phiêu lưu học Tiếng Anh. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G02 — Caro tri thức

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; bảng caro 3×3 bằng những miếng ô gỗ màu xanh-trắng, quân X cam và O xanh ngọc, một ngôi sao vàng chiến thắng, phối cảnh 3D nghiêng nhẹ, không có chữ. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G03 — Memory Match

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; hai cặp thẻ lật 3D màu xanh và tím, trên thẻ lộ hình sao vàng và trái táo đỏ, gợi ý ghép cặp, ít chi tiết và gọn. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G04 — Quiz Challenge

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; bảng câu hỏi 3D màu xanh, bốn ô lựa chọn màu dịu, một dấu tích xanh lớn và bóng đèn vàng, biểu cảm vui tươi, không có chữ. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G05 — Đập chuột tri thức

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; chú chuột chũi nâu đáng yêu nhô lên từ lỗ trên thảm cỏ tròn, chiếc búa xốp màu vàng thân thiện đặt cạnh, không bạo lực, không hình bị thương. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G06 — Vòng quay may mắn

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; vòng quay sáu mảng màu xanh-cam-vàng-xanh ngọc-tím lớn, viền vàng, mũi tên ở trên, đế nhỏ và ngôi sao; góc nhìn 3D chính diện hơi nghiêng. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G07 — Mê cung tri thức

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; mê cung đồ chơi màu xanh dương và xanh ngọc nhìn từ trên nghiêng 3D, nhân vật cờ sao vàng ở lối vào, rương kho báu tại đích, đường đi rõ, không chữ. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### G08 — Tên lửa khám phá

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Thumbnail biểu tượng trò chơi tách nền, bố cục 3D sinh động, nhận diện tốt khi đưa lên game card 16:9 có nền CSS; tên lửa đồ chơi trắng-xanh dương mũi cam đáng yêu bay qua hành tinh xanh ngọc có vành, ngôi sao vàng và vệt khói trắng mềm, không cháy nổ. Không chữ, không khung vuông, chừa viền an toàn 10%. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### U01 — Nút chơi ngay

**Đầu ra:** 900×320 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tạo riêng một asset trang trí dạng button shell nằm ngang, tỷ lệ khoảng 2.8:1; vỏ nút bấm 3D hình viên thuốc bo tròn màu cam #FF983D, chất liệu mềm bóng nhẹ, viền vàng nhạt, biểu tượng tam giác Play màu trắng ở mép trái, phần giữa và phải để sạch để đặt chữ “Chơi ngay” bằng HTML. Không có chữ trong hình. Đổ bóng mềm bên dưới như nút nổi có thể nhấn. Lưu ý: khi triển khai thực, dùng HTML <button> với chữ, trạng thái focus/disabled và aria-label; asset này chỉ là nền trang trí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 900×320 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### U02 — Nút khám phá game

**Đầu ra:** 900×320 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tạo riêng một asset trang trí dạng button shell nằm ngang, tỷ lệ khoảng 2.8:1; vỏ nút bấm 3D xanh dương #287BD6, bo góc lớn, biểu tượng tay cầm game trắng ở bên trái, phần giữa và phải hoàn toàn trống để đặt chữ bằng HTML. Không có chữ trong hình. Đổ bóng mềm bên dưới như nút nổi có thể nhấn. Lưu ý: khi triển khai thực, dùng HTML <button> với chữ, trạng thái focus/disabled và aria-label; asset này chỉ là nền trang trí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 900×320 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### U03 — Nút góc giáo viên

**Đầu ra:** 900×320 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tạo riêng một asset trang trí dạng button shell nằm ngang, tỷ lệ khoảng 2.8:1; vỏ nút bấm 3D màu xanh ngọc #2FBCA9, viền sáng mềm, biểu tượng cuốn sách mở trắng bên trái, khoảng trống giữa và phải dành cho chữ HTML. Không có chữ trong hình. Đổ bóng mềm bên dưới như nút nổi có thể nhấn. Lưu ý: khi triển khai thực, dùng HTML <button> với chữ, trạng thái focus/disabled và aria-label; asset này chỉ là nền trang trí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 900×320 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### U04 — Nút chơi lại

**Đầu ra:** 900×320 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tạo riêng một asset trang trí dạng button shell nằm ngang, tỷ lệ khoảng 2.8:1; vỏ nút bấm 3D xanh dương nhạt, biểu tượng mũi tên xoay vòng màu xanh đậm bên trái, không chữ, vùng phải trống. Không có chữ trong hình. Đổ bóng mềm bên dưới như nút nổi có thể nhấn. Lưu ý: khi triển khai thực, dùng HTML <button> với chữ, trạng thái focus/disabled và aria-label; asset này chỉ là nền trang trí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 900×320 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### U05 — Nút xem hướng dẫn

**Đầu ra:** 900×320 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tạo riêng một asset trang trí dạng button shell nằm ngang, tỷ lệ khoảng 2.8:1; vỏ nút bấm 3D màu tím nhạt #8A72E9, biểu tượng dấu hỏi trắng lớn bên trái, vùng phải trống không chữ. Không có chữ trong hình. Đổ bóng mềm bên dưới như nút nổi có thể nhấn. Lưu ý: khi triển khai thực, dùng HTML <button> với chữ, trạng thái focus/disabled và aria-label; asset này chỉ là nền trang trí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 900×320 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### U06 — Nút yêu thích

**Đầu ra:** 900×320 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tạo riêng một asset trang trí dạng button shell nằm ngang, tỷ lệ khoảng 2.8:1; vỏ nút bấm 3D màu kem trắng viền cam nhẹ, biểu tượng trái tim màu cam 3D ở bên trái, phần còn lại trống, không chữ. Không có chữ trong hình. Đổ bóng mềm bên dưới như nút nổi có thể nhấn. Lưu ý: khi triển khai thực, dùng HTML <button> với chữ, trạng thái focus/disabled và aria-label; asset này chỉ là nền trang trí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 900×320 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### U07 — Nút phần thưởng

**Đầu ra:** 900×320 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tạo riêng một asset trang trí dạng button shell nằm ngang, tỷ lệ khoảng 2.8:1; vỏ nút bấm 3D màu vàng #FFC947, biểu tượng hộp quà xanh ngọc-cam bên trái, vùng phải trống không chữ. Không có chữ trong hình. Đổ bóng mềm bên dưới như nút nổi có thể nhấn. Lưu ý: khi triển khai thực, dùng HTML <button> với chữ, trạng thái focus/disabled và aria-label; asset này chỉ là nền trang trí. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 900×320 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### R01 — Ngôi sao phần thưởng

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tài nguyên UI phần thưởng/trạng thái, bố cục đơn độc để dễ xếp vào màn hình; ngôi sao vàng 5 cánh mặt tròn hơi phồng, ánh sáng bóng mềm, một viền cam mảnh, đồ chơi 3D, đứng độc lập, thật rõ khi thu nhỏ. Không có chữ. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### R02 — Cúp Chiến Binh

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tài nguyên UI phần thưởng/trạng thái, bố cục đơn độc để dễ xếp vào màn hình; cúp vàng thân thiện có ngôi sao xanh dương, tay cầm cân đối, bệ tròn xanh dương nhỏ, lấp lánh nhẹ, không có chữ. Không có chữ. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### R03 — Rương kho báu

**Đầu ra:** 1024×1024 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tài nguyên UI phần thưởng/trạng thái, bố cục đơn độc để dễ xếp vào màn hình; rương kho báu nhỏ bằng gỗ bo tròn viền vàng, mở hé nắp với các ngôi sao sáng, huy hiệu học tập và sách nhỏ, không có tiền thật. Không có chữ. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1024×1024 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

### R04 — Minh họa không có kết quả

**Đầu ra:** 1200×900 PNG · PNG nền trong suốt.

```text
Tạo riêng một hình ảnh tài nguyên cho website giáo dục GAMEHUB CHIẾN BINH. Phong cách 3D cartoon dễ thương, hiện đại dành cho học sinh tiểu học, mô hình đồ chơi chất lượng cao, bề mặt mịn, bo góc mềm, ánh sáng studio ấm, đổ bóng nhẹ, chi tiết sắc nét, vui tươi và không rối. Bảng màu thương hiệu nhất quán: xanh dương #287BD6, xanh đậm #183B72, cam #FF983D, vàng #FFC947, xanh ngọc #2FBCA9, tím #8A72E9, kem và trắng. Nhiệm vụ: Tài nguyên UI phần thưởng/trạng thái, bố cục đơn độc để dễ xếp vào màn hình; hai chiếc thẻ game và kính lúp 3D đang tìm kiếm, một ngôi sao nhỏ biểu cảm tò mò vui vẻ, bố cục ngang với phần trắng thoáng xung quanh, không buồn bã hoặc thất vọng. Không có chữ. Bố cục cân đối, giữ khoảng an toàn ở mép, mục tiêu tỷ lệ và kích thước xuất cuối 1200×900 PNG. Nền PNG trong suốt thực sự, không có cảnh nền, không viền nền, không text. Không watermark, không logo bên thứ ba, không vật thể bị cắt mép, không ngón tay thừa, không méo hình, không người thật, không phong cách đáng sợ, không nền caro giả trong suốt.
```

## F. Thứ tự tạo và duyệt hình ảnh (khuyến nghị)

1. **L01 → L02**: Chốt logo biểu tượng và màu chính; không sử dụng logo chữ sai chính tả.
2. **M01 → M02 → M03**: Khóa diện mạo mascot bằng ảnh được duyệt, sau đó mới làm biến thể biểu cảm M04–M05.
3. **BG01**: Nền hero desktop; kiểm tra đặt tiêu đề/nút bằng HTML thật, không bị chìm hoặc che nhân vật. Sau đó BG02.
4. **S01–S06**: Phân loại môn học; xem thử icon ở 64–96 px, kiểm tra độ đồng nhất.
5. **G01–G08**: Game thumbnails; test ở card 280×180 và cover 16:9 với nền CSS.
6. **B01–B03**: Banner còn lại; kiểm tra vùng an toàn cho chữ HTML cả trên desktop và mobile.
7. **U01–U07, R01–R04**: Asset phụ, chỉ dùng nơi tạo giá trị; không thay thế button HTML thật.

### Checklist duyệt ảnh

- [ ] Đúng tạo hình đã duyệt, nhất quán nhận diện.
- [ ] Đúng bảng màu và mức sáng.
- [ ] Không sai dấu Tiếng Việt (nếu có chữ).
- [ ] PNG trong suốt thực sự với mascot/icon; không có nền caro.
- [ ] Không cắt chân/tay/đỉnh tóc; không thêm ngón tay.
- [ ] Dễ nhìn khi giảm xuống kích thước sử dụng thực.
- [ ] Không có watermark hoặc logo thương hiệu khác.
- [ ] Đáp ứng vùng trống cho chữ phủ HTML; không in chữ cố định lên banner.
- [ ] Ghi tên tệp chuẩn `gamehub_<mã>_<slug>.png`.
- [ ] Có mô tả `alt` và thông tin quyền sử dụng khi đưa lên website.

## G. Ghi chú quan trọng cho lập trình viên

- Các ảnh PNG mascot/icon nên đi kèm bản tối ưu WebP nếu trình duyệt hỗ trợ; bản PNG là master.
- Các icon điều hướng phổ biến nên dùng SVG/libraries thay vì sinh ảnh raster 3D, để nhẹ và sắc nét.
- Trạng thái nút hover, active, disabled, loading, keyboard focus được dựng bằng CSS; không cần tạo 4–5 PNG cho mỗi trạng thái.
- Logo có thể dùng icon 3D L01 + wordmark HTML/SVG có dấu chuẩn; đây là cách an toàn hơn cho chữ Tiếng Việt.
- Admin cần xác thực và phân quyền khi lên production; không công khai quyền quản trị bằng đường dẫn đơn thuần.
- Nếu muốn dùng mascot cụ thể từ bộ nhận diện có sẵn của Đội Chiến Binh, cần chuyển sang ảnh tham chiếu chính thức trước khi tạo M01/M02; prompt văn bản chỉ là mô tả ban đầu.
- Trước khi xuất bản công khai, kiểm thử trang chủ, thư viện, chi tiết, chơi, quản trị trên màn hình 360/390/768/1280/1440 px, bằng bàn phím và cảm ứng.
