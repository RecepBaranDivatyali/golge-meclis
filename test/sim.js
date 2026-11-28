'use strict';
// Rastgele botlarla yüzlerce oyun oynatıp kural mantığının kilitlenmediğini doğrular.
const assert = require('assert');
const { Room, ROLE_COUNTS } = require('../game');

const rnd = (a) => a[Math.floor(Math.random() * a.length)];

function playGame(n) {
  const room = new Room('TEST');
  for (let i = 0; i < n; i++) room.addPlayer('P' + i);
  room.act(room.hostId, 'start');

  // rol dağılımı
  const cnt = { L: 0, F: 0, H: 0 };
  room.players.forEach((p) => cnt[p.role]++);
  assert.deepStrictEqual(cnt, { L: ROLE_COUNTS[n].L, F: ROLE_COUNTS[n].F, H: 1 });

  let steps = 0;
  while (room.phase !== 'over') {
    assert(++steps < 3000, 'oyun kilitlendi: ' + room.phase);
    const pres = room.president;
    const alive = room.players.filter((p) => p.alive);
    assert(pres.alive, 'ölü cumhurbaşkanı');
    assert(room.draw.length + room.discardPile.length + (room.hand ? room.hand.length : 0)
      + room.liberalPolicies + room.fascistPolicies === 17, 'kart sayısı bozuldu');
    switch (room.phase) {
      case 'nominate': {
        const el = room.eligibleChancellors();
        assert(el.length > 0, 'aday yok');
        room.act(pres.id, 'nominate', { target: rnd(el) });
        break;
      }
      case 'vote':
        for (const p of alive) room.act(p.id, 'vote', { vote: Math.random() < 0.65 });
        break;
      case 'legPresident':
        assert.strictEqual(room.hand.length, 3);
        room.act(pres.id, 'discard', { index: Math.floor(Math.random() * 3) });
        break;
      case 'legChancellor':
        if (room.vetoAvailable() && Math.random() < 0.4) room.act(room.chancellor.id, 'veto');
        else room.act(room.chancellor.id, 'discard', { index: Math.floor(Math.random() * 2) });
        break;
      case 'vetoResponse':
        room.act(pres.id, 'vetoAnswer', { agree: Math.random() < 0.5 });
        break;
      case 'exec': {
        const t = room.exec.type;
        const others = alive.filter((p) => p.id !== pres.id);
        if (t === 'peek') room.act(pres.id, 'ack');
        else if (t === 'investigate') {
          const c = others.filter((p) => !room.investigated.has(p.id));
          room.act(pres.id, 'investigate', { target: rnd(c).id });
          assert(room.view(pres.id).exec.result);
          assert(!room.view(others[0].id).exec.result);
          room.act(pres.id, 'ack');
        } else room.act(pres.id, t, { target: rnd(others).id });
        break;
      }
      default:
        throw new Error('beklenmeyen faz ' + room.phase);
    }
    // gizlilik: roller oyun bitmeden başkalarına ve masa ekranına sızmamalı
    if (room.phase !== 'over') {
      const v = room.view(room.players[0].id);
      assert(v.players.every((p) => p.role === undefined));
      const tv = room.view(null);
      assert.strictEqual(tv.you, undefined);
      assert.strictEqual(tv.hand, undefined);
      assert(tv.players.every((p) => p.role === undefined));
      if (tv.exec) {
        assert.strictEqual(tv.exec.cards, undefined);
        assert.strictEqual(tv.exec.result, undefined);
      }
    }
  }
  return room.winner;
}

const stats = {};
for (let n = 5; n <= 10; n++) {
  stats[n] = { L: 0, F: 0 };
  for (let g = 0; g < 400; g++) stats[n][playGame(n)]++;
}
console.log('Tüm simülasyonlar başarıyla bitti. Kazanma dağılımı:', JSON.stringify(stats));

// Özel kurallar
{
  const room = new Room('T2');
  for (let i = 0; i < 5; i++) room.addPlayer('Q' + i);
  room.act(room.hostId, 'start');
  assert.throws(() => room.act(room.players.find((p) => p.id !== room.president.id).id, 'nominate', {}));
  const pres = room.president;
  assert.throws(() => room.act(pres.id, 'nominate', { target: pres.id }), /olamaz/);
  console.log('Yetki kontrolleri OK');
}

