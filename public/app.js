'use strict';
/* Shadow Parliament / Gölge Meclis — Multi-platform (Web, Android, iOS) Game & Table Client */

const app = document.getElementById('app');
const toasts = document.getElementById('toasts');
const I18N = window.GM_I18N;
const t = (k, p) => I18N.t(k, p);

let session = null;
try { session = JSON.parse(localStorage.getItem('gm_session') || 'null'); } catch { session = null; }
let state = null;
let es = null;
let view = null; // 'home' | 'game'
let connState = 'idle'; // 'idle' | 'connecting' | 'open' | 'reconnecting' | 'offline'
let reconnectTimer = null;
let reconnectAttempt = 0;
let lastServerActivity = 0;
let watchdogTimer = null;
let wasDisconnected = false;

const ui = {
  sel: null,
  key: '',
  logOpen: false,
  voteOpen: false,
  roleOpen: false,
  roleFace: false,
  hideOver: false,
  lastLogId: null,
  lastLib: null,
  lastFas: null,
  lastPlayerCount: null,
  busy: false,
  inviteCode: '',
};

/* ---------- Original Shadow Parliament SVG Emblems & Icons ---------- */

const SVG = {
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

  crown: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="18,68 12,30 34,48 50,20 66,48 88,30 82,68" fill="currentColor"/>
    <rect x="18" y="73" width="64" height="9" rx="2" fill="currentColor"/>
    <circle cx="50" cy="52" r="6" fill="#3a0a14"/>
    <circle cx="31" cy="56" r="4" fill="#3a0a14"/>
    <circle cx="69" cy="56" r="4" fill="#3a0a14"/>
  </svg>`,

  peek: `<svg viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="16" y="8" width="48" height="36" rx="4" stroke="currentColor" stroke-width="5"/>
    <line x1="25" y1="20" x2="55" y2="20" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <line x1="25" y1="31" x2="46" y2="31" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <path d="M12 52 H68" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity=".8"/>
    <path d="M18 61 H62" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity=".55"/>
  </svg>`,

  investigate: `<svg viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 35 C18 17 62 17 72 35 C62 53 18 53 8 35 Z" stroke="currentColor" stroke-width="5.5"/>
    <circle cx="40" cy="35" r="11" fill="currentColor"/>
    <circle cx="40" cy="35" r="4.5" fill="#180a0f"/>
  </svg>`,

  special: `<svg viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="54" width="40" height="8" rx="2" fill="currentColor"/>
    <rect x="28" y="45" width="24" height="7" rx="1" fill="currentColor" opacity=".8"/>
    <g transform="rotate(-35 42 26)">
      <rect x="28" y="14" width="28" height="16" rx="3" fill="currentColor"/>
      <rect x="39" y="28" width="6" height="24" rx="2" fill="currentColor"/>
    </g>
  </svg>`,

  kill: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="28" stroke="currentColor" stroke-width="6"/>
    <line x1="22" y1="22" x2="58" y2="58" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <line x1="58" y1="22" x2="22" y2="58" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
  </svg>`,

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

function getRole(code) {
  if (code === 'L') return { name: t('roleLName'), party: t('roleLParty'), icon: '⚖️', art: SVG.portraitL, goal: t('roleLGoal') };
  if (code === 'F') return { name: t('roleFName'), party: t('roleFParty'), icon: '🎭', art: SVG.portraitF, goal: t('roleFGoal') };
  return { name: t('roleHName'), party: t('roleHParty'), icon: '👑', art: SVG.portraitH, goal: t('roleHGoal') };
}

function getPower(type) {
  switch (type) {
    case 'peek': return { ic: '📜', name: t('powerPeekName'), boardTxt: t('powerPeekBoard'), svg: SVG.peek };
    case 'investigate': return { ic: '👁️', name: t('powerInvName'), boardTxt: t('powerInvBoard'), svg: SVG.investigate };
    case 'special': return { ic: '🔨', name: t('powerSpecName'), boardTxt: t('powerSpecBoard'), svg: SVG.special };
    case 'kill': return { ic: '🚫', name: t('powerKillName'), boardTxt: t('powerKillBoard'), svg: SVG.kill };
    default: return { ic: '⚡', name: type, boardTxt: '', svg: '' };
  }
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = (id) => state && state.players.find((p) => p.id === id);
const nm = (id) => (byId(id) ? esc(byId(id).name) : '?');

/* ---------- Network, Mobile Reconnect & Multi-Platform ---------- */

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

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

async function post(path, body) {
  const base = serverBase();
  if (isNative() && !base) {
    toast(t('serverMissingNative'), 'bad');
    return null;
  }
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = ctrl ? setTimeout(() => ctrl.abort(), 35000) : null;
  const wakeHintId = setTimeout(() => toast(t('serverWaking'), 'info'), 4000);
  try {
    const r = await fetch(base + '/api/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error(I18N.formatError(j.errorCode, j.errorParams, j.error));
    }
    return j;
  } catch (e) {
    const msg = (e && (e.name === 'AbortError' || e.message === 'Failed to fetch' || /NetworkError|Load failed/i.test(e.message)))
      ? t('serverUnreachable')
      : (e && e.message) || t('ERR_SERVER');
    toast(msg, 'bad');
    return null;
  } finally {
    clearTimeout(wakeHintId);
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function act(type, extra = {}) {
  if (!session || ui.busy) return;
  ui.busy = true;
  post('action', { code: session.code, token: session.token, type, ...extra }).finally(() => { ui.busy = false; });
}

function setConnState(next) {
  if (connState === next) return;
  connState = next;
  if (view === 'game') render();
}

function stopWatchdog() {
  if (watchdogTimer) { clearInterval(watchdogTimer); watchdogTimer = null; }
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
}

function scheduleReconnect() {
  if (!session || reconnectTimer) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setConnState('offline');
    return;
  }
  const delay = Math.min(10000, 1500 * Math.pow(1.6, reconnectAttempt));
  reconnectAttempt++;
  setConnState('reconnecting');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (session) connect(true);
  }, delay);
}

function startWatchdog() {
  if (watchdogTimer) clearInterval(watchdogTimer);
  watchdogTimer = setInterval(() => {
    if (!session || document.hidden) return;
    if (navigator.onLine === false) {
      setConnState('offline');
      return;
    }
    // If no state or ping arrived for 35s, treat SSE as zombie and reconnect
    if (lastServerActivity && Date.now() - lastServerActivity > 35000) {
      wasDisconnected = true;
      connect(true);
    }
  }, 10000);
}

function connect(isRetry = false) {
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  if (es) { try { es.close(); } catch {} es = null; }
  if (!session) return;
  const base = serverBase();
  if (isNative() && !base) return;
  if (navigator.onLine === false) {
    wasDisconnected = true;
    setConnState('offline');
    return;
  }
  setConnState(isRetry ? 'reconnecting' : 'connecting');
  const q = session.watch
    ? `code=${encodeURIComponent(session.code)}&watch=1`
    : `code=${encodeURIComponent(session.code)}&token=${encodeURIComponent(session.token)}`;
  es = new EventSource(`${base}/api/events?${q}`);
  lastServerActivity = Date.now();
  startWatchdog();

  es.addEventListener('open', () => {
    lastServerActivity = Date.now();
    reconnectAttempt = 0;
    const recovered = wasDisconnected;
    wasDisconnected = false;
    setConnState('open');
    if (recovered) toast(t('reconnected'), 'good');
  });

  es.addEventListener('ping', () => {
    lastServerActivity = Date.now();
    if (connState !== 'open') setConnState('open');
  });

  es.addEventListener('state', (e) => {
    lastServerActivity = Date.now();
    reconnectAttempt = 0;
    const recovered = wasDisconnected;
    wasDisconnected = false;
    connState = 'open';
    state = JSON.parse(e.data);
    if (recovered) toast(t('reconnected'), 'good');
    onState();
  });

  es.addEventListener('gone', () => {
    stopWatchdog();
    clearSession();
    toast(t('sessionGone'), 'bad');
  });

  es.onerror = () => {
    if (!session) return;
    wasDisconnected = true;
    try { es.close(); } catch {}
    es = null;
    scheduleReconnect();
  };
}

function saveSession(s) {
  session = s;
  wasDisconnected = false;
  reconnectAttempt = 0;
  localStorage.setItem('gm_session', JSON.stringify(s));
  connect(false);
}

function clearSession() {
  stopWatchdog();
  if (es) { try { es.close(); } catch {} }
  es = null; session = null; state = null; view = null;
  connState = 'idle';
  wasDisconnected = false;
  ui.lastLib = null; ui.lastFas = null; ui.lastPlayerCount = null;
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

/* ---------- Enhanced Sound & Haptics (Web Audio Synthesizer) ---------- */

let audioCtx = null;
let muted = localStorage.getItem('gm_mute') === '1';
let lastTurnKey = '';

// Each note: [freqHz, startOffsetSec, durationSec, waveType?, gain?]
const SOUNDS = {
  turn: {
    notes: [[587.3, 0, 0.12, 'triangle', 0.22], [880, 0.13, 0.22, 'sine', 0.24]],
    vib: [120, 60, 140],
  },
  card: {
    notes: [[420, 0, 0.045, 'triangle', 0.14], [540, 0.03, 0.05, 'sine', 0.10]],
    vib: [15],
  },
  voteCast: {
    notes: [[320, 0, 0.06, 'triangle', 0.2], [480, 0.05, 0.09, 'sine', 0.18]],
    vib: [35],
  },
  join: {
    notes: [[523.3, 0, 0.08, 'sine', 0.14], [659.3, 0.08, 0.12, 'sine', 0.15]],
    vib: [25],
  },
  govPass: {
    notes: [[440, 0, 0.11, 'triangle', 0.18], [554.4, 0.09, 0.12, 'triangle', 0.2], [659.3, 0.18, 0.24, 'sine', 0.22]],
    vib: [60],
  },
  govFail: {
    notes: [[293.7, 0, 0.14, 'sawtooth', 0.11], [220, 0.15, 0.24, 'triangle', 0.18]],
    vib: [100, 50, 100],
  },
  lawLib: {
    notes: [[523.3, 0, 0.12, 'triangle', 0.2], [659.3, 0.11, 0.12, 'triangle', 0.2], [784, 0.22, 0.14, 'sine', 0.22], [1046.5, 0.34, 0.28, 'sine', 0.24]],
    vib: [70, 40, 90],
  },
  lawFas: {
    notes: [[246.9, 0, 0.18, 'sawtooth', 0.12], [207.7, 0.17, 0.2, 'sawtooth', 0.12], [164.8, 0.35, 0.36, 'triangle', 0.22]],
    vib: [160, 60, 180],
  },
  exec: {
    notes: [[392, 0, 0.14, 'triangle', 0.2], [311.1, 0.14, 0.14, 'triangle', 0.2], [466.2, 0.28, 0.28, 'sine', 0.22]],
    vib: [120, 60, 120],
  },
  kill: {
    notes: [[146.8, 0, 0.22, 'sawtooth', 0.18], [110, 0.12, 0.38, 'triangle', 0.26]],
    vib: [250, 80, 250],
  },
  good: {
    notes: [[523.3, 0, 0.1, 'triangle', 0.18], [659.3, 0.1, 0.1, 'triangle', 0.18], [784, 0.2, 0.22, 'sine', 0.2]],
    vib: [60],
  },
  bad: {
    notes: [[330, 0, 0.15, 'triangle', 0.18], [246.9, 0.16, 0.26, 'triangle', 0.2]],
    vib: [130, 50, 130],
  },
  win: {
    notes: [
      [523.3, 0, 0.12, 'triangle', 0.22],
      [659.3, 0.12, 0.12, 'triangle', 0.22],
      [784, 0.24, 0.14, 'triangle', 0.24],
      [1046.5, 0.38, 0.42, 'sine', 0.26],
    ],
    vib: [100, 60, 100, 60, 280],
  },
  lose: {
    notes: [
      [392, 0, 0.2, 'triangle', 0.2],
      [349.2, 0.2, 0.2, 'triangle', 0.19],
      [311.1, 0.4, 0.22, 'triangle', 0.18],
      [261.6, 0.62, 0.44, 'sine', 0.22],
    ],
    vib: [360],
  },
};

function unlockAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
}
document.addEventListener('pointerdown', unlockAudio);

function notify(kind) {
  if (muted) return;
  const s = SOUNDS[kind];
  if (!s) return;
  if (navigator.vibrate) navigator.vibrate(s.vib);
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  if (audioCtx.state !== 'running') return;
  const t0 = audioCtx.currentTime;
  for (const [f, st, d, wave = 'triangle', peak = 0.22] of s.notes) {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = wave;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + st);
    g.gain.exponentialRampToValueAtTime(peak, t0 + st + 0.018);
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
  // Check specific dramatic events in new toasts first
  const keys = newToasts.map((l) => l.i18n && l.i18n.key).filter(Boolean);
  if (keys.includes('log.expelled')) return 'kill';
  if (keys.includes('log.execPower')) return 'exec';
  if (keys.includes('log.lawLib') || keys.includes('log.lawLibChaos')) return 'lawLib';
  if (keys.includes('log.lawFas') || keys.includes('log.lawFasChaos')) return 'lawFas';
  if (keys.includes('log.govApproved')) return 'govPass';
  if (keys.includes('log.govRejected') || keys.includes('log.crisisTriggered')) return 'govFail';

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

/* ---------- State Updates ---------- */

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
  for (const l of newToasts) toast(I18N.formatLog(l), l.tone);
  const prevPhase = ui.prevPhase;
  ui.prevPhase = s.phase;

  if (s.phase === 'lobby') {
    if (ui.lastPlayerCount != null && s.players.length > ui.lastPlayerCount) {
      notify('join');
    }
    ui.lastPlayerCount = s.players.length;
    ui.lastLib = 0;
    ui.lastFas = 0;
  } else {
    ui.lastPlayerCount = s.players.length;
    if (ui.hadState) {
      const snd = soundsForState(s, prevPhase, newToasts);
      if (snd) notify(snd);
    }
  }
  ui.hadState = true;
  ui.lastLogId = latest;
  if (s.gameId && s.you && localStorage.getItem('gm_seen') !== s.gameId + s.youId) {
    localStorage.setItem('gm_seen', s.gameId + s.youId);
    ui.roleOpen = true; ui.roleFace = false;
    if (navigator.vibrate) navigator.vibrate(120);
  }
  if (s.phase !== 'over') ui.hideOver = false;
  if ((s.gameId || (session && session.watch)) && navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {});
  render();
}

/* ---------- Render ---------- */

function connBannerHtml() {
  if (connState !== 'reconnecting' && connState !== 'offline') return '';
  const msg = connState === 'offline' ? t('networkOffline') : t('reconnecting');
  return `<div class="conn-banner">
    <span><span class="spin">⏳</span> ${esc(msg)}</span>
    <button class="conn-btn" data-act="reconnect">${esc(t('reconnectBtn'))}</button>
  </div>`;
}

function langBtnHtml() {
  return `<button class="lang-btn" data-act="toggleLang" title="${esc(t('langSwitchTitle'))}">🌐 ${esc(t('langSwitch'))}</button>`;
}

function render() {
  const isTable = Boolean(session && session.watch);
  document.body.classList.toggle('table-mode', isTable);
  if (!session || !state) {
    if (view !== 'home') { view = 'home'; renderHome(); }
    return;
  }
  view = 'game';
  if (isTable) {
    app.innerHTML = connBannerHtml() + (state.phase === 'lobby' ? tableLobbyHtml() : tableGameHtml());
    return;
  }
  app.innerHTML = connBannerHtml() + (state.phase === 'lobby' ? lobbyHtml() : gameHtml());
}

function renderHome() {
  const params = new URLSearchParams(location.search);
  const urlCode = (params.get('code') || params.get('kod') || ui.inviteCode || '').trim().toUpperCase().slice(0, 4);
  if (urlCode) ui.inviteCode = urlCode;
  const name = localStorage.getItem('gm_name') || '';
  const srv = serverBase();
  const showSrv = isNative() || Boolean(localStorage.getItem('gm_server'));
  app.innerHTML = `
    <div class="home-topbar">
      ${langBtnHtml()}
    </div>
    <div class="hero">
      <div class="gm-crest">
        <div class="gm-crest-emblem">${SVG.crest}</div>
        <div class="gm-crest-title">${esc(t('appCrestTitle'))}</div>
        <div class="gm-crest-sub">${esc(t('appCrestSub'))}</div>
      </div>
      <p>${esc(t('appTagline'))}</p>
      ${deferredInstall ? `<button class="gap" data-act="installPwa">${esc(t('installPwa'))}</button>` : ''}
    </div>
    ${urlCode.length === 4 ? `<div class="card-panel accent center invite-banner">
      <b>✉️ ${esc(t('inviteBanner', { code: urlCode }))}</b>
    </div>` : ''}
    ${showSrv ? `<div class="card-panel">
      <h3>${esc(t('serverTitle'))}</h3>
      <input id="serverUrl" type="url" placeholder="${esc(t('serverPlaceholder'))}" value="${esc(srv)}" autocomplete="off" autocapitalize="none">
      <button class="block gap" data-act="saveServer">${esc(t('serverSaveBtn'))}</button>
    </div>` : ''}
    <div class="card-panel">
      <h3>${esc(t('yourName'))}</h3>
      <input id="name" maxlength="16" placeholder="${esc(t('namePlaceholder'))}" value="${esc(name)}" autocomplete="off">
    </div>
    ${urlCode.length === 4 ? `
      <div class="card-panel accent">
        <h3>${esc(t('joinRoom'))}</h3>
        <input id="code" class="code" maxlength="4" placeholder="${esc(t('codePlaceholder'))}" value="${esc(urlCode)}" autocomplete="off" autocapitalize="characters">
        <button class="primary block gap" data-act="join">${esc(t('joinBtn'))}</button>
        <button class="block gap" data-act="watchJoin">${esc(t('joinTable'))}</button>
      </div>
      <div class="card-panel">
        <h3>${esc(t('newSession'))}</h3>
        <button class="block" data-act="create">${esc(t('createRoom'))}</button>
        <button class="block gap" data-act="watchCreate">${esc(t('createTable'))}</button>
      </div>
    ` : `
      <div class="card-panel">
        <h3>${esc(t('newSession'))}</h3>
        <button class="primary block" data-act="create">${esc(t('createRoom'))}</button>
        <button class="block gap" data-act="watchCreate">${esc(t('createTable'))}</button>
      </div>
      <div class="card-panel">
        <h3>${esc(t('joinRoom'))}</h3>
        <input id="code" class="code" maxlength="4" placeholder="${esc(t('codePlaceholder'))}" value="${esc(urlCode)}" autocomplete="off" autocapitalize="characters">
        <button class="block gap" data-act="join">${esc(t('joinBtn'))}</button>
        <button class="block gap" data-act="watchJoin">${esc(t('joinTable'))}</button>
      </div>
    `}`;

  if (urlCode.length === 4) {
    const focusEl = name ? app.querySelector('[data-act="join"]') : document.getElementById('name');
    if (focusEl) setTimeout(() => focusEl.focus(), 50);
  }
}

function lobbyHtml() {
  const s = state;
  const n = s.players.length;
  const isHost = s.hostId === s.youId;
  const ri = s.roleInfo;
  const link = `${shareOrigin()}/?code=${s.code}`;
  const tableLink = `${shareOrigin()}/?table=${s.code}`;
  const canShare = Boolean(navigator.share);
  return `
    <div class="topbar">
      <div class="roomcode">${esc(s.code)}</div>
      <div class="actions">
        ${langBtnHtml()}
        <button data-act="mute" title="${esc(t('muteTitle'))}">${muted ? '🔕' : '🔔'}</button>
      </div>
    </div>
    <div class="card-panel center">
      <div class="muted small">${esc(t('roomCode'))}</div>
      <div class="bigcode clickable-code" data-act="copyCode" data-code="${esc(s.code)}" title="${esc(t('tapCodeToCopy'))}">${esc(s.code)}</div>
      <div class="muted small">${esc(t('tapCodeToCopy'))}</div>
      <div class="gap invite-actions">
        ${canShare ? `<button class="primary" data-act="shareInvite" data-code="${esc(s.code)}" data-link="${esc(link)}">${esc(t('shareInvite'))}</button>` : ''}
        <button data-act="copy" data-link="${esc(link)}">${esc(t('copyInvite'))}</button>
        <button data-act="copy" data-link="${esc(tableLink)}">${esc(t('copyTable'))}</button>
      </div>
    </div>
    <div class="card-panel">
      <h3>${esc(t('membersCount', { n, max: s.maxPlayers }))}</h3>
      <ul class="plist">
        ${s.players.map((p) => `<li><span class="dot ${p.connected ? '' : 'off'}"></span><span style="flex:1">${esc(p.name)}</span>
          ${p.id === s.hostId ? `<span class="tag gold">${esc(t('hostTag'))}</span>` : ''}
          ${p.id === s.youId ? `<span class="tag">${esc(t('youTag'))}</span>` : ''}</li>`).join('')}
      </ul>
      <p class="muted small gap">${ri
        ? t('roleDist', { L: ri.L, F: ri.F })
        : esc(t('playerRange', { min: s.minPlayers, max: s.maxPlayers }))}</p>
    </div>
    ${isHost
      ? `<button class="primary block gap" data-act="start" ${n < s.minPlayers ? 'disabled' : ''}>
          ${n < s.minPlayers ? esc(t('minPlayersBtn', { min: s.minPlayers })) : esc(t('startSession'))}</button>`
      : `<div class="wait"><span class="spin">⏳</span> ${esc(t('waitingHost'))}</div>`}
    <button class="block gap" data-act="leave">${esc(t('leaveRoom'))}</button>`;
}

function gameHtml() {
  const s = state;
  const me = byId(s.youId);
  return `
    ${topbar()}
    ${me && !me.alive ? `<div class="card-panel center" style="border-color:var(--fas)">${esc(t('expelledBanner'))}</div>` : ''}
    ${panel()}
    ${boardHtml()}
    ${lastVoteHtml()}
    ${playersHtml()}
    ${logHtml()}
    ${s.hostId === s.youId ? `<button class="block gap danger" data-act="toLobby">${esc(t('endToLobby'))}</button>` : ''}
    ${s.phase === 'over' && !ui.hideOver ? overHtml() : ''}
    ${ui.roleOpen ? roleModal() : ''}`;
}

function topbar() {
  const y = state.you;
  return `<div class="topbar">
    <div class="roomcode">${esc(state.code)}</div>
    <div class="actions">
      ${langBtnHtml()}
      <button data-act="mute" title="${esc(t('muteTitle'))}">${muted ? '🔕' : '🔔'}</button>
      ${y ? `<button class="rolechip ${y.role}" data-act="role">${esc(t('myEnvelope'))}</button>` : ''}
    </div></div>`;
}

function tableTopbar() {
  return `<div class="topbar">
    <div class="table-id">
      <div class="roomcode">${esc(state.code)}</div>
      <span class="tag gold">${esc(t('tableTag'))}</span>
    </div>
    <div class="actions">
      ${langBtnHtml()}
      <button data-act="mute" title="${esc(t('muteTitle'))}">${muted ? '🔕' : '🔔'}</button>
      <button data-act="fullscreen" title="${esc(t('fullscreenTitle'))}">⛶</button>
      <button data-act="leave">${esc(t('exitBtn'))}</button>
    </div></div>`;
}

function tableLobbyHtml() {
  const s = state;
  const n = s.players.length;
  const ri = s.roleInfo;
  const link = `${shareOrigin()}/?code=${s.code}`;
  const ready = n >= s.minPlayers;
  const canShare = Boolean(navigator.share);
  return `
    ${tableTopbar()}
    <div class="card-panel accent table-banner">
      ${ready ? esc(t('tableReady')) : esc(t('tableWaiting', { min: s.minPlayers, n }))}
    </div>
    <div class="table-grid">
      <div class="card-panel center">
        <div class="muted small">${esc(t('roomCode'))}</div>
        <div class="bigcode clickable-code" style="font-size:4rem" data-act="copyCode" data-code="${esc(s.code)}">${esc(s.code)}</div>
        <p class="muted small">${esc(t('tableJoinHint'))}</p>
        <p style="word-break:break-all;font-weight:600">${esc(link)}</p>
        <div class="gap invite-actions">
          ${canShare ? `<button class="primary" data-act="shareInvite" data-code="${esc(s.code)}" data-link="${esc(link)}">${esc(t('shareInvite'))}</button>` : ''}
          <button data-act="copy" data-link="${esc(link)}">${esc(t('copyInvite'))}</button>
        </div>
      </div>
      <div class="card-panel">
        <h3>${esc(t('connectedMembers', { n, max: s.maxPlayers }))}</h3>
        ${n ? `<ul class="plist">
          ${s.players.map((p) => `<li><span class="dot ${p.connected ? '' : 'off'}"></span><span style="flex:1">${esc(p.name)}</span>
            ${p.id === s.hostId ? `<span class="tag gold">${esc(t('hostTag'))}</span>` : ''}</li>`).join('')}
        </ul>` : `<p class="muted">${esc(t('tableNoMembers'))}</p>`}
        <p class="muted small gap">${ri
          ? t('roleDist', { L: ri.L, F: ri.F })
          : esc(t('playerRange', { min: s.minPlayers, max: s.maxPlayers }))}</p>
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
      msg = t('tableNominate', { P });
      break;
    case 'vote':
      msg = t('tableVote', { P, C, voted: s.voted.length, alive: alive.length });
      break;
    case 'legPresident':
      msg = t('tableLegPres', { P });
      break;
    case 'legChancellor':
      msg = t('tableLegChan', { C });
      break;
    case 'vetoResponse':
      msg = t('tableVeto', { P, C });
      break;
    case 'exec': {
      const pw = getPower(s.exec.type);
      msg = t('tableExec', { ic: pw.ic, P, power: esc(pw.name) });
      break;
    }
    case 'over': {
      const L = s.winner === 'L';
      msg = `${esc(L ? t('tableWinL') : t('tableWinF'))} <span class="muted">— ${esc(I18N.formatWinReason(s))}</span>`;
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
        ${s.phase === 'over' ? `<div class="card-panel"><h3>${esc(t('revealedIds'))}</h3><div class="players">${roleSummaryItems(s.players, null)}</div></div>` : ''}
      </div>
      <div>
        ${playersHtml()}
        ${lastVoteHtml(true)}
        ${logHtml(true, 8)}
      </div>
    </div>`;
}

/* --- Shadow Parliament Board --- */

function tileHtml(type, isNew) {
  const isL = type === 'L';
  return `<div class="gm-tile ${isL ? 'lib' : 'fas'}${isNew ? ' new-tile' : ''}">
    <div class="gm-tile-in">
      ${isL ? SVG.scales : SVG.crown}
      <div class="gm-tile-lbl">${esc(isL ? t('tileLib') : t('tileFas'))}</div>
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
      const pInfo = getPower(pw);
      const vetoTxt = i === 4 ? `<br><span style="color:var(--gold)">${esc(t('vetoOpenShort'))}</span>` : '';
      inner = `<div class="pw-svg">${pInfo.svg}</div><div class="pw-txt">${esc(pInfo.boardTxt)}${vetoTxt}</div>`;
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
    const arrow = step < 3 ? `<span class="gm-arr">${esc(t('crisisArrow'))}</span>` : '';
    return `<span class="gm-pip ${st}"><span>${step === b.tracker ? '◆' : ''}</span></span>${arrow}`;
  }).join('');

  return `<div class="gm-board-wrap">
    <div class="gm-track fas ${hot ? 'fas-hot' : ''}">
      <div class="gm-head">
        <div class="gm-title">${esc(t('fasTrackTitle'))}</div>
        <div class="gm-line"></div>
        <div class="gm-count">${b.fascist}/6</div>
      </div>
      <div class="fas-danger-bar">
        <span>${hot ? '⚠️ ' : ''}${esc(t('fasDangerBar'))}${b.vetoUnlocked ? esc(t('fasVetoSuffix')) : ''}</span>
      </div>
      <div class="gm-slots fas-slots">${fasSlots}</div>
    </div>

    <div class="gm-mid-rules">
      <div class="${n <= 6 ? 'active' : ''}">${esc(t('rule56'))}</div>
      <div class="${n >= 7 && n <= 8 ? 'active' : ''}">${esc(t('rule78'))}</div>
      <div class="${n >= 9 ? 'active' : ''}">${esc(t('rule910'))}</div>
    </div>

    <div class="gm-track lib">
      <div class="gm-head">
        <div class="gm-title">${esc(t('libTrackTitle'))}</div>
        <div class="gm-line"></div>
        <div class="gm-count">${b.liberal}/5</div>
      </div>
      <div class="lib-body">
        <div class="gm-pile" title="${esc(t('deckTooltip'))}">
          <span class="gm-pile-count">${b.drawCount}</span>
          <span class="gm-pile-title">${esc(t('deckTitle'))}</span>
        </div>
        <div class="gm-slots lib-slots">${libSlots}</div>
        <div class="gm-pile" title="${esc(t('archiveTooltip'))}">
          <span class="gm-pile-count">${b.discardCount}</span>
          <span class="gm-pile-title">${esc(t('archiveTitle'))}</span>
        </div>
      </div>
      <div class="gm-tracker">
        <span class="gm-tracker-lbl">${esc(t('crisisLabel'))}</span>
        ${trackerHtml}
        <span class="gm-arr">${esc(t('crisisAuto'))}</span>
      </div>
    </div>
  </div>`;
}

/* --- Players --- */

function playersHtml() {
  const s = state;
  const allies = (s.you && s.you.allies) || [];
  const inv = (s.exec && s.exec.investigated) || [];
  return `<h3 class="gap" style="margin-top:16px">${esc(t('membersOrder'))}</h3><div class="players">
    ${s.players.map((p) => {
      const tags = [];
      if (p.id === s.presidentId) tags.push(`<span class="plaque-baskan">${esc(t('plaquePres'))}</span>`);
      if (p.id === s.chancellorId) tags.push(`<span class="plaque-sansolye">${esc(s.phase === 'vote' ? t('plaqueChanCand') : t('plaqueChan'))}</span>`);
      if (p.alive && s.termLimited.includes(p.id)) tags.push(`<span class="tag">${esc(t('prevGov'))}</span>`);
      if (p.alive && s.phase === 'vote' && s.voted.includes(p.id)) tags.push(`<span class="tag">${esc(t('votedTag'))}</span>`);
      const al = allies.find((a) => a.id === p.id);
      if (al && !ui.roleOpen && s.phase !== 'over') tags.push(`<span class="tag fas">${esc(al.role === 'H' ? t('allyHShort') : t('allyFShort'))}</span>`);
      if (s.phase === 'over' && p.role) tags.push(`<span class="tag ${p.role === 'L' ? 'lib' : 'fas'}">${esc(getRole(p.role).name)}</span>`);
      if (inv.includes(p.id)) tags.push(`<span class="tag">${esc(t('investigatedTag'))}</span>`);
      if (!p.alive) tags.push(`<span class="tag fas">${esc(t('expelledTag'))}</span>`);
      return `<div class="pl ${p.alive ? '' : 'dead'} ${p.id === s.youId ? 'me' : ''}">
        <span class="seat">${p.seat + 1}</span><span class="dot ${p.connected ? '' : 'off'}"></span>
        <span class="nm">${esc(p.name)}${p.id === s.youId ? esc(t('youParen')) : ''}</span><span class="tags">${tags.join('')}</span></div>`;
    }).join('')}</div>`;
}

/* --- Last Vote & Minutes --- */

function lastVoteHtml(alwaysOpen = false) {
  const lv = state.lastVote;
  if (!lv) return '';
  const ja = Object.values(lv.votes).filter(Boolean).length;
  const nein = Object.keys(lv.votes).length - ja;
  const open = alwaysOpen || ui.voteOpen;
  return `<div class="card-panel">
    <div class="meta"><b>${esc(t('lastVoteTitle'))} <span style="color:${lv.passed ? 'var(--lib-hi)' : 'var(--fas-hi)'}">${esc(lv.passed ? t('voteAye') : t('voteNay'))}</span> ${esc(t('voteSummary', { ja, nein }))}</b>
      ${alwaysOpen ? '' : `<button style="padding:6px 10px;font-size:.8rem" data-act="voteDetail">${esc(ui.voteOpen ? t('hideBtn') : t('whoVotedBtn'))}</button>`}</div>
    <div class="muted small">${esc(t('plaquePres'))} ${nm(lv.presidentId)} · ${esc(t('plaqueChan'))} ${nm(lv.chancellorId)}</div>
    ${open ? `<div class="votes">${Object.entries(lv.votes).map(([id, v]) =>
      `<span><span>${nm(id)}</span><span class="${v ? 'v-ja' : 'v-nein'}">${esc(v ? t('voteAye') : t('voteNay'))}</span></span>`).join('')}</div>` : ''}
  </div>`;
}

function logHtml(alwaysOpen = false, limit = 60) {
  const items = [...state.log].reverse().slice(0, limit);
  const open = alwaysOpen || ui.logOpen;
  return `<div class="card-panel">
    <div class="meta"><b>${esc(t('minutesTitle'))}</b>${alwaysOpen ? '' : `<button style="padding:6px 10px;font-size:.8rem" data-act="logToggle">${esc(ui.logOpen ? t('hideBtn') : t('showBtn'))}</button>`}</div>
    ${open ? `<div class="log">${items.map((l) => `<div class="${l.tone}">${esc(I18N.formatLog(l))}</div>`).join('')}</div>`
      : `<div class="muted small gap">${items[0] ? esc(I18N.formatLog(items[0])) : ''}</div>`}
  </div>`;
}

/* --- Action Panel --- */

const waitBox = (txt) => `<div class="card-panel"><div class="wait"><span class="spin">⏳</span> ${txt}</div></div>`;

function picker(ids, labelFn, disabledFn) {
  return `<div class="picker">${ids.map((id) => {
    const dis = disabledFn ? disabledFn(id) : null;
    return `<button class="pick ${ui.sel === id ? 'sel' : ''}" data-act="pick" data-id="${id}" ${dis ? 'disabled' : ''}>
      <span>${esc(byId(id).name)}</span><span class="muted small">${dis ? esc(dis) : ''}</span></button>`;
  }).join('')}</div>`;
}

function policyCards(hand, selectable) {
  return `<div class="policies">${hand.map((c, i) => `
    <button class="policy ${c} ${selectable ? '' : 'static'} ${selectable && ui.sel === i ? 'sel' : ''}"
      ${selectable ? `data-act="pickCard" data-i="${i}"` : 'tabindex="-1"'}>
      <div class="policy-inner">
        <div class="policy-emblem">${c === 'L' ? SVG.scales : SVG.crown}</div>
        <div class="policy-name">${esc(c === 'L' ? t('tileLib') : t('tileFas'))}</div>
        <div class="policy-sub">${esc(c === 'L' ? t('cardLibSub') : t('cardFasSub'))}</div>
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
      if (!isPres) return waitBox(t('waitNominate', { P }));
      return `<div class="card-panel accent"><h3>${t('youArePres')}</h3><p>${esc(t('pickPmPrompt'))}</p>
        ${picker(others, null, (id) => (s.eligible.includes(id) ? null : (s.termLimited.includes(id) ? t('prevGov') : '—')))}
        <button class="primary block" data-act="nominate" ${ui.sel ? '' : 'disabled'}>${esc(t('nominateBtn'))}</button></div>`;
    }
    case 'vote': {
      const head = `<h3>${esc(t('voteTitle'))}</h3><p><span class="plaque-baskan">${esc(t('plaquePres'))}</span> <b>${P}</b> · <span class="plaque-sansolye">${esc(t('plaqueChan'))}</span> <b>${C}</b></p>`;
      if (!me || !me.alive) return `<div class="card-panel">${head}<div class="wait">${esc(t('voteInProgress', { voted: s.voted.length, alive: alive.length }))}</div></div>`;
      if (s.myVote != null)
        return `<div class="card-panel">${head}<div class="wait">${esc(t('yourVote'))} <span class="${s.myVote ? 'v-ja' : 'v-nein'}">${esc(s.myVote ? t('voteAye') : t('voteNay'))}</span><br>
          <span class="small">${esc(t('waitingOthers', { voted: s.voted.length, alive: alive.length }))}</span></div></div>`;
      return `<div class="card-panel accent">${head}
        <div class="row">
          <button class="ja" data-act="vote" data-v="1"><span class="ballot-word">${esc(t('voteAye'))}</span><span class="ballot-sub">${esc(t('voteAyeSub'))}</span></button>
          <button class="nein" data-act="vote" data-v="0"><span class="ballot-word">${esc(t('voteNay'))}</span><span class="ballot-sub">${esc(t('voteNaySub'))}</span></button>
        </div>
        <p class="muted small center gap">${esc(t('voteSecretHint'))}</p></div>`;
    }
    case 'legPresident': {
      if (!isPres) return waitBox(t('waitLegPres', { P }));
      return `<div class="card-panel accent"><h3>${t('presDrewTitle')}</h3>
        <p>${esc(t('presDrewDesc'))}</p>
        ${policyCards(s.hand, true)}
        <button class="primary block" data-act="discard" ${ui.sel == null ? 'disabled' : ''}>${esc(t('archiveSelectedBtn'))}</button></div>`;
    }
    case 'legChancellor': {
      if (!isChan) return waitBox(t('waitLegChan', { C }));
      return `<div class="card-panel accent"><h3>${t('youAreChan')}</h3>
        <p>${t('chanDesc')}</p>
        ${policyCards(s.hand, true)}
        <button class="primary block" data-act="discard" ${ui.sel == null ? 'disabled' : ''}>${esc(t('archiveSelectedBtn'))}</button>
        ${s.vetoAvailable ? `<button class="block gap danger" data-act="veto">${esc(t('proposeVetoBtn'))}</button>` : ''}</div>`;
    }
    case 'vetoResponse': {
      if (!isPres) return waitBox(t('waitVeto', { C }));
      return `<div class="card-panel accent"><h3>${esc(t('vetoTitle'))}</h3><p>${esc(t('vetoDesc'))}</p>${policyCards(s.hand, false)}
        <div class="row">
          <button class="ja" data-act="vetoAnswer" data-v="1"><span class="ballot-word">${esc(t('voteAye'))}</span><span class="ballot-sub">${esc(t('voteVetoAyeSub'))}</span></button>
          <button class="nein" data-act="vetoAnswer" data-v="0"><span class="ballot-word">${esc(t('voteNay'))}</span><span class="ballot-sub">${esc(t('voteVetoNaySub'))}</span></button>
        </div></div>`;
    }
    case 'exec': return execPanel(isPres, others);
    case 'over':
      return `<div class="card-panel center"><b>${esc(t('sessionOver'))}</b>
        ${ui.hideOver ? `<button class="block gap" data-act="showOver">${esc(t('showResultBtn'))}</button>` : ''}</div>`;
  }
  return '';
}

function execPanel(isPres, others) {
  const s = state;
  const ex = s.exec;
  const P = nm(s.presidentId);
  if (!isPres) {
    const map = { peek: 'waitExecPeek', investigate: 'waitExecInv', special: 'waitExecSpec', kill: 'waitExecKill' };
    return waitBox(t('waitExecWrap', { P, action: esc(t(map[ex.type])) }));
  }
  const pw = getPower(ex.type);
  const head = `<h3>${pw.ic} ${esc(pw.name)}</h3>`;
  if (ex.type === 'peek')
    return `<div class="card-panel accent">${head}<p>${esc(t('peekDesc'))}</p>
      ${policyCards(ex.cards, false)}<button class="primary block" data-act="ack">${esc(t('peekAckBtn'))}</button></div>`;
  if (ex.type === 'investigate') {
    if (ex.result) {
      const L = ex.result.party === 'L';
      return `<div class="card-panel accent">${head}<p>${t('invResultIntro', { name: nm(ex.result.targetId) })}</p>
        <div class="rolecard ${L ? 'L' : 'F'}" style="cursor:default">
          <div class="rolecard-inner">
            <div class="rolecard-party">${esc(t('invReportTitle'))}</div>
            <div class="rolecard-art">${L ? SVG.scales : SVG.crown}</div>
            <div class="rolecard-banner">${esc(L ? t('tileLib') : t('tileFas'))}</div>
          </div>
        </div>
        <p class="muted small gap">${esc(t('invNote'))}</p>
        <button class="primary block" data-act="ack">${esc(t('okContinueBtn'))}</button></div>`;
    }
    return `<div class="card-panel accent">${head}<p>${esc(t('invPickDesc'))}</p>
      ${picker(others, null, (id) => (ex.investigated.includes(id) ? t('alreadyInv') : null))}
      <button class="primary block" data-act="investigate" ${ui.sel ? '' : 'disabled'}>${esc(t('invBtn'))}</button></div>`;
  }
  if (ex.type === 'special')
    return `<div class="card-panel accent">${head}<p>${esc(t('specDesc'))}</p>
      ${picker(others)}<button class="primary block" data-act="special" ${ui.sel ? '' : 'disabled'}>${esc(t('specBtn'))}</button></div>`;
  return `<div class="card-panel accent">${head}<p>${esc(t('killDesc'))}</p>
    ${picker(others)}<button class="danger block" data-act="kill" ${ui.sel ? '' : 'disabled'}>${esc(t('killBtn'))}</button></div>`;
}

/* --- Modals --- */

function roleModal() {
  const y = state.you;
  const r = getRole(y.role);
  const allies = y.allies;
  let allyTxt = '';
  if (y.role === 'F') {
    allyTxt = `<div class="allies">${t('secretAllies')}<br>${allies.map((a) => `${a.role === 'H' ? '👑' : '🎭'} ${nm(a.id)} (${esc(getRole(a.role).name)})`).join('<br>')}</div>`;
  } else if (y.role === 'H') {
    allyTxt = allies.length
      ? `<div class="allies">${t('conspiratorAlly')}<br>${allies.map((a) => `🎭 ${nm(a.id)}`).join('<br>')}</div>`
      : `<div class="allies muted">${esc(t('leaderBlind'))}</div>`;
  }
  return `<div class="overlay"><div class="modal">
    <h3 class="center">${esc(t('envelopeTitle'))}</h3>
    <div class="rolecard ${ui.roleFace ? y.role : 'hidden'}" data-act="roleFlip">
      ${ui.roleFace
        ? `<div class="rolecard-inner">
            <div class="rolecard-banner">${esc(r.name)}</div>
            <div class="rolecard-art">${r.art}</div>
            <div class="rolecard-party">${esc(t('partyPrefix', { party: r.party }))}</div>
            <p>${esc(r.goal)}</p>
          </div>`
        : `<div style="font-size:2.8rem">✉️</div><h2>${esc(t('envelopeTap'))}</h2><p class="small">${esc(t('envelopePrivacy'))}</p>`}
    </div>
    ${ui.roleFace ? allyTxt : ''}
    <button class="primary block gap" data-act="roleClose">${esc(ui.roleFace ? t('hideAndClose') : t('closeBtn'))}</button>
  </div></div>`;
}

function roleSummaryItems(players, youId) {
  const sorted = [...players].sort((a, b) => ['H', 'F', 'L'].indexOf(a.role) - ['H', 'F', 'L'].indexOf(b.role));
  return sorted.map((p) => {
    const r = getRole(p.role);
    return `<div class="pl ${p.id === youId ? 'me' : ''}">
      <span class="nm">${esc(p.name)}</span><span class="tag ${p.role === 'L' ? 'lib' : 'fas'}">${r.icon} ${esc(r.name)}</span></div>`;
  }).join('');
}

function overHtml() {
  const s = state;
  const L = s.winner === 'L';
  return `<div class="overlay"><div class="modal winner ${s.winner}">
    <div style="width:72px;height:72px;margin:0 auto 8px;color:${L ? 'var(--lib-hi)' : 'var(--gold)'}">${L ? SVG.scales : SVG.crown}</div>
    <h1>${esc(L ? t('winLTitle') : t('winFTitle'))}</h1>
    <p>${esc(I18N.formatWinReason(s))}</p>
    <div class="players" style="text-align:left">${roleSummaryItems(s.players, s.youId)}</div>
    ${s.hostId === s.youId
      ? `<button class="primary block gap" data-act="toLobby">${esc(t('backToLobbyBtn'))}</button>`
      : `<p class="muted small gap">${esc(t('waitHostLobby'))}</p>`}
    <button class="block gap" data-act="hideOver">${esc(t('inspectBoardBtn'))}</button>
  </div></div>`;
}

/* ---------- Events ---------- */

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const d = el.dataset;
  switch (d.act) {
    case 'toggleLang':
      I18N.toggleLang();
      if (view === 'home') renderHome();
      else render();
      break;
    case 'reconnect':
      reconnectAttempt = 0;
      connect(true);
      break;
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
      if (!base) return toast(t('serverCleared'), 'info');
      try {
        const res = await fetch(base + '/api/ping');
        if (res.ok) toast(t('serverOk'), 'good');
        else toast(t('serverBadStatus', { status: res.status }), 'bad');
      } catch {
        toast(t('serverUnreachable'), 'bad');
      }
      break;
    }
    case 'create':
    case 'join': {
      syncServerInput();
      const name = document.getElementById('name').value.trim();
      const code = document.getElementById('code').value.trim().toUpperCase();
      if (!name) return toast(t('errEnterName'), 'bad');
      localStorage.setItem('gm_name', name);
      if (d.act === 'join' && code.length !== 4) return toast(t('errEnterCode'), 'bad');
      const r = await post(d.act, { name, code });
      if (r) {
        ui.lastLogId = null;
        ui.inviteCode = '';
        saveSession({ code: r.code, token: r.token, id: r.id });
        safeReplaceHome();
      }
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
      if (code.length !== 4) return toast(t('errEnterCode'), 'bad');
      const r = await post('watch', { code });
      if (r) { ui.lastLogId = null; saveSession({ code: r.code, watch: true }); safeReplaceHome(); }
      break;
    }
    case 'copy': {
      const ok = await copyText(d.link);
      toast(ok ? t('linkCopied') : d.link, ok ? 'good' : '');
      break;
    }
    case 'copyCode': {
      const ok = await copyText(d.code);
      toast(ok ? t('codeCopied', { code: d.code }) : d.code, ok ? 'good' : '');
      break;
    }
    case 'shareInvite': {
      if (navigator.share) {
        try {
          await navigator.share({
            title: t('shareTitle', { code: d.code }),
            text: t('shareText', { code: d.code }),
            url: d.link,
          });
          break;
        } catch (err) {
          if (err && err.name === 'AbortError') break;
        }
      }
      const ok = await copyText(d.link);
      toast(ok ? t('linkCopied') : d.link, ok ? 'good' : '');
      break;
    }
    case 'fullscreen':
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
      break;
    case 'leave':
      if (!session.watch) await post('leave', { code: session.code, token: session.token });
      clearSession();
      break;
    case 'start': act('start'); break;
    case 'toLobby': if (state.phase === 'over' || confirm(t('confirmToLobby'))) act('toLobby'); break;
    case 'pick': ui.sel = ui.sel === d.id ? null : d.id; notify('card'); render(); break;
    case 'pickCard': ui.sel = ui.sel === Number(d.i) ? null : Number(d.i); notify('card'); render(); break;
    case 'nominate': act('nominate', { target: ui.sel }); break;
    case 'vote': notify('voteCast'); act('vote', { vote: d.v === '1' }); break;
    case 'discard': act('discard', { index: ui.sel }); break;
    case 'veto': if (confirm(t('confirmVeto'))) act('veto'); break;
    case 'vetoAnswer': notify('voteCast'); act('vetoAnswer', { agree: d.v === '1' }); break;
    case 'ack': act('ack'); break;
    case 'investigate': act('investigate', { target: ui.sel }); break;
    case 'special': act('special', { target: ui.sel }); break;
    case 'kill': if (ui.sel && byId(ui.sel) && confirm(t('confirmKill', { name: byId(ui.sel).name }))) act('kill', { target: ui.sel }); break;
    case 'mute': muted = !muted; localStorage.setItem('gm_mute', muted ? '1' : '0'); unlockAudio(); if (!muted) notify('good'); render(); break;
    case 'role': ui.roleOpen = true; ui.roleFace = false; notify('card'); render(); break;
    case 'roleFlip': ui.roleFace = !ui.roleFace; notify('card'); render(); break;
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

function ensureConnectedOnResume() {
  if (!session) return;
  const stale = lastServerActivity && (Date.now() - lastServerActivity > 20000);
  if (!es || es.readyState !== 1 || stale) {
    reconnectAttempt = 0;
    connect(true);
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) ensureConnectedOnResume();
});
window.addEventListener('pageshow', ensureConnectedOnResume);
window.addEventListener('focus', ensureConnectedOnResume);
window.addEventListener('online', () => {
  if (session) {
    reconnectAttempt = 0;
    connect(true);
  }
});
window.addEventListener('offline', () => {
  if (session) {
    wasDisconnected = true;
    setConnState('offline');
  }
});

/* ---------- Startup (Invite & Table Deep Links) ---------- */

const initParams = new URLSearchParams(location.search);
const initTable = (initParams.get('table') || initParams.get('masa') || '').trim().toUpperCase();
const initCode = (initParams.get('code') || initParams.get('kod') || '').trim().toUpperCase();

if (initTable.length === 4) {
  render();
  post('watch', { code: initTable }).then((r) => {
    if (r) {
      ui.lastLogId = null;
      saveSession({ code: r.code, watch: true });
      safeReplaceHome();
    } else if (session) {
      connect(false);
    }
  });
} else if (initCode.length === 4 && (!session || session.code !== initCode)) {
  // User opened an invite link for a different room: show home with invite pre-filled
  if (session) clearSession();
  else render();
} else if (session) {
  render();
  connect(false);
} else {
  render();
}

if (!isNative() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
