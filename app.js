(() => {
  'use strict';

  const LOG_KEY = 'fbw-log-v1';
  const UI_KEY = 'fbw-ui-v1';
  const STEP = 2.5;

  const $ = (sel, root = document) => root.querySelector(sel);

  function readJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  }

  let log = readJSON(LOG_KEY, {});
  const ui = Object.assign({ week: 1, day: 'A', timerEnd: 0 }, readJSON(UI_KEY, {}));

  const keyOf = (week, day, ex) => `${week}|${day}|${ex}`;
  const entry = (week, day, ex) => log[keyOf(week, day, ex)] || {};

  let saveTimer = 0;
  function setEntry(week, day, ex, patch) {
    const k = keyOf(week, day, ex);
    const next = Object.assign({}, log[k], patch);
    if (!next.w && !next.n && !next.d) delete log[k]; else log[k] = next;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveLog, 250);
  }
  function saveLog() {
    clearTimeout(saveTimer);
    if (!writeJSON(LOG_KEY, log)) toast('Nie udało się zapisać – brak miejsca?');
  }
  const saveUI = () => writeJSON(UI_KEY, ui);

  const fmt = v => String(v).replace('.', ',');
  const parseNum = v => {
    const n = parseFloat(String(v).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  };

  function prevWeight(week, day, ex) {
    for (let w = week - 1; w >= 1; w--) {
      const e = entry(w, day, ex);
      if (e.w) return { w: e.w, week: w };
    }
    return null;
  }

  function weekProgress(week) {
    let done = 0, total = 0;
    for (const day of ['A', 'B']) {
      for (const it of getWorkout(week, day)) {
        if (it.skip) continue;
        total++;
        if (entry(week, day, it.ex).d) done++;
      }
    }
    return { done, total };
  }

  // ---------- Render ----------
  function renderWeeks() {
    const nav = $('#weeks');
    nav.innerHTML = WEEKS.map(w => {
      const p = weekProgress(w);
      const pct = p.total ? Math.round(p.done / p.total * 100) : 0;
      return `<button class="week" data-week="${w}" aria-current="${w === ui.week}" aria-label="Tydzień ${w}">
        <b>${w}</b>${w === 5 ? '<small>deload</small>' : ''}<span class="bar"><i style="width:${pct}%"></i></span></button>`;
    }).join('');
    const cur = nav.querySelector('[aria-current="true"]');
    if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function renderDays() {
    document.querySelectorAll('.days button').forEach(b => {
      b.setAttribute('aria-selected', String(b.dataset.day === ui.day));
    });
  }

  function renderBanner(items) {
    const info = WEEK_INFO[ui.week];
    const active = items.filter(i => !i.skip);
    const done = active.filter(i => entry(ui.week, ui.day, i.ex).d).length;
    const phase = PHASES.find(p => p.weeks.includes(ui.week));
    $('#phaseLabel').textContent = `· tydzień ${ui.week}/9`;
    $('#banner').innerHTML = `
      <span class="tag">${info.tag} · ${phase.label}</span>
      <p>${info.text}</p>
      <span class="progress">Zrobione: ${done} / ${active.length}</span>`;
  }

  function cardHTML(it) {
    const e = entry(ui.week, ui.day, it.ex);
    const prev = prevWeight(ui.week, ui.day, it.ex);
    const cls = ['card', e.d ? 'done' : '', it.skip ? 'skip' : ''].join(' ');
    return `
      <article class="${cls}" data-ex="${it.ex}">
        <div class="card-head">
          <span class="slot">${it.slot}</span>
          <div>
            <h3>${it.name}</h3>
            <div class="meta"><span class="sets">${it.sets} × ${it.reps}</span>${it.tempo !== '—' ? `<span class="tempo">${it.tempo}</span>` : ''}</div>
          </div>
          <button class="check" data-act="done" aria-pressed="${!!e.d}" aria-label="Oznacz jako zrobione">✓</button>
        </div>
        ${it.note ? `<p class="note">${it.note}</p>` : ''}
        <div class="log-row">
          <div class="weight">
            <button data-act="minus" aria-label="Mniej o ${fmt(STEP)} kg">−</button>
            <input data-field="w" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="—" aria-label="Ciężar w kg">
            <span class="unit">kg</span>
            <button data-act="plus" aria-label="Więcej o ${fmt(STEP)} kg">+</button>
          </div>
          ${prev ? `<button class="prev" data-act="prev" data-w="${prev.w}">Ostatnio <b>${fmt(prev.w)} kg</b> · T${prev.week}</button>` : ''}
          <button class="video-btn" data-act="video" aria-expanded="false">▶ Film</button>
        </div>
        <div class="video" hidden></div>
        <textarea class="notes" data-field="n" rows="1" placeholder="Notatki (RIR, ciężary serii, odczucia…)"></textarea>
        <div class="history"></div>
      </article>`;
  }

  function historyHTML(ex) {
    const parts = [];
    for (const w of WEEKS) {
      const e = entry(w, ui.day, ex);
      if (e.w) parts.push(`<span class="${w === ui.week ? 'cur' : ''}">T${w}: ${fmt(e.w)}</span>`);
    }
    return parts.length > 1 ? parts.join('') : '';
  }

  function render() {
    const items = getWorkout(ui.week, ui.day);
    renderWeeks();
    renderDays();
    renderBanner(items);

    const groups = [];
    for (const it of items) {
      const g = it.slot[0];
      let grp = groups.find(x => x.id === g);
      if (!grp) groups.push(grp = { id: g, items: [] });
      grp.items.push(it);
    }

    $('#list').innerHTML = groups.map(g => `
      <section class="group ${g.items.length > 1 ? 'superset' : ''}">
        <div class="group-label"><span>${g.items.length > 1 ? `Superseria ${g.id}` : `Ćwiczenie ${g.id}`}</span>
          ${g.items.length > 1 ? '<span>~1 min → ~3 min</span>' : ''}</div>
        <div class="group-cards">${g.items.map(cardHTML).join('')}</div>
      </section>`).join('');

    // Wartości wpisujemy przez .value, żeby tekst notatek nigdy nie był traktowany jak HTML.
    for (const it of items) {
      const card = $(`.card[data-ex="${it.ex}"]`);
      const e = entry(ui.week, ui.day, it.ex);
      $('[data-field="w"]', card).value = e.w ? fmt(e.w) : '';
      const ta = $('[data-field="n"]', card);
      ta.value = e.n || '';
      autosize(ta);
      $('.history', card).innerHTML = historyHTML(it.ex);
    }
  }

  function refreshCard(card) {
    const ex = card.dataset.ex;
    const e = entry(ui.week, ui.day, ex);
    card.classList.toggle('done', !!e.d);
    $('.check', card).setAttribute('aria-pressed', String(!!e.d));
    $('.history', card).innerHTML = historyHTML(ex);
  }

  function refreshProgress() {
    renderBanner(getWorkout(ui.week, ui.day));
    WEEKS.forEach(w => {
      const p = weekProgress(w);
      const bar = $(`.week[data-week="${w}"] .bar i`);
      if (bar) bar.style.width = (p.total ? Math.round(p.done / p.total * 100) : 0) + '%';
    });
  }

  function autosize(ta) {
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 2 + 'px';
  }

  // ---------- Video ----------
  // Film jest osadzony wyciszony (mute=1) i odtwarzany w stronie (playsinline).
  // Wyciszony film nie przejmuje dźwięku, więc muzyka w słuchawkach gra dalej.
  function embedURL(id) {
    const p = new URLSearchParams({
      autoplay: '1', mute: '1', playsinline: '1', loop: '1', playlist: id,
      rel: '0', modestbranding: '1', controls: '1', iv_load_policy: '3',
    });
    return `https://www.youtube-nocookie.com/embed/${id}?${p}`;
  }

  function closeVideo(card) {
    const box = $('.video', card);
    box.innerHTML = '';
    box.hidden = true;
    $('.video-btn', card).setAttribute('aria-expanded', 'false');
    $('.video-btn', card).textContent = '▶ Film';
  }

  function toggleVideo(card) {
    const ex = EXERCISES[card.dataset.ex];
    const box = $('.video', card);
    if (!box.hidden) return closeVideo(card);
    document.querySelectorAll('.card .video:not([hidden])').forEach(v => closeVideo(v.closest('.card')));
    box.innerHTML = `
      <div class="video-frame ${ex.short ? 'short' : ''}">
        <iframe src="${embedURL(ex.yt)}" title="${ex.name} – film"
          allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen></iframe>
      </div>
      <div class="video-foot"><span>🔇 Wyciszony – muzyka gra dalej. Nie włączaj dźwięku w filmie.</span>
        <a href="https://www.youtube.com/watch?v=${ex.yt}" target="_blank" rel="noopener">YouTube ↗</a></div>`;
    box.hidden = false;
    const btn = $('.video-btn', card);
    btn.setAttribute('aria-expanded', 'true');
    btn.textContent = '✕ Zamknij';
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ---------- Events ----------
  $('#weeks').addEventListener('click', e => {
    const b = e.target.closest('[data-week]');
    if (!b) return;
    saveLog();
    ui.week = +b.dataset.week; saveUI();
    render(); window.scrollTo({ top: 0 });
  });

  document.querySelector('.days').addEventListener('click', e => {
    const b = e.target.closest('[data-day]');
    if (!b || b.dataset.day === ui.day) return;
    saveLog();
    ui.day = b.dataset.day; saveUI();
    render(); window.scrollTo({ top: 0 });
  });

  $('#list').addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const card = btn.closest('.card');
    const ex = card.dataset.ex;
    const input = $('[data-field="w"]', card);
    const act = btn.dataset.act;

    if (act === 'done') {
      const d = !entry(ui.week, ui.day, ex).d;
      setEntry(ui.week, ui.day, ex, { d });
      refreshCard(card); refreshProgress();
      if (d && navigator.vibrate) navigator.vibrate(30);
    } else if (act === 'video') {
      toggleVideo(card);
    } else if (act === 'prev') {
      input.value = fmt(btn.dataset.w);
      setEntry(ui.week, ui.day, ex, { w: btn.dataset.w });
      refreshCard(card);
    } else if (act === 'plus' || act === 'minus') {
      const base = parseNum(input.value) ?? parseNum(btn.closest('.log-row').querySelector('.prev')?.dataset.w) ?? 0;
      const v = Math.max(0, Math.round((base + (act === 'plus' ? STEP : -STEP)) * 100) / 100);
      input.value = fmt(v);
      setEntry(ui.week, ui.day, ex, { w: String(v) });
      refreshCard(card);
    }
  });

  $('#list').addEventListener('input', e => {
    const f = e.target.dataset.field;
    if (!f) return;
    const card = e.target.closest('.card');
    if (f === 'n') {
      autosize(e.target);
      setEntry(ui.week, ui.day, card.dataset.ex, { n: e.target.value });
    } else if (f === 'w') {
      const raw = e.target.value.trim();
      const n = parseNum(raw);
      setEntry(ui.week, ui.day, card.dataset.ex, { w: raw === '' ? '' : (n === null ? raw : String(n)) });
      refreshCard(card);
    }
  });

  $('#list').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset.field === 'w') e.target.blur();
  });

  window.addEventListener('pagehide', saveLog);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveLog(); else syncWakeLock(); });

  // ---------- Rest timer ----------
  const timerEl = $('#timer');
  let tickId = 0, wakeLock = null, buzzed = false;

  async function syncWakeLock() {
    const want = ui.timerEnd > 0 && !document.hidden;
    try {
      if (want && !wakeLock && 'wakeLock' in navigator) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!want && wakeLock) {
        await wakeLock.release(); wakeLock = null;
      }
    } catch { /* brak wsparcia – trudno */ }
  }

  function startTimer(sec) {
    ui.timerEnd = Date.now() + sec * 1000; saveUI();
    buzzed = false;
    runTimer();
  }
  function stopTimer() {
    ui.timerEnd = 0; saveUI();
    clearInterval(tickId);
    timerEl.classList.remove('running', 'finished');
    syncWakeLock();
  }
  function tick() {
    const left = Math.ceil((ui.timerEnd - Date.now()) / 1000);
    const s = Math.max(0, left);
    $('#timerTime').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (left <= 0) {
      timerEl.classList.add('finished');
      if (!buzzed) {
        buzzed = true;
        if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 700]);
      }
      if (left < -60) stopTimer();
    }
  }
  function runTimer() {
    clearInterval(tickId);
    timerEl.classList.add('running');
    timerEl.classList.remove('finished');
    tick();
    tickId = setInterval(tick, 250);
    syncWakeLock();
  }

  timerEl.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.sec) startTimer(+b.dataset.sec);
    else if (b.dataset.add) {
      ui.timerEnd = Math.max(ui.timerEnd, Date.now()) + (+b.dataset.add) * 1000; saveUI();
      buzzed = false; runTimer();
    } else if (b.id === 'timerStop') stopTimer();
  });

  if (ui.timerEnd > Date.now() - 60000 && ui.timerEnd > 0) { buzzed = ui.timerEnd < Date.now(); runTimer(); }
  else if (ui.timerEnd) stopTimer();

  // ---------- Sheets ----------
  $('#rulesBtn').addEventListener('click', () => $('#rulesDlg').showModal());
  $('#menuBtn').addEventListener('click', () => { updateStorageInfo(); $('#menuDlg').showModal(); });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  function updateStorageInfo() {
    const n = Object.values(log).filter(e => e.w || e.n).length;
    $('#storageInfo').textContent = `Zapisane wpisy: ${n}.`;
  }

  $('#exportBtn').addEventListener('click', async () => {
    saveLog();
    const data = JSON.stringify({ app: 'fbw-trening', version: 1, exported: new Date().toISOString(), log }, null, 2);
    const name = `fbw-kopia-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([data], name, { type: 'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Kopia FBW' });
        return;
      }
    } catch (err) { if (err && err.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $('#importInput').addEventListener('change', async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const incoming = data && typeof data.log === 'object' ? data.log : null;
      if (!incoming) throw new Error();
      if (!confirm('Zastąpić obecne wpisy danymi z kopii?')) return;
      log = incoming; saveLog(); render(); updateStorageInfo();
      $('#menuDlg').close(); toast('Kopia wczytana');
    } catch { toast('To nie jest plik kopii FBW'); }
  });

  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('Na pewno usunąć wszystkie ciężary, notatki i odhaczenia? Tego nie da się cofnąć.')) return;
    log = {}; saveLog(); render(); updateStorageInfo(); toast('Wyczyszczono');
  });

  let toastId = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastId); toastId = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- Start ----------
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
