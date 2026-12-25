{
  /* ============================================================
     YOUR DETAILS. This is the only part you need to change.
     Type between the quote marks and save the file.
     ============================================================ */
  const YOUR = {
    phone: '+971 000 0000',       // shown on the page, used by every call button
    whatsapp: '+971 000 0000',    // the number that receives the messages

    // This section stays hidden until you add a real review or a real number.
    review: '',                   // the client's own words
    client: '',                   // name and company
    eventsDelivered: '',          // for example 120
    yearsOfExperience: '',
    googleRating: '',
  };
  /* ============================================================ */

  const PHONE = YOUR.phone.replace(/\D/g, '');
  const WHATSAPP = YOUR.whatsapp.replace(/\D/g, '');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  /* ---------- Contact links ---------- */
  $$('[data-phone]').forEach((e) => { e.textContent = YOUR.phone; });
  $$('[data-contact]').forEach((a) => {
    if (a.dataset.contact === 'call') a.href = 'tel:+' + PHONE;
    else { a.href = waLink('Hello World Events, I would like a free plan.'); a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- Client review and numbers, shown only when filled in ---------- */
  const proof = $('#proof'), figure = $('figure', proof), list = $('dl', proof);
  if (YOUR.review && YOUR.client) {
    $('blockquote', figure).textContent = YOUR.review;
    $('figcaption', figure).textContent = YOUR.client;
    figure.hidden = false;
  }
  [['Events delivered', YOUR.eventsDelivered], ['Years of experience', YOUR.yearsOfExperience], ['Google rating', YOUR.googleRating]].forEach(([k, v]) => {
    if (!v) return;
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = k; dd.textContent = v; row.append(dt, dd); list.append(row);
    list.hidden = false;
  });
  proof.hidden = figure.hidden && list.hidden;

  /* ---------- Navigation ---------- */
  const nav = $('#nav'), menu = $('#menu'), menuBtn = $('#menu-btn');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menu.inert = !open;
    menuBtn.setAttribute('aria-expanded', open);
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', () => setMenu(false));

  /* ---------- Movement linked to scroll, at most once per frame ---------- */
  const rPhoto = $('.r-photo'), build = $('.build'), foot = $('.foot'), giant = $('.giant');
  const cards = $$('.card');
  const set = (el, name, v) => { const s = v.toFixed(4); if (el[name] !== s) { el[name] = s; el.style.setProperty(name, s); } };
  let queued = false;
  const frame = () => {
    queued = false;
    const y = scrollY, vh = innerHeight;
    if (y > 48) nav.classList.add('short'); else if (y < 16) nav.classList.remove('short');
    if (still) return;
    if (rPhoto && y < vh * 1.6) {
      const start = Math.max(0, rPhoto.offsetTop - vh * 0.62), end = rPhoto.offsetTop - vh * 0.06;
      set(rPhoto, '--p', clamp((y - start) / (end - start)));
    }
    const tops = cards.map((c) => c.getBoundingClientRect().top);
    if (tops[0] < vh && tops[3] > -vh) cards.forEach((c, i) => {
      if (i < 3) set(c, '--k', clamp(1 - (tops[i + 1] - tops[i]) / c.offsetHeight) * (3 - i) / 2);
    });
    const f = giant.offsetTop ? giant.getBoundingClientRect() : null;
    if (f && f.top < vh * 1.2) set(foot, '--f', clamp((vh - f.top + f.height * 0.2) / (f.height * 1.1)));
  };
  const capA = $('.cap-a'), capB = $('.cap-b');
  const caps = (w) => { capA.style.opacity = w > 0.16 ? 1 : 0; capB.style.opacity = w < 0.84 ? 1 : 0; };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  frame();

  /* ---------- Drag to compare the drawing with the stand ---------- */
  const compare = $('#compare');
  const wipe = (v) => { build.style.setProperty('--w', v); caps(v); };
  let touched = false;
  compare.addEventListener('input', () => { touched = true; wipe(compare.value / 100); });
  wipe(still ? 0.5 : 0.06);
  if (!still) {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const t0 = performance.now();
      const go = (t) => {
        if (touched) return;
        const k = clamp((t - t0) / 1700), v = 0.06 + 0.5 * (1 - (1 - k) ** 4);
        wipe(v); compare.value = v * 100;
        if (k < 1) requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    }, { threshold: 0.45 });
    seen.observe($('.frame'));
  }

  /* ---------- Sections rise in once ---------- */
  const rise = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-r]').forEach((e) => rise.observe(e));

  /* ---------- Swipe rail ---------- */
  const rail = $('#rail'), prev = $('#prev'), next = $('#next');
  const step = (d) => rail.scrollBy({ left: d * (rail.firstElementChild.offsetWidth + 20), behavior: still ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  rail.addEventListener('keydown', (e) => {
    if (e.target !== rail) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  const ends = () => { prev.disabled = rail.scrollLeft < 8; next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
  rail.addEventListener('scroll', ends, { passive: true });
  addEventListener('resize', ends);
  ends();

  /* ---------- Free plan form: three steps, then WhatsApp ---------- */
  const form = $('#form'), steps = $('#steps'), bar = $('.bar'), back = $('#back'), go = $('#go'), send = $('#send');
  const SIZES = {
    event: ['Under 50', '50 to 150', '150 to 500', 'Over 500', 'Not sure'],
    exhibition: ['Up to 9 m²', '10 to 36 m²', '37 to 100 m²', 'Over 100 m²', 'Not sure'],
  };
  const val = (n) => (form.elements[n] ? form.elements[n].value.trim() : '');
  let at = 1, kind = '';

  const drawSizes = (keep) => {
    const t = val('type') || 'event';
    $('#legend-size').textContent = t === 'event' ? 'How many guests?' : 'How big is the stand?';
    $('#legend-2').textContent = kind ? `Your ${kind.toLowerCase()}` : t === 'event' ? 'Tell us about your event' : 'Tell us about your stand';
    $('#sizes').replaceChildren(...SIZES[t].map((s, i) => {
      const label = document.createElement('label'), input = document.createElement('input'), span = document.createElement('span');
      Object.assign(input, { type: 'radio', name: 'size', id: 'size-' + i, value: s, checked: s === keep });
      span.textContent = s;
      label.append(input, span);
      return label;
    }));
  };

  const fail = (name, text) => {
    $('#err-' + name).textContent = text;
    const input = form.elements[name];
    if (input && input.setAttribute) { input.setAttribute('aria-invalid', !!text); input.setAttribute('aria-describedby', 'err-' + name); }
    return !text;
  };
  /* Take the visitor to the first answer that is missing */
  const check = (n) => {
    if (valid(n)) return true;
    const here = $(`[data-step="${n}"]`, steps), input = $('[aria-invalid="true"]', here);
    if (input) input.focus();
    else $$('.err', here).find((e) => e.textContent).scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    return false;
  };
  const valid = (n) => {
    if (n === 1) return fail('type', val('type') ? '' : 'Choose an event or an exhibition.');
    if (n === 2) return [
      fail('city', val('city') ? '' : 'Add the city, so we can check venues.'),
      fail('date', val('date') || form.elements.nodate.checked ? '' : 'Pick a date, or tick the box above.'),
      fail('size', val('size') ? '' : 'Choose a size. “Not sure” is fine.'),
    ].every(Boolean);
    return [
      fail('name', val('name') ? '' : 'Add your name, so we know who to ask for.'),
      fail('phone', val('phone').replace(/\D/g, '').length >= 7 ? '' : 'Add a number we can reach you on.'),
    ].every(Boolean);
  };

  const day = () => {
    if (form.elements.nodate.checked || !val('date')) return 'No date yet';
    const [y, m, d] = val('date').split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const answers = () => [
    ['Planning', kind || (val('type') === 'exhibition' ? 'Exhibition stand' : 'Event')],
    ['City', val('city')], ['Date', day()],
    [val('type') === 'exhibition' ? 'Stand size' : 'Guests', val('size')],
    ['Name', val('name')], ['Phone', val('phone')],
  ];

  const show = (n, focus = true) => {
    const from = steps.offsetHeight, dir = n >= at ? 'fwd' : 'bwd';
    $$('[data-step]', steps).forEach((s) => { s.hidden = +s.dataset.step !== n; s.classList.remove('fwd', 'bwd'); });
    const now = $(`[data-step="${n}"]`, steps);
    if (n !== at) now.classList.add(dir);
    at = n;
    back.hidden = n === 1 || n === 4;
    go.hidden = n > 2;
    send.hidden = n !== 3;
    $('.nav-form').hidden = n === 4;
    bar.style.setProperty('--done', Math.min(n, 3) / 3);
    bar.setAttribute('aria-valuenow', Math.min(n, 3));
    const to = now.offsetHeight;
    if (!still && from && from !== to) {
      steps.style.height = from + 'px';
      void steps.offsetHeight;
      steps.style.height = to + 'px';
      setTimeout(() => { steps.style.height = ''; }, 600);
    }
    if (focus) {
      $('legend, h3', now).focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top;
      if (top < 84 || top > innerHeight * 0.6) scrollTo({ top: scrollY + top - 100, behavior: still ? 'auto' : 'smooth' });
    }
    save();
  };

  /* Answers survive a page reload in this tab */
  const FIELDS = ['city', 'date', 'name', 'phone'];
  const save = () => {
    try {
      const d = { at: Math.min(at, 3), kind, type: val('type'), size: val('size'), nodate: form.elements.nodate.checked };
      FIELDS.forEach((f) => { d[f] = val(f); });
      sessionStorage.setItem('we-plan', JSON.stringify(d));
    } catch { /* storage is off: the form still works */ }
  };
  const clean = () => { form.elements.date.disabled = form.elements.nodate.checked; };
  try {
    const d = JSON.parse(sessionStorage.getItem('we-plan'));
    if (d && d.type) {
      kind = d.kind || '';
      form.elements.type.value = d.type;
      FIELDS.forEach((f) => { form.elements[f].value = d[f] || ''; });
      form.elements.nodate.checked = !!d.nodate;
      drawSizes(d.size);
      clean();
      show(d.at, false);
    } else drawSizes();
  } catch { drawSizes(); }

  const today = new Date();
  form.elements.date.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');

  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (n === 'nodate') { clean(); fail('date', ''); }
    if (n && $('#err-' + n) && $('#err-' + n).textContent) fail(n, '');
    if (n === 'type') { kind = ''; drawSizes(); }
    save();
  });
  // Tapping a choice moves on by itself; keyboard users press Continue
  $('.picks').addEventListener('click', (e) => { if (e.detail && e.target.matches('input') === false) setTimeout(() => { if (at === 1 && val('type')) show(2); }, 320); });
  go.addEventListener('click', () => { if (check(at)) show(at + 1); });
  back.addEventListener('click', () => show(at - 1));
  send.addEventListener('click', (e) => {
    if (!check(3)) { e.preventDefault(); return; }
    const list = answers();
    const link = waLink('Hello World Events, I would like a free plan.\n\n' + list.map(([k, v]) => `${k}: ${v}`).join('\n'));
    send.href = link;
    $('#again').href = link;
    $('#summary').replaceChildren(...list.map(([k, v]) => {
      const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v; row.append(dt, dd);
      return row;
    }));
    setTimeout(() => show(4), 250);
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('input')) return;
    e.preventDefault();
    (at === 3 ? send : go).click();
  });

  /* Buttons elsewhere on the page start the form at the right step */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-choose]');
    if (!a) return;
    const same = val('type') === a.dataset.choose;
    kind = a.dataset.kind || '';
    form.elements.type.value = a.dataset.choose;
    fail('type', '');
    drawSizes(same ? val('size') : '');
    show(2, false);
  });

  /* On phones the floating buttons step aside while the form is on screen */
  const float = $('.float');
  new IntersectionObserver(([e]) => float.classList.toggle('away', e.isIntersecting), { rootMargin: '-25% 0px -15% 0px' }).observe($('#plan'));

  /* Light the hero sign letter by letter */
  $$('.hero .sign').forEach((s) => $$('path', s).forEach((p, i) => p.style.setProperty('--i', i)));
}
