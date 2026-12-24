/* ============ A Date in Paris — gift, reply and router ============ */
(function () {
  'use strict';
  const C = window.PARIS_CORE;
  const { app, $, esc, clean, b64e, b64d, baseUrl, copyText, cityCode, MOMENTS, normalizeGift, coupleSVG, sceneHTML, renderLanding, renderBuilder } = C;
  const LINES = window.PARIS_LINES;

  let gift = null, steps = [], gi = 0, noClicks = 0, answered = false;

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
      if (stopX != null && Math.abs(walkX - stopX) <= 3.2) reachStop();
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
        closeTalk();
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
    closeTalk();
    walkHeld = e.key === 'ArrowLeft' ? -1 : 1;
  });
  document.addEventListener('keyup', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (walkHeld) walkHeld = 0;
  });

  function talkKey() { return steps[gi] === 'finale' ? (answered ? 'finaleYes' : 'finale') : steps[gi]; }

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

  function closeTalk() {
    const tp = $('#talkPanel'), tb = $('#talkBtn');
    if (tp) tp.hidden = true;
    if (tb) tb.setAttribute('aria-expanded', 'false');
  }

  function tapTalk() {
    const L = LINES.linesFor(talkKey(), gift);
    const who = tapTurn++ % 2 ? 'you' : 'them';
    const arr = L[who] || [];
    if (!arr.length) return;
    sayLine(who, LINES.fillLine(arr[tapIdx++ % arr.length], gift));
  }

  function talkSend(text) {
    if (!gift || !text) return;
    sayLine('them', text, 4600);
    const seq = ++talkSeq;
    setTimeout(() => { if (seq === talkSeq && gift) sayLine('you', LINES.replyTo(text, gift), 5200); }, 850);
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
        if (e.key === 'Escape') { closeTalk(); btn.focus(); }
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
    const pin = $('#stopPin');
    if (pin) {
      const go = () => { if (stopX != null) walkTarget = stopX; };
      pin.addEventListener('click', go);
      pin.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
    const root = $('#gift');
    if (root) root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button,a,input,textarea,form,.g-card,.couple-pos,.gift-top')) return;
      closeTalk();
      walkTarget = Math.max(7, Math.min(93, e.clientX / window.innerWidth * 100));
    });
  }

  window.addEventListener('resize', placeSpeech);

  let stopX = null, advancing = false, planeTimer = 0, planeSeq = 0;

  function nextStopFor(key) {
    if (key === 'invite' || key === 'finale') return null;
    const nk = steps[gi + 1];
    if (!nk) return null;
    if (nk === 'finale') return { icon: '🗼', name: 'the tower' };
    const m = MOMENTS.find(x => x.id === nk);
    return m ? { icon: m.icon, name: m.name } : null;
  }

  function advance() {
    if (advancing) return;
    gi++;
    drawGift();
  }

  function reachStop() {
    if (advancing || stopX == null) return;
    advancing = true;
    walkTarget = null;
    walkX = stopX;
    const el = $('#couplePos');
    if (el) applyWalk(el);
    const pin = $('#stopPin');
    if (pin) pin.classList.add('reached');
    setTimeout(() => {
      advancing = false;
      if (!$('#giftStage')) return;
      gi++;
      drawGift();
    }, 480);
  }

  function stopPlane() {
    const p = $('#planeFly');
    if (p) { p.hidden = true; p.classList.remove('fly'); }
    clearTimeout(planeTimer);
    planeSeq++;
  }

  function launchPlane() {
    const p = $('#planeFly');
    if (!p || !gift) return;
    const lbl = $('#planeLabel');
    if (lbl) lbl.textContent = cityCode(gift.city) + ' → PAR';
    p.hidden = false;
    p.classList.remove('fly');
    void p.offsetWidth;
    p.classList.add('fly');
    const my = ++planeSeq;
    clearTimeout(planeTimer);
    planeTimer = setTimeout(() => { if (my === planeSeq) { p.hidden = true; p.classList.remove('fly'); } }, 4300);
  }

  function throwKey(keyBtn) {
    const root = $('#gift'), couple = $('#couplePos');
    if (!root || !gift || !couple || keyBtn.disabled) return;
    keyBtn.disabled = true;
    const cr = couple.getBoundingClientRect();
    const sx = cr.left + cr.width / 2, sy = cr.top + cr.height * 0.45;
    const tx = window.innerWidth * 0.84, ty = window.innerHeight * 0.93;
    const k = document.createElement('div');
    k.className = 'flying-key';
    k.textContent = '🔑';
    k.style.left = sx + 'px';
    k.style.top = sy + 'px';
    root.appendChild(k);
    const anim = k.animate([
      { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: 1 },
      { transform: 'translate(' + Math.round((tx - sx) * 0.55) + 'px,' + Math.round((ty - sy) * 0.1 - 130) + 'px) rotate(380deg) scale(1.15)', opacity: 1, offset: 0.5 },
      { transform: 'translate(' + Math.round(tx - sx) + 'px,' + Math.round(ty - sy) + 'px) rotate(760deg) scale(.7)', opacity: 0.85 }
    ], { duration: 1300, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards' });
    let doneOnce = false;
    const done = () => {
      if (doneOnce) return;
      doneOnce = true;
      k.remove();
      const s = document.createElement('span');
      s.className = 'splash';
      s.textContent = '💦';
      s.style.left = tx + 'px';
      s.style.top = ty + 'px';
      root.appendChild(s);
      setTimeout(() => s.remove(), 1200);
      keyBtn.textContent = 'Key is in the river ✓';
      const names = $('#lockNames');
      if (names) names.textContent = gift.to + ' & ' + gift.from + ', forever.';
      sayLine('them', 'Plop! The key is in the river.', 3800);
    };
    if (anim && anim.finished && anim.finished.then) anim.finished.then(done).catch(done);
    else setTimeout(done, 1350);
  }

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
      <p class="sr-only" id="walkHelp">Tap the ground, hold the arrow buttons, or use the arrow keys to walk. Walk to the glowing stop to go to the next place. Tap the couple to hear them talk. Use the chat button to speak with them.</p>
      <div class="couple-pos" id="couplePos" role="button" tabindex="0" aria-label="Talk to ${esc(gift.to)} and ${esc(gift.from)}" aria-describedby="walkHelp">${coupleSVG(gift.them, gift.you)}</div>
      <div class="speech" id="speech" role="status" aria-live="polite" hidden><b id="speechWho"></b><span id="speechText"></span></div>
      <button type="button" class="stop-pin" id="stopPin" hidden aria-label="Walk to the next stop"><span class="sp-ico" id="spIco"></span><span class="sp-txt">Walk here →</span></button>
      <div class="plane-fly" id="planeFly" hidden>
        <span class="pf-trail"></span>
        <svg class="pf-ico" viewBox="0 0 64 32" aria-hidden="true"><path d="M2 16 L60 3 L38 16 L60 29 Z" fill="#fff3dc" stroke="#e9a45a" stroke-width="2" stroke-linejoin="round"/><path d="M38 16 L52 11 L44 16 L52 21 Z" fill="#e9a45a"/></svg>
        <span class="pf-label" id="planeLabel"></span>
      </div>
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
        <div class="row ticket-actions">
          <button class="btn plum" id="nextBtn">Let’s go</button>
          <button class="btn plane-btn" id="flyBtn" type="button">✈ Fly to Paris</button>
        </div>
        <p class="walk-tip">Walk the couple to the glowing stop, or press Let’s go.</p>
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
    if (m.id === 'lock') action = `<div class="lock-box"><button class="lock" id="lockBtn" type="button" aria-label="Lock it">🔓</button><p class="lock-names" id="lockNames">Tap the lock</p><button class="btn gold key-btn" id="keyBtn" type="button" hidden>Throw the key into the river</button></div>`;
    return `<div class="g-card moment">
      <p class="kicker">STOP ${n + 1} OF ${total}</p>
      <span class="m-icon">${m.icon}</span>
      <h1>${esc(m.title)}</h1>
      <p class="lead">${esc(m.line)}</p>
      ${extra}
      ${action}
      <div class="row" style="margin-top:20px"><button class="btn gold" id="nextBtn">${n + 1 === total ? 'To the tower' : 'Keep walking'}</button></div>
      <p class="walk-tip">Or walk the couple to the glowing stop.</p>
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
    stopPlane();
    closeTalk();
    advancing = false;
    walkTarget = null;
    const pin = $('#stopPin'), ns = nextStopFor(key);
    if (pin) {
      if (ns) {
        stopX = walkX < 50 ? 80 : 20;
        pin.hidden = false;
        pin.classList.remove('reached');
        pin.style.left = stopX + '%';
        const ico = $('#spIco');
        if (ico) ico.textContent = ns.icon;
        pin.setAttribute('aria-label', 'Walk to ' + ns.name + ', the next stop');
      } else { stopX = null; pin.hidden = true; }
    } else stopX = null;
    tapTurn = 0; tapIdx = 0;
    const mySeq = ++talkSeq;
    const autoKey = talkKey();
    setTimeout(() => {
      if (mySeq !== talkSeq || !$('#speech')) return;
      const L = LINES.linesFor(autoKey, gift);
      const line = L.you[gi % L.you.length];
      sayLine('you', LINES.fillLine(line, gift), 3800);
    }, 650);
    if (key === 'ticket') {
      setTimeout(() => {
        if (steps[gi] === 'ticket' && gift && $('#planeFly')) launchPlane();
      }, 800);
    }
  }

  function bindGift(key) {
    const stage = $('#giftStage');
    if (key === 'invite') {
      const yes = $('#yesBtn', stage), no = $('#noBtn', stage), hint = $('#noHint', stage);
      const msgs = ['Are you sure?', 'Really sure?', 'The tower is already lit for you…', 'There is only one button left.'];
      yes.addEventListener('click', () => { advance(); });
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
      $('#nextBtn', stage).addEventListener('click', () => { advance(); });
      const fb = $('#flyBtn', stage);
      if (fb) fb.addEventListener('click', launchPlane);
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
      $('#nextBtn', stage).addEventListener('click', () => { advance(); });
      const lock = $('#lockBtn', stage), keyBtn = $('#keyBtn', stage);
      if (lock) {
        let locked = false;
        lock.addEventListener('click', () => {
          locked = !locked;
          lock.textContent = locked ? '🔒' : '🔓';
          lock.classList.toggle('locked', locked);
          $('#lockNames', stage).textContent = locked ? `${gift.to} & ${gift.from}, forever.` : 'Tap the lock';
          if (keyBtn) {
            keyBtn.hidden = !locked;
            if (!locked) { keyBtn.disabled = false; keyBtn.textContent = 'Throw the key into the river'; }
          }
        });
      }
      if (keyBtn) keyBtn.addEventListener('click', () => throwKey(keyBtn));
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
