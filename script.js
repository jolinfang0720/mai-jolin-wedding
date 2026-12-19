/* MAI & JOLIN WEDDING — minimal interactions */

// ============== INVITATION ENVELOPE ==============
(function initEnvelope(){
  const env    = document.getElementById('envelope');
  const toggle = document.getElementById('envToggle');
  const close  = document.getElementById('envClose');
  const letter = document.getElementById('invite-letter');
  if (!env || !toggle || !letter) return;

  let animating = false;

  const open = () => {
    if (env.dataset.open === 'true' || animating) return;
    animating = true;
    env.dataset.open = 'true';
    toggle.setAttribute('aria-expanded', 'true');
    // animate height from 0 → content height, then release to auto (stays responsive)
    letter.style.height = letter.scrollHeight + 'px';
    const done = (e) => {
      if (e.propertyName !== 'height') return;
      letter.style.height = 'auto';
      animating = false;
      letter.removeEventListener('transitionend', done);
    };
    letter.addEventListener('transitionend', done);
  };

  const shut = () => {
    if (env.dataset.open !== 'true' || animating) return;
    animating = true;
    // from auto → fixed px → 0 so the collapse can animate
    letter.style.height = letter.scrollHeight + 'px';
    void letter.offsetHeight;            // force reflow
    requestAnimationFrame(() => {
      env.dataset.open = 'false';
      toggle.setAttribute('aria-expanded', 'false');
      letter.style.height = '0px';
    });
    const done = (e) => {
      if (e.propertyName !== 'height') return;
      animating = false;
      letter.removeEventListener('transitionend', done);
      env.scrollIntoView({ behavior:'smooth', block:'center' });
    };
    letter.addEventListener('transitionend', done);
  };

  toggle.addEventListener('click', open);
  if (close) close.addEventListener('click', shut);

  // If the window resizes while open (height:auto), nothing to fix — auto reflows.
})();

// Fade-in on scroll for sections
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.section, .detail-card, .tip, .contact-card, .feature, .flight-block')
  .forEach(el => io.observe(el));

// ============== MOBILE NAV (hamburger overlay) ==============
(function initMobileNav(){
  const toggle  = document.getElementById('navToggle');
  const overlay = document.getElementById('navOverlay');
  const closeBtn = document.getElementById('navClose');
  if (!toggle || !overlay) return;

  const open = () => {
    toggle.classList.add('open');
    overlay.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    overlay.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-label', '關閉選單');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    toggle.classList.remove('open');
    overlay.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    overlay.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-label', '開啟選單');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    if (overlay.classList.contains('open')) close();
    else open();
  });

  // Dedicated ✕ button closes the menu
  if (closeBtn) closeBtn.addEventListener('click', close);

  // Tapping the empty backdrop (not a link or the ✕) also closes
  overlay.addEventListener('click', e => {
    if (e.target === overlay) close();
  });

  // Close after picking a section (and let smooth-scroll handler do its thing)
  overlay.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => setTimeout(close, 50));
  });

  // ESC to close
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) close();
  });

  // If user resizes up to desktop while menu open, close it to avoid stuck overflow
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && overlay.classList.contains('open')) close();
  });
})();

// Nav shrink on scroll
const nav = document.querySelector('.nav');
let lastY = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > 80) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
  lastY = y;
});

// ============== COUNTDOWN ==============
(function initCountdown(){
  const root = document.getElementById('countdown');
  if (!root) return;
  const target = new Date(root.dataset.target).getTime();
  if (Number.isNaN(target)) return;

  const cells = {
    days:    root.querySelector('[data-unit="days"]'),
    hours:   root.querySelector('[data-unit="hours"]'),
    minutes: root.querySelector('[data-unit="minutes"]'),
    seconds: root.querySelector('[data-unit="seconds"]'),
  };

  const pad = (n, w = 2) => String(Math.max(0, n)).padStart(w, '0');

  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      cells.days.textContent    = '000';
      cells.hours.textContent   = '00';
      cells.minutes.textContent = '00';
      cells.seconds.textContent = '00';
      root.querySelector('.countdown-label').textContent = 'TODAY IS THE DAY';
      return;
    }
    const sec  = Math.floor(diff / 1000);
    const days = Math.floor(sec / 86400);
    const hrs  = Math.floor((sec % 86400) / 3600);
    const min  = Math.floor((sec % 3600) / 60);
    const s    = sec % 60;
    cells.days.textContent    = pad(days, 3);
    cells.hours.textContent   = pad(hrs);
    cells.minutes.textContent = pad(min);
    cells.seconds.textContent = pad(s);
  };

  tick();
  setInterval(tick, 1000);
})();

// ============== CLIPBOARD COPY (address) ==============
document.querySelectorAll('[data-copy-target]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const id = btn.dataset.copyTarget;
    const target = document.getElementById(id);
    if (!target) return;
    const text = target.textContent.trim();

    const showCopied = () => {
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 1800);
    };

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for older browsers / non-https
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showCopied();
    } catch (err) {
      console.warn('Copy failed:', err);
    }
  });
});

// Smooth scroll offset for fixed nav
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 60;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ============== BACK TO TOP ==============
(function initToTop(){
  const btn = document.getElementById('toTop');
  if (!btn) return;
  const onScroll = () => { if (window.scrollY > 600) btn.classList.add('show'); else btn.classList.remove('show'); };
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();
  btn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
})();

// ============== OKINAWA WEATHER (氣象廳 / JMA, live) ==============
(function initWeather(){
  const wrap = document.getElementById('tvWxDays');
  const upd  = document.getElementById('tvWxUpd');
  if (!wrap) return;

  const ICONS = {
    '1':'<svg viewBox="0 0 24 24" fill="none" stroke="#d9a441" stroke-width="1.6"><circle cx="12" cy="12" r="4.5"/><g stroke-linecap="round"><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19"/></g></svg>',
    '2':'<svg viewBox="0 0 24 24" fill="none" stroke="#9aa2ab" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18h9a4 4 0 0 0 .4-7.98A5.5 5.5 0 0 0 6 9.5 3.75 3.75 0 0 0 7 18z"/></svg>',
    '3':'<svg viewBox="0 0 24 24" fill="none" stroke="#6b93b3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15h9a4 4 0 0 0 .4-7.98A5.5 5.5 0 0 0 6 6.5 3.75 3.75 0 0 0 7 15z"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/></svg>',
    '4':'<svg viewBox="0 0 24 24" fill="none" stroke="#88a9c4" stroke-width="1.6" stroke-linecap="round"><path d="M7 15h9a4 4 0 0 0 .4-7.98A5.5 5.5 0 0 0 6 6.5 3.75 3.75 0 0 0 7 15z"/><path d="M10 19h.01M13 20h.01M16 19h.01"/></svg>'
  };
  const zh = s => (s||'').replace(/　/g,' ').replace(/くもり/g,'多雲').replace(/時々/g,'時').replace(/一時/g,'短暫').replace(/のち/g,'轉').replace(/後/g,'轉').replace(/所により/g,'局部').replace(/を伴う/g,'').replace(/非常に/g,'').trim();
  const setIcons = () => wrap.querySelectorAll('.tv-wx-ic').forEach(e => { if(!e.innerHTML.trim()) e.innerHTML = ICONS[e.dataset.ic] || ICONS['2']; });
  setIcons();

  fetch('https://www.jma.go.jp/bosai/forecast/data/forecast/471000.json')
    .then(r => r.json())
    .then(d => {
      const ts = d[0].timeSeries[0];
      const area = ts.areas.find(a => a.area.code === '471010') || ts.areas[0];
      const codes = area.weatherCodes, ws = area.weathers, defs = ts.timeDefines;
      const cells = wrap.querySelectorAll('.tv-wx-day');
      const labels = ['今日','明日','後天'];
      for (let i = 0; i < 3 && i < codes.length; i++) {
        const c = cells[i];
        c.querySelector('.dy').textContent = labels[i];
        c.querySelector('.tv-wx-ic').innerHTML = ICONS[String(codes[i])[0]] || ICONS['2'];
        c.querySelector('.ws').textContent = zh(ws[i]).slice(0, 10);
        c.querySelector('.tp').innerHTML = '<span style="color:#9b8a6f;font-size:12px">—</span>';
      }
      // temps from weekly forecast (那覇/沖縄)
      try {
        const wk = d[1].timeSeries.find(t => t.areas && t.areas[0].tempsMax);
        const na = wk.areas.find(a => /那覇|沖/.test(a.area.name)) || wk.areas[0];
        cells.forEach((c, i) => {
          const hi = na.tempsMax[i], lo = na.tempsMin[i];
          if (hi || lo) c.querySelector('.tp').innerHTML = (hi ? '<span class="hi">'+hi+'°</span>' : '') + (lo ? ' / <span class="lo">'+lo+'°</span>' : '');
        });
      } catch (e) {}
      if (upd) upd.textContent = '沖繩本島中南部 · 更新於 ' + d[0].reportDatetime.slice(5,16).replace('T',' ');
    })
    .catch(() => { if (upd) upd.textContent = '沖繩本島中南部 · 天氣資料暫時無法載入'; });
})();
