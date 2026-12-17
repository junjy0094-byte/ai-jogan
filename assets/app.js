// AI 조간 — 화면 테마 전환, 연결 상태, 섹션 내비 강조, 지난 호 검색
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

  // 연결 상태: 단추로 패널 열고 닫기, '몇 분 전' 표시, 예정된 자동 발행이 늦어지면 경고
  const cbtn = document.getElementById('conn-btn');
  const cpanel = document.getElementById('conn');
  const calert = document.getElementById('conn-alert');
  if (cbtn && cpanel) {
    const toggle = (open) => { cpanel.hidden = !open; cbtn.setAttribute('aria-expanded', String(open)); };
    cbtn.addEventListener('click', () => toggle(cpanel.hidden));
    if (location.hash === '#conn') toggle(true);
    const ago = (iso) => {
      const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
      if (!(m >= 0)) return '';
      if (m < 1) return '방금';
      if (m < 60) return m + '분 전';
      const h = Math.round(m / 60);
      return h < 48 ? h + '시간 전' : Math.round(h / 24) + '일 전';
    };
    cpanel.querySelectorAll('[data-rel]').forEach(el => { const t = ago(el.dataset.rel); el.textContent = t ? '(' + t + ')' : ''; });
    // 자동 발행 작업이 끝났을 시각(+90분)이 지났는데 페이지가 그대로면 PC 꺼짐·잠자기·실행 실패
    const next = Date.parse(cpanel.dataset.next || '');
    if (next && Date.now() > next + 90 * 60000 && calert) {
      const p = Object.fromEntries(new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(next)).map(x => [x.type, x.value]));
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = p.month + '월 ' + p.day + '일 ' + p.hour + ':' + p.minute + ' 자동 발행이 아직 반영되지 않았습니다.';
      li.append(b, ' PC가 꺼져 있었거나 잠자기 상태였다면 켜는 즉시 실행됩니다. 계속되면 PC의 logs 폴더(scheduler.log)를 확인하세요.');
      calert.querySelector('ul').prepend(li);
      calert.hidden = false;
      cbtn.dataset.state = 'fail';
      cbtn.querySelector('span').textContent = '발행 지연';
    }
  }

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
