/* ============ A Date in Paris — free ============ */
(function () {
  'use strict';

  const app = document.getElementById('app');

  const MOMENTS = window.PARIS_MOMENTS;

  const SKINS = ['#f8dfca', '#eec3a0', '#c99367', '#8d5a3c'];
  const SKIN_NAMES = ['Light', 'Tan', 'Olive', 'Deep'];
  const HAIR_COLORS = ['#2a1c1a', '#5b3a26', '#d9a85c', '#b4532f'];
  const HAIR_COLOR_NAMES = ['Black', 'Brown', 'Blonde', 'Red'];
  const OUTFITS = ['#a8433a', '#3d5f8c', '#2f6b57', '#6d3f8a'];
  const OUTFIT_NAMES = ['Red', 'Blue', 'Green', 'Plum'];
  const HAIR_STYLES = ['Short', 'Long', 'Bun', 'Curly'];
  const DEFAULT_YOU = { s: 1, h: 0, c: 0, o: 1 };
  const DEFAULT_THEM = { s: 0, h: 1, c: 1, o: 0 };

  const DEFAULT_CUP = 'You still owe me a coffee from our first call.';
  const DEFAULT_TOWER = 'The tower is already lit for you.';
  const DEFAULT_Q = 'Will you go out with me?';

  /* ---------- helpers ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = (s, n) => String(s == null ? '' : s).trim().slice(0, n == null ? 80 : n);

  function b64e(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function baseUrl() { return location.href.split('#')[0]; }

  async function copyText(t) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); return true; }
    } catch (e) { /* fall through */ }
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove();
    return ok;
  }

  function cityCode(city) {
    const letters = String(city || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    return letters || 'YOU';
  }

  /* ---------- scene ---------- */
  function towerSVG() {
    return `<svg viewBox="-10 -20 240 440" class="tower-svg" aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe9b8"/><stop offset=".45" stop-color="#f3b568"/><stop offset="1" stop-color="#8f4a3b"/>
        </linearGradient>
        <clipPath id="tc"><path d="M110 6 C102 84 90 168 74 238 C62 292 50 344 26 400 L70 400 C78 372 90 348 110 322 C130 348 142 372 150 400 L194 400 C170 344 158 292 146 238 C130 168 118 84 110 6 Z"/></clipPath>
      </defs>
      <ellipse cx="110" cy="404" rx="120" ry="14" fill="rgba(255,196,130,.22)"/>
      <path d="M110 6 C102 84 90 168 74 238 C62 292 50 344 26 400 L70 400 C78 372 90 348 110 322 C130 348 142 372 150 400 L194 400 C170 344 158 292 146 238 C130 168 118 84 110 6 Z" fill="url(#tg)" opacity=".94"/>
      <g clip-path="url(#tc)" stroke="rgba(70,28,26,.38)" stroke-width="2" fill="none">
        <path d="M84 100 H136 M80 140 H140 M76 180 H144 M70 220 H150 M172 310 H48 M180 350 H40"/>
        <path d="M86 100 L142 180 M134 100 L78 180 M72 220 L182 350 M148 220 L38 350 M110 6 V400"/>
      </g>
      <path d="M110 -14 V6" stroke="#ffe9b8" stroke-width="3"/>
      <circle cx="110" cy="44" r="5" fill="#fff6d8"/>
      <rect x="64" y="236" width="92" height="7" rx="2" fill="#7a3f33" opacity=".85"/>
      <rect x="40" y="336" width="140" height="8" rx="2" fill="#7a3f33" opacity=".85"/>
    </svg>`;
  }

  function citySVG() {
    const B = [[34,78],[46,102],[30,64],[52,110],[38,86],[44,120],[28,70],[50,98],[36,74],[40,112],[26,88],[48,104],[32,68],[54,96],[40,82],[36,118],[44,72],[30,100],[52,90],[28,76],[46,108],[34,66],[50,114],[40,88],[32,80],[44,102],[30,94]];
    let x = 0, out = '<g>';
    B.forEach((b, i) => {
      const w = b[0], h = b[1], y = 200 - h;
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0d0b26"/>`;
      out += `<polygon points="${x},${y} ${x + w * .14},${y - 7} ${x + w * .86},${y - 7} ${x + w},${y}" fill="#0d0b26"/>`;
      const cols = Math.max(1, Math.floor((w - 8) / 9));
      const rows = Math.floor((h - 16) / 14);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const lit = ((i * 7 + r * 3 + c * 5) % 5) < 2;
        if (!lit) continue;
        out += `<rect x="${x + 5 + c * 9}" y="${y + 10 + r * 14}" width="4" height="6" fill="${(i + r + c) % 3 ? '#ffcf85' : '#ff9f6e'}" opacity=".7"/>`;
      }
      x += w;
    });
    out += '</g>';
    return `<svg viewBox="0 0 ${x} 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${out}</svg>`;
  }

  function sceneHTML() {
    let stars = '';
    for (let i = 0; i < 90; i++) {
      const x = (Math.random() * 100).toFixed(2);
      const y = (Math.random() * 64).toFixed(2);
      const s = (Math.random() * 2 + 1).toFixed(1);
      const d = (Math.random() * 5).toFixed(2);
      const o = (Math.random() * .6 + .3).toFixed(2);
      stars += `<span style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;opacity:${o};animation-delay:-${d}s"></span>`;
    }
    return `<div class="scene" aria-hidden="true">
      <div class="sky"></div>
      <div class="stars">${stars}</div>
      <div class="moon"></div>
      <div class="tower-wrap">${towerSVG()}</div>
      <div class="city">${citySVG()}</div>
      <div class="river"><div class="river-glow"></div><div class="river-shimmer"></div></div>
    </div>`;
  }

  document.addEventListener('pointermove', (e) => {
    const x = (e.clientX / window.innerWidth - .5) * 2;
    const y = (e.clientY / window.innerHeight - .5) * 2;
    document.querySelectorAll('.scene').forEach(s => {
      s.style.setProperty('--px', x.toFixed(3));
      s.style.setProperty('--py', y.toFixed(3));
    });
  });

  /* ---------- characters ---------- */
  function lookIdx(v, d) { v = parseInt(v, 10); return (v >= 0 && v <= 3) ? v : d; }
  function normLook(l, d) {
    l = l || {};
    return { s: lookIdx(l.s, d.s), h: lookIdx(l.h, d.h), c: lookIdx(l.c, d.c), o: lookIdx(l.o, d.o) };
  }

  function hairSVG(style, color) {
    const cap = `<path d="M-18.2 -2 A18.2 18.2 0 0 1 18.2 -2 Q12 -3 8 -6 Q2 -2 -6 -5 Q-13 -3 -18.2 -2 Z" fill="${color}"/>`;
    if (style === 1) {
      return {
        back: `<path d="M-19 -4 Q-23 14 -20 33 Q-15 37 -10 32 L-10 -2 Q0 -8 10 -2 L10 32 Q15 37 20 33 Q23 14 19 -4 Z" fill="${color}"/>`,
        front: cap
      };
    }
    if (style === 2) {
      return { back: `<circle cx="0" cy="-23" r="8.5" fill="${color}"/>`, front: cap };
    }
    if (style === 3) {
      return {
        back: `<circle cx="-13" cy="-10" r="10" fill="${color}"/><circle cx="0" cy="-15" r="11.5" fill="${color}"/><circle cx="13" cy="-10" r="10" fill="${color}"/>`,
        front: `<path d="M-17 -4 A17 17 0 0 1 17 -4 Q8 -9 0 -8 Q-9 -9 -17 -4 Z" fill="${color}"/>`
      };
    }
    return { back: '', front: cap };
  }

  function personBody(look, dir) {
    const skin = SKINS[look.s], hair = HAIR_COLORS[look.c], outfit = OUTFITS[look.o];
    const hs = hairSVG(look.h, hair);
    return `<g class="person">
      <rect class="leg legL" x="-15" y="96" width="11" height="33" rx="5.5" fill="#2b2540"/>
      <rect class="leg legR" x="4" y="96" width="11" height="33" rx="5.5" fill="#2b2540"/>
      <rect x="-17" y="126" width="15" height="8" rx="4" fill="#120f24"/>
      <rect x="2" y="126" width="15" height="8" rx="4" fill="#120f24"/>
      <g class="torso">
        <path d="M-20 58 Q-20 50 -12 50 L12 50 Q20 50 20 58 L22 100 Q0 105 -22 100 Z" fill="${outfit}"/>
        <path d="M-6 51 L0 62 L6 51" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M${18 * dir} 64 L${39 * dir} 85" stroke="${outfit}" stroke-width="9" stroke-linecap="round" fill="none"/>
        <circle cx="${41 * dir}" cy="86" r="5.2" fill="${skin}"/>
        <g transform="translate(0,36)">
          ${hs.back}
          <circle r="18" fill="${skin}"/>
          ${hs.front}
          <circle cx="-6" cy="2" r="1.9" fill="#2a1c1a"/><circle cx="6" cy="2" r="1.9" fill="#2a1c1a"/>
          <path d="M-4.5 8 Q0 12.5 4.5 8" fill="none" stroke="#7d4136" stroke-width="1.9" stroke-linecap="round"/>
          <circle cx="-11.5" cy="7.5" r="2.6" fill="rgba(226,100,100,.3)"/><circle cx="11.5" cy="7.5" r="2.6" fill="rgba(226,100,100,.3)"/>
        </g>
      </g>
    </g>`;
  }

  function coupleSVG(them, you) {
    return `<svg class="couple-svg" viewBox="0 0 180 140" aria-hidden="true">
      <g transform="translate(50,4)">${personBody(them, 1)}</g>
      <g transform="translate(130,4)">${personBody(you, -1)}</g>
    </svg>`;
  }

  /* ---------- draft ---------- */
  function loadDraft() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem('paris-draft') || '{}') || {}; } catch (e) { d = {}; }
    const ids = MOMENTS.map(m => m.id);
    return {
      to: clean(d.to, 24), from: clean(d.from, 24), city: clean(d.city, 30),
      moments: Array.isArray(d.moments) ? d.moments.filter(m => ids.includes(m)) : ['cafe', 'lock'],
      cupNote: clean(d.cupNote, 180), towerNote: clean(d.towerNote, 180),
      question: clean(d.question, 120), yesLabel: clean(d.yesLabel, 24),
      you: normLook(d.you, DEFAULT_YOU), them: normLook(d.them, DEFAULT_THEM)
    };
  }
  let draft = loadDraft();
  function saveDraft() { try { localStorage.setItem('paris-draft', JSON.stringify(draft)); } catch (e) { /* ignore */ } }

  /* ---------- landing ---------- */
  function renderLanding() {
    document.body.className = 'theme-night';
    app.innerHTML = `<div class="landing">
      ${sceneHTML()}
      <div class="landing-inner">
        <header class="landing-top">
          <span class="brand">✦ A Date in Paris</span>
          <span class="free-tag">free</span>
        </header>
        <section class="hero">
          <p class="kicker">A GIFT FOR LONG DISTANCE</p>
          <h1>Take your partner<br>on a date in Paris.</h1>
          <p class="lead">Make an invitation they open on their phone. They walk Paris with you, stop by stop, and answer your question under the tower.</p>
          <a class="btn gold big" href="#/make/1">Ask them out</a>
          <p class="tiny">Free to make. Free to send. No account. No payment.</p>
        </section>
        <section class="how">
          <div class="how-card"><b>1</b><h3>Pick your moments</h3><p>Choose the stops: a café, flowers, crêpes, a love lock, a dance by the river.</p></div>
          <div class="how-card"><b>2</b><h3>Write your little letters</h3><p>Add your names, their city, and the question you want to ask.</p></div>
          <div class="how-card"><b>3</b><h3>Send their invitation</h3><p>You get one link. Send it to them. They open it on any phone.</p></div>
        </section>
        <p class="landing-foot">Made for the ones far away.</p>
      </div>
    </div>`;
    window.scrollTo(0, 0);
  }

  /* ---------- builder ---------- */
  function whoReady() { return !!(draft.to.trim() && draft.from.trim() && draft.city.trim()); }

  function builderMoments() {
    const chosen = draft.moments;
    return `<p class="kicker">STEP 1 OF 5</p>
      <h1>What do you want to do on your date?</h1>
      <p class="sub">Pick the moments you want to share. The tower at night is always the last stop.</p>
      <div class="moment-grid">
        ${MOMENTS.map(m => `<button type="button" class="moment-chip${chosen.includes(m.id) ? ' on' : ''}" data-id="${m.id}" aria-pressed="${chosen.includes(m.id)}"><span class="mi">${m.icon}</span><span>${esc(m.name)}</span></button>`).join('')}
      </div>
      <div class="builder-actions">
        <span class="count" id="count">${chosen.length} chosen</span>
        <button class="btn primary" id="next"${chosen.length ? '' : ' disabled'}>Continue</button>
      </div>`;
  }

  function lookPanel(who, title, look) {
    const dot = (kind, i, color, label) =>
      `<button type="button" class="sw${look[kind] === i ? ' on' : ''}" data-who="${who}" data-kind="${kind}" data-val="${i}" title="${label}" aria-label="${label}" aria-pressed="${look[kind] === i}" style="--c:${color}"></button>`;
    const styleBtn = (i, label) =>
      `<button type="button" class="sw-text${look.h === i ? ' on' : ''}" data-who="${who}" data-kind="h" data-val="${i}" aria-pressed="${look.h === i}">${label}</button>`;
    return `<div class="look-panel">
      <h3>${title}</h3>
      <div class="look-row"><span>Skin</span><div class="sws">${SKINS.map((c, i) => dot('s', i, c, SKIN_NAMES[i])).join('')}</div></div>
      <div class="look-row"><span>Hair</span><div class="sws">${HAIR_STYLES.map((n, i) => styleBtn(i, n)).join('')}</div></div>
      <div class="look-row"><span>Color</span><div class="sws">${HAIR_COLORS.map((c, i) => dot('c', i, c, HAIR_COLOR_NAMES[i])).join('')}</div></div>
      <div class="look-row"><span>Outfit</span><div class="sws">${OUTFITS.map((c, i) => dot('o', i, c, OUTFIT_NAMES[i])).join('')}</div></div>
    </div>`;
  }

  function builderWho() {
    return `<p class="kicker">STEP 2 OF 5</p>
      <h1>Make the two of you</h1>
      <p class="sub">Add your names and their city. Then choose how you both look on the date.</p>
      <div class="field-grid">
        <div class="field"><label for="f-to">Their first name</label><input id="f-to" maxlength="24" autocomplete="off" placeholder="Emily" value="${esc(draft.to)}"></div>
        <div class="field"><label for="f-from">Your name</label><input id="f-from" maxlength="24" autocomplete="off" placeholder="Jake" value="${esc(draft.from)}"></div>
      </div>
      <div class="field"><label for="f-city">Their city</label><span class="help">Their flight to Paris leaves from here.</span><input id="f-city" maxlength="30" autocomplete="off" placeholder="Chicago" value="${esc(draft.city)}"></div>
      <div class="look-preview" id="lookPreview">${coupleSVG(draft.them, draft.you)}</div>
      <p class="look-cap">You two, hand in hand. Pick a look for each of you.</p>
      <div class="looks">
        ${lookPanel('them', 'Their look', draft.them)}
        ${lookPanel('you', 'Your look', draft.you)}
      </div>
      <div class="builder-actions"><span></span><button class="btn primary" id="next"${whoReady() ? '' : ' disabled'}>Continue</button></div>`;
  }

  function builderLetters() {
    return `<p class="kicker">STEP 3 OF 5</p>
      <h1>Write your little letters</h1>
      <p class="sub">Short notes, in your own words. Leave them empty to use our lines.</p>
      <div class="field"><label for="f-cup">A note under their cup ☕</label><textarea id="f-cup" rows="2" maxlength="180" placeholder="${esc(DEFAULT_CUP)}">${esc(draft.cupNote)}</textarea></div>
      <div class="field"><label for="f-tower">A line at the tower 🗼</label><textarea id="f-tower" rows="2" maxlength="180" placeholder="${esc(DEFAULT_TOWER)}">${esc(draft.towerNote)}</textarea></div>
      <div class="builder-actions"><span></span><button class="btn primary" id="next">Continue</button></div>`;
  }

  function builderQuestion() {
    return `<p class="kicker">STEP 4 OF 5</p>
      <h1>Ask your question</h1>
      <p class="sub">They see it under the tower, at the end of the date.</p>
      <div class="field"><label for="f-q">Your question</label><input id="f-q" maxlength="120" autocomplete="off" placeholder="${esc(DEFAULT_Q)}" value="${esc(draft.question)}"></div>
      <div class="field"><label for="f-yes">Their yes button says</label><input id="f-yes" maxlength="24" autocomplete="off" placeholder="Yes, I’ll go" value="${esc(draft.yesLabel)}"></div>
      <div class="builder-actions"><span></span><button class="btn primary" id="next">Continue</button></div>`;
  }

  function giftFromDraft() {
    return {
      v: 1,
      to: draft.to.trim(), from: draft.from.trim(), city: draft.city.trim(),
      moments: MOMENTS.map(m => m.id).filter(id => draft.moments.includes(id)),
      cupNote: draft.cupNote.trim(), towerNote: draft.towerNote.trim(),
      question: draft.question.trim() || DEFAULT_Q,
      yesLabel: draft.yesLabel.trim() || 'Yes',
      you: draft.you, them: draft.them
    };
  }

  function builderSend() {
    const g = giftFromDraft();
    const code = b64e(JSON.stringify(g));
    const link = baseUrl() + '#/gift/' + code;
    const chosen = MOMENTS.filter(m => g.moments.includes(m.id));
    return `<p class="kicker">STEP 5 OF 5</p>
      <h1>Your invitation is ready</h1>
      <p class="sub">Send this link to ${esc(g.to)}. Only someone with the link can open it.</p>
      <div class="summary">
        <div class="sum-row"><span>From</span><b>${esc(g.from)}</b></div>
        <div class="sum-row"><span>To</span><b>${esc(g.to)}</b></div>
        <div class="sum-row"><span>Flight</span><b>${esc(cityCode(g.city))} → PAR</b></div>
        <div class="sum-row"><span>Stops</span><b>${chosen.map(m => m.icon + ' ' + esc(m.name)).join(' · ')} · 🗼 The tower</b></div>
        <div class="sum-row"><span>Question</span><b>${esc(g.question)}</b></div>
      </div>
      <div class="field"><label for="linkBox">Your private link</label>
        <div class="link-row"><input id="linkBox" readonly value="${esc(link)}"><button class="btn primary" id="copyLink">Copy link</button></div>
        <span class="help" id="copyHint">Tap “Open their side” to see what ${esc(g.to)} will see.</span>
      </div>
      <div class="end-row">
        <a class="btn ghost" href="#/gift/${code}" style="border-color:#d9c7b6;color:#3a2c3c">Open their side</a>
        <button class="link-btn" id="resetDraft" type="button">Start over</button>
      </div>`;
  }

  function renderBuilder(step) {
    if (step > 1 && !whoReady()) step = 2;
    if (step === 5 && !draft.moments.length) step = 1;
    if (step < 1) step = 1;
    if (step > 5) step = 5;
    if (location.hash !== '#/make/' + step) { try { history.replaceState(null, '', '#/make/' + step); } catch (e) { /* ignore */ } }
    document.body.className = 'theme-day';
    const body = step === 1 ? builderMoments()
      : step === 2 ? builderWho()
      : step === 3 ? builderLetters()
      : step === 4 ? builderQuestion()
      : builderSend();
    app.innerHTML = `<div class="builder">
      <header class="builder-top">
        <a class="back" href="${step === 1 ? '#/' : '#/make/' + (step - 1)}">← ${step === 1 ? 'Home' : 'Back'}</a>
        <span class="brand">✦ A Date in Paris</span>
        <span class="step-label">Step ${step} of 5</span>
      </header>
      <div class="builder-progress"><i style="width:${step / 5 * 100}%"></i></div>
      <main class="builder-card">${body}</main>
    </div>`;
    bindBuilder(step);
    window.scrollTo(0, 0);
  }

  function bindBuilder(step) {
    if (step === 1) {
      $('.moment-grid', app).addEventListener('click', (e) => {
        const chip = e.target.closest('.moment-chip');
        if (!chip) return;
        const id = chip.dataset.id;
        const i = draft.moments.indexOf(id);
        if (i >= 0) draft.moments.splice(i, 1); else draft.moments.push(id);
        draft.moments = MOMENTS.map(m => m.id).filter(x => draft.moments.includes(x));
        saveDraft();
        chip.classList.toggle('on', draft.moments.includes(id));
        chip.setAttribute('aria-pressed', draft.moments.includes(id));
        $('#count').textContent = draft.moments.length + ' chosen';
        $('#next').disabled = !draft.moments.length;
      });
      $('#next').addEventListener('click', () => { location.hash = '#/make/2'; });
    } else if (step === 2) {
      const map = { 'f-to': 'to', 'f-from': 'from', 'f-city': 'city' };
      Object.keys(map).forEach(id => {
        $('#' + id).addEventListener('input', (e) => {
          draft[map[id]] = e.target.value;
          saveDraft();
          $('#next').disabled = !whoReady();
        });
      });
      const looks = $('.looks', app);
      if (looks) looks.addEventListener('click', (e) => {
        const b = e.target.closest('.sw,.sw-text');
        if (!b) return;
        draft[b.dataset.who][b.dataset.kind] = parseInt(b.dataset.val, 10);
        saveDraft();
        b.parentElement.querySelectorAll('button').forEach(x => {
          const on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', on);
        });
        const pv = $('#lookPreview');
        if (pv) pv.innerHTML = coupleSVG(draft.them, draft.you);
      });
      $('#next').addEventListener('click', () => { if (whoReady()) location.hash = '#/make/3'; });
      const first = $('#f-to');
      if (first && !draft.to) setTimeout(() => { try { first.focus(); } catch (e) { /* ignore */ } }, 100);
    } else if (step === 3) {
      const map = { 'f-cup': 'cupNote', 'f-tower': 'towerNote' };
      Object.keys(map).forEach(id => {
        $('#' + id).addEventListener('input', (e) => { draft[map[id]] = e.target.value; saveDraft(); });
      });
      $('#next').addEventListener('click', () => { location.hash = '#/make/4'; });
    } else if (step === 4) {
      const map = { 'f-q': 'question', 'f-yes': 'yesLabel' };
      Object.keys(map).forEach(id => {
        $('#' + id).addEventListener('input', (e) => { draft[map[id]] = e.target.value; saveDraft(); });
      });
      $('#next').addEventListener('click', () => { location.hash = '#/make/5'; });
    } else if (step === 5) {
      const box = $('#linkBox'), hint = $('#copyHint'), btn = $('#copyLink');
      btn.addEventListener('click', async () => {
        const ok = await copyText(box.value);
        if (ok) {
          hint.textContent = 'Copied. Send it to ' + draft.to.trim() + '.';
          btn.textContent = 'Copied ✓';
          setTimeout(() => { btn.textContent = 'Copy link'; }, 1800);
        } else {
          box.focus(); box.select();
          hint.textContent = 'Press Ctrl + C to copy the link.';
        }
      });
      $('#resetDraft').addEventListener('click', () => {
        try { localStorage.removeItem('paris-draft'); } catch (e) { /* ignore */ }
        draft = loadDraft();
        draft.to = ''; draft.from = ''; draft.city = '';
        draft.moments = ['cafe', 'lock']; draft.cupNote = ''; draft.towerNote = ''; draft.question = ''; draft.yesLabel = '';
        saveDraft();
        location.hash = '#/make/1';
      });
    }
  }

  /* ---------- gift ---------- */
  function normalizeGift(d) {
    d = d || {};
    const ids = MOMENTS.map(m => m.id);
    let moments = Array.isArray(d.moments) ? d.moments.filter(m => ids.includes(m)) : [];
    if (!moments.length) moments = ['cafe', 'lock'];
    return {
      to: clean(d.to, 24) || 'You',
      from: clean(d.from, 24) || 'Someone',
      city: clean(d.city, 30) || 'Somewhere',
      moments,
      cupNote: clean(d.cupNote, 180) || DEFAULT_CUP,
      towerNote: clean(d.towerNote, 180) || DEFAULT_TOWER,
      question: clean(d.question, 120) || DEFAULT_Q,
      yesLabel: clean(d.yesLabel, 24) || 'Yes',
      you: normLook(d.you, DEFAULT_YOU), them: normLook(d.them, DEFAULT_THEM)
    };
  }

  window.PARIS_CORE = { app, $, esc, clean, b64e, b64d, baseUrl, copyText, cityCode, MOMENTS, normLook, normalizeGift, coupleSVG, sceneHTML, renderLanding, renderBuilder };
})();
