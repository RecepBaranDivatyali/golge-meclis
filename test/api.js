'use strict';
// HTTP/SSE düzeyinde uçtan uca testler (sunucuyu rastgele portta kendisi açar).
const assert = require('assert');
const http = require('http');
const { server } = require('../server');

let base;
const call = (method, path, body, raw) => new Promise((resolve, reject) => {
  const u = new URL(base + path);
  const data = raw !== undefined ? raw : (body ? JSON.stringify(body) : '');
  const req = http.request({ method, hostname: u.hostname, port: u.port, path: u.pathname + u.search,
    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } }, (res) => {
    let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => {
      let j = null; try { j = JSON.parse(b); } catch {}
      resolve({ status: res.statusCode, json: j, text: b });
    });
  });
  req.on('error', reject);
  req.end(data);
});
const post = (p, b) => call('POST', '/api/' + p, b);

function sse(query) {
  return new Promise((resolve) => {
    const u = new URL(base + '/api/events?' + query);
    const req = http.get({ hostname: u.hostname, port: u.port, path: u.pathname + u.search }, (res) => {
      let buf = ''; let last = null;
      const out = { close: () => req.destroy(), get state() { return last; }, ended: false };
      res.on('data', (c) => {
        buf += c; let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const ev = buf.slice(0, i); buf = buf.slice(i + 2);
          if (ev.includes('event: state')) last = JSON.parse(ev.split('data: ')[1]);
          if (ev.includes('event: gone')) out.gone = true;
        }
      });
      res.on('end', () => { out.ended = true; });
      resolve(out);
    });
  });
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
  const results = [];
  const t = (name, ok, extra = '') => { results.push([name, ok, extra]); };

  // --- Güvenlik / giriş doğrulama ---
  let r = await call('GET', '/..%5C..%5Cpackage.json');
  t('Path traversal (..\\) engellendi', r.status !== 200 || !r.text.includes('golge-meclis'), 'status ' + r.status);
  r = await call('GET', '/%2e%2e/package.json');
  t('Path traversal (%2e%2e) engellendi', !r.text.includes('golge-meclis'), 'status ' + r.status);
  r = await call('GET', '/../server.js');
  t('Path traversal (../server.js) engellendi', !r.text.includes('createServer'), 'status ' + r.status);
  r = await call('POST', '/api/create', null, '{bozuk json');
  t('Bozuk JSON 400 döndürür', r.status === 400, 'status ' + r.status);
  r = await post('create', { name: '' });
  t('Boş isim reddedilir', r.status === 400);
  r = await post('create', { name: '<img src=x onerror=alert(1)>' });
  t('HTML içeren isim kabul edilir (istemcide kaçışlı)', r.status === 200 && r.json.code);
  r = await post('join', { code: 'ZZZZ', name: 'x' });
  t('Olmayan oda 400', r.status === 400);
  r = await post('watch', { code: 'ZZZZ' });
  t('Olmayan odayı izleme 400', r.status === 400);
  r = await post('action', { code: 'ZZZZ', token: 'x', type: 'start' });
  t('Geçersiz oturumla eylem 400', r.status === 400);
  r = await post('nope', {});
  t('Bilinmeyen uç nokta 404', r.status === 404);
  r = await call('GET', '/api/create');
  t('GET /api/create 404', r.status === 404);
  r = await call('POST', '/api/create', null, 'x'.repeat(20000)).catch(() => ({ status: 0 }));
  t('Aşırı büyük gövde reddedilir', r.status === 400 || r.status === 0, 'status ' + r.status);
  r = await call('GET', '/api/ping');
  t('GET /api/ping 200 ok', r.status === 200 && r.json && r.json.ok === true);
  r = await call('OPTIONS', '/api/create');
  t('CORS OPTIONS preflight 204', r.status === 204, 'status ' + r.status);
  r = await call('GET', '/manifest.json');
  t('PWA manifest.json sunulur', r.status === 200 && r.json && r.json.display === 'standalone');
  r = await call('GET', '/sw.js');
  t('PWA Service Worker sw.js sunulur', r.status === 200 && r.text.includes('golge-meclis'));
  r = await call('GET', '/i18n.js');
  t('Çift dil modülü i18n.js sunulur (EN + TR)', r.status === 200 && r.text.includes('GM_I18N') && r.text.includes('SHADOW PARLIAMENT') && r.text.includes('GÖLGE MECLİS'));
  r = await post('create', { name: '' });
  t('Hata yanıtında yapısal errorCode döner', r.status === 400 && r.json && r.json.errorCode === 'ERR_NAME_EMPTY');

  // --- Oda akışı ---
  const host = (await post('create', { name: 'Host' })).json;
  const code = host.code;
  const dup = await post('join', { code, name: 'host' });
  t('Aynı isim (büyük/küçük harf) reddedilir', dup.status === 400);
  const players = [host];
  for (const n of ['A', 'B', 'C']) players.push((await post('join', { code, name: n })).json);
  let r5 = await post('action', { code, token: host.token, type: 'start' });
  t('4 oyuncuyla başlatma reddedilir', r5.status === 400);
  players.push((await post('join', { code, name: 'D' })).json);
  r5 = await post('action', { code, token: players[1].token, type: 'start' });
  t('Oda sahibi olmayan başlatamaz', r5.status === 400);

  const conns = [];
  for (const p of players) conns.push(await sse(`code=${code}&token=${p.token}`));
  const watcher = await sse(`code=${code}&watch=1`);
  await wait(200);
  t('İzleyici lobi durumunu alır', watcher.state && watcher.state.phase === 'lobby');

  r5 = await post('action', { code, token: host.token, type: 'start' });
  t('5 oyuncuyla başlatma başarılı', r5.status === 200);
  await wait(200);
  const st = (i) => conns[i].state;
  t('Herkes oyun durumunu alır', conns.every((c) => c.state && c.state.phase === 'nominate'));
  t('Oyun kayıtları yapısal i18n anahtarı içerir', st(0).log.some((l) => l.i18n && l.i18n.key === 'log.started'));
  t('Roller 3L/1F/1H dağıldı', (() => {
    const roles = conns.map((c) => c.state.you.role).sort().join('');
    return roles === 'FHLLL';
  })());
  t('İzleyiciye rol/el sızmıyor', watcher.state.you === undefined && watcher.state.hand === undefined &&
    watcher.state.players.every((p) => p.role === undefined));
  t('Liberal oyuncu müttefik görmez', conns.filter((c) => c.state.you.role === 'L').every((c) => c.state.you.allies.length === 0));
  const late = await post('join', { code, name: 'Gec' });
  t('Oyun başladıktan sonra katılım reddedilir', late.status === 400);

  // Başkan olmayan aday gösteremez
  const presId = st(0).presidentId;
  const presIdx = players.findIndex((p) => p.id === presId);
  const other = players.findIndex((p, i) => i !== presIdx);
  r = await post('action', { code, token: players[other].token, type: 'nominate', target: players[presIdx].id });
  t('Başkan olmayan aday gösteremez', r.status === 400);
  r = await post('action', { code, token: players[presIdx].token, type: 'nominate', target: players[presIdx].id });
  t('Başkan kendini aday gösteremez', r.status === 400);
  r = await post('action', { code, token: players[presIdx].token, type: 'vote', vote: true });
  t('Oylama fazı dışında oy reddedilir', r.status === 400);
  r = await post('action', { code, token: players[presIdx].token, type: 'discard', index: 0 });
  t('Yasama fazı dışında kart atma reddedilir', r.status === 400);
  r = await post('action', { code, token: players[presIdx].token, type: 'nominate', target: 'olmayan' });
  t('Geçersiz hedef reddedilir', r.status === 400);

  // Normal akış: aday göster, çift oy engeli
  const tgt = players.findIndex((p, i) => i !== presIdx);
  r = await post('action', { code, token: players[presIdx].token, type: 'nominate', target: players[tgt].id });
  t('Geçerli aday gösterme', r.status === 200);
  await wait(100);
  r = await post('action', { code, token: players[0].token, type: 'vote', vote: true });
  r = await post('action', { code, token: players[0].token, type: 'vote', vote: false });
  t('Çift oy engellenir', r.status === 400);
  t('Oylar bitmeden dökülmez', st(1).lastVote === null && !('votes' in st(1)));

  // Bağlantı kopması / yeniden bağlanma
  conns[1].close();
  await wait(150);
  t('Kopan oyuncu çevrimdışı görünür', st(0).players.find((p) => p.id === players[1].id).connected === false);
  conns[1] = await sse(`code=${code}&token=${players[1].token}`);
  await wait(150);
  t('Yeniden bağlanan oyuncu durumu geri alır', conns[1].state && conns[1].state.youId === players[1].id &&
    conns[1].state.you.role);
  t('Yeniden bağlanınca çevrimiçi görünür', st(0).players.find((p) => p.id === players[1].id).connected === true);
  const bad = await sse(`code=${code}&token=yanlis`);
  await wait(100);
  t('Geçersiz token SSE reddedilir', bad.gone === true);

  // Lobiye dön
  r = await post('action', { code, token: players[1].token, type: 'toLobby' });
  t('Oda sahibi olmayan lobiye döndüremez', r.status === 400);
  r = await post('action', { code, token: host.token, type: 'toLobby' });
  await wait(150);
  t('Oda sahibi lobiye döndürebilir', r.status === 200 && st(0).phase === 'lobby' && st(0).players.every((p) => p.alive));
  t('Lobiye dönünce roller temizlenir', st(0).you === undefined);

  conns.forEach((c) => c.close()); watcher.close(); bad.close();

  let fail = 0;
  for (const [name, ok, extra] of results) {
    if (!ok) fail++;
    console.log((ok ? 'OK   ' : 'HATA ') + name + (ok ? '' : '  ' + extra));
  }
  console.log(`\n${results.length - fail}/${results.length} test geçti.`);
  server.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
