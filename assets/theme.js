/* Barraca theme script: phone menu, next truck stop, price estimator, enquiry prefill, menu switch. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const aud = (n) => '$' + Math.round(n).toLocaleString('en-AU');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  function menu() {
    const button = $('.mb'), panel = $('#mm');
    if (!button || button.dataset.on) return;
    button.dataset.on = 1;
    const set = (open) => { panel.classList.toggle('open', open); panel.inert = !open; button.setAttribute('aria-expanded', open); };
    set(false);
    button.addEventListener('click', () => set(!panel.classList.contains('open')));
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) { set(false); button.focus(); } });
  }

  // The Gold Coast is always UTC+10, with no daylight saving.
  const mins = (t) => { const [h, m] = String(t).split(':'); return +h * 60 + (+m || 0); };
  const clock = (t) => { const m = mins(t), h = Math.floor(m / 60); return (h % 12 || 12) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm'); };
  function nextStop(now = Date.now()) {
    const data = $('#truck-stops') && JSON.parse($('#truck-stops').textContent);
    if (!data || !data.stops.length) return null;
    const local = new Date(now + 36e6), minute = local.getUTCHours() * 60 + local.getUTCMinutes();
    for (let k = 0; k < 28; k++) {
      const day = new Date(local.getTime() + k * 864e5);
      if (data.closed.includes(day.toISOString().slice(0, 10))) continue;
      const hit = data.stops.filter((s) => +s.day === day.getUTCDay() && (k || minute < mins(s.end))).sort((a, b) => mins(a.start) - mins(b.start))[0];
      if (!hit) continue;
      const open = !k && minute >= mins(hit.start), name = day.toLocaleDateString('en-AU', { weekday: 'long', timeZone: 'UTC' });
      const date = day.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
      return { ...hit, open, when: k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : k < 7 ? name : `${name} ${date}` };
    }
    return null;
  }
  function truck() {
    const s = nextStop();
    $$('.stops li.next').forEach((li) => { li.classList.remove('next'); $('em', li).textContent = ''; });
    $$('[data-nextline]').forEach((e) => { e.hidden = !s; });
    if (!s) return;
    const when = s.when.replace(/^T(oday|omorrow)/, 't$1'), state = s.open ? `Serving now, until ${clock(s.end)}` : 'Next stop' + (/^t| /.test(when) ? ', ' + when : '');
    $$(`[data-stop="${s.n}"]`).forEach((li) => { li.classList.add('next'); $('em', li).textContent = state; });
    $$('[data-nextline] span').forEach((e) => { e.textContent = s.open ? `Serving now in ${s.suburb || s.place}, until ${clock(s.end)}` : `Next stop: ${s.suburb || s.place}, ${when} at\u00a0${clock(s.start)}`; });
  }

  function quote(form) {
    if (form.dataset.on) return;
    form.dataset.on = 1;
    const range = form.elements.guests, out = $('[data-total]', form);
    let shown = 0, raf;
    const run = () => {
      const pick = $('[name=package]:checked', form), n = +range.value, total = pick.dataset.price * n;
      $('[data-guests]', form).textContent = n;
      $('[data-inc]', form).textContent = aud(total * 1.1);
      range.style.setProperty('--p', (n - range.min) / (range.max - range.min));
      cancelAnimationFrame(raf);
      const from = shown, start = performance.now();
      if (calm.matches || !from) { shown = total; out.textContent = aud(total); return; }
      const step = (t) => {
        const k = Math.min(1, Math.max(0, (t - start) / 420));
        shown = from + (total - from) * (1 - (1 - k) ** 3);
        out.textContent = aud(shown);
        if (k < 1) raf = requestAnimationFrame(step); else shown = total;
      };
      raf = requestAnimationFrame(step);
    };
    form.addEventListener('input', run);
    run();
  }

  // Carry the package and guest count from the estimator into the enquiry form.
  function prefill() {
    const q = new URLSearchParams(location.search), box = $('[data-chosen]'), pack = q.get('package'), guests = parseInt(q.get('guests'), 10);
    if (guests > 0 && guests < 5000) $$('[data-fill=guests]').forEach((i) => { if (!i.value) i.value = guests; });
    if (box && pack && pack.length < 60) {
      $('span', box).textContent = guests > 0 ? `${pack} for ${guests} guests` : pack;
      $('[name="contact[package]"]', box).value = pack;
      $('[name="contact[estimate]"]', box).value = guests > 0 ? `${guests} guests` : '';
      box.hidden = false;
    }
    const date = $('.eform input[type=date]');
    if (date) date.min = new Date(Date.now() + 36e6).toISOString().slice(0, 10);
    $('[data-sent]')?.focus();
  }

  function filter(box) {
    if (box.dataset.on) return;
    box.dataset.on = 1;
    box.hidden = false;
    const run = () => {
      const where = $('input:checked', box).value;
      $$('[data-where]', box.closest('.menu')).forEach((d) => { d.hidden = d.dataset.where !== 'both' && d.dataset.where !== where; });
    };
    box.addEventListener('change', run);
    run();
  }

  const start = () => { menu(); truck(); $$('[data-quote]').forEach(quote); $$('[data-filter]').forEach(filter); prefill(); };
  start();
  setInterval(truck, 60000);
  document.addEventListener('shopify:section:load', start);
  window.barracaNextStop = nextStop;
})();
