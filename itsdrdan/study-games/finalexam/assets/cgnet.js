/* Class Game phone link (v70).
   One small interface over two backends:
   - Firebase Realtime Database (the real thing; free Spark plan). Phones sign in anonymously: no accounts, no names
     beyond the nickname a student types. Security rules: tools/firebase-rules.json.
   - "local": a same-browser test backend (localStorage + BroadcastChannel) used with ?net=local, so the whole flow
     can be tested with many tabs or frames and no internet.
   API: CGNET.open() -> Promise<net>; net.uid, net.kind, net.now() (server time), net.set(path,v), net.update(path,obj),
   net.remove(path), net.on(path,cb) -> unsubscribe, net.presence(path), net.onConn(cb), net.sleep()/net.wake() (Firebase only; see autoSleep). TS = server timestamp marker. */
(function () {
  /* Firebase project finalboss-classgame (ItsDrDan account). These values are public by design; tools/firebase-rules.json protects the data. */
  const FB_CONFIG = {
    apiKey: 'AIzaSyDoNEPFex_--k2gaL8WxsvdU0NWl-T8yHI',
    authDomain: 'finalboss-classgame.firebaseapp.com',
    databaseURL: 'https://finalboss-classgame-default-rtdb.firebaseio.com',
    projectId: 'finalboss-classgame',
    appId: '1:530885292709:web:424af71ff16fda19a9d34c'
  };
  const FB_V = '10.14.1';
  const TS = { '.sv': 'timestamp' };
  const qs = new URLSearchParams(location.search);
  const wantLocal = qs.get('net') === 'local';

  function local() {
    const KEY = 'cgnet-local', bc = 'BroadcastChannel' in window ? new BroadcastChannel('cgnet-local') : null;
    let uid = qs.get('pid') || sessionStorage.getItem('cgnet-uid');
    if (!uid) { uid = 'u' + Math.random().toString(36).slice(2, 10); }
    if (!qs.get('pid')) sessionStorage.setItem('cgnet-uid', uid);
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
    const keys = p => p.split('/').filter(Boolean);
    const get = (t, p) => keys(p).reduce((o, k) => (o == null ? undefined : o[k]), t);
    const stamp = v => JSON.parse(JSON.stringify(v === undefined ? null : v, (k, x) => (x && typeof x === 'object' && x['.sv'] === 'timestamp' ? Date.now() : x)));
    const subs = new Set();
    let conn = [];
    function fire() {
      const t = load();
      subs.forEach(s => { const v = get(t, s.path), j = JSON.stringify(v === undefined ? null : v); if (j !== s.last) { s.last = j; try { s.cb(JSON.parse(j)); } catch (e) { console.error(e); } } });
    }
    function put(t, path, v) {
      const ks = keys(path); let o = t;
      for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; }
      const last = ks[ks.length - 1];
      if (v == null) delete o[last]; else o[last] = stamp(v);
    }
    function commit(t) { localStorage.setItem(KEY, JSON.stringify(t)); if (bc) bc.postMessage(1); setTimeout(fire, 0); return Promise.resolve(); }
    if (bc) bc.onmessage = fire;
    addEventListener('storage', e => { if (e.key === KEY) fire(); });
    return Promise.resolve({
      kind: 'local', uid,
      now: () => Date.now(),
      set(path, v) { const t = load(); put(t, path, v); return commit(t); },
      update(path, obj) { const t = load(); Object.keys(obj).forEach(k => put(t, path + '/' + k, obj[k])); return commit(t); },
      remove(path) { const t = load(); put(t, path, null); return commit(t); },
      on(path, cb) { const s = { path, cb, last: undefined }; subs.add(s); setTimeout(() => { if (subs.has(s)) { const v = get(load(), path); s.last = JSON.stringify(v === undefined ? null : v); cb(v === undefined ? null : v); } }, 0); return () => subs.delete(s); },
      presence(path) { return this.set(path, true); },
      onConn(cb) { conn.push(cb); setTimeout(() => cb(true), 0); },
      wipe() { localStorage.removeItem(KEY); }
    });
  }

  async function firebase() {
    const base = 'https://www.gstatic.com/firebasejs/' + FB_V + '/';
    const [A, Au, D] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-database.js')]);
    const app = A.initializeApp(FB_CONFIG, 'cg'), db = D.getDatabase(app);
    /* ?pid= (testing many phones in one browser): each frame gets its own sign-in that is not kept */
    const auth = qs.get('pid') ? Au.initializeAuth(app, { persistence: Au.inMemoryPersistence }) : Au.getAuth(app);
    if (auth.authStateReady) await auth.authStateReady();
    const user = auth.currentUser || (await Au.signInAnonymously(auth)).user;
    let offset = 0;
    D.onValue(D.ref(db, '.info/serverTimeOffset'), s => { offset = s.val() || 0; });
    const R = p => D.ref(db, p);
    return {
      kind: 'firebase', uid: user.uid,
      now: () => Date.now() + offset,
      set: (p, v) => D.set(R(p), v),
      update: (p, o) => D.update(R(p), o),
      remove: p => D.remove(R(p)),
      on(p, cb) { return D.onValue(R(p), s => cb(s.val()), err => { console.warn('cgnet', p, err && err.message); cb(null, err); }); },
      presence(p) { D.onDisconnect(R(p)).set(false); return D.set(R(p), true); },
      onConn(cb) { D.onValue(R('.info/connected'), s => cb(!!s.val())); },
      sleep: () => D.goOffline(db), wake: () => D.goOnline(db)
    };
  }

  /* Auto-sleep (v83): the free plan allows 100 open connections at once, and a tab students never close would keep one.
     A page goes offline by itself 12 hours after it connects, or after 1 hour hidden in the background.
     Coming back to a hidden tab reconnects on its own; after the 12-hour cap a "Reconnect" button does it.
     ?sleep=<minutes> shortens both times for testing. */
  function autoSleep(net) {
    if (!net.sleep) return net;
    const t = +qs.get('sleep'), CAP = (t || 720) * 60e3, HID = (t || 60) * 60e3;
    let capT = null, hidT = null, asleep = '', bar = null;
    const show = () => {
      if (!bar) { bar = document.createElement('div'); bar.id = 'cgSleep'; bar.setAttribute('role', 'alert');
        bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#263440;color:#fff;font:700 16px/1.35 system-ui,sans-serif;padding:14px 16px calc(14px + env(safe-area-inset-bottom));display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center';
        bar.innerHTML = '<span>💤 This page disconnected after 12 hours to keep the class game free.</span><button type="button" style="font:inherit;font-weight:800;border:0;border-radius:999px;background:#ffd36b;color:#263440;min-height:44px;padding:8px 18px;cursor:pointer">Reconnect</button>';
        bar.querySelector('button').onclick = () => wake(); document.body.appendChild(bar); }
    };
    const sleep = why => { if (asleep) return; asleep = why; clearTimeout(capT); clearTimeout(hidT); net.sleep(); if (why === 'cap') show(); };
    const wake = () => { clearTimeout(hidT); if (bar) { bar.remove(); bar = null; } if (asleep) { asleep = ''; net.wake(); } clearTimeout(capT); capT = setTimeout(() => sleep('cap'), CAP); };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (!asleep) { clearTimeout(hidT); hidT = setTimeout(() => sleep('hidden'), HID); } }
      else { clearTimeout(hidT); if (asleep === 'hidden') wake(); }
    });
    capT = setTimeout(() => sleep('cap'), CAP);
    net.asleep = () => asleep;
    return net;
  }

  let opened = null;
  window.CGNET = {
    TS,
    ready: !!FB_CONFIG || wantLocal,
    kind: wantLocal || !FB_CONFIG ? 'local' : 'firebase',
    open() { if (!opened) opened = (this.kind === 'local' ? local() : firebase().then(autoSleep)); return opened; },
    /* join codes: no 0/O/1/I/L so they read clearly on a projector */
    code(n = 5) { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; const r = crypto.getRandomValues(new Uint32Array(n)); for (let i = 0; i < n; i++) s += A[r[i] % A.length]; return s; }
  };
})();
