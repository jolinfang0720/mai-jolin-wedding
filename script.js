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
  const zh = s => (s||'')
    .replace(/[　\s]+/g,'')
    .replace(/のち/g,'轉').replace(/時々/g,'時').replace(/一時/g,'短暫')
    .replace(/くもり/g,'多雲').replace(/晴れ/g,'晴').replace(/雪/g,'雪')
    .replace(/所により雨や雷雨/g,'局部雷雨').replace(/所により/g,'')
    .replace(/を伴う/g,'').replace(/非常に/g,'').replace(/後/g,'轉')
    // drop any leftover Japanese time-phrases (朝から昼, にかけて …); keep only the weather essentials
    .replace(/[^晴多雲雨雪雷時轉短暫局部]/g,'');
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

      // Build date -> {hi,lo}. Daily series is authoritative for today/tomorrow;
      // the weekly series fills later dates (and leaves today/tomorrow blank).
      const tmap = {};
      const add = (date, v) => {
        if (v === '' || v == null) return;
        const n = +v; if (isNaN(n)) return;
        if (!tmap[date]) tmap[date] = { hi:n, lo:n };
        else { tmap[date].hi = Math.max(tmap[date].hi, n); tmap[date].lo = Math.min(tmap[date].lo, n); }
      };
      try {
        const dt = d[0].timeSeries.find(t => t.areas && t.areas[0].temps);
        if (dt) {
          const da = dt.areas.find(a => /那覇/.test(a.area.name)) || dt.areas[0];
          dt.timeDefines.forEach((td, i) => add(td.slice(0,10), da.temps[i]));
        }
      } catch (e) {}
      try {
        const wk = d[1].timeSeries.find(t => t.areas && t.areas[0].tempsMax);
        if (wk) {
          const wa = wk.areas.find(a => /那覇|沖/.test(a.area.name)) || wk.areas[0];
          wk.timeDefines.forEach((td, i) => {
            const date = td.slice(0,10);
            if (!tmap[date]) { add(date, wa.tempsMax[i]); add(date, wa.tempsMin[i]); }
          });
        }
      } catch (e) {}

      // date -> "M/D(週X)" using the calendar date (tz-safe), highlight today
      const WD = ['日','一','二','三','四','五','六'];
      const fmtDay = iso => {
        const p = (iso || '').slice(0,10).split('-').map(Number);
        if (p.length < 3 || !p[0]) return '';
        const w = new Date(Date.UTC(p[0], p[1]-1, p[2])).getUTCDay();
        return p[1] + '/' + p[2] + '(' + WD[w] + ')';
      };
      const tkyToday = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Tokyo' });

      for (let i = 0; i < 3 && i < codes.length; i++) {
        const c = cells[i];
        const dISO = (defs[i] || '').slice(0,10);
        c.querySelector('.dy').textContent = fmtDay(defs[i]) || labels[i];
        c.classList.toggle('today', dISO === tkyToday);
        c.querySelector('.tv-wx-ic').innerHTML = ICONS[String(codes[i])[0]] || ICONS['2'];
        c.querySelector('.ws').textContent = zh(ws[i]).slice(0, 8);
        const tp = tmap[dISO];
        c.querySelector('.tp').innerHTML = tp
          ? '<span class="hi">' + tp.hi + '°</span> / <span class="lo">' + tp.lo + '°</span>'
          : '<span style="color:#9b8a6f;font-size:12px">—</span>';
      }
      if (upd) upd.textContent = '沖繩本島中南部 · 更新於 ' + d[0].reportDatetime.slice(5,16).replace('T',' ') + '　·　點擊看完整預報 ↗';
    })
    .catch(() => { if (upd) upd.textContent = '沖繩本島中南部 · 天氣資料暫時無法載入'; });
})();

// ============== DUAL CLOCK (台灣 / 日本, live) ==============
(function initClock(){
  const tw = document.getElementById('clkTW');
  const jp = document.getElementById('clkJP');
  if (!tw || !jp) return;
  const fmt = tz => { try { return new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour12:false }); } catch(e){ return '--:--:--'; } };
  const tick = () => { tw.textContent = fmt('Asia/Taipei'); jp.textContent = fmt('Asia/Tokyo'); };
  tick();
  setInterval(tick, 1000);
})();

// ============== LIVE FX (TWD <-> JPY) + CONVERTER ==============
(function initFx(){
  const twd  = document.getElementById('fxTWD');
  const jpy  = document.getElementById('fxJPY');
  const main = document.getElementById('fxRateMain');
  const sub  = document.getElementById('fxRateSub');
  const upd  = document.getElementById('fxUpd');
  if (!twd || !jpy) return;

  let rate = 0; // JPY per 1 TWD
  const fmtN = (n, d) => (isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits:d }) : '—');
  const fromTWD = () => { if (!rate) return; const v = parseFloat(twd.value); jpy.value = isFinite(v) ? Math.round(v*rate) : ''; };
  const fromJPY = () => { if (!rate) return; const v = parseFloat(jpy.value); twd.value = isFinite(v) ? +(v/rate).toFixed(1) : ''; };
  twd.addEventListener('input', fromTWD);
  jpy.addEventListener('input', fromJPY);

  const apply = (r, when) => {
    if (!(r > 0)) return;
    rate = r;
    main.textContent = '1 TWD ≈ ' + fmtN(r, 2) + ' JPY';
    sub.textContent  = '100 JPY ≈ ' + fmtN(100/r, 1) + ' TWD';
    if (upd) upd.textContent = '即時匯率' + (when ? ' · ' + when + ' 更新' : '');
    fromTWD();
  };

  const load = () => {
    fetch('https://open.er-api.com/v6/latest/TWD')
      .then(r => r.json())
      .then(d => {
        if (d && d.rates && d.rates.JPY) apply(d.rates.JPY, (d.time_last_update_utc || '').slice(5,16));
        else throw new Error('no rate');
      })
      .catch(() => {
        fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/twd.json')
          .then(r => r.json())
          .then(d => { if (d && d.twd && d.twd.jpy) apply(d.twd.jpy, (d.date || '').slice(5)); else throw 0; })
          .catch(() => { if (upd) upd.textContent = '匯率暫時無法載入,請以銀行牌告為準'; });
      });
  };
  load();
  setInterval(load, 30 * 60 * 1000); // refresh every 30 min
})();
