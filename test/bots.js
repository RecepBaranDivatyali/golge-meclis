'use strict';
// Test botları: node test/bots.js KOD [adet=4] [sunucu=http://localhost:3000]
// Odaya bot oyuncular ekler ve sırası gelince rastgele hamle yapar.
const code = (process.argv[2] || '').toUpperCase();
const count = Number(process.argv[3]) || 4;
const base = process.argv[4] || 'http://localhost:3000';
if (!code) { console.log('Kullanım: node test/bots.js KOD [adet]'); process.exit(1); }

const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const post = (p, b) => fetch(base + '/api/' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());

async function bot(i) {
  const j = await post('join', { code, name: 'Bot' + (i + 1) });
  if (!j.token) { console.log('Bot' + (i + 1), j.error); return; }
  const res = await fetch(`${base}/api/events?code=${code}&token=${j.token}`);
  const dec = new TextDecoder();
  let buf = '';
  let lastKey = '';
  for await (const chunk of res.body) {
    buf += dec.decode(chunk, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n\n')) >= 0) {
      const ev = buf.slice(0, idx); buf = buf.slice(idx + 2);
      if (!ev.includes('event: state')) continue;
      const s = JSON.parse(ev.split('data: ')[1]);
      const key = JSON.stringify([s.phase, s.presidentId, s.chancellorId, s.hand, s.exec, s.voted && s.voted.length, s.board && s.board.tracker]);
      if (key === lastKey) continue;
      lastKey = key;
      setTimeout(() => play(s, j), 700 + Math.random() * 1200);
    }
  }
}

function play(s, j) {
  const me = s.youId;
  const send = (type, extra = {}) => post('action', { code, token: j.token, type, ...extra }).then((r) => r.error && console.log(me, type, r.error));
  const alive = s.players.filter((p) => p.alive).map((p) => p.id);
  const others = alive.filter((x) => x !== me);
  switch (s.phase) {
    case 'nominate': if (s.presidentId === me) send('nominate', { target: rnd(s.eligible) }); break;
    case 'vote': if (alive.includes(me) && s.myVote == null) send('vote', { vote: Math.random() < 0.8 }); break;
    case 'legPresident': if (s.presidentId === me && s.hand) send('discard', { index: s.hand.indexOf('F') >= 0 && Math.random() < 0.6 ? s.hand.indexOf('F') : 0 }); break;
    case 'legChancellor': if (s.chancellorId === me && s.hand) send('discard', { index: 0 }); break;
    case 'vetoResponse': if (s.presidentId === me) send('vetoAnswer', { agree: false }); break;
    case 'exec':
      if (s.presidentId !== me) break;
      if (s.exec.type === 'peek') send('ack');
      else if (s.exec.type === 'investigate') s.exec.result ? send('ack') : send('investigate', { target: rnd(others.filter((x) => !s.exec.investigated.includes(x))) });
      else send(s.exec.type, { target: rnd(others) });
      break;
  }
}

for (let i = 0; i < count; i++) bot(i);
console.log(`${count} bot ${code} odasına bağlanıyor…`);
