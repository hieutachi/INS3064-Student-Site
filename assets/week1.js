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
})();
