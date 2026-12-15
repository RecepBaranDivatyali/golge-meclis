'use strict';
/**
 * Gölge Meclis – saf oyun mantığı (ağ/arayüz yok).
 * Roller: 'L' = Temsilci (Özgürlük), 'F' = Kumpasçı (Gölge), 'H' = Gölge Lider
 * Kartlar: 'L' (Özgürlük Yasası) | 'F' (Kumpas Kararnamesi)
 */
const crypto = require('crypto');

class GameError extends Error {
  constructor(message, code = null, params = null) {
    super(message);
    this.code = code;
    this.params = params;
  }
}

const MIN_PLAYERS = Number(process.env.MIN_PLAYERS) || 5;
const MAX_PLAYERS = 10;

// Oyuncu sayısına göre rol dağılımı (F = Hitler HARİÇ faşist sayısı)
const ROLE_COUNTS = {
  5: { L: 3, F: 1 },
  6: { L: 4, F: 1 },
  7: { L: 4, F: 2 },
  8: { L: 5, F: 2 },
  9: { L: 5, F: 3 },
  10: { L: 6, F: 3 },
};

// Faşist panosu: n. faşist kararname yasalaşınca açılan güç (6. = faşist zaferi)
const POWER_TRACKS = {
  small: [null, null, 'peek', 'kill', 'kill', 'win'], // 5-6 oyuncu
  medium: [null, 'investigate', 'special', 'kill', 'kill', 'win'], // 7-8
  large: ['investigate', 'investigate', 'special', 'kill', 'kill', 'win'], // 9-10
};

function powerTrack(n) {
  if (n <= 6) return POWER_TRACKS.small;
  if (n <= 8) return POWER_TRACKS.medium;
  return POWER_TRACKS.large;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const uid = (n = 8) => crypto.randomBytes(n).toString('hex');

class Room {
  constructor(code) {
    this.code = code;
    this.players = [];
    this.hostId = null;
    this.log = [];
    this.logSeq = 0;
    this.lastActivity = Date.now();
    this.toLobby();
  }

  touch() {
    this.lastActivity = Date.now();
  }

  /* ---------- Lobi ---------- */

  toLobby() {
    this.phase = 'lobby';
    this.gameId = null;
    this.draw = [];
    this.discardPile = [];
    this.liberalPolicies = 0;
    this.fascistPolicies = 0;
    this.tracker = 0;
    this.presidentIdx = -1;
    this.rotationIdx = -1;
    this.chancellorIdx = null;
    this.lastPresidentId = null;
    this.lastChancellorId = null;
    this.votes = {};
    this.lastVote = null;
    this.hand = null;
    this.vetoRefused = false;
    this.exec = null;
    this.investigated = new Set();
    this.winner = null;
    this.winReason = null;
    this.winReasonI18n = null;
    for (const p of this.players) {
      p.alive = true;
      p.role = null;
    }
  }

  player(id) {
    return this.players.find((p) => p.id === id);
  }

  playerByToken(token) {
    return this.players.find((p) => p.token === token);
  }

  addPlayer(name) {
    if (this.phase !== 'lobby') throw new GameError('Oyun zaten başladı.', 'ERR_GAME_STARTED');
    if (this.players.length >= MAX_PLAYERS) throw new GameError('Oda dolu (en fazla 10 oyuncu).', 'ERR_ROOM_FULL', { max: MAX_PLAYERS });
    name = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    if (!name) throw new GameError('Bir isim gir.', 'ERR_NAME_EMPTY');
    if (this.players.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      throw new GameError('Bu isim odada zaten var.', 'ERR_NAME_TAKEN');
    const p = { id: uid(4), token: uid(16), name, connected: false, alive: true, role: null };
    this.players.push(p);
    if (!this.hostId) this.hostId = p.id;
    this.touch();
    return p;
  }

  removePlayer(id) {
    if (this.phase !== 'lobby') return;
    this.players = this.players.filter((p) => p.id !== id);
    if (this.hostId === id) this.hostId = this.players[0] ? this.players[0].id : null;
  }

  addLog(text, tone = '', toast = false, i18n = null) {
    const entry = { id: ++this.logSeq, text, tone, toast };
    if (i18n) entry.i18n = i18n;
    this.log.push(entry);
    if (this.log.length > 120) this.log.shift();
  }

  /* ---------- Başlatma ---------- */

  start(me) {
    if (this.phase !== 'lobby') throw new GameError('Oyun zaten başladı.', 'ERR_GAME_STARTED');
    if (me.id !== this.hostId) throw new GameError('Oyunu sadece oda sahibi başlatabilir.', 'ERR_HOST_ONLY_START');
    const n = this.players.length;
    if (n < MIN_PLAYERS) throw new GameError(`En az ${MIN_PLAYERS} oyuncu gerekli.`, 'ERR_MIN_PLAYERS', { min: MIN_PLAYERS });
    const rc = ROLE_COUNTS[n];
    const roles = shuffle(['H', ...Array(rc.F).fill('F'), ...Array(rc.L).fill('L')]);
    shuffle(this.players); // oturma sırası
    this.players.forEach((p, i) => {
      p.role = roles[i];
      p.alive = true;
    });
    this.gameId = uid(4);
    this.draw = shuffle([...Array(6).fill('L'), ...Array(11).fill('F')]);
    this.discardPile = [];
    this.liberalPolicies = this.fascistPolicies = this.tracker = 0;
    this.lastPresidentId = this.lastChancellorId = null;
    this.lastVote = null;
    this.investigated = new Set();
    this.winner = this.winReason = this.winReasonI18n = null;
    this.log = [];
    this.presidentIdx = this.rotationIdx = crypto.randomInt(n);
    this.addLog(
      `Oturum başladı! ${n} üye: ${rc.L} Temsilci, ${rc.F} Kumpasçı, 1 Gölge Lider.`,
      'info',
      true,
      { key: 'log.started', params: { n, L: rc.L, F: rc.F } }
    );
    this.beginNomination();
  }

  /* ---------- Yardımcılar ---------- */

  aliveCount() {
    return this.players.filter((p) => p.alive).length;
  }

  get president() {
    return this.players[this.presidentIdx];
  }

  get chancellor() {
    return this.chancellorIdx == null ? null : this.players[this.chancellorIdx];
  }

  nextAlive(from) {
    const n = this.players.length;
    for (let i = 1; i <= n; i++) {
      const idx = (from + i) % n;
      if (this.players[idx].alive) return idx;
    }
    return from;
  }

  termLimitedIds() {
    const ids = [];
    if (this.lastChancellorId) ids.push(this.lastChancellorId);
    if (this.lastPresidentId && this.aliveCount() > 5) ids.push(this.lastPresidentId);
    return ids;
  }

  eligibleChancellors() {
    const lim = this.termLimitedIds();
    const pres = this.president;
    return this.players
      .filter((p) => p.alive && p.id !== pres.id && !lim.includes(p.id))
      .map((p) => p.id);
  }

  ensureDeck(min = 3) {
    if (this.draw.length < min) {
      this.draw = shuffle(this.draw.concat(this.discardPile));
      this.discardPile = [];
    }
  }

  beginNomination() {
    this.phase = 'nominate';
    this.chancellorIdx = null;
    this.votes = {};
    this.hand = null;
    this.exec = null;
    this.vetoRefused = false;
    this.addLog(`Meclis Başkanı: ${this.president.name} – Başbakan adayı seçiyor.`, '', false,
      { key: 'log.presidentNominating', params: { president: this.president.name } });
  }

  /** Bir sonraki meclis başkanına geç. special = olağanüstü atama ile gelen üyenin indeksi */
  advancePresident(special = null) {
    if (special != null) {
      this.presidentIdx = special; // rotationIdx değişmez
    } else {
      this.rotationIdx = this.nextAlive(this.rotationIdx);
      this.presidentIdx = this.rotationIdx;
    }
    this.beginNomination();
  }

  win(side, reason, reasonI18n = null) {
    this.phase = 'over';
    this.winner = side;
    this.winReason = reason;
    this.winReasonI18n = reasonI18n;
    this.hand = null;
    this.exec = null;
    this.addLog(
      `${side === 'L' ? 'TEMSİLCİLER' : 'KUMPASÇILAR'} KAZANDI: ${reason}`,
      side === 'L' ? 'good' : 'bad',
      true,
      { key: side === 'L' ? 'log.winL' : 'log.winF', params: { reasonKey: reasonI18n && reasonI18n.key, reasonParams: reasonI18n && reasonI18n.params, reason } }
    );
  }

  /* ---------- Eylemler ---------- */

  act(pid, type, p = {}) {
    const me = this.player(pid);
    if (!me) throw new GameError('Oyuncu bulunamadı.', 'ERR_PLAYER_NOT_FOUND');
    this.touch();
    switch (type) {
      case 'start':
        return this.start(me);
      case 'toLobby':
        if (me.id !== this.hostId) throw new GameError('Sadece oda sahibi yapabilir.', 'ERR_HOST_ONLY');
        this.addLog('Oda sahibi oyunu sonlandırdı.', 'info', false, { key: 'log.hostEnded' });
        return this.toLobby();
      case 'nominate':
        return this.nominate(me, p.target);
      case 'vote':
        return this.castVote(me, !!p.vote);
      case 'discard':
        return this.discardCard(me, p.index);
      case 'veto':
        return this.proposeVeto(me);
      case 'vetoAnswer':
        return this.answerVeto(me, !!p.agree);
      case 'ack':
        return this.ack(me);
      case 'investigate':
        return this.investigate(me, p.target);
      case 'special':
        return this.specialElection(me, p.target);
      case 'kill':
        return this.kill(me, p.target);
      default:
        throw new GameError('Bilinmeyen eylem.', 'ERR_UNKNOWN_ACTION');
    }
  }

  needPhase(...phases) {
    if (!phases.includes(this.phase)) throw new GameError('Şu an bu işlem yapılamaz.', 'ERR_INVALID_PHASE');
  }

  needPresident(me) {
    if (!this.president || this.president.id !== me.id) throw new GameError('Bunu sadece Meclis Başkanı yapabilir.', 'ERR_PRESIDENT_ONLY');
  }

  nominate(me, targetId) {
    this.needPhase('nominate');
    this.needPresident(me);
    if (!this.eligibleChancellors().includes(targetId)) throw new GameError('Bu üye Başbakan adayı olamaz.', 'ERR_INELIGIBLE_CHANCELLOR');
    this.chancellorIdx = this.players.findIndex((x) => x.id === targetId);
    this.phase = 'vote';
    this.votes = {};
    this.addLog(`Başbakan adayı: ${this.chancellor.name} (Meclis Başkanı: ${me.name}). Oylama başladı.`, '', false,
      { key: 'log.nominated', params: { chancellor: this.chancellor.name, president: me.name } });
  }

  castVote(me, vote) {
    this.needPhase('vote');
    if (!me.alive) throw new GameError('İhraç edilen üyeler oy kullanamaz.', 'ERR_EXPELLED_CANNOT_VOTE');
    if (me.id in this.votes) throw new GameError('Zaten oy verdin.', 'ERR_ALREADY_VOTED');
    this.votes[me.id] = vote;
    const voters = this.players.filter((p) => p.alive);
    if (!voters.every((p) => p.id in this.votes)) return;

    const ja = voters.filter((p) => this.votes[p.id]).length;
    const nein = voters.length - ja;
    const passed = ja > nein;
    this.lastVote = {
      presidentId: this.president.id,
      chancellorId: this.chancellor.id,
      votes: { ...this.votes },
      passed,
    };
    if (!passed) {
      this.addLog(`Hükümet REDDEDİLDİ (${ja} Kabul – ${nein} Ret).`, 'bad', true,
        { key: 'log.govRejected', params: { ja, nein } });
      return this.failGovernment();
    }
    this.addLog(
      `Hükümet KABUL EDİLDİ (${ja} Kabul – ${nein} Ret): Meclis Başkanı ${this.president.name}, Başbakan ${this.chancellor.name}.`,
      'good',
      true,
      { key: 'log.govApproved', params: { ja, nein, president: this.president.name, chancellor: this.chancellor.name } }
    );
    if (this.fascistPolicies >= 3) {
      if (this.chancellor.role === 'H')
        return this.win('F', `Gölge Lider Başbakan seçildi (${this.chancellor.name}).`,
          { key: 'win.shadowElected', params: { name: this.chancellor.name } });
      this.addLog(`${this.chancellor.name} Gölge Lider DEĞİL.`, 'info', true,
        { key: 'log.notShadowLeader', params: { name: this.chancellor.name } });
    }
    this.lastPresidentId = this.president.id;
    this.lastChancellorId = this.chancellor.id;
    this.ensureDeck(3);
    this.hand = this.draw.splice(0, 3);
    this.phase = 'legPresident';
    this.addLog(`${this.president.name} 3 yasa taslağı çekti.`, '', false,
      { key: 'log.drewCards', params: { president: this.president.name } });
  }

  failGovernment() {
    this.tracker++;
    if (this.tracker >= 3) {
      this.addLog('Kriz sayacı doldu! Destenin en üstündeki yasa otomatik geçiyor.', 'bad', true,
        { key: 'log.crisisTriggered' });
      this.ensureDeck(1);
      const card = this.draw.shift();
      this.lastPresidentId = this.lastChancellorId = null;
      return this.enact(card, true);
    }
    this.advancePresident();
  }

  discardCard(me, index) {
    this.needPhase('legPresident', 'legChancellor');
    index = Number(index);
    if (!Number.isInteger(index) || index < 0 || index >= this.hand.length) throw new GameError('Geçersiz kart.', 'ERR_INVALID_CARD');
    if (this.phase === 'legPresident') {
      this.needPresident(me);
      this.discardPile.push(...this.hand.splice(index, 1));
      this.phase = 'legChancellor';
      this.vetoRefused = false;
      this.addLog(`${me.name} 1 taslağı arşive attı ve 2 taslağı Başbakan'a iletti.`, '', false,
        { key: 'log.presidentDiscarded', params: { president: me.name } });
    } else {
      if (!this.chancellor || this.chancellor.id !== me.id) throw new GameError('Bunu sadece Başbakan yapabilir.', 'ERR_CHANCELLOR_ONLY');
      this.discardPile.push(...this.hand.splice(index, 1));
      const card = this.hand.pop();
      this.hand = null;
      this.enact(card, false);
    }
  }

  vetoAvailable() {
    return this.phase === 'legChancellor' && this.fascistPolicies >= 5 && !this.vetoRefused;
  }

  proposeVeto(me) {
    this.needPhase('legChancellor');
    if (!this.chancellor || this.chancellor.id !== me.id) throw new GameError('Bunu sadece Başbakan yapabilir.', 'ERR_CHANCELLOR_ONLY');
    if (!this.vetoAvailable()) throw new GameError('Veto kullanılamaz.', 'ERR_VETO_UNAVAILABLE');
    this.phase = 'vetoResponse';
    this.addLog(`Başbakan ${me.name} VETO öneriyor.`, 'info', true,
      { key: 'log.vetoProposed', params: { chancellor: me.name } });
  }

  answerVeto(me, agree) {
    this.needPhase('vetoResponse');
    this.needPresident(me);
    if (agree) {
      this.discardPile.push(...this.hand);
      this.hand = null;
      this.addLog('Meclis Başkanı vetoyu KABUL etti. Taslaklar arşive kaldırıldı.', 'bad', true,
        { key: 'log.vetoAccepted' });
      return this.failGovernment();
    }
    this.vetoRefused = true;
    this.phase = 'legChancellor';
    this.addLog('Meclis Başkanı vetoyu REDDETTİ. Başbakan bir taslağı onaylamak zorunda.', 'info', true,
      { key: 'log.vetoRejected' });
  }

  enact(card, chaos) {
    this.tracker = 0;
    if (card === 'L') {
      this.liberalPolicies++;
      this.addLog(`Özgürlük Yasası kabul edildi (${this.liberalPolicies}/5)${chaos ? ' – kriz' : ''}.`, 'good', true,
        { key: chaos ? 'log.lawLibChaos' : 'log.lawLib', params: { count: this.liberalPolicies } });
      if (this.liberalPolicies >= 5) return this.win('L', '5 Özgürlük Yasası kabul edildi.', { key: 'win.fiveLiberty' });
      return this.endGovernment();
    }
    this.fascistPolicies++;
    this.addLog(`Kumpas Kararnamesi yürürlüğe girdi (${this.fascistPolicies}/6)${chaos ? ' – kriz' : ''}.`, 'bad', true,
      { key: chaos ? 'log.lawFasChaos' : 'log.lawFas', params: { count: this.fascistPolicies } });
    if (this.fascistPolicies >= 6) return this.win('F', '6 Kumpas Kararnamesi yürürlüğe girdi.', { key: 'win.sixShadow' });
    if (chaos) return this.endGovernment();
    const power = powerTrack(this.players.length)[this.fascistPolicies - 1];
    if (!power) return this.endGovernment();
    this.phase = 'exec';
    this.exec = { type: power };
    if (power === 'peek') {
      this.ensureDeck(3);
      this.exec.cards = this.draw.slice(0, 3);
    }
    const names = { peek: 'Gizli Arşiv', investigate: 'İstihbarat', special: 'Olağanüstü Atama', kill: 'Meclisten İhraç' };
    this.addLog(`Meclis Başkanı ${this.president.name} yetkisini kullanıyor: ${names[power]}.`, 'info', true,
      { key: 'log.execPower', params: { president: this.president.name, power } });
  }

  endGovernment() {
    this.ensureDeck(3);
    this.advancePresident();
  }

  needExec(me, type) {
    this.needPhase('exec');
    this.needPresident(me);
    if (!this.exec || this.exec.type !== type) throw new GameError('Şu an bu yetki kullanılamaz.', 'ERR_POWER_UNAVAILABLE');
  }

  targetOf(me, targetId) {
    const t = this.player(targetId);
    if (!t || !t.alive) throw new GameError('Geçersiz hedef.', 'ERR_INVALID_TARGET');
    if (t.id === me.id) throw new GameError('Kendini seçemezsin.', 'ERR_SELF_TARGET');
    return t;
  }

  ack(me) {
    this.needPhase('exec');
    this.needPresident(me);
    const ex = this.exec;
    if (ex.type === 'peek' || (ex.type === 'investigate' && ex.result)) return this.endGovernment();
    throw new GameError('Önce bir seçim yapmalısın.', 'ERR_MUST_CHOOSE');
  }

  investigate(me, targetId) {
    this.needExec(me, 'investigate');
    if (this.exec.result) throw new GameError('Zaten istihbarat incelemesi yaptın.', 'ERR_ALREADY_INVESTIGATED_TURN');
    const t = this.targetOf(me, targetId);
    if (this.investigated.has(t.id)) throw new GameError('Bu üye daha önce incelendi.', 'ERR_ALREADY_INVESTIGATED');
    this.investigated.add(t.id);
    this.exec.result = { targetId: t.id, party: t.role === 'L' ? 'L' : 'F' };
    this.addLog(`${me.name}, ${t.name} üyesinin taraf dosyasını inceledi.`, 'info', true,
      { key: 'log.investigated', params: { president: me.name, target: t.name } });
  }

  specialElection(me, targetId) {
    this.needExec(me, 'special');
    const t = this.targetOf(me, targetId);
    this.addLog(`Olağanüstü Atama: ${t.name} sıradaki Meclis Başkanı.`, 'info', true,
      { key: 'log.specialElection', params: { target: t.name } });
    this.ensureDeck(3);
    this.advancePresident(this.players.indexOf(t));
  }

  kill(me, targetId) {
    this.needExec(me, 'kill');
    const t = this.targetOf(me, targetId);
    t.alive = false;
    this.addLog(`MECLİSTEN İHRAÇ: ${t.name} meclisten ihraç edildi!`, 'bad', true,
      { key: 'log.expelled', params: { target: t.name } });
    if (t.role === 'H') return this.win('L', `Gölge Lider meclisten ihraç edildi (${t.name}).`,
      { key: 'win.shadowExpelled', params: { name: t.name } });
    this.endGovernment();
  }

  /* ---------- Oyuncuya özel görünüm ---------- */

  allies(me) {
    if (!me || !me.role || me.role === 'L') return [];
    const n = this.players.length;
    if (me.role === 'H' && n > 6) return [];
    return this.players
      .filter((p) => p.id !== me.id && (p.role === 'F' || p.role === 'H'))
      .filter((p) => (me.role === 'H' ? p.role === 'F' : true))
      .map((p) => ({ id: p.id, role: p.role }));
  }

  view(pid) {
    const me = this.player(pid);
    const started = this.phase !== 'lobby';
    const pres = started ? this.president : null;
    const chan = started ? this.chancellor : null;
    const v = {
      code: this.code,
      phase: this.phase,
      gameId: this.gameId,
      hostId: this.hostId,
      youId: pid,
      minPlayers: MIN_PLAYERS,
      maxPlayers: MAX_PLAYERS,
      players: this.players.map((p, i) => ({
        id: p.id,
        name: p.name,
        connected: p.connected,
        alive: p.alive,
        seat: i,
        role: this.phase === 'over' ? p.role : undefined,
      })),
      log: this.log.slice(-60),
    };
    if (!started) {
      const n = this.players.length;
      v.roleInfo = ROLE_COUNTS[n] || null;
      return v;
    }
    v.presidentId = pres ? pres.id : null;
    v.chancellorId = chan ? chan.id : null;
    v.board = {
      liberal: this.liberalPolicies,
      fascist: this.fascistPolicies,
      tracker: this.tracker,
      drawCount: this.draw.length,
      discardCount: this.discardPile.length,
      powers: powerTrack(this.players.length),
      vetoUnlocked: this.fascistPolicies >= 5,
    };
    v.termLimited = this.termLimitedIds();
    v.lastVote = this.lastVote;
    v.winner = this.winner;
    v.winReason = this.winReason;
    v.winReasonI18n = this.winReasonI18n;
    if (this.phase === 'nominate') v.eligible = this.eligibleChancellors();
    if (this.phase === 'vote') {
      v.voted = Object.keys(this.votes);
      v.myVote = me && me.id in this.votes ? this.votes[me.id] : null;
    }
    if (this.phase === 'legChancellor') v.vetoAvailable = this.vetoAvailable();
    if (this.exec) {
      v.exec = { type: this.exec.type, investigated: [...this.investigated] };
    }
    const isPres = pres && me && pres.id === me.id;
    const isChan = chan && me && chan.id === me.id;
    if (this.phase === 'legPresident' && isPres) v.hand = this.hand;
    if (this.phase === 'legChancellor' && isChan) v.hand = this.hand;
    if (this.phase === 'vetoResponse' && isPres) v.hand = this.hand;
    if (this.exec && isPres) {
      if (this.exec.cards) v.exec.cards = this.exec.cards;
      if (this.exec.result) v.exec.result = this.exec.result;
    }
    if (this.phase === 'investigate' || (this.exec && this.exec.type === 'investigate')) {
      v.exec.investigated = [...this.investigated];
    }
    if (me && me.role) {
      v.you = {
        role: me.role,
        party: me.role === 'L' ? 'L' : 'F',
        allies: this.allies(me),
      };
    }
    return v;
  }
}

module.exports = { Room, GameError, ROLE_COUNTS, powerTrack, MIN_PLAYERS, MAX_PLAYERS };
