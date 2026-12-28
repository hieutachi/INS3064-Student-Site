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
  document.querySelector('#restart').onclick = () => {
    count = 0;
    form.reset();
    form.querySelector('button').disabled = false;
    render(input ? seed : [], input ? '2 phim' : 'Chưa đọc phim nào');
    (input || form.querySelector('button')).focus();
  };
})();
