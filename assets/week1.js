(() => {
  const units = [...document.querySelectorAll('details.unit')];
  function reveal() {
    const unit = document.getElementById(location.hash.slice(1))?.closest('.unit');
    if (unit) { unit.open = true; unit.scrollIntoView(); }
  }
  window.addEventListener('hashchange', reveal);
  reveal();
  let closed;
  window.addEventListener('beforeprint', () => {
    closed = units.filter(u => !u.open);
    closed.forEach(u => u.open = true);
  });
  window.addEventListener('afterprint', () => closed?.forEach(u => u.open = false));
  const weeklyChecks = [...document.querySelectorAll('[data-weekly-check]')];
  if (weeklyChecks.length) {
    const key = 'ins3064.weekly-obs-checks.v1';
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (_) {}
    weeklyChecks.forEach(box => {
      const id = box.getAttribute('data-weekly-check');
      box.checked = saved[id] === true;
      box.addEventListener('change', () => {
        if (box.checked) saved[id] = true;
        else delete saved[id];
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (_) {}
      });
    });
  }
  const form = document.querySelector('#demo');
  if (!form) return;
  const input = form.querySelector('input');
  const list = document.querySelector('#films');
  const result = document.querySelector('#result');
  const seed = ['Mưa', 'Nắng'];
  let count = 0;
  function render(names, message) {
    list.replaceChildren(...names.map(name => {
      const item = document.createElement('li');
      item.textContent = name;
      return item;
    }));
    result.textContent = message;
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (input) {
      const name = input.value.trim();
      render(name ? [...seed, name] : seed, name ? '2 → 3 phim' : 'Hãy nhập tên phim. Vẫn có 2 phim.');
      input.value = '';
      input.focus();
    } else {
      count++;
      render(seed.slice(0,count), `Đã đọc ${count} / 2 phim`);
      if (count === seed.length) form.querySelector('button').disabled = true;
    }
  });
  document.querySelector('#restart')?.addEventListener('click', () => {
    count = 0;
    form.reset();
    form.querySelector('button').disabled = false;
    render(input ? seed : [], input ? '2 phim' : 'Chưa đọc phim nào');
    (input || form.querySelector('button')).focus();
  });
})();

(() => {
  function fillTable(tbody, rows, highlightIds) {
    if (!tbody) return;
    const hi = new Set(highlightIds || []);
    if (!rows.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = '(0 dòng trả về)';
      tr.appendChild(td);
      tbody.replaceChildren(tr);
      return;
    }
    tbody.replaceChildren(...rows.map(r => {
      const tr = document.createElement('tr');
      if (hi.has(r.id)) tr.className = 'row-hi';
      [r.id, r.ten, r.the_loai, r.gia_ve.toLocaleString('vi-VN'), r.phong_chieu].forEach((val, idx) => {
        const td = document.createElement('td');
        if (idx === 4 && val === null) {
          const span = document.createElement('span');
          span.className = 'null-tag';
          span.textContent = 'NULL';
          td.appendChild(span);
        } else {
          td.textContent = String(val);
        }
        tr.appendChild(td);
      });
      return tr;
    }));
  }

  // ---- Buổi 4: MySQL CREATE TABLE + INSERT demo ----
  const form4 = document.querySelector('#demo-s04');
  if (form4) {
    const initial4 = () => [
      { id: 1, ten: 'Mưa', the_loai: 'Tình cảm', gia_ve: 75000, phong_chieu: 'P1' },
      { id: 2, ten: 'Nắng', the_loai: 'Hoạt hình', gia_ve: 85000, phong_chieu: null },
    ];
    let rows4 = initial4();
    let nextId4 = 3;
    const tbody4 = document.querySelector('#s04-rows');
    const sql4 = document.querySelector('#s04-sql');
    const res4 = document.querySelector('#s04-result');
    const inTen = document.querySelector('#s04-ten');
    const inLoai = document.querySelector('#s04-loai');
    const inGia = document.querySelector('#s04-gia');
    const inPhong = document.querySelector('#s04-phong');

    const escSql = v => String(v).replace(/'/g, "''");

    function insertRow(tenRaw, loai, giaRaw, phongRaw) {
      const ten = tenRaw.trim();
      const gia = Number(giaRaw);
      const phong = phongRaw.trim() === '' ? null : phongRaw.trim();
      const phongSql = phong === null ? 'NULL' : `'${escSql(phong)}'`;
      sql4.textContent = `INSERT INTO phim (ten, the_loai, gia_ve, phong_chieu)\nVALUES ('${escSql(ten)}', '${escSql(loai)}', ${Number.isNaN(gia) ? 'NULL' : gia}, ${phongSql});`;
      if (!ten) {
        res4.textContent = '❌ Bị chặn bởi NOT NULL: cột ten không được để trống.';
        return;
      }
      if (rows4.some(r => r.ten.toLowerCase() === ten.toLowerCase())) {
        res4.textContent = `❌ Bị chặn bởi UNIQUE: phim "${ten}" đã tồn tại trong bảng.`;
        return;
      }
      if (!Number.isFinite(gia) || gia <= 0) {
        res4.textContent = `❌ Bị chặn bởi CHECK (gia_ve > 0): giá vé ${giaRaw} không hợp lệ!`;
        return;
      }
      const created = { id: nextId4++, ten, the_loai: loai, gia_ve: Math.round(gia), phong_chieu: phong };
      rows4.push(created);
      fillTable(tbody4, rows4, [created.id]);
      res4.textContent = `✅ Đã lưu id = ${created.id} ("${ten}"). Tổng cộng ${rows4.length} hàng — các phim cũ vẫn còn nguyên!`;
    }

    fillTable(tbody4, rows4);
    form4.addEventListener('submit', ev => {
      ev.preventDefault();
      insertRow(inTen.value, inLoai.value, inGia.value, inPhong.value);
      inTen.value = '';
      inPhong.value = '';
      inTen.focus();
    });
    document.querySelector('#s04-bad')?.addEventListener('click', () => {
      insertRow('Phim lỗi', 'Hành động', -5000, '');
    });
    document.querySelector('#s04-reset')?.addEventListener('click', () => {
      rows4 = initial4();
      nextId4 = 3;
      fillTable(tbody4, rows4);
      sql4.textContent = "CREATE TABLE phim (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  ten VARCHAR(100) NOT NULL UNIQUE,\n  the_loai VARCHAR(50) NOT NULL,\n  gia_ve DECIMAL(10,0) NOT NULL CHECK (gia_ve > 0),\n  phong_chieu VARCHAR(20) NULL\n);";
      res4.textContent = 'Đã khôi phục 2 hàng ban đầu trong bảng phim.';
    });
  }

  // ---- Buổi 5: SQL CRUD & IS NULL interactive demo ----
  const box5 = document.querySelector('#demo-s05');
  if (box5) {
    const initial5 = () => [
      { id: 1, ten: 'Mưa', the_loai: 'Tình cảm', gia_ve: 75000, phong_chieu: null },
      { id: 2, ten: 'Nắng', the_loai: 'Hoạt hình', gia_ve: 85000, phong_chieu: null },
      { id: 3, ten: 'Gió', the_loai: 'Tình cảm', gia_ve: 80000, phong_chieu: 'P1' },
      { id: 4, ten: 'Mây', the_loai: 'Hành động', gia_ve: 95000, phong_chieu: null },
      { id: 5, ten: 'Biển', the_loai: 'Hoạt hình', gia_ve: 70000, phong_chieu: 'P2' },
    ];
    let rows5 = initial5();
    const tbody5 = document.querySelector('#s05-rows');
    const sql5 = document.querySelector('#s05-sql');
    const res5 = document.querySelector('#s05-result');

    fillTable(tbody5, rows5);
    box5.addEventListener('click', ev => {
      const btn = ev.target.closest('[data-sql-op]');
      if (!btn) return;
      const op = btn.getAttribute('data-sql-op');
      if (op === 'order') {
        const sorted = [...rows5].sort((a, b) => a.gia_ve - b.gia_ve);
        sql5.textContent = 'SELECT id, ten, the_loai, gia_ve, phong_chieu\nFROM phim\nORDER BY gia_ve ASC;';
        fillTable(tbody5, sorted);
        res5.textContent = `Trả về ${sorted.length} dòng, xếp từ giá vé thấp nhất lên cao nhất.`;
      } else if (op === 'like') {
        const matched = rows5.filter(r => r.ten.toLowerCase().includes('m'));
        sql5.textContent = "SELECT id, ten, the_loai, gia_ve, phong_chieu\nFROM phim\nWHERE ten LIKE '%M%';";
        fillTable(tbody5, matched, matched.map(r => r.id));
        res5.textContent = `LIKE '%M%' khớp ${matched.length} phim có chữ M.`;
      } else if (op === 'eq-null') {
        sql5.textContent = "-- SAI: phép '=' không bao giờ khớp NULL!\nSELECT id, ten FROM phim\nWHERE phong_chieu = NULL;";
        fillTable(tbody5, []);
        res5.textContent = '⚠️ Trả về 0 dòng! Trong SQL không được viết = NULL — hãy bấm nút 4 để sửa bằng IS NULL.';
      } else if (op === 'is-null') {
        const matched = rows5.filter(r => (r.the_loai === 'Tình cảm' || r.the_loai === 'Hoạt hình') && r.phong_chieu === null);
        sql5.textContent = "SELECT id, ten, the_loai, gia_ve, phong_chieu\nFROM phim\nWHERE the_loai IN ('Tình cảm', 'Hoạt hình')\n  AND phong_chieu IS NULL\nORDER BY id ASC;";
        fillTable(tbody5, matched, matched.map(r => r.id));
        res5.textContent = `✅ Đúng! Tìm thấy ${matched.length} phim Tình cảm / Hoạt hình chưa xếp phòng (phong_chieu IS NULL).`;
      } else if (op === 'insert') {
        sql5.textContent = "INSERT INTO phim (ten, the_loai, gia_ve, phong_chieu)\nVALUES ('Sương', 'Hoạt hình', 65000, NULL);";
        if (rows5.some(r => r.id === 6)) {
          fillTable(tbody5, rows5, [6]);
          res5.textContent = 'Phim Sương (id = 6) đã có trong bảng rồi.';
        } else {
          rows5.push({ id: 6, ten: 'Sương', the_loai: 'Hoạt hình', gia_ve: 65000, phong_chieu: null });
          fillTable(tbody5, rows5, [6]);
          res5.textContent = `✅ INSERT thành công: đã thêm id = 6 (Sương). Bảng hiện có ${rows5.length} dòng.`;
        }
      } else if (op === 'update') {
        sql5.textContent = "-- Luôn có WHERE id = 2 để chỉ sửa đúng 1 phim!\nUPDATE phim\nSET gia_ve = 90000\nWHERE id = 2;";
        const target = rows5.find(r => r.id === 2);
        if (target) {
          target.gia_ve = 90000;
          fillTable(tbody5, rows5, [2]);
          res5.textContent = '✅ UPDATE thành công: chỉ duy nhất phim id = 2 (Nắng) đổi giá thành 90.000.';
        } else {
          fillTable(tbody5, rows5);
          res5.textContent = 'Không tìm thấy id = 2 để cập nhật.';
        }
      } else if (op === 'delete') {
        sql5.textContent = "-- Luôn có WHERE id = 3 để không xóa nhầm cả bảng!\nDELETE FROM phim\nWHERE id = 3;";
        const before = rows5.length;
        rows5 = rows5.filter(r => r.id !== 3);
        fillTable(tbody5, rows5);
        res5.textContent = rows5.length < before
          ? `✅ DELETE thành công: đã xóa đúng id = 3 (Gió). Còn lại ${rows5.length} dòng.`
          : 'Phim id = 3 đã được xóa trước đó. Bấm "Làm lại bảng gốc" để thử lại.';
      }
    });
    document.querySelector('#s05-reset')?.addEventListener('click', () => {
      rows5 = initial5();
      fillTable(tbody5, rows5);
      sql5.textContent = 'SELECT id, ten, the_loai, gia_ve, phong_chieu\nFROM phim\nORDER BY id ASC;';
      res5.textContent = 'Đã khôi phục toàn bộ 5 phim ban đầu.';
    });
  }

  // ---- Buổi 6: Foreign Key 1-N & INNER vs LEFT JOIN ----
  const box6 = document.querySelector('#demo-s06');
  if (box6) {
    const tbody6 = document.querySelector('#s06-rows');
    const sql6 = document.querySelector('#s06-sql');
    const res6 = document.querySelector('#s06-result');
    function fill2(pairs, hiIdx) {
      tbody6.replaceChildren(...pairs.map((p, i) => {
        const tr = document.createElement('tr');
        if (i === hiIdx) tr.className = 'row-hi';
        p.forEach(txt => { const td = document.createElement('td'); td.textContent = String(txt); tr.appendChild(td); });
        return tr;
      }));
    }
    const base6 = [['Phòng P1 (id=1)', 'Mưa, Nắng (2 phim)'], ['Phòng P2 (id=2)', 'Gió (1 phim)'], ['Phòng P3 (id=3)', '(Chưa có phim · 0)']];
    fill2(base6);
    box6.addEventListener('click', ev => {
      const btn = ev.target.closest('[data-fk-op]');
      if (!btn) return;
      const op = btn.getAttribute('data-fk-op');
      if (op === 'bad-fk') {
        sql6.textContent = "INSERT INTO phim (ten, gia_ve, phong_id)\nVALUES ('Sương', 70000, 99);";
        fill2(base6);
        res6.textContent = '❌ Bị chặn bởi FOREIGN KEY: không có phòng nào mang id = 99 trong bảng phong_chieu!';
      } else if (op === 'inner') {
        sql6.textContent = "SELECT pc.ten_phong, COUNT(p.id) AS so_phim\nFROM phong_chieu pc\nINNER JOIN phim p ON p.phong_id = pc.id\nGROUP BY pc.id, pc.ten_phong;";
        fill2([['Phòng P1', '2 phim'], ['Phòng P2', '1 phim']]);
        res6.textContent = '⚠️ INNER JOIN chỉ hiện 2 phòng — Phòng P3 (0 phim) đã bị biến mất khỏi báo cáo!';
      } else if (op === 'left') {
        sql6.textContent = "SELECT pc.ten_phong, COUNT(p.id) AS so_phim\nFROM phong_chieu pc\nLEFT JOIN phim p ON p.phong_id = pc.id\nGROUP BY pc.id, pc.ten_phong;";
        fill2([['Phòng P1', '2 phim'], ['Phòng P2', '1 phim'], ['Phòng P3', '0 phim']], 2);
        res6.textContent = '✅ Chuẩn! LEFT JOIN + COUNT(p.id) giữ đủ cả Phòng P3 với số phim = 0.';
      } else if (op === 'del-parent') {
        sql6.textContent = "DELETE FROM phong_chieu WHERE id = 1;";
        fill2(base6, 0);
        res6.textContent = '❌ Bị chặn bởi ON DELETE RESTRICT: Phòng P1 vẫn đang có Mưa và Nắng tham chiếu tới!';
      }
    });
    document.querySelector('#s06-reset')?.addEventListener('click', () => {
      fill2(base6);
      res6.textContent = 'Phòng P1 (2 phim), Phòng P2 (1 phim), Phòng P3 (0 phim).';
    });
  }

  // ---- Buổi 7: PDO Read & Create (persists across simulated F5) ----
  const form7 = document.querySelector('#demo-s07');
  if (form7) {
    const seed7 = () => [{ id: 1, ten: 'Mưa', gia: 75000 }, { id: 2, ten: 'Nắng', gia: 85000 }, { id: 3, ten: 'Gió', gia: 80000 }];
    let db7 = seed7();
    let next7 = 4;
    const tbody7 = document.querySelector('#s07-rows');
    const sql7 = document.querySelector('#s07-sql');
    const res7 = document.querySelector('#s07-result');
    function draw7(hiId) {
      tbody7.replaceChildren(...db7.map(r => {
        const tr = document.createElement('tr');
        if (r.id === hiId) tr.className = 'row-hi';
        [r.id, r.ten, r.gia.toLocaleString('vi-VN') + 'đ'].forEach(v => { const td = document.createElement('td'); td.textContent = String(v); tr.appendChild(td); });
        return tr;
      }));
    }
    draw7();
    function add7(tenRaw, giaRaw) {
      const ten = tenRaw.trim();
      const gia = Number(giaRaw);
      if (!ten || !Number.isFinite(gia) || gia <= 0) {
        res7.textContent = '❌ PHP từ chối: Hãy nhập tên phim và giá vé > 0.';
        return;
      }
      sql7.textContent = "$stmt = $pdo->prepare('INSERT INTO phim (ten, gia_ve) VALUES (?, ?)');\n$stmt->execute([" + JSON.stringify(ten) + ", " + Math.round(gia) + "]);";
      const item = { id: next7++, ten, gia: Math.round(gia) };
      db7.push(item);
      draw7(item.id);
      res7.textContent = `✅ Đã lưu vào MySQL (id = ${item.id}). Hãy bấm "Giả lập F5 tải lại" để kiểm chứng!`;
    }
    form7.addEventListener('submit', ev => {
      ev.preventDefault();
      const inp = document.querySelector('#s07-ten');
      add7(inp.value, document.querySelector('#s07-gia').value);
      inp.value = '';
      inp.focus();
    });
    document.querySelector('#s07-reload')?.addEventListener('click', () => {
      sql7.textContent = "$stmt = $pdo->prepare('SELECT id, ten, gia_ve FROM phim ORDER BY id ASC');\n$stmt->execute();";
      draw7();
      res7.textContent = `🔄 Đã tải lại (F5): đọc từ MySQL vẫn còn nguyên đủ ${db7.length} phim!`;
    });
    document.querySelector('#s07-sqli')?.addEventListener('click', () => {
      add7("' OR '1'='1", 80000);
      res7.textContent = "🛡️ An toàn! Dấu ? coi `' OR '1'='1` như tên phim văn bản bình thường — không phá được SQL.";
    });
    document.querySelector('#s07-reset')?.addEventListener('click', () => {
      db7 = seed7(); next7 = 4; draw7();
      res7.textContent = 'Đã khôi phục 3 phim ban đầu trong MySQL.';
    });
  }

  // ---- Buổi 8: PDO UPDATE & DELETE (POST) ----
  const form8 = document.querySelector('#demo-s08');
  if (form8) {
    const seed8 = () => [{ id: 1, ten: 'Mưa', gia: 75000 }, { id: 2, ten: 'Nắng', gia: 85000 }, { id: 3, ten: 'Gió', gia: 80000 }];
    let db8 = seed8();
    const tbody8 = document.querySelector('#s08-rows');
    const sql8 = document.querySelector('#s08-sql');
    const res8 = document.querySelector('#s08-result');
    const sel8 = document.querySelector('#s08-id');
    function draw8(hiId) {
      if (!db8.length) {
        const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 3; td.textContent = '(Bảng đang trống)'; tr.appendChild(td); tbody8.replaceChildren(tr); return;
      }
      tbody8.replaceChildren(...db8.map(r => {
        const tr = document.createElement('tr');
        if (r.id === hiId) tr.className = 'row-hi';
        [r.id, r.ten, r.gia.toLocaleString('vi-VN') + 'đ'].forEach(v => { const td = document.createElement('td'); td.textContent = String(v); tr.appendChild(td); });
        return tr;
      }));
    }
    draw8();
    form8.addEventListener('submit', ev => {
      ev.preventDefault();
      const id = Number(sel8.value);
      const gia = Number(document.querySelector('#s08-gia').value);
      const target = db8.find(r => r.id === id);
      if (!target) { res8.textContent = `Không còn phim id = ${id} (đã bị xóa).`; return; }
      if (!Number.isFinite(gia) || gia <= 0) { res8.textContent = '❌ Giá vé mới phải > 0.'; return; }
      target.gia = Math.round(gia);
      sql8.textContent = `$stmt = $pdo->prepare('UPDATE phim SET gia_ve = ? WHERE id = ?');\n$stmt->execute([${target.gia}, ${id}]);`;
      draw8(id);
      res8.textContent = `✅ Đã UPDATE duy nhất phim id = ${id} (${target.ten}) thành ${target.gia.toLocaleString('vi-VN')}đ.`;
    });
    document.querySelector('#s08-del')?.addEventListener('click', () => {
      const id = Number(sel8.value);
      const before = db8.length;
      db8 = db8.filter(r => r.id !== id);
      sql8.textContent = `// Chỉ chạy khi $_SERVER['REQUEST_METHOD'] === 'POST'\n$stmt = $pdo->prepare('DELETE FROM phim WHERE id = ?');\n$stmt->execute([${id}]);`;
      draw8();
      res8.textContent = db8.length < before ? `✅ Đã DELETE qua POST đúng phim id = ${id}. Còn ${db8.length} phim.` : `Phim id = ${id} đã được xóa trước đó.`;
    });
    document.querySelector('#s08-reset')?.addEventListener('click', () => {
      db8 = seed8(); draw8();
      res8.textContent = 'Đã khôi phục đủ 3 phim ban đầu.';
    });
  }

  // ---- Buổi 9: Session Auth & Guard ----
  const form9 = document.querySelector('#demo-s09');
  if (form9) {
    let loggedIn = false;
    const badge9 = document.querySelector('#s09-badge');
    const sql9 = document.querySelector('#s09-sql');
    const res9 = document.querySelector('#s09-result');
    function paint9() {
      badge9.textContent = loggedIn ? "🔓 ĐÃ ĐĂNG NHẬP ($_SESSION = ['user_id' => 1, 'role' => 'admin'])" : '🔒 CHƯA ĐĂNG NHẬP ($_SESSION = [])';
    }
    paint9();
    form9.addEventListener('submit', ev => {
      ev.preventDefault();
      const u = document.querySelector('#s09-user').value.trim();
      const p = document.querySelector('#s09-pass').value;
      if (u === 'admin' && p === '123456') {
        loggedIn = true;
        sql9.textContent = "if ($user && password_verify($password, $user['password_hash'])) {\n    session_regenerate_id(true);\n    $_SESSION['user_id'] = 1;\n}";
        paint9();
        res9.textContent = '✅ password_verify() khớp! Bây giờ hãy bấm "Mở thẳng create.php" để thấy được phép vào.';
      } else {
        loggedIn = false;
        paint9();
        res9.textContent = '❌ Sai tài khoản hoặc mật khẩu (tài khoản mẫu: admin / 123456).';
      }
    });
    document.querySelector('#s09-try-admin')?.addEventListener('click', () => {
      sql9.textContent = "session_start();\nif (empty($_SESSION['user_id'])) {\n    header('Location: login.php');\n    exit;\n}";
      res9.textContent = loggedIn
        ? '✅ ĐƯỢC PHÉP VÀO create.php vì $_SESSION["user_id"] hợp lệ!'
        : '⛔ BỊ CHẶN! PHP đẩy ngay về login.php và dừng bằng exit; (chưa đăng nhập).';
    });
    document.querySelector('#s09-logout')?.addEventListener('click', () => {
      loggedIn = false;
      sql9.textContent = "session_start();\n$_SESSION = [];\nsession_destroy();\nheader('Location: login.php');";
      paint9();
      res9.textContent = '🚪 Đã đăng xuất sạch. Thử bấm lại "Mở thẳng create.php" để xác nhận đã bị chặn lại!';
    });
  }

  // ---- Buổi 10: Safe JS Live Filter (textContent) ----
  const box10 = document.querySelector('#demo-s10');
  if (box10) {
    const inp10 = document.querySelector('#s10-q');
    const items10 = [...document.querySelectorAll('#s10-list li')];
    const res10 = document.querySelector('#s10-result');
    function filter10() {
      const kw = inp10.value.trim().toLowerCase();
      let shown = 0;
      items10.forEach(li => {
        const ok = li.textContent.toLowerCase().includes(kw);
        li.hidden = !ok;
        if (ok) shown++;
      });
      res10.textContent = kw
        ? (shown ? `Tìm thấy ${shown} / ${items10.length} phim cho: ${kw}` : `Không tìm thấy phim nào khớp: ${kw} (hiển thị an toàn bằng textContent)`)
        : `Đang hiện ${items10.length} / ${items10.length} phim.`;
    }
    inp10.addEventListener('input', filter10);
    document.querySelector('#s10-xss')?.addEventListener('click', () => {
      inp10.value = '<b>Test</b>';
      filter10();
    });
    document.querySelector('#s10-reset')?.addEventListener('click', () => {
      inp10.value = '';
      filter10();
      inp10.focus();
    });
  }

  // ---- Buổi 11: Defense Q&A Trainer ----
  const box11 = document.querySelector('#demo-s11');
  if (box11) {
    const qa = [
      {
        q: 'Câu 1: Nếu bỏ htmlspecialchars() khi in tên phim ra bảng HTML, chuyện gì xảy ra khi người dùng nhập <b>Test</b> hoặc <script>?',
        a: 'Gợi ý chuẩn: Dính lỗi XSS! Trình duyệt sẽ hiểu nhầm dữ liệu là thẻ HTML/JavaScript thật thay vì chữ thuần. Bọc htmlspecialchars($ten, ENT_QUOTES, "UTF-8") biến dấu < > thành ký tự an toàn.',
      },
      {
        q: 'Câu 2: Tại sao ở Tuần 1 bấm F5 phim mới biến mất, còn sang Tuần 3 (PDO) bấm F5 phim vẫn còn?',
        a: 'Gợi ý chuẩn: Ở Tuần 1 mảng $phim chỉ sống tạm trong 1 lần chạy PHP. Ở Tuần 3 lệnh PDO execute() đã INSERT dòng dữ liệu xuống bảng MySQL trên ổ cứng, nên mỗi lần F5 câu SELECT đọc lại nguyên vẹn.',
      },
      {
        q: 'Câu 3: Điều gì xảy ra nếu câu UPDATE hoặc DELETE trong PHP/SQL bị thiếu mệnh đề WHERE id = ??',
        a: 'Gợi ý chuẩn: Sửa hoặc xóa SẠCH toàn bộ mọi dòng trong bảng! Luôn kiểm tra trước bằng SELECT có đúng điều kiện WHERE rồi mới chạy UPDATE/DELETE, và xóa phải gửi qua form POST.',
      },
      {
        q: 'Câu 4: Nếu ai đó chưa đăng nhập nhưng gõ thẳng địa chỉ create.php trên trình duyệt, dòng code nào chặn họ lại?',
        a: 'Gợi ý chuẩn: Đầu file create.php có session_start(); và if (empty($_SESSION["user_id"])) { header("Location: login.php"); exit; }. Lệnh exit; bắt buộc phải có để phần code phía dưới không chạy tiếp.',
      },
      {
        q: 'Câu 5: Trong câu LEFT JOIN đếm số phim theo từng phòng chiếu, vì sao phải viết COUNT(p.id) thay vì COUNT(*)?',
        a: 'Gợi ý chuẩn: Với phòng chưa có phim (Phòng P3), LEFT JOIN vẫn tạo 1 dòng có cột p.id là NULL. COUNT(*) đếm cả dòng NULL nên ra sai là 1; còn COUNT(p.id) bỏ qua NULL nên trả đúng số 0.',
      },
    ];
    let cur = -1;
    const qEl = document.querySelector('#s11-q');
    const aEl = document.querySelector('#s11-a');
    box11.addEventListener('click', ev => {
      const btn = ev.target.closest('[data-def-q]');
      if (!btn) return;
      cur = Number(btn.getAttribute('data-def-q'));
      qEl.textContent = qa[cur].q;
      aEl.textContent = 'Hãy tự trả lời thành lời trong 20–30 giây, rồi bấm "Hiện gợi ý chuẩn" để đối chiếu.';
    });
    document.querySelector('#s11-reveal')?.addEventListener('click', () => {
      if (cur < 0) cur = 0;
      qEl.textContent = qa[cur].q;
      aEl.textContent = qa[cur].a;
    });
  }
})();
