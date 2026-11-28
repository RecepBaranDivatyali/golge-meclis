'use strict';
/* Gölge Meclis – Çok Platformlu (Web, Android, iOS) Oyun & Masa Ekranı İstemcisi */

const app = document.getElementById('app');
const toasts = document.getElementById('toasts');

let session = null;
try { session = JSON.parse(localStorage.getItem('gm_session') || 'null'); } catch { session = null; }
let state = null;
let es = null;
let view = null; // 'home' | 'game'
const ui = { sel: null, key: '', logOpen: false, voteOpen: false, roleOpen: false, roleFace: false,
  hideOver: false, lastLogId: null, lastLib: null, lastFas: null, busy: false };

/* ---------- Özgün Gölge Meclis SVG Amblem ve İkonları ---------- */

const SVG = {
  // Giriş arması: Taç + Adalet Terazisi
  crest: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="46" stroke="#d6af58" stroke-width="3"/>
    <polygon points="33,36 28,21 41,29 50,16 59,29 72,21 67,36" fill="#d6af58"/>
    <rect x="33" y="38" width="34" height="3.5" fill="#d6af58"/>
    <line x1="50" y1="44" x2="50" y2="78" stroke="#f0ece2" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="35" y="78" width="30" height="4" rx="1" fill="#f0ece2"/>
    <line x1="25" y1="52" x2="75" y2="52" stroke="#f0ece2" stroke-width="3" stroke-linecap="round"/>
    <circle cx="50" cy="52" r="4" fill="#d6af58"/>
    <path d="M18,67 A10,7 0 0,0 38,67 Z" fill="#138594" stroke="#f0ece2" stroke-width="1.8"/>
    <path d="M62,67 A10,7 0 0,0 82,67 Z" fill="#9c1e36" stroke="#f0ece2" stroke-width="1.8"/>
    <line x1="28" y1="52" x2="20" y2="67" stroke="#d6af58" stroke-width="1.5"/>
    <line x1="28" y1="52" x2="36" y2="67" stroke="#d6af58" stroke-width="1.5"/>
    <line x1="72" y1="52" x2="64" y2="67" stroke="#d6af58" stroke-width="1.5"/>
    <line x1="72" y1="52" x2="80" y2="67" stroke="#d6af58" stroke-width="1.5"/>
  </svg>`,

  // Özgürlük Yasası amblemi: Adalet Terazisi
  scales: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="50" y1="16" x2="50" y2="80" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
    <rect x="28" y="80" width="44" height="7" rx="2" fill="currentColor"/>
    <rect x="36" y="73" width="28" height="6" rx="1" fill="currentColor" opacity=".8"/>
    <line x1="18" y1="30" x2="82" y2="30" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="50" cy="30" r="6" fill="currentColor"/>
    <line x1="24" y1="30" x2="12" y2="56" stroke="currentColor" stroke-width="3"/>
    <line x1="24" y1="30" x2="36" y2="56" stroke="currentColor" stroke-width="3"/>
    <path d="M10,56 A14,11 0 0,0 38,56 Z" fill="currentColor"/>
    <line x1="76" y1="30" x2="64" y2="56" stroke="currentColor" stroke-width="3"/>
    <line x1="76" y1="30" x2="88" y2="56" stroke="currentColor" stroke-width="3"/>
    <path d="M62,56 A14,11 0 0,0 90,56 Z" fill="currentColor"/>
  </svg>`,

  // Kumpas Kararnamesi amblemi: Gölge Tacı
  crown: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="18,68 12,30 34,48 50,20 66,48 88,30 82,68" fill="currentColor"/>
    <rect x="18" y="73" width="64" height="9" rx="2" fill="currentColor"/>
    <circle cx="50" cy="52" r="6" fill="#3a0a14"/>
    <circle cx="31" cy="56" r="4" fill="#3a0a14"/>
    <circle cx="69" cy="56" r="4" fill="#3a0a14"/>
  </svg>`,

  // Gizli Arşiv (3 yasa taslağını incele)
  peek: `<svg viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="16" y="8" width="48" height="36" rx="4" stroke="currentColor" stroke-width="5"/>
    <line x1="25" y1="20" x2="55" y2="20" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <line x1="25" y1="31" x2="46" y2="31" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <path d="M12 52 H68" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity=".8"/>
    <path d="M18 61 H62" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity=".55"/>
  </svg>`,

  // İstihbarat (bir üyenin tarafını incele)
  investigate: `<svg viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 35 C18 17 62 17 72 35 C62 53 18 53 8 35 Z" stroke="currentColor" stroke-width="5.5"/>
    <circle cx="40" cy="35" r="11" fill="currentColor"/>
    <circle cx="40" cy="35" r="4.5" fill="#180a0f"/>
  </svg>`,

  // Olağanüstü Atama (sıradaki meclis başkanını belirle)
  special: `<svg viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="54" width="40" height="8" rx="2" fill="currentColor"/>
    <rect x="28" y="45" width="24" height="7" rx="1" fill="currentColor" opacity=".8"/>
    <g transform="rotate(-35 42 26)">
      <rect x="28" y="14" width="28" height="16" rx="3" fill="currentColor"/>
      <rect x="39" y="28" width="6" height="24" rx="2" fill="currentColor"/>
    </g>
  </svg>`,

  // Meclisten İhraç (kırık mühür)
  kill: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="28" stroke="currentColor" stroke-width="6"/>
    <line x1="22" y1="22" x2="58" y2="58" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <line x1="58" y1="22" x2="22" y2="58" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
  </svg>`,

  // Özgün Rol Madalyonları
  portraitL: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="54" fill="rgba(12,16,24,.35)" stroke="#d6af58" stroke-width="4"/>
    <line x1="60" y1="24" x2="60" y2="90" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
    <rect x="36" y="90" width="48" height="7" rx="2" fill="#d6af58"/>
    <line x1="28" y1="40" x2="92" y2="40" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="60" cy="40" r="6" fill="#d6af58"/>
    <line x1="34" y1="40" x2="23" y2="66" stroke="#d6af58" stroke-width="3"/>
    <line x1="34" y1="40" x2="45" y2="66" stroke="#d6af58" stroke-width="3"/>
    <path d="M21,66 A13,10 0 0,0 47,66 Z" fill="currentColor"/>
    <line x1="86" y1="40" x2="75" y2="66" stroke="#d6af58" stroke-width="3"/>
    <line x1="86" y1="40" x2="97" y2="66" stroke="#d6af58" stroke-width="3"/>
    <path d="M73,66 A13,10 0 0,0 99,66 Z" fill="currentColor"/>
  </svg>`,

  portraitF: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="54" fill="rgba(12,16,24,.4)" stroke="#d6af58" stroke-width="4"/>
    <path d="M30 42 C30 28 90 28 90 42 L84 72 C80 86 68 94 60 94 C52 94 40 86 36 72 Z" fill="currentColor"/>
    <path d="M40 52 L54 56 L42 62 Z" fill="#4f0c1a"/>
    <path d="M80 52 L66 56 L78 62 Z" fill="#4f0c1a"/>
    <line x1="48" y1="74" x2="72" y2="74" stroke="#4f0c1a" stroke-width="4" stroke-linecap="round"/>
    <polygon points="60,22 65,32 55,32" fill="#d6af58"/>
  </svg>`,

  portraitH: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="54" fill="rgba(12,16,24,.5)" stroke="#d6af58" stroke-width="4.5"/>
    <polygon points="28,62 22,32 44,47 60,22 76,47 98,32 92,62" fill="#d6af58"/>
    <rect x="28" y="66" width="64" height="8" rx="2" fill="#d6af58"/>
    <path d="M34 80 C44 96 76 96 86 80" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
    <circle cx="60" cy="50" r="6" fill="#2b0610"/>
  </svg>`,
};

const ROLE = {
  L: { name: 'TEMSİLCİ', party: 'ÖZGÜRLÜK', icon: '⚖️', art: SVG.portraitL,
    goal: '5 Özgürlük Yasası kabul ettir ya da Gölge Lider\'i meclisten ihraç et.' },
  F: { name: 'KUMPASÇI', party: 'KUMPAS', icon: '🎭', art: SVG.portraitF,
    goal: '6 Kumpas Kararnamesi geçir ya da 3. kararnameden sonra Gölge Lider\'i Başbakan seçtir.' },
  H: { name: 'GÖLGE LİDER', party: 'KUMPAS', icon: '👑', art: SVG.portraitH,
    goal: 'Kimliğini gizle. 3. Kumpas Kararnamesinden sonra Başbakan seçilirsen Kumpasçılar kazanır.' },
};

const POWER = {
  peek: {
    ic: '📜',
    name: 'Gizli Arşiv',
    boardTxt: 'ÜSTTEKİ 3 YASAYI İNCELER',
    svg: SVG.peek,
  },
  investigate: {
    ic: '👁️',
    name: 'İstihbarat',
    boardTxt: 'ÜYENİN TARAFINI İNCELER',
    svg: SVG.investigate,
  },
  special: {
    ic: '🔨',
    name: 'Olağanüstü Atama',
    boardTxt: 'SIRADAKİ BAŞKANI BELİRLER',
    svg: SVG.special,
  },
  kill: {
    ic: '🚫',
    name: 'Meclisten İhraç',
    boardTxt: 'BİR ÜYEYİ İHRAÇ EDER',
    svg: SVG.kill,
  },
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = (id) => state.players.find((p) => p.id === id);
const nm = (id) => (byId(id) ? esc(byId(id).name) : '?');

/* ---------- Ağ & Çoklu Platform (Web / Android / iOS) ---------- */

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstall = e;
  if (view === 'home') renderHome();
});

const isNative = () => Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());

function normalizeServer(u) {
  let s = String(u || '').trim().replace(/\/+$/, '');
  if (s && !/^https?:\/\//i.test(s)) {
    const isLocal = /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(s) || /:\d+$/.test(s);
    s = (isLocal ? 'http://' : 'https://') + s;
  }
  return s;
}

function serverBase() {
  const saved = localStorage.getItem('gm_server');
  if (saved) return normalizeServer(saved);
  if (isNative() && window.SH_DEFAULT_SERVER) return normalizeServer(window.SH_DEFAULT_SERVER);
  return '';
}

function shareOrigin() {
  return serverBase() || location.origin;
}

function syncServerInput() {
  const el = document.getElementById('serverUrl');
  if (!el) return;
  const val = normalizeServer(el.value);
  if (val) localStorage.setItem('gm_server', val);
  else localStorage.removeItem('gm_server');
}

function safeReplaceHome() {
  try { history.replaceState(null, '', '/'); } catch {}
}

async function post(path, body) {
  const base = serverBase();
  if (isNative() && !base) {
    toast('Önce Sunucu Adresi girin (örn. https://golge-meclis.onrender.com veya http://192.168.1.x:3000).', 'bad');
    return null;
  }
  try {
    const r = await fetch(base + '/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Hata');
    return j;
  } catch (e) {
    toast(e.message === 'Failed to fetch' ? 'Sunucuya ulaşılamıyor. Adresi kontrol edin.' : e.message, 'bad');
    return null;
  }
}

function act(type, extra = {}) {
  if (!session || ui.busy) return;
  ui.busy = true;
  post('action', { code: session.code, token: session.token, type, ...extra }).finally(() => { ui.busy = false; });
}

function connect() {
  if (es) es.close();
  const base = serverBase();
  if (isNative() && !base) return;
  const q = session.watch
    ? `code=${encodeURIComponent(session.code)}&watch=1`
    : `code=${encodeURIComponent(session.code)}&token=${encodeURIComponent(session.token)}`;
  es = new EventSource(`${base}/api/events?${q}`);
  es.addEventListener('state', (e) => { state = JSON.parse(e.data); onState(); });
  es.addEventListener('gone', () => { clearSession(); toast('Oda veya oturum bulunamadı.', 'bad'); });
}

function saveSession(s) {
  session = s;
  localStorage.setItem('gm_session', JSON.stringify(s));
  connect();
}

function clearSession() {
  if (es) es.close();
  es = null; session = null; state = null; view = null;
  ui.lastLib = null; ui.lastFas = null;
  localStorage.removeItem('gm_session');
  render();
}

/* ---------- Toast ---------- */

function toast(text, tone = '') {
  const d = document.createElement('div');
  d.className = 'toast ' + tone;
  d.textContent = text;
  toasts.appendChild(d);
  setTimeout(() => d.remove(), 4200);
  while (toasts.children.length > 3) toasts.firstChild.remove();
}

/* ---------- Ses ve titreşim ---------- */

let audioCtx = null;
let muted = localStorage.getItem('gm_mute') === '1';
let lastTurnKey = '';
const SOUNDS = {
  turn: { notes: [[660, 0, .12], [880, .15, .2]], vib: [200, 80, 200] },
  good: { notes: [[523, 0, .1], [659, .11, .1], [784, .22, .22]], vib: [80] },
  bad: { notes: [[330, 0, .16], [247, .18, .28]], vib: [150, 60, 150] },
  win: { notes: [[523, 0, .12], [659, .13, .12], [784, .26, .12], [1047, .39, .35]], vib: [100, 60, 100, 60, 300] },
  lose: { notes: [[392, 0, .2], [330, .22, .2], [262, .44, .4]], vib: [400] },
};

function unlockAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
document.addEventListener('pointerdown', unlockAudio);

function notify(kind) {
  if (muted) return;
  const s = SOUNDS[kind];
  if (!s) return;
  if (navigator.vibrate) navigator.vibrate(s.vib);
  if (!audioCtx || audioCtx.state !== 'running') return;
  const t0 = audioCtx.currentTime;
  for (const [f, st, d] of s.notes) {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + st);
    g.gain.exponentialRampToValueAtTime(0.25, t0 + st + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + st + d);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0 + st);
    o.stop(t0 + st + d + 0.05);
  }
}

function needsMyAction(s) {
  const me = byId(s.youId);
  if (!me || !me.alive || !s.presidentId) return false;
  const pres = s.presidentId === s.youId;
  const chan = s.chancellorId === s.youId;
  switch (s.phase) {
    case 'nominate': case 'legPresident': case 'vetoResponse': case 'exec': return pres;
    case 'legChancellor': return chan;
    case 'vote': return s.myVote == null;
  }
  return false;
}

function soundsForState(s, prevPhase, newToasts) {
  if (s.phase === 'over' && prevPhase !== 'over') {
    if (!s.you) return 'win';
    const mineFas = s.you.party === 'F';
    return (s.winner === 'F') === mineFas ? 'win' : 'lose';
  }
  if (needsMyAction(s)) {
    const key = [s.phase, s.presidentId, s.chancellorId, s.board.tracker, s.exec && s.exec.type, s.exec && !!s.exec.result].join('|');
    if (key !== lastTurnKey) { lastTurnKey = key; return 'turn'; }
    return null;
  }
  lastTurnKey = '';
  const last = newToasts[newToasts.length - 1];
  if (last && last.tone === 'good') return 'good';
  if (last && last.tone === 'bad') return 'bad';
  return null;
}

/* ---------- Durum ---------- */

function stateKey(s) {
  return [s.phase, s.presidentId, s.chancellorId, s.board && s.board.fascist, s.board && s.board.liberal,
    s.board && s.board.tracker, (s.hand || []).join(''), s.exec && s.exec.type, s.exec && s.exec.result && 'r'].join('|');
}

function onState() {
  const s = state;
  const key = stateKey(s);
  if (key !== ui.key) { ui.key = key; ui.sel = null; }
  const latest = s.log.length ? s.log[s.log.length - 1].id : 0;
  if (ui.lastLogId == null) ui.lastLogId = latest;
  const newToasts = s.log.filter((l) => l.id > ui.lastLogId && l.toast);
  for (const l of newToasts) toast(l.text, l.tone);
  const prevPhase = ui.prevPhase;
  ui.prevPhase = s.phase;
  if (s.phase !== 'lobby' && ui.hadState) { const snd = soundsForState(s, prevPhase, newToasts); if (snd) notify(snd); }
  ui.hadState = true;
  ui.lastLogId = latest;
  if (s.gameId && s.you && localStorage.getItem('gm_seen') !== s.gameId + s.youId) {
    localStorage.setItem('gm_seen', s.gameId + s.youId);
    ui.roleOpen = true; ui.roleFace = false;
    if (navigator.vibrate) navigator.vibrate(120);
  }
  if (s.phase === 'lobby') { ui.lastLib = 0; ui.lastFas = 0; }
  if (s.phase !== 'over') ui.hideOver = false;
  if ((s.gameId || (session && session.watch)) && navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {});
  render();
}

/* ---------- Render ---------- */

function render() {
  const isTable = Boolean(session && session.watch);
  document.body.classList.toggle('table-mode', isTable);
  if (!session || !state) {
    if (view !== 'home') { view = 'home'; renderHome(); }
    return;
  }
  view = 'game';
  if (isTable) {
    app.innerHTML = state.phase === 'lobby' ? tableLobbyHtml() : tableGameHtml();
    return;
  }
  if (state.phase === 'lobby') app.innerHTML = lobbyHtml();
  else app.innerHTML = gameHtml();
}

function renderHome() {
  const params = new URLSearchParams(location.search);
  const code = (params.get('kod') || '').toUpperCase().slice(0, 4);
  const name = localStorage.getItem('gm_name') || '';
  const srv = serverBase();
  const showSrv = isNative() || Boolean(localStorage.getItem('gm_server'));
  app.innerHTML = `
    <div class="hero">
      <div class="gm-crest">
        <div class="gm-crest-emblem">${SVG.crest}</div>
        <div class="gm-crest-title">GÖLGE MECLİS</div>
        <div class="gm-crest-sub">GİZLİ KİMLİK &amp; MECLİS ENTRİKASI</div>
      </div>
      <p>5–10 Kişilik Masa &amp; Telefon Oyunu</p>
      ${deferredInstall ? '<button class="gap" data-act="installPwa">📲 Uygulama Olarak Yükle</button>' : ''}
    </div>
    ${showSrv ? `<div class="card-panel">
      <h3>🌐 Sunucu Adresi</h3>
      <input id="serverUrl" type="url" placeholder="https://golge-meclis.onrender.com veya http://192.168.1.x:3000" value="${esc(srv)}" autocomplete="off" autocapitalize="none">
      <button class="block gap" data-act="saveServer">Bağlantıyı Test Et ve Kaydet</button>
    </div>` : ''}
    <div class="card-panel">
      <h3>İsmin</h3>
      <input id="name" maxlength="16" placeholder="Örn. Ahmet" value="${esc(name)}" autocomplete="off">
    </div>
    <div class="card-panel">
      <h3>Yeni oturum</h3>
      <button class="primary block" data-act="create">Meclis Odası Kur</button>
      <button class="block gap" data-act="watchCreate">📺 Masa Ekranı Olarak Oda Kur</button>
    </div>
    <div class="card-panel">
      <h3>Odaya katıl</h3>
      <input id="code" class="code" maxlength="4" placeholder="KOD" value="${esc(code)}" autocomplete="off" autocapitalize="characters">
      <button class="block gap" data-act="join">Katıl</button>
      <button class="block gap" data-act="watchJoin">📺 Masa Ekranı Olarak Bağlan</button>
    </div>`;
}

function lobbyHtml() {
  const s = state;
  const n = s.players.length;
  const isHost = s.hostId === s.youId;
  const ri = s.roleInfo;
  const link = `${shareOrigin()}/?kod=${s.code}`;
  const tableLink = `${shareOrigin()}/?masa=${s.code}`;
  return `
    <div class="card-panel center">
      <div class="muted small">Oda kodu</div>
      <div class="bigcode">${esc(s.code)}</div>
      <div class="muted small">Arkadaşların bu kodla katılsın</div>
      <div class="gap" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">
        <button data-act="copy" data-link="${esc(link)}">🔗 Davet bağlantısını kopyala</button>
        <button data-act="copy" data-link="${esc(tableLink)}">📺 Masa ekranı bağlantısını kopyala</button>
      </div>
    </div>
    <div class="card-panel">
      <h3>Meclis Üyeleri (${n}/${s.maxPlayers})</h3>
      <ul class="plist">
        ${s.players.map((p) => `<li><span class="dot ${p.connected ? '' : 'off'}"></span><span style="flex:1">${esc(p.name)}</span>
          ${p.id === s.hostId ? '<span class="tag gold">Oda sahibi</span>' : ''}
          ${p.id === s.youId ? '<span class="tag">Sen</span>' : ''}</li>`).join('')}
      </ul>
      <p class="muted small gap">${ri
        ? `Bu sayıyla: <b>${ri.L} Temsilci</b>, <b>${ri.F} Kumpasçı</b> ve <b>1 Gölge Lider</b>.`
        : `Oyun ${s.minPlayers}–${s.maxPlayers} üye ile oynanır.`}</p>
    </div>
    ${isHost
      ? `<button class="primary block gap" data-act="start" ${n < s.minPlayers ? 'disabled' : ''}>
          ${n < s.minPlayers ? `En az ${s.minPlayers} üye gerekli` : 'Oturumu Başlat'}</button>`
      : '<div class="wait"><span class="spin">⏳</span> Oda sahibinin oturumu başlatması bekleniyor…</div>'}
    <button class="block gap" data-act="leave">Odadan ayrıl</button>`;
}

function gameHtml() {
  const s = state;
  const me = byId(s.youId);
  return `
    ${topbar()}
    ${me && !me.alive ? '<div class="card-panel center" style="border-color:var(--fas)">🚫 Meclisten ihraç edildin. Artık konuşamaz ve oy kullanamazsın; izleyebilirsin.</div>' : ''}
    ${panel()}
    ${boardHtml()}
    ${lastVoteHtml()}
    ${playersHtml()}
    ${logHtml()}
    ${s.hostId === s.youId ? '<button class="block gap danger" data-act="toLobby">Oturumu Bitir / Lobiye Dön</button>' : ''}
    ${s.phase === 'over' && !ui.hideOver ? overHtml() : ''}
    ${ui.roleOpen ? roleModal() : ''}`;
}

function topbar() {
  const y = state.you;
  return `<div class="topbar">
    <div class="roomcode">${esc(state.code)}</div>
    <div class="actions">
      <button data-act="mute" title="Ses ve titreşim">${muted ? '🔕' : '🔔'}</button>
      ${y ? `<button class="rolechip ${y.role}" data-act="role">🎭 Kimlik Zarfım</button>` : ''}
    </div></div>`;
}

function tableTopbar() {
  return `<div class="topbar">
    <div class="table-id">
      <div class="roomcode">${esc(state.code)}</div>
      <span class="tag gold">📺 MASA EKRANI</span>
    </div>
    <div class="actions">
      <button data-act="mute" title="Ses ve titreşim">${muted ? '🔕' : '🔔'}</button>
      <button data-act="fullscreen" title="Tam ekran">⛶</button>
      <button data-act="leave">Çıkış</button>
    </div></div>`;
}

function tableLobbyHtml() {
  const s = state;
  const n = s.players.length;
  const ri = s.roleInfo;
  const link = `${shareOrigin()}/?kod=${s.code}`;
  const ready = n >= s.minPlayers;
  return `
    ${tableTopbar()}
    <div class="card-panel accent table-banner">
      ${ready ? '🟢 Meclis oturuma hazır — Oda sahibi telefonundan başlatabilir' : `⏳ En az ${s.minPlayers} üye bekleniyor… (${n}/${s.minPlayers})`}
    </div>
    <div class="table-grid">
      <div class="card-panel center">
        <div class="muted small">Oda kodu</div>
        <div class="bigcode" style="font-size:4rem">${esc(s.code)}</div>
        <p class="muted small">Telefonlardan bu kod veya adresle katılın:</p>
        <p style="word-break:break-all;font-weight:600">${esc(link)}</p>
        <button class="gap" data-act="copy" data-link="${esc(link)}">🔗 Davet bağlantısını kopyala</button>
      </div>
      <div class="card-panel">
        <h3>Bağlı Üyeler (${n}/${s.maxPlayers})</h3>
        ${n ? `<ul class="plist">
          ${s.players.map((p) => `<li><span class="dot ${p.connected ? '' : 'off'}"></span><span style="flex:1">${esc(p.name)}</span>
            ${p.id === s.hostId ? '<span class="tag gold">Oda sahibi</span>' : ''}</li>`).join('')}
        </ul>` : '<p class="muted">Henüz kimse katılmadı. İlk giren üye oda sahibi olur.</p>'}
        <p class="muted small gap">${ri
          ? `Bu sayıyla: <b>${ri.L} Temsilci</b>, <b>${ri.F} Kumpasçı</b> ve <b>1 Gölge Lider</b>.`
          : `Oyun ${s.minPlayers}–${s.maxPlayers} üye ile oynanır.`}</p>
      </div>
    </div>`;
}

function tableStatusHtml() {
  const s = state;
  const P = nm(s.presidentId);
  const C = nm(s.chancellorId);
  const alive = s.players.filter((p) => p.alive);
  let msg = '';
  switch (s.phase) {
    case 'nominate':
      msg = `<span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> Başbakan adayı seçiyor…`;
      break;
    case 'vote':
      msg = `🗳️ Oylama: <span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> · <span class="plaque-sansolye">Başbakan</span> <b>${C}</b> <span class="muted">(${s.voted.length}/${alive.length} oy)</span>`;
      break;
    case 'legPresident':
      msg = `📜 <span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> 3 yasa taslağından 1'ini arşive atıyor…`;
      break;
    case 'legChancellor':
      msg = `⚖️ <span class="plaque-sansolye">Başbakan</span> <b>${C}</b> onaylayacağı yasayı seçiyor…`;
      break;
    case 'vetoResponse':
      msg = `✋ <span class="plaque-sansolye">Başbakan</span> <b>${C}</b> VETO önerdi — <span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> karar veriyor…`;
      break;
    case 'exec':
      msg = `${POWER[s.exec.type].ic} <span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> yetki kullanıyor: <b>${POWER[s.exec.type].name}</b>`;
      break;
    case 'over': {
      const L = s.winner === 'L';
      msg = `${L ? '⚖️ TEMSİLCİLER KAZANDI!' : '👑 KUMPASÇILAR KAZANDI!'} <span class="muted">— ${esc(s.winReason || '')}</span>`;
      break;
    }
  }
  return `<div class="card-panel accent table-banner">${msg}</div>`;
}

function tableGameHtml() {
  const s = state;
  return `
    ${tableTopbar()}
    ${tableStatusHtml()}
    <div class="table-grid">
      <div>
        ${boardHtml()}
        ${s.phase === 'over' ? `<div class="card-panel"><h3>🎭 Açıklanan Kimlikler</h3><div class="players">${roleSummaryItems(s.players, null)}</div></div>` : ''}
      </div>
      <div>
        ${playersHtml()}
        ${lastVoteHtml(true)}
        ${logHtml(true, 8)}
      </div>
    </div>`;
}

/* --- Özgün Gölge Meclis Oyun Tahtası --- */

function tileHtml(type, isNew) {
  const isL = type === 'L';
  return `<div class="gm-tile ${isL ? 'lib' : 'fas'}${isNew ? ' new-tile' : ''}">
    <div class="gm-tile-in">
      ${isL ? SVG.scales : SVG.crown}
      <div class="gm-tile-lbl">${isL ? 'ÖZGÜRLÜK' : 'KUMPAS'}</div>
    </div>
  </div>`;
}

function boardHtml() {
  const b = state.board;
  const n = state.players.length;
  const hot = b.fascist >= 3;
  const newFas = ui.lastFas != null && b.fascist > ui.lastFas;
  const newLib = ui.lastLib != null && b.liberal > ui.lastLib;

  const fasSlots = b.powers.map((pw, i) => {
    const cls = i < 3 ? 'soft-fas' : 'deep-fas';
    const next = i === b.fascist ? 'next' : '';
    const winCls = pw === 'win' ? 'win-slot' : '';
    let inner = '';
    if (pw === 'win') {
      inner = `<div class="pw-svg" style="color:var(--gold)">${SVG.crown}</div>`;
    } else if (pw) {
      const vetoTxt = i === 4 ? '<br><span style="color:var(--gold)">VETO AÇIK</span>' : '';
      inner = `<div class="pw-svg">${POWER[pw].svg}</div><div class="pw-txt">${POWER[pw].boardTxt}${vetoTxt}</div>`;
    }
    const tile = i < b.fascist ? tileHtml('F', newFas && i === b.fascist - 1) : '';
    return `<div class="gm-slot ${cls} ${next} ${winCls}">${inner}${tile}</div>`;
  }).join('');

  const libSlots = Array.from({ length: 5 }, (_, i) => {
    const cls = i < 4 ? 'soft-lib' : 'deep-lib win-slot';
    const next = i === b.liberal ? 'next' : '';
    const inner = i === 4 ? `<div class="pw-svg">${SVG.scales}</div>` : '';
    const tile = i < b.liberal ? tileHtml('L', newLib && i === b.liberal - 1) : '';
    return `<div class="gm-slot ${cls} ${next}">${inner}${tile}</div>`;
  }).join('');

  ui.lastLib = b.liberal;
  ui.lastFas = b.fascist;

  const trackerHtml = [0, 1, 2, 3].map((step) => {
    const st = step === b.tracker ? 'active' : (step < b.tracker ? 'passed' : '');
    const arrow = step < 3 ? '<span class="gm-arr">RET ➜</span>' : '';
    return `<span class="gm-pip ${st}"><span>${step === b.tracker ? '◆' : ''}</span></span>${arrow}`;
  }).join('');

  return `<div class="gm-board-wrap">
    <!-- KUMPAS KARARNAMELERİ -->
    <div class="gm-track fas ${hot ? 'fas-hot' : ''}">
      <div class="gm-head">
        <div class="gm-title">KUMPAS KARARNAMELERİ</div>
        <div class="gm-line"></div>
        <div class="gm-count">${b.fascist}/6</div>
      </div>
      <div class="fas-danger-bar">
        <span>${hot ? '⚠️ ' : ''}GÖLGE LİDER BAŞBAKAN SEÇİLİRSE KUMPASÇILAR KAZANIR${b.vetoUnlocked ? ' · VETO AÇIK' : ''}</span>
      </div>
      <div class="gm-slots fas-slots">${fasSlots}</div>
    </div>

    <!-- ÜYE DAĞILIMI BİLGİ ŞERİDİ -->
    <div class="gm-mid-rules">
      <div class="${n <= 6 ? 'active' : ''}">5–6 ÜYE: 1 KUMPASÇI + GÖLGE LİDER · GÖLGE LİDER KUMPASÇIYI TANIR</div>
      <div class="${n >= 7 && n <= 8 ? 'active' : ''}">7–8 ÜYE: 2 KUMPASÇI + GÖLGE LİDER · GÖLGE LİDER KUMPASÇILARI TANIMAZ</div>
      <div class="${n >= 9 ? 'active' : ''}">9–10 ÜYE: 3 KUMPASÇI + GÖLGE LİDER · GÖLGE LİDER KUMPASÇILARI TANIMAZ</div>
    </div>

    <!-- ÖZGÜRLÜK YASALARI -->
    <div class="gm-track lib">
      <div class="gm-head">
        <div class="gm-title">ÖZGÜRLÜK YASALARI</div>
        <div class="gm-line"></div>
        <div class="gm-count">${b.liberal}/5</div>
      </div>
      <div class="lib-body">
        <div class="gm-pile" title="Yasa Destesi">
          <span class="gm-pile-count">${b.drawCount}</span>
          <span class="gm-pile-title">DESTE</span>
        </div>
        <div class="gm-slots lib-slots">${libSlots}</div>
        <div class="gm-pile" title="Arşiv (Atık)">
          <span class="gm-pile-count">${b.discardCount}</span>
          <span class="gm-pile-title">ARŞİV</span>
        </div>
      </div>
      <div class="gm-tracker">
        <span class="gm-tracker-lbl">KRİZ SAYACI ◆</span>
        ${trackerHtml}
        <span class="gm-arr">ÜSTTEKİ YASA OTOMATİK GEÇER</span>
      </div>
    </div>
  </div>`;
}

/* --- Oyuncular --- */

function playersHtml() {
  const s = state;
  const allies = (s.you && s.you.allies) || [];
  const inv = (s.exec && s.exec.investigated) || [];
  return `<h3 class="gap" style="margin-top:16px">Meclis Üyeleri (oturma sırası)</h3><div class="players">
    ${s.players.map((p) => {
      const tags = [];
      if (p.id === s.presidentId) tags.push('<span class="plaque-baskan">Meclis Başkanı</span>');
      if (p.id === s.chancellorId) tags.push(`<span class="plaque-sansolye">${s.phase === 'vote' ? 'Başbakan Adayı' : 'Başbakan'}</span>`);
      if (p.alive && s.termLimited.includes(p.id)) tags.push('<span class="tag">Önceki hükümet</span>');
      if (p.alive && s.phase === 'vote' && s.voted.includes(p.id)) tags.push('<span class="tag">✔ oy verdi</span>');
      const al = allies.find((a) => a.id === p.id);
      if (al && !ui.roleOpen && s.phase !== 'over') tags.push(`<span class="tag fas">${al.role === 'H' ? '👑 Gölge Lider' : '🎭 Kumpasçı'}</span>`);
      if (s.phase === 'over' && p.role) tags.push(`<span class="tag ${p.role === 'L' ? 'lib' : 'fas'}">${ROLE[p.role].name}</span>`);
      if (inv.includes(p.id)) tags.push('<span class="tag">👁️ incelendi</span>');
      if (!p.alive) tags.push('<span class="tag fas">🚫 ihraç</span>');
      return `<div class="pl ${p.alive ? '' : 'dead'} ${p.id === s.youId ? 'me' : ''}">
        <span class="seat">${p.seat + 1}</span><span class="dot ${p.connected ? '' : 'off'}"></span>
        <span class="nm">${esc(p.name)}${p.id === s.youId ? ' (sen)' : ''}</span><span class="tags">${tags.join('')}</span></div>`;
    }).join('')}</div>`;
}

/* --- Son oylama --- */

function lastVoteHtml(alwaysOpen = false) {
  const lv = state.lastVote;
  if (!lv) return '';
  const ja = Object.values(lv.votes).filter(Boolean).length;
  const nein = Object.keys(lv.votes).length - ja;
  const open = alwaysOpen || ui.voteOpen;
  return `<div class="card-panel">
    <div class="meta"><b>Son oylama: <span style="color:${lv.passed ? 'var(--lib-hi)' : 'var(--fas-hi)'}">${lv.passed ? 'KABUL' : 'RET'}</span> (${ja} Kabul – ${nein} Ret)</b>
      ${alwaysOpen ? '' : `<button style="padding:6px 10px;font-size:.8rem" data-act="voteDetail">${ui.voteOpen ? 'Gizle' : 'Kim ne dedi?'}</button>`}</div>
    <div class="muted small">Meclis Başkanı ${nm(lv.presidentId)} · Başbakan ${nm(lv.chancellorId)}</div>
    ${open ? `<div class="votes">${Object.entries(lv.votes).map(([id, v]) =>
      `<span><span>${nm(id)}</span><span class="${v ? 'v-ja' : 'v-nein'}">${v ? 'KABUL' : 'RET'}</span></span>`).join('')}</div>` : ''}
  </div>`;
}

function logHtml(alwaysOpen = false, limit = 60) {
  const items = [...state.log].reverse().slice(0, limit);
  const open = alwaysOpen || ui.logOpen;
  return `<div class="card-panel">
    <div class="meta"><b>Meclis Tutanağı</b>${alwaysOpen ? '' : `<button style="padding:6px 10px;font-size:.8rem" data-act="logToggle">${ui.logOpen ? 'Gizle' : 'Göster'}</button>`}</div>
    ${open ? `<div class="log">${items.map((l) => `<div class="${l.tone}">${esc(l.text)}</div>`).join('')}</div>`
      : `<div class="muted small gap">${items[0] ? esc(items[0].text) : ''}</div>`}
  </div>`;
}

/* --- Eylem paneli --- */

const waitBox = (txt) => `<div class="card-panel"><div class="wait"><span class="spin">⏳</span> ${txt}</div></div>`;

function picker(ids, labelFn, disabledFn) {
  return `<div class="picker">${ids.map((id) => {
    const dis = disabledFn ? disabledFn(id) : null;
    return `<button class="pick ${ui.sel === id ? 'sel' : ''}" data-act="pick" data-id="${id}" ${dis ? 'disabled' : ''}>
      <span>${esc(byId(id).name)}</span><span class="muted small">${dis || ''}</span></button>`;
  }).join('')}</div>`;
}

function policyCards(hand, selectable) {
  return `<div class="policies">${hand.map((c, i) => `
    <button class="policy ${c} ${selectable ? '' : 'static'} ${selectable && ui.sel === i ? 'sel' : ''}"
      ${selectable ? `data-act="pickCard" data-i="${i}"` : 'tabindex="-1"'}>
      <div class="policy-inner">
        <div class="policy-emblem">${c === 'L' ? SVG.scales : SVG.crown}</div>
        <div class="policy-name">${c === 'L' ? 'ÖZGÜRLÜK' : 'KUMPAS'}</div>
        <div class="policy-sub">${c === 'L' ? 'YASA TASLAĞI' : 'KARARNAME'}</div>
      </div>
    </button>`).join('')}</div>`;
}

function panel() {
  const s = state;
  const me = byId(s.youId);
  const isPres = s.presidentId === s.youId;
  const isChan = s.chancellorId === s.youId;
  const alive = s.players.filter((p) => p.alive);
  const others = alive.filter((p) => p.id !== s.youId).map((p) => p.id);
  const P = nm(s.presidentId);
  const C = nm(s.chancellorId);

  switch (s.phase) {
    case 'nominate': {
      if (!isPres) return waitBox(`<span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> Başbakan adayı seçiyor…`);
      return `<div class="card-panel accent"><h3><span class="plaque-baskan">Meclis Başkanı</span> Sensin</h3><p>Başbakan adayını belirle.</p>
        ${picker(others, null, (id) => (s.eligible.includes(id) ? null : (s.termLimited.includes(id) ? 'Önceki hükümet' : '—')))}
        <button class="primary block" data-act="nominate" ${ui.sel ? '' : 'disabled'}>Başbakan Adayı Göster</button></div>`;
    }
    case 'vote': {
      const head = `<h3>Meclis Oylaması</h3><p><span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> · <span class="plaque-sansolye">Başbakan</span> <b>${C}</b></p>`;
      if (!me || !me.alive) return `<div class="card-panel">${head}<div class="wait">Oylama sürüyor (${s.voted.length}/${alive.length})</div></div>`;
      if (s.myVote != null)
        return `<div class="card-panel">${head}<div class="wait">Oyun: <span class="${s.myVote ? 'v-ja' : 'v-nein'}">${s.myVote ? 'KABUL' : 'RET'}</span><br>
          <span class="small">Diğer üyeler bekleniyor (${s.voted.length}/${alive.length})</span></div></div>`;
      return `<div class="card-panel accent">${head}
        <div class="row">
          <button class="ja" data-act="vote" data-v="1"><span class="ballot-word">KABUL</span><span class="ballot-sub">HÜKÜMETİ ONAYLA</span></button>
          <button class="nein" data-act="vote" data-v="0"><span class="ballot-word">RET</span><span class="ballot-sub">HÜKÜMETİ REDDET</span></button>
        </div>
        <p class="muted small center gap">Oylar herkes oy verince aynı anda açıklanır.</p></div>`;
    }
    case 'legPresident': {
      if (!isPres) return waitBox(`<span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> 3 yasa taslağından 1'ini eliyor…`);
      return `<div class="card-panel accent"><h3><span class="plaque-baskan">Meclis Başkanı</span> · 3 Taslak Çektin</h3>
        <p>Arşive atacağın 1 taslağı seç. Kalan 2 taslak Başbakan'a iletilir.</p>
        ${policyCards(s.hand, true)}
        <button class="primary block" data-act="discard" ${ui.sel == null ? 'disabled' : ''}>Seçili Taslağı Arşive At</button></div>`;
    }
    case 'legChancellor': {
      if (!isChan) return waitBox(`<span class="plaque-sansolye">Başbakan</span> <b>${C}</b> onaylayacağı yasayı seçiyor…`);
      return `<div class="card-panel accent"><h3><span class="plaque-sansolye">Başbakan</span> Sensin</h3>
        <p>Arşive atacağın taslağı seç. <b>Kalan yasa yürürlüğe girer.</b></p>
        ${policyCards(s.hand, true)}
        <button class="primary block" data-act="discard" ${ui.sel == null ? 'disabled' : ''}>Seçili Taslağı Arşive At</button>
        ${s.vetoAvailable ? '<button class="block gap danger" data-act="veto">Veto Yetkisini Kullan</button>' : ''}</div>`;
    }
    case 'vetoResponse': {
      if (!isPres) return waitBox(`<span class="plaque-sansolye">Başbakan</span> <b>${C}</b> veto önerdi, Meclis Başkanı karar veriyor…`);
      return `<div class="card-panel accent"><h3>Veto Önerisi</h3><p>Başbakan eldeki iki taslağı da rafa kaldırmak istiyor.
        Onaylarsan kriz sayacı 1 ilerler.</p>${policyCards(s.hand, false)}
        <div class="row">
          <button class="ja" data-act="vetoAnswer" data-v="1"><span class="ballot-word">KABUL</span><span class="ballot-sub">VETOYU ONAYLA</span></button>
          <button class="nein" data-act="vetoAnswer" data-v="0"><span class="ballot-word">RET</span><span class="ballot-sub">VETOYU REDDET</span></button>
        </div></div>`;
    }
    case 'exec': return execPanel(isPres, others);
    case 'over':
      return `<div class="card-panel center"><b>Oturum sona erdi.</b>
        ${ui.hideOver ? '<button class="block gap" data-act="showOver">Sonucu göster</button>' : ''}</div>`;
  }
  return '';
}

function execPanel(isPres, others) {
  const s = state;
  const ex = s.exec;
  const P = nm(s.presidentId);
  if (!isPres) {
    const t = { peek: 'destenin üstündeki 3 yasayı inceliyor', investigate: 'bir üyenin taraf dosyasını inceliyor',
      special: 'sıradaki Meclis Başkanını belirliyor', kill: 'kimi meclisten ihraç edeceğine karar veriyor' }[ex.type];
    return waitBox(`<span class="plaque-baskan">Meclis Başkanı</span> <b>${P}</b> ${t}…`);
  }
  const head = `<h3>${POWER[ex.type].ic} ${POWER[ex.type].name}</h3>`;
  if (ex.type === 'peek')
    return `<div class="card-panel accent">${head}<p>Yasa destesinin en üstündeki 3 taslak (soldan sağa sırayla). Yalnızca sen görüyorsun.</p>
      ${policyCards(ex.cards, false)}<button class="primary block" data-act="ack">İnceledim, devam et</button></div>`;
  if (ex.type === 'investigate') {
    if (ex.result) {
      const L = ex.result.party === 'L';
      return `<div class="card-panel accent">${head}<p><b>${nm(ex.result.targetId)}</b> üyesinin gizli taraf dosyası:</p>
        <div class="rolecard ${L ? 'L' : 'F'}" style="cursor:default">
          <div class="rolecard-inner">
            <div class="rolecard-party">👁️ İSTİHBARAT RAPORU</div>
            <div class="rolecard-art">${L ? SVG.scales : SVG.crown}</div>
            <div class="rolecard-banner">${L ? 'ÖZGÜRLÜK' : 'KUMPAS'}</div>
          </div>
        </div>
        <p class="muted small gap">Gölge Lider de "KUMPAS" tarafında görünür. Bu bilgiyi paylaşmak ya da gizlemek sana kalmış.</p>
        <button class="primary block" data-act="ack">Tamam, devam et</button></div>`;
    }
    return `<div class="card-panel accent">${head}<p>Taraf dosyasını inceleyeceğin üyeyi seç.</p>
      ${picker(others, null, (id) => (ex.investigated.includes(id) ? 'Daha önce incelendi' : null))}
      <button class="primary block" data-act="investigate" ${ui.sel ? '' : 'disabled'}>Taraf Dosyasını İncele</button></div>`;
  }
  if (ex.type === 'special')
    return `<div class="card-panel accent">${head}<p>Sıradaki Meclis Başkanı olacak üyeyi belirle.</p>
      ${picker(others)}<button class="primary block" data-act="special" ${ui.sel ? '' : 'disabled'}>Meclis Başkanı Ata</button></div>`;
  return `<div class="card-panel accent">${head}<p>Meclisten ihraç edeceğin üyeyi seç. Gölge Lider ihraç edilirse Temsilciler kazanır.</p>
    ${picker(others)}<button class="danger block" data-act="kill" ${ui.sel ? '' : 'disabled'}>Meclisten İhraç Et</button></div>`;
}

/* --- Modallar --- */

function roleModal() {
  const y = state.you;
  const r = ROLE[y.role];
  const allies = y.allies;
  let allyTxt = '';
  if (y.role === 'F') {
    allyTxt = `<div class="allies"><b>Gizli ortakların:</b><br>${allies.map((a) => `${a.role === 'H' ? '👑' : '🎭'} ${nm(a.id)} (${ROLE[a.role].name})`).join('<br>')}</div>`;
  } else if (y.role === 'H') {
    allyTxt = allies.length
      ? `<div class="allies"><b>Kumpasçı ortağın:</b><br>${allies.map((a) => `🎭 ${nm(a.id)}`).join('<br>')}</div>`
      : '<div class="allies muted">Bu üye sayısında Kumpasçıları tanımazsın; onlar seni tanır.</div>';
  }
  return `<div class="overlay"><div class="modal">
    <h3 class="center">Gizli Kimlik Zarfın</h3>
    <div class="rolecard ${ui.roleFace ? y.role : 'hidden'}" data-act="roleFlip">
      ${ui.roleFace
        ? `<div class="rolecard-inner">
            <div class="rolecard-banner">${r.name}</div>
            <div class="rolecard-art">${r.art}</div>
            <div class="rolecard-party">TARAF: ${r.party}</div>
            <p>${r.goal}</p>
          </div>`
        : '<div style="font-size:2.8rem">✉️</div><h2>Zarfı açmak için dokun</h2><p class="small">Kimse ekranına bakmıyorken kontrol et.</p>'}
    </div>
    ${ui.roleFace ? allyTxt : ''}
    <button class="primary block gap" data-act="roleClose">${ui.roleFace ? 'Zarfı gizle ve kapat' : 'Kapat'}</button>
  </div></div>`;
}

function roleSummaryItems(players, youId) {
  const sorted = [...players].sort((a, b) => ['H', 'F', 'L'].indexOf(a.role) - ['H', 'F', 'L'].indexOf(b.role));
  return sorted.map((p) => `<div class="pl ${p.id === youId ? 'me' : ''}">
    <span class="nm">${esc(p.name)}</span><span class="tag ${p.role === 'L' ? 'lib' : 'fas'}">${ROLE[p.role].icon} ${ROLE[p.role].name}</span></div>`).join('');
}

function overHtml() {
  const s = state;
  const L = s.winner === 'L';
  return `<div class="overlay"><div class="modal winner ${s.winner}">
    <div style="width:72px;height:72px;margin:0 auto 8px;color:${L ? 'var(--lib-hi)' : 'var(--gold)'}">${L ? SVG.scales : SVG.crown}</div>
    <h1>${L ? 'Temsilciler' : 'Kumpasçılar'} kazandı!</h1>
    <p>${esc(s.winReason || '')}</p>
    <div class="players" style="text-align:left">${roleSummaryItems(s.players, s.youId)}</div>
    ${s.hostId === s.youId
      ? '<button class="primary block gap" data-act="toLobby">Lobiye dön (yeni oturum)</button>'
      : '<p class="muted small gap">Oda sahibi lobiye döndürünce yeni oturum başlayabilir.</p>'}
    <button class="block gap" data-act="hideOver">Tahtayı incele</button>
  </div></div>`;
}

/* ---------- Olaylar ---------- */

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const d = el.dataset;
  switch (d.act) {
    case 'installPwa':
      if (deferredInstall) {
        deferredInstall.prompt();
        await deferredInstall.userChoice.catch(() => {});
        deferredInstall = null;
        if (view === 'home') renderHome();
      }
      break;
    case 'saveServer': {
      syncServerInput();
      const base = serverBase();
      if (!base) return toast('Sunucu adresi temizlendi.', 'info');
      try {
        const res = await fetch(base + '/api/ping');
        if (res.ok) toast('Sunucu bağlantısı başarılı!', 'good');
        else toast('Sunucu yanıt vermedi (' + res.status + ').', 'bad');
      } catch {
        toast('Sunucuya ulaşılamadı. Adresi ve Wi-Fi bağlantısını kontrol et.', 'bad');
      }
      break;
    }
    case 'create':
    case 'join': {
      syncServerInput();
      const name = document.getElementById('name').value.trim();
      const code = document.getElementById('code').value.trim().toUpperCase();
      if (!name) return toast('Önce ismini yaz.', 'bad');
      localStorage.setItem('gm_name', name);
      if (d.act === 'join' && code.length !== 4) return toast('4 harfli oda kodunu gir.', 'bad');
      const r = await post(d.act, { name, code });
      if (r) { ui.lastLogId = null; saveSession({ code: r.code, token: r.token, id: r.id }); safeReplaceHome(); }
      break;
    }
    case 'watchCreate': {
      syncServerInput();
      const r = await post('watch', { create: true });
      if (r) { ui.lastLogId = null; saveSession({ code: r.code, watch: true }); safeReplaceHome(); }
      break;
    }
    case 'watchJoin': {
      syncServerInput();
      const code = document.getElementById('code').value.trim().toUpperCase();
      if (code.length !== 4) return toast('4 harfli oda kodunu gir.', 'bad');
      const r = await post('watch', { code });
      if (r) { ui.lastLogId = null; saveSession({ code: r.code, watch: true }); safeReplaceHome(); }
      break;
    }
    case 'copy':
      try { await navigator.clipboard.writeText(d.link); toast('Bağlantı kopyalandı.', 'good'); }
      catch { toast(d.link); }
      break;
    case 'fullscreen':
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
      break;
    case 'leave':
      if (!session.watch) await post('leave', { code: session.code, token: session.token });
      clearSession();
      break;
    case 'start': act('start'); break;
    case 'toLobby': if (state.phase === 'over' || confirm('Oturum bitirilip lobiye dönülsün mü?')) act('toLobby'); break;
    case 'pick': ui.sel = ui.sel === d.id ? null : d.id; render(); break;
    case 'pickCard': ui.sel = ui.sel === Number(d.i) ? null : Number(d.i); render(); break;
    case 'nominate': act('nominate', { target: ui.sel }); break;
    case 'vote': act('vote', { vote: d.v === '1' }); break;
    case 'discard': act('discard', { index: ui.sel }); break;
    case 'veto': if (confirm('Veto önerilsin mi?')) act('veto'); break;
    case 'vetoAnswer': act('vetoAnswer', { agree: d.v === '1' }); break;
    case 'ack': act('ack'); break;
    case 'investigate': act('investigate', { target: ui.sel }); break;
    case 'special': act('special', { target: ui.sel }); break;
    case 'kill': if (ui.sel && byId(ui.sel) && confirm(`${byId(ui.sel).name} meclisten ihraç edilsin mi?`)) act('kill', { target: ui.sel }); break;
    case 'mute': muted = !muted; localStorage.setItem('gm_mute', muted ? '1' : '0'); unlockAudio(); if (!muted) notify('good'); render(); break;
    case 'role': ui.roleOpen = true; ui.roleFace = false; render(); break;
    case 'roleFlip': ui.roleFace = !ui.roleFace; render(); break;
    case 'roleClose': ui.roleOpen = false; ui.roleFace = false; render(); break;
    case 'logToggle': ui.logOpen = !ui.logOpen; render(); break;
    case 'voteDetail': ui.voteOpen = !ui.voteOpen; render(); break;
    case 'hideOver': ui.hideOver = true; render(); break;
    case 'showOver': ui.hideOver = false; render(); break;
  }
});

app.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'name' || e.target.id === 'code') {
    const code = (document.getElementById('code')?.value || '').trim();
    const actBtn = code.length === 4 ? '[data-act="join"]' : '[data-act="create"]';
    app.querySelector(actBtn)?.click();
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && session && (!es || es.readyState === 2)) connect();
});

const initMasa = (new URLSearchParams(location.search).get('masa') || '').trim().toUpperCase();
if (initMasa.length === 4) {
  render();
  post('watch', { code: initMasa }).then((r) => {
    if (r) {
      ui.lastLogId = null;
      saveSession({ code: r.code, watch: true });
      safeReplaceHome();
    } else if (session) {
      connect();
    }
  });
} else if (session) {
  render();
  connect();
} else {
  render();
}

if (!isNative() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
