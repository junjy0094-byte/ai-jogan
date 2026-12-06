// AI 조간 — 화면 테마 전환, 섹션 내비 강조, 지난 호 검색
{
  const root = document.documentElement;
  const btn = document.getElementById('theme');
  const setLabel = () => {
    if (!btn) return;
    const dark = root.dataset.theme === 'dark';
    btn.querySelector('span').textContent = dark ? '밝게' : '어둡게';
    btn.setAttribute('aria-label', dark ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기');
  };
  btn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('ai-jogan-theme', next); } catch (e) { /* 저장 불가 환경 */ }
    setLabel();
  });
  setLabel();

  const links = [...document.querySelectorAll('.snav a[href^="#"]')];
  if (links.length && 'IntersectionObserver' in window) {
    const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const sectionObserver = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach(l => l.classList.remove('on'));
        const a = byId.get(e.target.id);
        if (a) { a.classList.add('on'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      }
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('section[id]').forEach(s => sectionObserver.observe(s));
  }

  const q = document.getElementById('q');
  if (q) {
    const items = [...document.querySelectorAll('.issue')];
    const none = document.getElementById('none');
    q.addEventListener('input', () => {
      const v = q.value.trim().toLowerCase();
      let shown = 0;
      for (const it of items) {
        const hit = !v || it.dataset.text.includes(v);
        it.hidden = !hit;
        if (hit) shown++;
      }
      if (none) none.hidden = shown > 0;
    });
  }
}
