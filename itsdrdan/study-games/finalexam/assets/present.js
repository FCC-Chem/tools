/* Present to class: a hidden switch that sends a study game's questions to the Final Boss Class Game
   (projector, phones, teams, scores, teacher report). Loaded by each game from ../finalexam/assets/present.js,
   so it only works where the game and the Class Game share a site (itsdrdan.github.io).

   A game calls CGPresent.init({src:'Equilibrium Park', icon:'🎢', course:'3A', make:n=>[...]}).
   make(n) returns up to n questions in Class Game form: {t:topic name, q:question HTML, c:[right, wrong, wrong, wrong],
   x:['', why wrong 1, why wrong 2, why wrong 3], h:hint, w:why it is right}. The right answer is always c[0];
   the Class Game shuffles the letters.

   Opening it: add ?present to the game's link, or press Shift+P on a laptop. Students never see a button.

   The game's own stylesheet does not exist in the Class Game or on phones, so every element's look (reaction lines,
   stacked nuclide numbers, fractions, colored boxes) is copied into inline styles here, while the game's CSS is still on
   the page. Font sizes become em so the projector's big-text view still scales them. */
(function () {
  const KEY = 'finalboss-ext';
  const NONINH = ['display', 'flex-direction', 'flex-wrap', 'align-items', 'justify-content', 'row-gap', 'column-gap',
    'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
    'background-color', 'background-image', 'vertical-align', 'text-decoration-line'];
  const INH = ['color', 'font-weight', 'font-style', 'text-align', 'white-space', 'letter-spacing'];
  const SVGP = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font-size', 'font-weight', 'opacity', 'text-anchor'];
  let frame = null;
  const defs = {};
  function defaultsFor(tag) {
    if (defs[tag]) return defs[tag];
    if (!frame) {
      frame = document.createElement('iframe');
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      frame.style.cssText = 'position:absolute;left:-9999px;top:0;width:10px;height:10px;border:0;visibility:hidden';
      document.body.appendChild(frame);
    }
    const d = frame.contentDocument, el = d.createElement(tag);
    d.body.appendChild(el);
    const cs = frame.contentWindow.getComputedStyle(el), o = {};
    NONINH.forEach(p => { o[p] = cs.getPropertyValue(p) });
    el.remove();
    return (defs[tag] = o);
  }
  function inlineAll(root) {
    const walk = (el, pcs) => {
      [...el.children].forEach(ch => {
        const cs = getComputedStyle(ch), tag = ch.tagName.toLowerCase();
        if (ch instanceof SVGElement) {
          if (tag !== 'svg' && ch.getAttribute('class')) {
            ch.setAttribute('style', SVGP.map(p => { const v = cs.getPropertyValue(p); return v ? p + ':' + v : '' }).filter(Boolean).join(';') + ';' + (ch.getAttribute('style') || ''));
          }
          walk(ch, cs);
          return;
        }
        const out = [], D = defaultsFor(tag);
        NONINH.forEach(p => { const v = cs.getPropertyValue(p); if (v && v !== D[p] && !(p === 'background-image' && v === 'none')) out.push(p + ':' + v) });
        ['top', 'right', 'bottom', 'left'].forEach(s => {
          const w = parseFloat(cs.getPropertyValue('border-' + s + '-width')) || 0, st = cs.getPropertyValue('border-' + s + '-style');
          if (w > 0 && st !== 'none') out.push(`border-${s}:${w}px ${st} ${cs.getPropertyValue('border-' + s + '-color')}`);
        });
        INH.forEach(p => { const v = cs.getPropertyValue(p); if (v !== pcs.getPropertyValue(p)) out.push(p + ':' + v) });
        const fs = parseFloat(cs.fontSize), pf = parseFloat(pcs.fontSize);
        if (fs && pf && Math.abs(fs - pf) > 0.3) out.push('font-size:' + (fs / pf).toFixed(3) + 'em');
        const lh = cs.lineHeight;
        if (lh !== 'normal' && lh !== pcs.lineHeight && fs) out.push('line-height:' + (parseFloat(lh) / fs).toFixed(2));
        if (out.length) ch.setAttribute('style', out.join(';'));
        else ch.removeAttribute('style');
        walk(ch, cs);
      });
    };
    walk(root, getComputedStyle(root));
    root.querySelectorAll('*').forEach(el => {
      if (!(el instanceof SVGElement)) el.removeAttribute('class');
      el.removeAttribute('id');
      [...el.attributes].forEach(a => { if (/^(data-|on)/i.test(a.name)) el.removeAttribute(a.name) });
    });
    root.querySelectorAll('button,input,select,textarea,script,style').forEach(el => {
      if (/^(script|style)$/i.test(el.tagName)) { el.remove(); return }
      const s = document.createElement('span');
      s.innerHTML = el.innerHTML || el.value || '';
      if (el.getAttribute('style')) s.setAttribute('style', el.getAttribute('style'));
      el.replaceWith(s);
    });
    return root.innerHTML.trim();
  }
  /* render one piece of game HTML on the game page (inside a node with the game's classes), then inline it */
  function bake(html, host) {
    const box = document.createElement('div');
    box.innerHTML = html;
    host.appendChild(box);
    const out = inlineAll(box);
    box.remove();
    return out;
  }
  function pack(o, list) {
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:absolute;left:-9999px;top:0;width:900px;font-size:17px';
    if (o.hostClass) host.className = o.hostClass;
    (o.hostIn ? document.querySelector(o.hostIn) || document.body : document.body).appendChild(host);
    try {
      return list.filter(q => q && Array.isArray(q.c) && q.c.length >= 2).map(q => ({
        t: String(q.t || o.src),
        q: bake(q.q, host),
        c: q.c.slice(0, 4).map(c => bake(String(c), host)),
        x: (q.x || []).slice(0, 4).map(x => bake(String(x || ''), host)),
        h: bake(String(q.h || ''), host),
        w: bake(String(q.w || ''), host)
      }));
    } finally { host.remove() }
  }
  function send(o, n) {
    let list = [];
    try { list = o.make(n) || [] } catch (e) { console.error(e) }
    const qs = pack(o, list);
    if (!qs.length) { alert('Could not make questions right now. Try again.'); return }
    const back = location.origin + location.pathname + '?mode=' + (o.practiceMode || 'quiz');
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, src: o.src, icon: o.icon || '📺', course: o.course, url: back, made: Date.now(), qs }));
    } catch (e) { alert('This browser blocked saving the questions (private browsing?).'); return }
    location.href = new URL('../finalexam/class/?course=' + encodeURIComponent(o.course) + '&ext=1', location.href).href;
  }
  function open(o) {
    if (document.getElementById('cgPresent')) return;
    const d = document.createElement('div');
    d.id = 'cgPresent';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'cgPresentH');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0f1a24cc;display:grid;place-items:center;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    const btn = 'display:block;width:100%;border:0;border-radius:14px;min-height:56px;font:inherit;font-size:18px;font-weight:900;margin-top:10px;cursor:pointer;padding:8px 12px';
    d.innerHTML = `<div style="background:#fff;color:#263440;border-radius:20px;max-width:440px;width:100%;padding:20px 20px 16px;box-shadow:0 20px 50px #0006">
      <h2 id="cgPresentH" style="margin:0 0 6px;font-size:22px">📺 Present to class</h2>
      <p style="margin:0 0 6px;line-height:1.4">Run ${o.icon || ''} <b>${o.src}</b> questions in the <b>Final Boss Class Game</b>: projector, phones or whiteboards, teams, scores and a teacher report.</p>
      <p style="margin:0;color:#5d6d79;font-size:14px;line-height:1.4">You pick teams, phones and seconds on the next screen. Typed-answer questions become A–D choices, with common mistakes as the wrong answers.</p>
      <button type="button" data-n="5" style="${btn};background:#4f9d69;color:#fff">⚡ Warm-up: 5 questions</button>
      <button type="button" data-n="10" style="${btn};background:#5b9fd3;color:#fff">🎯 Full Skill Check: 10 questions</button>
      <button type="button" data-x style="${btn};background:#eef2f5;color:#263440;min-height:48px">Cancel</button></div>`;
    document.body.appendChild(d);
    const close = () => { d.remove(); removeEventListener('keydown', esc, true) };
    const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close() } };
    addEventListener('keydown', esc, true);
    d.addEventListener('click', e => { if (e.target === d) close() });
    d.querySelector('[data-x]').onclick = close;
    d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      d.querySelectorAll('button').forEach(x => x.disabled = true);
      b.textContent = '⏳ Getting the questions ready…';
      setTimeout(() => send(o, +b.dataset.n), 30);
    });
    d.querySelector('[data-n]').focus();
  }
  window.CGPresent = {
    init(o) {
      if (!o || typeof o.make !== 'function' || window.top !== window.self && !/[?&]present\b/.test(location.search)) return;
      this.o = o;
      addEventListener('keydown', e => {
        const a = document.activeElement, typing = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
        if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'P' || e.key === 'p') && !typing) { e.preventDefault(); open(o) }
      });
      if (/[?&]present\b/.test(location.search)) {
        const go = () => setTimeout(() => open(o), 400);
        if (document.readyState === 'complete') go(); else addEventListener('load', go);
      }
    },
    open() { if (this.o) open(this.o) }
  };
})();
