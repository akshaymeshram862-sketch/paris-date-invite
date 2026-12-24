/* ============ A Date in Paris — free ============ */
(function () {
  'use strict';

  const app = document.getElementById('app');

  const MOMENTS = [
    { id: 'cafe',     icon: '☕', name: 'Go to a café',       title: 'A café on the corner',    line: 'Two cups on a small round table. One little note waits under yours.' },
    { id: 'flowers',  icon: '💐', name: 'Buy flowers',        title: 'A bunch of flowers',      line: '“For the pretty traveller,” the florist says.' },
    { id: 'crepes',   icon: '🥞', name: 'Eat crêpes',         title: 'Crêpes, still warm',      line: 'Share one. You get the chocolate on your nose.' },
    { id: 'book',     icon: '📖', name: 'Find a book',        title: 'A little bookshop',       line: 'You pick one for me. I pick one for you. Read them in the same week.' },
    { id: 'painted',  icon: '🎨', name: 'Get painted',        title: 'A painter in Montmartre', line: 'He draws us both in two minutes. He gives us one eyebrow each.' },
    { id: 'booth',    icon: '🎞️', name: 'Take booth photos',  title: 'The photo booth',         line: 'Four frames. One serious, three silly. We keep the strip forever.' },
    { id: 'carousel', icon: '🎠', name: 'Ride the carousel',  title: 'The carousel',            line: 'Pick a horse. Hold my hand when it starts.' },
    { id: 'boat',     icon: '🚤', name: 'Take a boat ride',   title: 'A slow boat on the Seine', line: 'Under the bridges. The city glows on both sides.' },
    { id: 'lock',     icon: '🔒', name: 'Lock a love lock',   title: 'A lock on the bridge',    line: 'Both our names. One click. The river keeps it safe.' },
    { id: 'dance',    icon: '💃', name: 'Dance by the river', title: 'Dance by the river',      line: 'No music. Only the water and your hand in mine.' },
    { id: 'stars',    icon: '✨', name: 'Watch the stars',    title: 'The stars over Paris',    line: '“Look up.” I find you a constellation and name it after you.' }
  ];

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
  let gift = null, steps = [], gi = 0, noClicks = 0, answered = false;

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

  let walkX = 50, walkDir = 1, walkHeld = 0, walkRaf = 0, walkTarget = null;
  let speechTimer = 0, talkSeq = 0, tapTurn = 0, tapIdx = 0;

  function placeSpeech() {
    const b = $('#speech');
    if (!b || b.hidden) return;
    const w = b.offsetWidth || 220;
    const x = Math.max(w / 2 + 8, Math.min(window.innerWidth - w / 2 - 8, walkX / 100 * window.innerWidth));
    b.style.left = x + 'px';
  }

  function applyWalk(pos) {
    pos.style.left = walkX + '%';
    pos.style.transform = 'translateX(-50%) scaleX(' + (walkDir < 0 ? -1 : 1) + ')';
    placeSpeech();
  }

  function startWalk() {
    if (walkRaf) cancelAnimationFrame(walkRaf);
    walkHeld = 0;
    walkTarget = null;
    const pos = $('#couplePos');
    if (pos) { applyWalk(pos); pos.classList.remove('walk'); }
    const tick = () => {
      const el = $('#couplePos');
      if (!el) { walkRaf = 0; return; }
      let moving = false;
      if (walkHeld) {
        walkTarget = null;
        walkDir = walkHeld;
        walkX = Math.max(7, Math.min(93, walkX + walkDir * 0.16));
        moving = true;
      } else if (walkTarget != null) {
        const d = walkTarget - walkX;
        if (Math.abs(d) <= 0.3) { walkX = walkTarget; walkTarget = null; }
        else { walkDir = d > 0 ? 1 : -1; walkX += walkDir * Math.min(0.34, 0.07 + Math.abs(d) * 0.06); moving = true; }
      }
      applyWalk(el);
      el.classList.toggle('walk', moving);
      walkRaf = requestAnimationFrame(tick);
    };
    walkRaf = requestAnimationFrame(tick);
  }

  function bindJoy() {
    [['joyL', -1], ['joyR', 1]].forEach(pair => {
      const b = $('#' + pair[0]);
      if (!b) return;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        walkHeld = pair[1];
        try { b.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      });
      const up = () => { if (walkHeld === pair[1]) walkHeld = 0; };
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('lostpointercapture', up);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (!$('#couplePos')) return;
    walkHeld = e.key === 'ArrowLeft' ? -1 : 1;
  });
  document.addEventListener('keyup', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (walkHeld) walkHeld = 0;
  });

  const STEP_TALK = {
    cafe: { them: ['Is this seat taken?', 'I read your note under my cup.'], you: ['{to}, I still owe you that coffee.', 'Two cups. One note. Read it.'] },
    flowers: { them: ['Are those for me?', 'They smell like Paris.'], you: ['For the prettiest traveller.', 'Hold them. Hold my hand too.'] },
    crepes: { them: ['You have chocolate on your nose.', 'Share it with me?'], you: ['Careful, they are hot.', 'One bite for you, one for me.'] },
    book: { them: ['Pick one for me?', 'Read it with me this week.'], you: ['I pick this one for you.', 'We read them in the same week.'] },
    painted: { them: ['He gave us one eyebrow each!', 'Sit still. Smile.'], you: ['Best two minutes of my night.', 'We look good in paint.'] },
    booth: { them: ['One serious. Three silly!', 'Again! This one is my favourite.'], you: ['Say cheese, {to}.', 'One more. For the fridge.'] },
    carousel: { them: ['Hold my hand when it starts!', 'I pick the white horse.'], you: ['I have your hand. Always.', 'Pick a horse. I am right next to you.'] },
    boat: { them: ['The city is glowing.', 'Slow down, boat.'], you: ['Look at the tower, {to}.', 'Stay close. It is cold on the water.'] },
    lock: { them: ['Our names on one lock.', 'One click and it is forever.'], you: ['Tap the lock, {to}.', 'The river keeps it safe.'] },
    dance: { them: ['No music. Only the river.', 'Dance with me, {from}.'], you: ['Your hand in mine. That is enough.', 'One step left, one step right.'] },
    stars: { them: ['Look up!', 'Name one after me.'], you: ['That one is you, {to}.', 'I name the bright one after you.'] }
  };

  function talkKey() { return steps[gi] === 'finale' ? (answered ? 'finaleYes' : 'finale') : steps[gi]; }

  function fillLine(s) {
    const g = gift || { to: 'you', from: 'me', city: 'your city' };
    return String(s).replace(/\{to\}/g, g.to).replace(/\{from\}/g, g.from).replace(/\{city\}/g, g.city);
  }

  function linesFor(key) {
    const g = gift || { to: 'you', from: 'me', city: 'your city', question: DEFAULT_Q };
    if (key === 'invite') return {
      them: ['Is this really for me?', 'I got your invitation, {from}.', 'Paris? Tonight?'],
      you: ['{to}, will you come to Paris with me?', 'I saved you the window seat.', 'Say yes. The tower is already lit.']
    };
    if (key === 'ticket') return {
      them: ['{city} to Paris. I can’t believe it.', 'I have my ticket. Let’s go.'],
      you: ['Gate is open, {to}. Stay close to me.', 'One night in Paris. Just us two.']
    };
    if (key === 'finale') return {
      them: ['Look how the tower glows.', 'I had the best night, {from}.'],
      you: [g.question, 'The tower is listening, {to}.']
    };
    if (key === 'finaleYes') return {
      them: ['Yes! A thousand times yes!', 'Paris, for real. One day.'],
      you: ['You just made me the happiest.', 'Paris, for real. One day.']
    };
    return STEP_TALK[key] || {
      them: ['What a night in Paris.', 'Stay close to me, {from}.'],
      you: ['Come on, {to}. Next stop.', 'Stay with me. The night is young.']
    };
  }

  function sayLine(who, text, ms) {
    const b = $('#speech'), whoEl = $('#speechWho'), txtEl = $('#speechText');
    if (!b || !gift) return;
    whoEl.textContent = who === 'you' ? gift.from : gift.to;
    txtEl.textContent = text;
    b.className = 'speech ' + (who === 'you' ? 'by-you' : 'by-them');
    b.hidden = false;
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
    placeSpeech();
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => { b.hidden = true; }, ms || 4600);
  }

  function tapTalk() {
    const L = linesFor(talkKey());
    const who = tapTurn++ % 2 ? 'you' : 'them';
    const arr = L[who] || [];
    if (!arr.length) return;
    sayLine(who, fillLine(arr[tapIdx++ % arr.length]));
  }

  function replyTo(text) {
    const g = gift, t = String(text).toLowerCase();
    if (/\b(yes|yeah|yep|oui|sure|of course)\b/.test(t)) return 'Yes! I was hoping you would say that.';
    if (/\b(love|adore)\b/.test(t)) return 'I love you too, ' + g.to + '. More than Paris.';
    if (/\bmiss\b/.test(t)) return 'I miss you too. Come here.';
    if (/\b(hi|hello|hey|salut|bonjour)\b/.test(t)) return 'Hi, ' + g.to + '! I am so happy you are here.';
    if (/\b(coffee|cafe|café)\b/.test(t)) return 'Next coffee is on me. You still owe me one.';
    if (/\b(paris|tower|eiffel)\b/.test(t)) return 'Paris with you. One day, for real.';
    if (/\b(no|not yet)\b/.test(t)) return 'Take your time. I will wait right here.';
    if (/\?\s*$/.test(t)) return 'Hmm… hold my hand and find out.';
    const arr = ['I am listening. Tell me more.', 'That made me smile, ' + g.to + '.', 'Come closer. I want to hear it.', 'You have my whole attention.'];
    return arr[text.length % arr.length];
  }

  function talkSend(text) {
    if (!gift || !text) return;
    sayLine('them', text, 4600);
    const seq = ++talkSeq;
    setTimeout(() => { if (seq === talkSeq && gift) sayLine('you', replyTo(text), 5200); }, 850);
  }

  function bindTalk() {
    const pos = $('#couplePos');
    if (pos) {
      pos.addEventListener('click', tapTalk);
      pos.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapTalk(); }
      });
    }
    const btn = $('#talkBtn'), panel = $('#talkPanel'), form = $('#talkForm'), input = $('#talkInput');
    if (btn && panel) {
      btn.addEventListener('click', () => {
        const open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && input) setTimeout(() => { try { input.focus(); } catch (e) { /* ignore */ } }, 60);
      });
      panel.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-say]');
        if (chip) { e.preventDefault(); talkSend(chip.dataset.say); }
      });
      panel.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
      });
    }
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const t = clean(input.value, 120);
        if (!t) return;
        input.value = '';
        talkSend(t);
      });
    }
    const root = $('#gift');
    if (root) root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button,a,input,textarea,form,.g-card,.couple-pos,.gift-top')) return;
      walkTarget = Math.max(7, Math.min(93, e.clientX / window.innerWidth * 100));
    });
  }

  window.addEventListener('resize', placeSpeech);

  function renderGift(code) {
    let raw;
    try { raw = JSON.parse(b64d(code)); } catch (e) { return renderBroken(); }
    if (!raw || typeof raw !== 'object') return renderBroken();
    gift = normalizeGift(raw);
    steps = ['invite', 'ticket'].concat(gift.moments).concat(['finale']);
    gi = 0; noClicks = 0; answered = false;
    document.body.className = 'theme-night';
    app.innerHTML = `<div class="gift" id="gift">
      ${sceneHTML()}
      <div class="gift-top"><a class="brand" href="#/">✦ A Date in Paris</a><span class="free-tag">free</span></div>
      <p class="sr-only" id="walkHelp">Tap the ground, hold the arrow buttons, or use the arrow keys to walk. Tap the couple to hear them talk. Use the chat button to speak with them.</p>
      <div class="couple-pos" id="couplePos" role="button" tabindex="0" aria-label="Talk to ${esc(gift.to)} and ${esc(gift.from)}" aria-describedby="walkHelp">${coupleSVG(gift.them, gift.you)}</div>
      <div class="speech" id="speech" role="status" aria-live="polite" hidden><b id="speechWho"></b><span id="speechText"></span></div>
      <div class="joy" role="group" aria-label="Walk and talk" aria-describedby="walkHelp">
        <button type="button" class="joy-btn" id="joyL" aria-label="Walk left">◀</button>
        <button type="button" class="joy-btn" id="joyR" aria-label="Walk right">▶</button>
        <button type="button" class="joy-btn talk-open" id="talkBtn" aria-label="Talk to the couple" aria-expanded="false" aria-controls="talkPanel">💬</button>
      </div>
      <div class="talk-panel" id="talkPanel" hidden>
        <form class="talk-form" id="talkForm">
          <label class="sr-only" for="talkInput">Say something to ${esc(gift.from)}</label>
          <input id="talkInput" maxlength="120" autocomplete="off" placeholder="Say something to ${esc(gift.from)}…">
          <button type="submit" class="talk-send">Send</button>
        </form>
        <div class="talk-chips" role="group" aria-label="Quick messages">
          <button type="button" data-say="Hi!">Hi!</button>
          <button type="button" data-say="I miss you">I miss you</button>
          <button type="button" data-say="I love you">I love you</button>
          <button type="button" data-say="Yes!">Yes!</button>
        </div>
      </div>
      <main class="gift-stage" id="giftStage"></main>
    </div>`;
    bindJoy();
    bindTalk();
    startWalk();
    drawGift();
    window.scrollTo(0, 0);
  }

  function replyLink() {
    const reply = { from: gift.to, to: gift.from, city: gift.city, moments: gift.moments };
    return baseUrl() + '#/reply/' + b64e(JSON.stringify(reply));
  }

  function giftMarkup(key) {
    const g = gift;
    if (key === 'invite') {
      return `<div class="g-card invite">
        <p class="kicker">A DATE IN PARIS</p>
        <h1>${esc(g.from)} sent you a date.</h1>
        <p class="lead">Do you want to go?</p>
        <div class="row">
          <button class="btn gold big" id="yesBtn">Yes</button>
          <button class="btn ghost" id="noBtn">No</button>
        </div>
        <p class="hint" id="noHint"></p>
      </div>`;
    }
    if (key === 'ticket') {
      return `<div class="g-card ticket">
        <p class="kicker dark">BOARDING PASS</p>
        <div class="ticket-row">
          <div class="code">${esc(cityCode(g.city))}</div>
          <div class="plane">✈</div>
          <div class="code">PAR</div>
        </div>
        <div class="ticket-meta">
          <div><small>PASSENGERS</small><b>${esc(g.to)} &amp; ${esc(g.from)}</b></div>
          <div><small>SEATS</small><b>1A &amp; 1B</b></div>
          <div><small>WHEN</small><b>Tonight</b></div>
        </div>
        <button class="btn plum" id="nextBtn">Let’s go</button>
      </div>`;
    }
    if (key === 'finale') {
      if (!answered) {
        return `<div class="g-card finale">
          <p class="kicker">AT THE TOWER</p>
          <span class="m-icon tower-ico">🗼</span>
          <p class="tower-line">${esc(g.towerNote)}</p>
          <h1>${esc(g.question)}</h1>
          <div class="row" style="margin-top:24px">
            <button class="btn gold big" id="yesBtn">${esc(g.yesLabel)}</button>
            <button class="btn ghost" id="notYetBtn">Not yet</button>
          </div>
          <p class="hint" id="finaleHint"></p>
        </div>`;
      }
      return `<div class="g-card finale yes">
        <p class="kicker">PARIS, FOR REAL</p>
        <span class="m-icon heart">💛</span>
        <h1>Paris, for real. One day.</h1>
        <p class="lead">${esc(g.to)} will go to Paris with you, ${esc(g.from)}.</p>
        <button class="btn gold big" id="sendAnswer">Send my answer to ${esc(g.from)}</button>
        <p class="hint" id="sendHint">Copy this link and send it back to ${esc(g.from)}.</p>
        <input class="reply-box" id="replyBox" readonly value="${esc(replyLink())}">
      </div>`;
    }
    const m = MOMENTS.find(x => x.id === key);
    const total = g.moments.length;
    const n = gi - 2;
    let extra = '';
    if (m.id === 'cafe') extra = `<p class="cup-note">${esc(g.cupNote)}</p><p class="cup-by">— ${esc(g.from)}</p>`;
    let action = '';
    if (m.id === 'lock') action = `<div class="lock-box"><button class="lock" id="lockBtn" type="button" aria-label="Lock it">🔓</button><p class="lock-names" id="lockNames">Tap the lock</p></div>`;
    return `<div class="g-card moment">
      <p class="kicker">STOP ${n + 1} OF ${total}</p>
      <span class="m-icon">${m.icon}</span>
      <h1>${esc(m.title)}</h1>
      <p class="lead">${esc(m.line)}</p>
      ${extra}
      ${action}
      <div class="row" style="margin-top:20px"><button class="btn gold" id="nextBtn">${n + 1 === total ? 'To the tower' : 'Keep walking'}</button></div>
      <div class="stops">${g.moments.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}<i></i></div>
    </div>`;
  }

  function drawGift() {
    const stage = $('#giftStage');
    if (!stage) return;
    const key = steps[gi];
    const root = $('#gift');
    if (root) root.classList.toggle('tower-on', key === 'finale');
    stage.innerHTML = giftMarkup(key);
    bindGift(key);
    if (key === 'finale' && answered) spawnHearts();
    const sp = $('#speech');
    if (sp) sp.hidden = true;
    walkTarget = (gi % 2) ? 34 : 66;
    tapTurn = 0; tapIdx = 0;
    const mySeq = ++talkSeq;
    const autoKey = talkKey();
    setTimeout(() => {
      if (mySeq !== talkSeq || !$('#speech')) return;
      const L = linesFor(autoKey);
      const line = L.you[gi % L.you.length];
      sayLine('you', fillLine(line), 3800);
    }, 650);
  }

  function bindGift(key) {
    const stage = $('#giftStage');
    if (key === 'invite') {
      const yes = $('#yesBtn', stage), no = $('#noBtn', stage), hint = $('#noHint', stage);
      const msgs = ['Are you sure?', 'Really sure?', 'The tower is already lit for you…', 'There is only one button left.'];
      yes.addEventListener('click', () => { gi++; drawGift(); });
      no.addEventListener('click', () => {
        noClicks++;
        const x = Math.round(Math.random() * 46 - 23), y = Math.round(Math.random() * 24 - 12);
        const sc = Math.max(.35, 1 - noClicks * .2);
        no.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
        no.textContent = noClicks >= 2 ? 'No…?' : 'No';
        hint.textContent = msgs[Math.min(noClicks - 1, msgs.length - 1)];
        yes.style.transform = `scale(${1 + Math.min(noClicks, 3) * .07})`;
        if (noClicks >= 4) { no.style.opacity = '0'; no.style.pointerEvents = 'none'; }
      });
    } else if (key === 'ticket') {
      $('#nextBtn', stage).addEventListener('click', () => { gi++; drawGift(); });
    } else if (key === 'finale') {
      if (!answered) {
        $('#yesBtn', stage).addEventListener('click', () => { answered = true; drawGift(); });
        const ny = $('#notYetBtn', stage), hint = $('#finaleHint', stage);
        ny.addEventListener('click', () => {
          hint.textContent = 'Take your time. The tower will wait.';
          ny.textContent = 'Still here';
        });
      } else {
        const box = $('#replyBox', stage), hint = $('#sendHint', stage), btn = $('#sendAnswer', stage);
        btn.addEventListener('click', async () => {
          const ok = await copyText(box.value);
          if (ok) {
            hint.textContent = 'Copied. Send it to ' + gift.from + '.';
            btn.textContent = 'Copied ✓';
            setTimeout(() => { btn.textContent = 'Send my answer to ' + gift.from; }, 1800);
          } else {
            box.focus(); box.select();
            hint.textContent = 'Press Ctrl + C to copy the link.';
          }
        });
      }
    } else {
      $('#nextBtn', stage).addEventListener('click', () => { gi++; drawGift(); });
      const lock = $('#lockBtn', stage);
      if (lock) {
        let locked = false;
        lock.addEventListener('click', () => {
          locked = !locked;
          lock.textContent = locked ? '🔒' : '🔓';
          lock.classList.toggle('locked', locked);
          $('#lockNames', stage).textContent = locked ? `${gift.to} & ${gift.from}, forever.` : 'Tap the lock';
        });
      }
    }
  }

  function spawnHearts() {
    const root = $('#gift');
    if (!root) return;
    const layer = document.createElement('div');
    layer.className = 'hearts';
    const chars = ['💛', '💗', '✨', '🤍'];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      s.textContent = chars[i % chars.length];
      s.style.left = (Math.random() * 94 + 2).toFixed(1) + '%';
      s.style.animationDelay = (Math.random() * 2).toFixed(2) + 's';
      s.style.animationDuration = (4 + Math.random() * 4).toFixed(1) + 's';
      s.style.fontSize = (14 + Math.random() * 22).toFixed(0) + 'px';
      layer.appendChild(s);
    }
    root.appendChild(layer);
    setTimeout(() => layer.remove(), 11000);
  }

  /* ---------- reply ---------- */
  function renderReply(code) {
    let d;
    try { d = JSON.parse(b64d(code)); } catch (e) { return renderBroken(); }
    if (!d || typeof d !== 'object') return renderBroken();
    const from = clean(d.from, 24) || 'Your person';
    const to = clean(d.to, 24) || 'you';
    const list = normalizeGift({ moments: d.moments }).moments.map(id => MOMENTS.find(m => m.id === id)).filter(Boolean);
    document.body.className = 'theme-night';
    app.innerHTML = `<div class="gift">
      ${sceneHTML()}
      <div class="gift-top"><a class="brand" href="#/">✦ A Date in Paris</a><span class="free-tag">free</span></div>
      <main class="gift-stage"><div class="g-card finale yes reply">
        <p class="kicker">A DATE IN PARIS</p>
        <span class="m-icon heart">💛</span>
        <h1>${esc(from)} said yes!</h1>
        <p class="lead">${esc(to)}, ${esc(from)} will walk Paris with you tonight. Here is what you two will do:</p>
        <div class="reply-moments">${list.map(m => `<span class="rm">${m.icon} ${esc(m.name)}</span>`).join('')}<span class="rm">🗼 See the tower</span></div>
        <p class="tiny-bright">Keep this link. Open it again whenever you miss each other.</p>
        <a class="btn gold" href="#/make/1">Plan another date</a>
      </div></main>
    </div>`;
    window.scrollTo(0, 0);
  }

  function renderBroken() {
    document.body.className = 'theme-night';
    app.innerHTML = `<div class="gift">${sceneHTML()}
      <div class="gift-top"><a class="brand" href="#/">✦ A Date in Paris</a><span class="free-tag">free</span></div>
      <main class="gift-stage"><div class="g-card">
        <p class="kicker">A DATE IN PARIS</p>
        <h1>This link is not complete.</h1>
        <p class="lead">Ask for the link again, or make your own date.</p>
        <a class="btn gold" href="#/make/1">Ask them out</a>
      </div></main>
    </div>`;
    window.scrollTo(0, 0);
  }

  /* ---------- router ---------- */
  function route() {
    const h = location.hash || '#/';
    if (h.indexOf('#/gift/') === 0) return renderGift(h.slice(7));
    if (h.indexOf('#/reply/') === 0) return renderReply(h.slice(8));
    if (h.indexOf('#/make') === 0) {
      const parts = h.split('/');
      const step = parseInt(parts[2], 10) || 1;
      return renderBuilder(step);
    }
    renderLanding();
  }

  window.addEventListener('hashchange', route);
  route();
})();
