# BÀI TẬP VỀ NHÀ THEO TUẦN — INS3064 (HÒA LẠC)

> **Dùng suốt cả 5 tuần:** Sinh viên chỉ cần lưu đúng file này (hoặc 1 link web duy nhất bên dưới) để tự làm và nộp bài từ Tuần 1 đến Tuần 5.  
> **Hình thức chấm:** Chấm theo từng tuần (5 tuần = 5 đầu điểm BTVN tuần, thang 10 điểm/tuần).  
> **Quy định BẮT BUỘC:** Vì thời gian học gấp (3 buổi/tuần × 4 tiết), **mỗi tuần sinh viên BẮT BUỘC quay 01 video OBS duy nhất**, **thời lượng DƯỚI 2 PHÚT (`< 02:00`)**, nói về nội dung tuần đó và bám sát danh sách bài được giao bên dưới.

- **Link xem trực tuyến (có bản In/PDF & checklist):** https://hieutachi.github.io/INS3064-Student-Site/homework/btvn-theo-tuan.html
- **Tài liệu bổ trợ HTML/CSS/JS cho người mới:** https://hieutachi.github.io/INS3064-Student-Site/foundations/index.html
- **Code mẫu Tuần 1 (PHP Read & Create):** https://hieutachi.github.io/INS3064-Student-Site/downloads/cineclub-week1.zip

---

## Nhìn nhanh lộ trình 5 tuần

| Tuần | Buổi | Trọng tâm làm | Sản phẩm bắt buộc |
|---|---|---|---|
| **Tuần 1** | Buổi 1 – 3 | PHP cơ bản, READ từ mảng & CREATE thêm vào mảng | Code/SQL + **1 video OBS < 2 phút** |
| **Tuần 2** | Buổi 4 – 6 | Tạo MySQL, SQL cơ bản & Liên kết bảng (Khóa ngoại) | Code/SQL + **1 video OBS < 2 phút** |
| **Tuần 3** | Buổi 7 – 9 | Truy vấn JOIN, Chốt Giữa kỳ & Đọc sửa lỗi (Debug) | Code/SQL + **1 video OBS < 2 phút** |
| **Tuần 4** | Buổi 10 – 12 | Kết nối PHP + MySQL (PDO) & Hoàn thiện CRUD trên Web | Code/SQL + **1 video OBS < 2 phút** |
| **Tuần 5** | Buổi 13 – 15 | Đăng nhập (Session), An toàn cơ bản & 1 tương tác JS/AJAX | Code/SQL + **1 video OBS < 2 phút** |

## 1. Quy ước nộp bài & quay OBS (Đọc 1 lần, áp dụng cả 5 tuần)

**Quy ước nộp bài thống nhất:**

- Tạo sẵn 5 thư mục `tuan-01/` đến `tuan-05/` trong cùng 1 repo Git (hoặc nén 1 file `.zip` mỗi tuần theo hướng dẫn nộp của thầy).
- Đặt tiêu đề video OBS thống nhất: `INS3064_TuanX_HoTen_MSV` (ví dụ: `INS3064_Tuan1_NguyenVanA_22070123`).
- Mỗi tuần chỉ nộp 01 link video OBS **dưới 2 phút (`< 02:00`)** + mã nguồn tuần đó. Không cần gửi hỏi lại mỗi buổi làm gì — cứ bám đúng danh sách bên dưới.
- Chưa biết HTML/CSS/JS? Tra nhanh từng phần tại trang Web Basics khi cần, không cần đọc trước cả bộ.

**5 nguyên tắc quay video OBS (< 2 phút):**

1. BẮT BUỘC quay bằng OBS Studio (Display Capture hoặc Window Capture + bật Mic). Không bắt buộc bật webcam.
2. Mỗi tuần chỉ cần ĐÚNG 01 video duy nhất cho toàn bộ danh sách bài trong tuần đó.
3. Thời lượng BẮT BUỘC DƯỚI 2 PHÚT (khuyến nghị 01:20 – 01:55, tối đa 01:59). Mở sẵn trình duyệt và VS Code trước khi bấm quay.
4. Tải video lên YouTube chế độ Unlisted (Không công khai) hoặc Google Drive đặt quyền Ai có liên kết đều xem được; mở thử bằng tab ẩn danh để chắc chắn xem được.
5. KHÔNG đẩy file .mp4 lên GitHub. Chỉ nộp đường link video kèm mã nguồn của tuần.

### Khung chia giây chuẩn cho mọi video (Tối đa 01:59)

| Mốc thời gian | Việc cần làm trong video | Ghi chú ngắn |
|---|---|---|
| **00:00 – 00:15** | Giới thiệu | Nêu họ tên, mã SV, Tuần mấy và tên bài/đề tài. |
| **00:15 – 01:05** | Chạy demo thật | Mở localhost / phpMyAdmin, bấm đủ từng chức năng trong danh sách bài tuần + thử 1 tình huống nhập sai/trống. |
| **01:05 – 01:45** | Giải thích code | Mở đúng file đã làm, chỉ vào 2–3 dòng quan trọng nhất và nói bằng lời của mình: dữ liệu vào từ đâu → xử lý gì → hiện ra đâu. |
| **01:45 – 01:55** | Chốt & dừng | Tóm tắt phần đã chạy (và lỗi còn vướng nếu có). Kết thúc trước mốc 02:00. |

---

## 2. Danh sách BTVN theo 5 tuần

### Tuần 1 · PHP cơ bản, READ từ mảng & CREATE thêm vào mảng (Buổi 1 – 3)

- **Mục tiêu tuần:** Chạy được PHP trên máy cá nhân, đọc danh sách từ mảng và thêm được 1 mục mới qua form POST (chưa cần MySQL).
- **Chuẩn bị nhanh:** Tải bộ mẫu tuần 1 (`cineclub-week1.zip`), giải nén vào `htdocs/cineclub/` (XAMPP) hoặc chạy `php -S localhost:8000`. (https://hieutachi.github.io/INS3064-Student-Site/downloads/cineclub-week1.zip)

**Danh sách bài được giao:**

1. **Buổi 1 · PHP cơ bản** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-01.html)): Tạo trang `index.php` chạy qua `http://localhost/...`, khai báo ít nhất 3 biến + 1 hằng số (`define`), in ra trang web bằng `echo`. Mở View Page Source kiểm tra không lộ thẻ `<?php`.
2. **Buổi 2 · READ (Đọc mảng)** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-02.html)): Mở `read.php`, lưu danh sách phim/mục trong mảng (`$phim = ['Mưa', 'Nắng'];`), dùng vòng lặp `foreach` in từng dòng vào `<ul><li>...</li></ul>` có bọc `htmlspecialchars()`. Thử đổi 1 tên trong mảng rồi tải lại trang.
3. **Buổi 3 · CREATE (Thêm vào mảng)** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-03.html)): Mở `create.php`, tạo form HTML (`method="post"`, `<label>`, `<input name="ten">`, nút Thêm). Nhận dữ liệu bằng `trim($_POST['ten'] ?? '')`; chỉ thêm vào mảng khi không rỗng (`$phim[] = $moi;`). Thử 3 ca: tên hợp lệ, gửi trống/toàn dấu cách, nhập `<b>Test</b>`.

**Nội dung bắt buộc quay trong video OBS Tuần 1 (< 2 phút):**

- [ ] Mở `index.php` trên localhost (chứng minh chạy qua server, không phải mở file trực tiếp).
- [ ] Mở `read.php`, chỉ ra danh sách đang được in từ mảng bằng `foreach`.
- [ ] Mở `create.php`: nhập 1 tên mới (danh sách tăng 2 → 3 dòng), thử bấm gửi khi ô trống (không thêm dòng rỗng), và nói 1 câu vì sao gửi lần tiếp theo thì mục vừa thêm biến mất.
- [ ] Mở VS Code chỉ nhanh 3 vị trí: mảng `$phim`, `name="ten"` nối với `$_POST['ten']`, và `htmlspecialchars()`.

**Hồ sơ nộp cuối Tuần 1:**

- Thư mục code tuần 1 (`index.php`, `read.php`, `create.php`) hoặc link Git repo.
- 01 link video OBS **dưới 2 phút** (Unlisted / mở quyền xem).

---

### Tuần 2 · Tạo MySQL, SQL cơ bản & Liên kết bảng (Khóa ngoại) (Buổi 4 – 6)

- **Mục tiêu tuần:** Chuyển từ mảng tạm sang lưu dữ liệu thật trong MySQL và chạy thành thạo 5 câu lệnh SQL CRUD cơ bản trên phpMyAdmin.
- **Chuẩn bị nhanh:** Tải bộ mẫu SQL tuần 2 (`cineclub-week2.zip`), bật cả Apache và MySQL trong XAMPP, mở `http://localhost/phpmyadmin`. (https://hieutachi.github.io/INS3064-Student-Site/downloads/cineclub-week2.zip)

**Danh sách bài được giao:**

1. **Buổi 4 · Tạo CSDL & Bảng dữ liệu** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-04.html)): Tạo 1 cơ sở dữ liệu trong phpMyAdmin với **2–3 bảng** có khóa chính (`PRIMARY KEY`), kiểu dữ liệu phù hợp (`INT`, `VARCHAR`, `DATE`/`DATETIME`, `DECIMAL`), nhập sẵn tối thiểu 5 dòng dữ liệu mẫu mỗi bảng và Export thành file `schema_seed.sql`.
2. **Buổi 5 · 5 câu lệnh SQL cốt lõi** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-05.html)): Viết và chạy thử trên phpMyAdmin 5 câu lệnh (lưu vào `queries_week2.sql`): 1 `SELECT` có `ORDER BY`, 1 `SELECT` có lọc `WHERE` (hoặc `LIKE`), 1 `INSERT INTO`, 1 `UPDATE ... WHERE id = ...`, và 1 `DELETE ... WHERE id = ...`.
3. **Buổi 6 · Liên kết bảng (1–N)** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-06.html)): Tạo ít nhất 1 khóa ngoại (`FOREIGN KEY`) nối 2 bảng liên quan với nhau (ví dụ: danh mục 1–N mục con). Xuất hoặc vẽ sơ đồ quan hệ đơn giản (ERD 2–3 bảng) ghi rõ bảng nào nối bảng nào.

**Nội dung bắt buộc quay trong video OBS Tuần 2 (< 2 phút):**

- [ ] Mở phpMyAdmin cho thấy CSDL có 2–3 bảng kèm dữ liệu mẫu.
- [ ] Chạy trực tiếp 1 câu `SELECT` có lọc `WHERE` và 1 câu `INSERT` hoặc `UPDATE` (cho thấy kết quả thay đổi).
- [ ] Mở tab Structure / Designer (hoặc ảnh sơ đồ ERD), giải thích ngắn gọn 1 mối quan hệ 1–N và vì sao `UPDATE`/`DELETE` luôn phải có `WHERE`.

**Hồ sơ nộp cuối Tuần 2:**

- File `schema_seed.sql` + `queries_week2.sql` + ảnh/file sơ đồ bảng.
- 01 link video OBS **dưới 2 phút** (Unlisted / mở quyền xem).

---

### Tuần 3 · Truy vấn JOIN, Chốt Giữa kỳ & Đọc sửa lỗi (Debug) (Buổi 7 – 9)

- **Mục tiêu tuần:** Gộp dữ liệu từ 2 bảng bằng JOIN/LEFT JOIN, chốt bản phác thảo giữa kỳ và xử lý 1 lỗi thực tế mà không làm vỡ giao diện.
- **Chuẩn bị nhanh:** Dùng lại cơ sở dữ liệu tuần 2 trong phpMyAdmin và file PHP của nhóm/cá nhân. (https://hieutachi.github.io/INS3064-Student-Site/sessions/session-07.html)

**Danh sách bài được giao:**

1. **Buổi 7 · JOIN & Thống kê số lượng** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-07.html)): Viết và chạy 2 câu SQL trong `queries_week3.sql`: (1) 1 câu `JOIN` ghép 2 bảng để hiện tên thay vì chỉ hiện mã ID; (2) 1 câu `LEFT JOIN` + `COUNT(...)` + `GROUP BY` sao cho mục chưa có dữ liệu con vẫn hiện với số đếm `0`.
2. **Buổi 8 · Ôn tập & Chốt khung Giữa kỳ** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-08.html)): Viết ghi chú ngắn `midterm_note.txt` (hoặc `README.md`) gồm đúng 3 ý: đề tài làm gì, cá nhân phụ trách chức năng nào, và chụp 1 màn hình/bảng dữ liệu đã sẵn sàng.
3. **Buổi 9 · Bắt lỗi & Thông báo gọn cho người dùng** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-09.html)): Tái hiện 1 lỗi thực tế (ví dụ: ID không tồn tại hoặc dữ liệu nhập sai định dạng), sau đó bổ sung kiểm tra trong PHP để hiện thông báo dễ hiểu cho người dùng thay vì lộ lỗi thô trên màn hình.

**Nội dung bắt buộc quay trong video OBS Tuần 3 (< 2 phút):**

- [ ] Chạy câu `LEFT JOIN` trên phpMyAdmin, chỉ vào cột tên đã ghép và dòng có số đếm `= 0` (nếu có).
- [ ] Mở trang PHP trên localhost, thử đúng tình huống gây lỗi (ví dụ: nhập sai / đổi ID không tồn tại) để chứng minh trang hiện thông báo gọn gàng.
- [ ] Mở VS Code chỉ vào đoạn `if` / xử lý lỗi vừa viết và giải thích ngắn gọn nó chặn lỗi gì.

**Hồ sơ nộp cuối Tuần 3:**

- File `queries_week3.sql` + `midterm_note.txt` (hoặc `README.md`) + file PHP đã xử lý lỗi.
- 01 link video OBS **dưới 2 phút** (Unlisted / mở quyền xem).

---

### Tuần 4 · Kết nối PHP + MySQL (PDO) & Hoàn thiện CRUD trên Web (Buổi 10 – 12)

- **Mục tiêu tuần:** Lưu và đọc dữ liệu thật từ MySQL bằng PHP PDO, hoàn thiện đủ 4 chức năng Create – Read – Update – Delete cho 1 bảng chính.
- **Chuẩn bị nhanh:** Kết nối vào CSDL MySQL đã tạo ở Tuần 2–3 bằng `PDO` (có `ERRMODE_EXCEPTION`). (https://hieutachi.github.io/INS3064-Student-Site/sessions/session-10.html)

**Danh sách bài được giao:**

1. **Buổi 10 · PDO + READ & CREATE lưu thật** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-10.html)): Tạo file `db.php` kết nối MySQL bằng PDO. Đọc danh sách từ DB (`SELECT`) và lưu form thêm mới vào DB (`INSERT` bằng prepared statement `?`). Tải lại trang để chứng minh dữ liệu **vẫn còn**.
2. **Buổi 11 · Tách file gọn gàng** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-11.html)): Tách phần kết nối (`db.php`) và khung đầu/cuối trang (`header.php`, `footer.php` hoặc file CSS chung) bằng `require_once` để tránh chép lặp code.
3. **Buổi 12 · Hoàn thiện UPDATE, DELETE & Giao diện gọn** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-12.html)): Bổ sung chức năng **Sửa (Update)** và **Xóa (Delete bằng form POST)** cho bảng bạn phụ trách. Kiểm tra hiển thị không bị tràn ngang khi thu nhỏ trình duyệt về cỡ điện thoại; ảnh (nếu có) đủ thuộc tính `alt`.

**Nội dung bắt buộc quay trong video OBS Tuần 4 (< 2 phút):**

- [ ] Trên `localhost`: thực hiện đủ 1 vòng **Thêm mới → Tải lại trang (vẫn còn dữ liệu) → Sửa → Xóa**.
- [ ] Thu nhỏ cửa sổ trình duyệt khoảng 5 giây để thấy trang vẫn gọn gàng, không vỡ bố cục.
- [ ] Mở VS Code chỉ nhanh 1 câu lệnh `prepare()` + `execute()` và nói 1 câu vì sao không nối trực tiếp `$_POST` vào chuỗi SQL.

**Hồ sơ nộp cuối Tuần 4:**

- Thư mục code PHP + MySQL tuần 4 + file `.sql` cập nhật mới nhất.
- 01 link video OBS **dưới 2 phút** (Unlisted / mở quyền xem).

---

### Tuần 5 · Đăng nhập (Session), An toàn cơ bản & 1 tương tác JS/AJAX (Buổi 13 – 15)

- **Mục tiêu tuần:** Khóa trang quản trị bằng đăng nhập Session, rà lại 3 điểm an toàn cốt lõi và thêm 1 tương tác mượt bằng JS để sẵn sàng bảo vệ cuối kỳ.
- **Chuẩn bị nhanh:** Hoàn thiện trực tiếp trên dự án tuần 4 để đóng gói bản nộp cuối môn. (https://hieutachi.github.io/INS3064-Student-Site/sessions/session-13.html)

**Danh sách bài được giao:**

1. **Buổi 13 · Đăng nhập & Chặn truy cập trái phép** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-13.html)): Làm đăng nhập/đăng xuất bằng `$_SESSION`, kiểm tra mật khẩu bằng `password_hash()` / `password_verify()`. Nếu chưa đăng nhập (hoặc sai quyền) mà mở thẳng trang quản trị thì PHP chặn và chuyển về trang đăng nhập.
2. **Buổi 14 · Rà soát 3 điểm an toàn cốt lõi** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-14.html)): Kiểm tra toàn bộ code theo 3 gạch đầu dòng: (1) mọi câu SQL có tham số đều dùng PDO prepared statement, (2) dữ liệu in ra HTML đều bọc `htmlspecialchars()`, (3) form POST đều kiểm tra hợp lệ ở phía PHP.
3. **Buổi 15 · 1 tương tác JS/AJAX nhỏ & README đóng gói** ([Học liệu](https://hieutachi.github.io/INS3064-Student-Site/sessions/session-15.html)): Thêm 1 tương tác nhỏ bằng JS/jQuery (lọc nhanh danh sách, báo lỗi ô trống trước khi gửi, hoặc gọi AJAX không tải lại trang). Cập nhật `README.md` ghi rõ 3 bước cài đặt chạy lại dự án trên máy mới.

**Nội dung bắt buộc quay trong video OBS Tuần 5 (< 2 phút):**

- [ ] Mở thẳng trang quản trị khi **chưa đăng nhập** (cho thấy bị chặn/chuyển về login) → đăng nhập tài khoản hợp lệ → thao tác 1 chức năng CRUD hoặc tương tác JS/AJAX vừa làm.
- [ ] Mở VS Code chỉ nhanh đoạn kiểm tra `$_SESSION` ở đầu trang và 1 chỗ bọc `htmlspecialchars()` / PDO.
- [ ] Mở nhanh `README.md` nêu phần cá nhân phụ trách trong nhóm, chốt sẵn sàng bảo vệ.

**Hồ sơ nộp cuối Tuần 5:**

- Link Git repo / thư mục dự án hoàn chỉnh + file `.sql` + `README.md`.
- 01 link video OBS **dưới 2 phút** (Unlisted / mở quyền xem).

---

## 3. Thang chấm điểm BTVN mỗi tuần (Thang 10 điểm)

| Tiêu chí | Điểm tối đa | 0 điểm | Một phần | Đủ điểm |
|---|---:|---|---|---|
| **1. Chức năng chạy đúng theo list bài tuần** | 4,0 | Không chạy được hoặc thiếu hết bài cốt lõi. | Chạy được một phần hoặc bỏ qua tình huống nhập sai/biên. | Chạy đúng đủ danh sách bài trong tuần trên localhost/phpMyAdmin và có thử ít nhất 1 ca nhập sai/trống. |
| **2. Video OBS dưới 2 phút (BẮT BUỘC)** | 3,0 | Không nộp video hoặc link không mở được. | Video quá 02:00, mờ khó đọc, mất tiếng hoặc bỏ sót bài trong list. | Video rõ nét, có tiếng, thời lượng < 02:00, demo đủ các bài được giao theo đúng trình tự. |
| **3. Đọc hiểu & giải thích code** | 2,0 | Không mở code hoặc không giải thích được đoạn code đang chạy. | Chỉ đọc lại chữ trên màn hình, chưa nêu rõ luồng dữ liệu. | Chỉ đúng dòng code mình viết/sửa và giải thích tự nhiên dữ liệu đi từ đâu → xử lý gì → hiển thị ở đâu. |
| **4. Đóng gói & nộp đúng hạn** | 1,0 | Nộp muộn quá hạn hoặc nộp sai cấu trúc/đẩy file .mp4 vào Git. | Thiếu tên file chuẩn hoặc thiếu mô tả ngắn. | Đúng hạn, thư mục/repo sạch, link video mở được ngay bằng tab ẩn danh. |

*Ghi chú: Các bạn chưa học trước HTML/CSS/JS chỉ cần làm đúng chức năng cốt lõi và giải thích được bằng lời của mình; không cần thiết kế giao diện cầu kỳ hay học thuộc lòng cú pháp.*
