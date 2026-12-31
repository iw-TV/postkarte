// Öffnet die fertige Seite in einem echten Browser und prüft, was Besucher brauchen.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const page_ = new URL('../dist/index.html', import.meta.url).href;
const shots = fileURLToPath(new URL('../test-results/', import.meta.url));
mkdirSync(shots, { recursive: true });
const failed = [];
// Bildschirmfotos sind nur zum Nachsehen da. Auf langsamen Rechnern dauern sie manchmal zu lange; das darf nichts blockieren
const shot = (page, path) => page.screenshot({ path, timeout: 90000 }).catch(e => console.log(`note screenshot skipped ${path.split('/').pop()}: ${e.name}`));
const check = (name, ok, info = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? '  ' + info : ''}`); if (!ok) failed.push(name); };

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const flatScene = () => {
  let value;
  Object.defineProperty(window, 'pc', { get: () => value, set: v => {
    const c = document.createElement('canvas'); c.width = c.height = 8;
    v.card.s.render = () => c; v.card.s.VP = new Float32Array(16).fill(1); value = v;
  } });
};
// flat: Bedienung prüfen, ohne die 3D-Szene zu rechnen. Ohne Grafikkarte dauert ein Bild auf dem Prüfserver sonst viele Sekunden.
const open = async (width, height, locale = 'en-US', flat = true) => {
  const context = await browser.newContext({ viewport: { width, height }, locale, reducedMotion: 'reduce', acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', e => check('no script error', false, e.message));
  if (flat) await page.addInitScript(flatScene);
  await page.goto(page_);
  await page.waitForFunction(() => !!window.pc);
  return page;
};

// 1. Jedes Motiv wird gezeichnet
{
  const page = await open(1280, 800, 'en-US', false);
  await page.evaluate(() => { document.querySelector('[data-v=legal]').click(); });
  const scenes = await page.$$eval('#city option', a => a.map(o => o.value));
  check('scenes available', scenes.length >= 14, String(scenes.length));
  for (const scene of scenes) {
    const [colours, picture] = await page.evaluate(s => {
      const e = document.querySelector('#city'); e.value = s; e.dispatchEvent(new Event('change'));
      const c = document.createElement('canvas'); c.width = 600; c.height = 750; const x = c.getContext('2d');
      pc.card.size(1); pc.card.frame(x, { ...pcstate(), R: 1 }, 0.4);
      const d = x.getImageData(40, 300, 520, 360).data, set = new Set();
      for (let i = 0; i < d.length; i += 16) set.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4);
      return [set.size, c.toDataURL('image/jpeg', .85)];
    }, scene);
    check(`scene ${scene}`, colours > 60, `${colours} colours`);
    writeFileSync(`${shots}scene-${scene}.jpg`, Buffer.from(picture.split(',')[1], 'base64'));
  }
  await page.context().close();
}

// 2. Nichts ragt aus dem Bild oder liegt unter der Leiste
for (const [name, w, h, locale] of [['iphone', 393, 739, 'en-US'], ['iphone-de', 393, 690, 'de-DE'], ['android', 360, 740, 'de-DE'], ['large', 430, 820, 'en-US'], ['desktop', 1280, 800, 'de-DE']]) {
  const page = await open(w, h, locale);
  await page.selectOption('#city', 'haupt');
  for (const step of [1, 2, 3]) {
    await page.click(`#steps [data-s="${step}"]`);
    await page.waitForTimeout(400);
    const bad = await page.evaluate(() => {
      const bar = document.querySelector('.bar:not([hidden])').getBoundingClientRect();
      const out = [...document.querySelectorAll('#f button,#f select,#f input[type=text],#f textarea,#st label')].filter(e => e.offsetParent)
        .filter(e => { const q = e.getBoundingClientRect(); return q.bottom > bar.top + 1 || q.right > innerWidth + 1; }).map(e => e.id || e.textContent);
      if (document.documentElement.scrollWidth > innerWidth) out.push('page too wide');
      return out;
    });
    check(`layout ${name} step ${step}`, bad.length === 0, bad.join(', '));
    await shot(page, `${shots}${name}-${step}.png`);
  }
  await page.context().close();
}

// 3. Hilfe: vier Themen, nichts zu breit, Datenschutz passt zum Ort der Seite
{
  const page = await open(360, 740, 'de-DE');
  check('starts with Hauptmarkt and calm lights', await page.evaluate(() => pc.S.city === 'haupt' && pc.S.mode === 10));
  await page.click('#hb');
  for (const n of [1, 2, 3, 4]) {
    await page.click(`#ht button:nth-child(${n})`);
    check(`help topic ${n}`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#ht button')].every(b => b.scrollWidth <= b.clientWidth + 1)));
  }
  const legal = await page.textContent('#leg');
  check('privacy names GitHub, not claude.ai', legal.includes('GitHub Pages') && !legal.includes('claude.ai'));
  await page.context().close();
}

// 4. Sprache, Untertitel, Bild speichern, Musik
{
  const page = await open(393, 739);
  await page.selectOption('#city', 'robot');
  const text = () => page.evaluate(() => { const s = pcstate(); return [s.lang, s.head, s.cap]; });
  check('card in English', (await text()).join('|') === 'en|How a robot sees|Merry Christmas!', (await text()).join('|'));
  await page.click('#ui [data-u=de]');
  check('card follows to German', (await text())[0] === 'de', (await text()).join('|'));
  await page.click('#steps [data-s="3"]');
  await page.fill('#cap', 'Eigener Untertitel');
  check('caption can be edited', (await text())[2] === 'Eigener Untertitel');
  await page.evaluate(() => { delete pc.card.s.render; }); // ab hier wieder echtes Bild
  await page.click('#gif');
  await page.click('#oP');
  await page.waitForSelector('#done:not([hidden])');
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#sv')]);
  check('PNG can be saved', file.suggestedFilename().endsWith('.png'), file.suggestedFilename());
  await page.context().close();
}

// Grüße in weiteren Sprachen: wechseln in der Schleife, Anfang und Ende bleiben die eigene Zeile
{
  const page = await open(393, 739, 'de-DE');
  await page.selectOption('#more', 'all');
  const lines = await page.evaluate(() => { const st = pcstate(); return [0, 2.2, 5, 7.9, 16.4].map(s => pc.greetAt(st, s)[0]); });
  check('greetings take turns', lines[0] === lines[4] && new Set(lines).size === 4, lines.join(' | '));
  await page.selectOption('#more', 'ar');
  check('single language', await page.evaluate(() => pc.greetAt(pcstate(), 5)[0]) === 'أعياد سعيدة');
  await page.selectOption('#city', 'newyear');
  check('New Year greeting', await page.evaluate(() => pc.greetAt(pcstate(), 5)[0]) === 'سنة جديدة سعيدة');
  await page.context().close();
}

// Geburtstag und Danke: eigener Text, passende Grüße, keine Gäste auf dem leeren Teller, danach alles wie vorher
{
  const page = await open(360, 740, 'de-DE');
  await page.selectOption('#more', 'fr');
  for (const [city, word, greeting, guests] of [['wiege', 'zur Geburt', 'Bienvenue au monde', false], ['leine', 'zur Geburt', 'Bienvenue au monde', false], ['mini', 'zur Geburt', 'Bienvenue au monde', false], ['gebfest', 'Geburtstag', 'Joyeux anniversaire', true], ['gebmuc', 'Geburtstag', 'Joyeux anniversaire', true], ['torte', 'Geburtstag', 'Joyeux anniversaire', false], ['gebbote', 'Geburtstag', 'Joyeux anniversaire', false], ['dankfest', 'Dank', 'Merci beaucoup', true], ['dankmuc', 'Dank', 'Merci beaucoup', true], ['strauss', 'Dank', 'Merci beaucoup', false], ['dankbote', 'Dank', 'Merci beaucoup', false]]) {
    await page.selectOption('#city', city);
    const r = await page.evaluate(() => { const s = pcstate(); return [s.msg, pc.greetAt(s, 5)[0], s.guest, document.querySelector('#guest').offsetParent !== null, document.documentElement.scrollWidth <= innerWidth]; });
    check(`occasion ${city}`, r[0].includes(word) && !/Weihnacht/.test(r[0]) && r[1] === greeting && r[3] === guests && (r[2] === 'none') === !guests && r[4], r.slice(1).join(' | '));
  }
  await shot(page, `${shots}occasion.png`);
  await page.selectOption('#city', 'haupt');
  check('guests come back', await page.evaluate(() => pcstate().guest === 'all' && document.querySelector('#guest').offsetParent !== null));
  await page.context().close();
}

// Musik trotz Stummschalter: Der Lautsprecherknopf meldet Safari eine Wiedergabe an
{
  const page = await browser.newPage();
  await page.addInitScript(flatScene);
  await page.addInitScript(() => Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } }));
  await page.goto(page_);
  await page.waitForFunction(() => !!window.pc);
  await page.click('#mu');
  const on = await page.evaluate(() => navigator.audioSession.type);
  await page.click('#mu');
  check('speaker button asks for playback, even on silent', on === 'playback' && await page.evaluate(() => navigator.audioSession.type) === 'auto');
  await page.close();
}

// Musik: keine Knackser in der Melodie, und sie läuft wirklich als Tondatei
{
  const page = await browser.newPage();
  await page.addInitScript(flatScene);
  await page.addInitScript(() => { const A = window.Audio; window.Audio = function () { return window.sound = new A(); }; });
  await page.goto(page_);
  await page.waitForFunction(() => !!window.pc);
  const click = await page.evaluate(async () => { const { pcm } = await pc.music(48000); let m = 0; for (const d of pcm) for (let i = 2; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 2 * d[i - 1] + d[i - 2])); return m; });
  check('music has no clicks', click < .1, click.toFixed(3));
  await page.click('#mu');
  const plays = await page.waitForFunction(() => window.sound && !sound.paused && sound.duration > 30 && sound.currentTime > .3, null, { timeout: 60000 }).then(() => true, () => false);
  await page.click('#mu');
  check('music plays and stops', plays && await page.evaluate(() => sound.paused));
  await page.close();
}

// Knöpfe in Fenstern auf dem Handy, wo auch „Teilen“ erscheint: nichts überlappt, nichts ist breiter als sein Knopf
for (const [w, h, locale] of [[393, 674, 'de-DE'], [360, 640, 'en-US'], [320, 540, 'de-DE']]) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  await page.addInitScript(flatScene);
  await page.addInitScript(() => { navigator.share = async () => {}; });
  await page.goto(page_);
  await page.waitForFunction(() => !!window.pc);
  await page.click('#gif'); await page.click('#oL');
  await page.waitForSelector('#lk:not([hidden])');
  const bad = await page.evaluate(() => {
    const all = [...document.querySelectorAll('#lk .b,#lk .lk')].filter(e => e.offsetParent), box = all.map(e => e.getBoundingClientRect()), out = all.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent);
    if (all.length < 4) out.push('button missing');
    box.forEach((a, i) => box.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push('overlap'); }));
    return out;
  });
  check(`share buttons ${w}x${h}`, bad.length === 0, bad.join(', '));
  if (w === 393) await shot(page, `${shots}share-link.png`);
  await context.close();
}

// Briefmarke: jedes Motiv hat sein Zeichen, ein anderes lässt sich wählen und kommt über den Link an
{
  const page = await open(360, 640, 'de-DE');
  await page.click('#steps [data-s="3"]');
  const auto = await page.evaluate(() => [...document.querySelectorAll('#city option')].map(o => { const e = document.querySelector('#city'); e.value = o.value; e.dispatchEvent(new Event('change')); const b = [...document.querySelectorAll('#st button')]; return [o.value, document.querySelector('#st [aria-pressed=true]').dataset.m, b.length === 5 && b.every(q => q.title)]; }));
  check('stamps: every scene has five to pick from', auto.every(a => a[2]) && new Set(auto.map(a => a[1])).size > 20, `${new Set(auto.map(a => a[1])).size} drawings`);
  check('stamps: New Year has no tree', auto.filter(a => /^ny|newyear/.test(a[0])).every(a => a[1] === 'feuer'));
  await page.click('#steps [data-s="1"]');
  await page.selectOption('#city', 'nytrier');
  await page.click('#steps [data-s="3"]');
  await page.click('#st [data-m="klee"]');
  check('stamps: row fits', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#st>*')].every(e => e.getBoundingClientRect().right <= innerWidth && e.getBoundingClientRect().width >= 44)));
  await shot(page, `${shots}stamps.png`);
  await page.click('#gif'); await page.click('#oL');
  await page.waitForSelector('#lk:not([hidden])');
  const url = await page.inputValue('#lu');
  await page.goto('about:blank'); await page.goto(url);
  await page.waitForFunction(() => !!window.pc);
  check('stamps: choice arrives with the link', await page.evaluate(() => pcstate().mk) === 'klee');
  await page.context().close();
}

// Drohnenshow: nur an Silvester, eigener Ablauf aus Text, Emoji, Ort und Grüßen, kommt über den Link an
{
  const page = await open(360, 640, 'de-DE');
  check('no sky choice at Christmas', !(await page.isVisible('#show')));
  await page.selectOption('#city', 'nytrier');
  check('fireworks by default', await page.isVisible('#show') && !(await page.isVisible('#seq')) && await page.evaluate(() => pcstate().show === null));
  await page.click('#show [data-w="1"]');
  const show = () => page.evaluate(() => pcstate().show.join(' '));
  check('drones: default sequence starts at the place', await show() === '@ort t:Grüße aus Trier 🍀 🥂 t:2027', await show());
  check('drones: layout', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#c').clientHeight > 150 && document.querySelector('#show').getBoundingClientRect().bottom < document.querySelector('#b1').getBoundingClientRect().top));
  await page.click('#seq [data-i="1"]');
  await page.fill('#dti', 'Prost Lukas');
  check('drones: only the open step flies', await show() === 't:Prost Lukas', await show());
  const fits = () => page.evaluate(() => { const d = document.querySelector('#dd'); return d.scrollHeight <= d.clientHeight + 1 && [...d.querySelectorAll('button')].every(b => !b.offsetParent || b.scrollWidth <= b.clientWidth + 1); });
  check('drones: step window fits', await fits());
  await page.click('#dvor');
  await page.click('#dok');
  await page.click('#seq [data-i="2"]');
  await page.fill('#emo', 'abc👨‍👩‍👧');
  check('drones: letters are no emoji', await page.inputValue('#emo') === '👨‍👩‍👧' && await fits());
  await shot(page, `${shots}drones-step.png`);
  await page.click('#dok');
  await page.click('#seq [data-i="4"]'); await page.click('#dweg');
  await page.click('#seq [data-i="neu"]'); await page.click('#dart [data-a="gruss"]'); await page.click('#dok');
  const mine = 't:Prost Lukas @ort 👨‍👩‍👧 🥂 @gruss';
  check('drones: own sequence', await show() === mine && await page.inputValue('#abl') === 'eigen', await show());
  check('drones: greetings and globe have lights', await page.evaluate(() => { const l = pc.plan(pcstate()); return l.length === 8 && l.every(x => x.f.n > 60 && x.f.n < 760); }), await page.evaluate(() => pc.plan(pcstate()).map(x => x.f.n).join()));
  await shot(page, `${shots}drones.png`);
  await page.click('#gif'); await page.click('#oL');
  await page.waitForSelector('#lk:not([hidden])');
  const url = await page.inputValue('#lu');
  await page.goto('about:blank'); await page.goto(url);
  await page.waitForFunction(() => !!window.pc);
  check('drones arrive with the link', await show() === mine, await show());
  await page.context().close();
}

// GIF, Video und Bild: Auch mit sehr langen Texten bleibt der Rand frei, und nichts vom Umschlag oder Boten kommt hinein
{
  const page = await open(360, 640, 'de-DE');
  const edge = await page.evaluate(() => {
    const long = 'Bürgermeister-Wolfgang-Straße', w = n => 'W'.repeat(n);
    const paper = (c, x, y, wd, h) => { const d = c.getContext('2d').getImageData(x, y, wd, h).data; for (let i = 0; i < d.length; i += 4) if (d[i] < 236 || d[i + 1] < 236 || d[i + 2] < 232) return false; return true; };
    pc.card.size(1);
    return [[long + ' und Söhne', long + ' 123a\n54470 Bernkastel-Kues\nDeutschland', long + ' ' + long], [w(40), w(110), w(30)], ['https://example.com/' + 'a/'.repeat(10), 'x', 'y']].map(([an, adr, von]) => {
      const st = { ...pcstate(), an, adr, von, cap: w(44), head: w(42), msg: 'Hallo {an},\n\n' + w(90) + ' https://example.com/' + 'pfad-'.repeat(20) };
      const back = pc.card.back(st, 1), ok = paper(back, 575, 180, 25, 500) && paper(back, 0, 60, 26, 620) && paper(back, 362, 170, 14, 480);
      const front = pc.card.front(st, { b: 1, t: .3, lit: 1 });
      return ok && paper(front, 586, 700, 14, 50);
    });
  });
  check('long texts stay on the card', edge.every(Boolean), edge.join(' '));
  check('exports stay plain: no robot, no envelope', await page.evaluate(() => { const s = pcstate(); return s.bote === false && !s.bw && document.querySelector('#post').hidden; }));
  await page.click('#gif');
  await page.waitForTimeout(300);
  check('share menu fits without scrolling', await page.evaluate(() => { const d = document.querySelector('#dlg'); return d.scrollHeight <= d.clientHeight + 1 && [...d.querySelectorAll('.opt b,.opt small')].every(e => e.scrollWidth <= e.clientWidth + 1); }));
  await shot(page, `${shots}share.png`);
  await page.context().close();
}

// Hilfe und Prompt: Kopf und Reiter bleiben stehen, die Seite selbst scrollt nie, nur der Inhalt
for (const [w, h] of [[393, 700], [320, 540], [1280, 700]]) {
  const page = await open(w, h, 'de-DE');
  const bad = await page.evaluate(() => {
    const out = [], top = () => document.querySelector('header').getBoundingClientRect().top + '|' + document.querySelector('#ht').getBoundingClientRect().top;
    document.querySelector('[data-v=legal]').click();
    const start = top();
    for (const i of [0, 1, 2, 3]) {
      document.querySelectorAll('#ht button')[i].click();
      const e = document.querySelector('#leg');
      if (e.scrollTop !== 0) out.push(`tab ${i} starts scrolled`);
      e.scrollTop = 1e5; scrollTo(0, 500);
      if (top() !== start) out.push(`tab ${i} moves the header`);
      if (e.lastElementChild.getBoundingClientRect().bottom > innerHeight) out.push(`tab ${i} cut off`);
      if ([...e.querySelectorAll('*')].some(x => x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(x).overflowY))) out.push(`tab ${i} scrolls twice`);
    }
    document.querySelector('[data-v=rebuild]').click();
    const m = document.querySelector('#md').getBoundingClientRect(), b = document.querySelector('#b2').getBoundingClientRect();
    if (document.scrollingElement.scrollHeight > innerHeight + 1 || m.bottom > b.top || m.height < 60 || b.bottom > innerHeight + 1) out.push('prompt page');
    return out;
  });
  check(`help scrolls calmly ${w}x${h}`, bad.length === 0, bad.join(', '));
  if (w === 393) { await page.click('[data-v=legal]'); await page.click('#leg section:last-child .lk'); await shot(page, `${shots}licences.png`); await page.click('#lx'); await shot(page, `${shots}help.png`); await page.click('[data-v=rebuild]'); await shot(page, `${shots}prompt.png`); }
  await page.context().close();
}

// Karte als Link: Umschlag öffnen, alles kommt an, der eigene Entwurf des Empfängers bleibt erhalten
{
  const page = await open(393, 700, 'de-DE');
  await page.selectOption('#city', 'paris');
  await page.selectOption('#guest', 'robots');
  await page.evaluate(() => {
    const set = (id, v) => { const e = document.querySelector(id); e.value = v; e.dispatchEvent(new Event('input')); };
    set('#an', 'Zoë & Jürgen'); set('#von', 'Tobi'); set('#msg', 'Hallo Zoë & Jürgen,\n\n<b>schöne</b> Grüße 🎄 从特里尔'); set('#adr', 'Hauptmarkt 1\n54290 Trier');
    pc.S.sig = [Array.from({ length: 300 }, (_, i) => [20 + i, 60 + 30 * Math.sin(i / 9), i * 8])]; pc.S.bg = '#1F5F66';
  });
  const sent = await page.evaluate(() => { const s = pcstate(); return JSON.stringify([s.kind, s.guest, s.lang, s.head, s.an, s.msg, s.cap, s.adr, s.von, s.bg, s.date, s.seed]); });
  await page.click('#gif'); await page.click('#oL');
  await page.waitForSelector('#lk:not([hidden])');
  const url = await page.inputValue('#lu');
  check('link stays short', url.length < 1300, `${url.length} characters`);
  check('link dialog names the limit, the length and the photo', /24 Stunden.*sehr lang.*Briefmarkenbild/s.test(await page.textContent('#lk')));
  await shot(page, `${shots}link.png`);
  check('link dialog fits', await page.evaluate(() => { const d = document.querySelector('#dlg').getBoundingClientRect(); return d.top >= 0 && d.bottom <= innerHeight && [...document.querySelectorAll('#lk .b')].every(b => !b.offsetParent || b.scrollWidth <= b.clientWidth + 1); }));
  await page.context().close();

  for (const [w, h] of [[393, 700], [320, 540], [844, 390], [1280, 800]]) {
    const to = await open(w, h, 'en-US');
    await to.evaluate(() => { pc.S.ed = { en: { an: 'My own draft', msg: 'Keep me' } }; localStorage.setItem('postcard-builder-1', JSON.stringify({ ...pc.S, von: 'Me' })); });
    await to.goto('about:blank'); await to.goto(url);
    await to.waitForFunction(() => !!window.pc);
    const got = await to.evaluate(() => { const s = pcstate(); return [JSON.stringify([s.kind, s.guest, s.lang, s.head, s.an, s.msg, s.cap, s.adr, s.von, s.bg, s.date, s.seed]), s.sig.flat().length]; });
    check(`link brings the whole card (${w}x${h})`, got[0] === sent && got[1] > 20 && got[1] < 200, `${got[1]} signature points`);
    const inside = () => to.evaluate(() => {
      const box = q => document.querySelector(q).getBoundingClientRect(), card = box('#pk'), row = box('#px'), ps = box('#pt'), title = document.querySelector('#ph');
      const open = document.querySelector('#post').className === 's3', out = [];
      if (row.bottom > innerHeight + 1 || row.left < 0) out.push('buttons');
      if (open && (card.top < 0 || card.bottom > ps.top + 1)) out.push('card');
      if (open && ps.bottom > row.top + 1) out.push('P.S.');
      if (!open && (title.scrollWidth > title.clientWidth + 2 || box('#pv').bottom > row.top)) out.push('envelope');
      for (const b of document.querySelectorAll('#px button')) if (b.offsetParent && !b.inert && b.scrollWidth > b.clientWidth + 1) out.push(b.textContent);
      return out;
    });
    check(`envelope closed ${w}x${h}`, (await inside()).length === 0, (await inside()).join(', '));
    check('envelope names both', (await to.textContent('#ph')) === 'Post für Zoë & Jürgen');
    if (w === 393) await shot(to, `${shots}envelope.png`);
    await to.click('#pq');
    await to.waitForSelector('#post.s3');
    check(`card open ${w}x${h}`, (await inside()).length === 0, (await inside()).join(', '));
    if (w === 393) await shot(to, `${shots}envelope-open.png`);
    await to.click('#pz');
    check('recipient can turn the card', await to.evaluate(() => document.querySelector('#c').isConnected && document.querySelector('#pk #c') !== null));
    await to.click('#pa');
    const back = await to.evaluate(() => [document.body.dataset.view, document.querySelector('#an').value, document.querySelector('#msg').value, pc.S.von, pc.S.city, !!document.querySelector('#stage #c'), location.hash].join('|'));
    check('send a card back: names swapped, own draft kept', back === 'build|Tobi|Keep me|Me|haupt|true|#build', back);
    await to.context().close();
  }
  // Frist: nach 23 Stunden offen, nach 25 Stunden abgelaufen
  for (const [hours, words] of [[23, 'Post für'], [25, 'abgelaufen']]) {
    const late = await open(393, 700, 'de-DE');
    await late.addInitScript(h => { const now = Date.now; Date.now = () => now() + h * 36e5; }, hours);
    await late.goto('about:blank'); await late.goto(url);
    await late.waitForFunction(() => !!window.pc);
    check(`link after ${hours} hours`, (await late.textContent('#ph')).includes(words), await late.textContent('#ph'));
    if (hours > 24) await shot(late, `${shots}expired.png`);
    await late.context().close();
  }
  const broken = await open(393, 700, 'de-DE');
  await broken.goto('about:blank'); await broken.goto(url.slice(0, -40));
  await broken.waitForFunction(() => !!window.pc);
  check('broken link says so', (await broken.textContent('#ph')).includes('unvollständig'));
  await broken.click('#pa');
  check('broken link leads to the builder', await broken.isVisible('#steps'));
  await broken.context().close();
}

// Notizen: eine nach der anderen, jede nur einmal; danach PDF zum Drucken
{
  const page = await open(393, 739, 'de-DE');
  const note = k => page.waitForSelector(`#nz button.${k}`, { timeout: 90000 }).then(() => true, () => false);
  check('note: turn the picture', await note('dreh'));
  await page.click('#nz button');
  await page.waitForFunction(() => !document.querySelector('#nz button'));
  await page.click('#steps [data-s="2"]');
  check('note: name missing', await note('name'));
  check('note inside the screen', await page.evaluate(() => { const r = document.querySelector('#nz button').getBoundingClientRect(), t = document.querySelector('#steps').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= t.top + 4; }));
  await shot(page, `${shots}note-name.png`);
  await page.fill('#an', 'Lukas'); await page.fill('#von', 'Tobi');
  await page.evaluate(() => document.activeElement.blur());
  check('note: ready to send', await note('post'));
  await page.evaluate(() => { delete pc.card.s.render; });
  await page.click('#gif'); await page.click('#oD');
  await page.waitForSelector('#done:not([hidden])');
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#sv')]);
  const pdf = readFileSync(await file.path(), 'latin1');
  check('PDF has two pages', file.suggestedFilename().endsWith('.pdf') && pdf.startsWith('%PDF-1.4') && pdf.includes('/Count 2') && pdf.trimEnd().endsWith('%%EOF'), `${(pdf.length / 1024).toFixed(0)} KB`);
  await page.click('#xx');
  await page.reload(); await page.waitForFunction(() => !!window.pc); await page.waitForTimeout(1500);
  check('notes do not come back', await page.evaluate(() => !document.querySelector('#nz button')));
  await page.context().close();
}

// Tippen auf dem iPhone: Safari meldet die Tastatur nur über visualViewport und schiebt die Seite hoch
{
  const context = await browser.newContext({ viewport: { width: 393, height: 745 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', locale: 'de-DE', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1' });
  const page = await context.newPage();
  await page.addInitScript(flatScene);
  await page.addInitScript(() => {
    const v = new EventTarget(), real = { height: 745, offsetTop: 0 };
    for (const k of ['height', 'offsetTop']) Object.defineProperty(v, k, { get: () => real[k] });
    Object.defineProperty(v, 'width', { get: () => innerWidth });
    Object.defineProperty(window, 'visualViewport', { value: v });
    window.keyboard = (height, offsetTop) => { Object.assign(real, { height, offsetTop }); v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')); };
  });
  await page.goto(page_);
  await page.waitForFunction(() => !!window.pc);
  await page.click('#steps [data-s="3"]');
  for (const [id, height, offset, limit] of [['cap', 365, 0, 365], ['adr', 465, 120, 365], ['head', 365, 60, 365]]) {
    await page.click('#' + id);
    const early = await page.evaluate(i => document.querySelector('#' + i).getBoundingClientRect().bottom < 400, id);
    await page.evaluate(([h, o]) => keyboard(h, o), [height, offset]);
    const fits = await page.waitForFunction(([i, o, l]) => {
      const card = document.querySelector('#c').getBoundingClientRect(), field = document.querySelector('#' + i).getBoundingClientRect();
      return card.top >= o && card.height > 150 && field.top >= card.bottom && field.bottom <= o + l && !document.querySelector('.bar').offsetHeight;
    }, [id, offset, limit], { timeout: 20000 }).then(() => true, () => false);
    check(`typing on iPhone keeps card and field visible (${id}, ${height}/${offset})`, early && fits);
    if (id == 'cap') await shot(page, `${shots}iphone-typing.png`);
    await page.evaluate(() => { document.activeElement.blur(); keyboard(745, 0); });
    await page.waitForFunction(() => !document.body.classList.contains('tippt'));
  }
  check('iPhone layout returns after typing', await page.evaluate(() => !document.body.style.height && document.querySelector('.bar').getBoundingClientRect().bottom <= innerHeight + 1));
  // Drohnen-Schritt: Das Fenster steht über der Tastatur, Buchstaben führen zum Hinweis
  await page.click('#steps [data-s="1"]');
  await page.selectOption('#city', 'newyear');
  await page.click('#show [data-w="1"]');
  await page.click('#seq [data-i="neu"]');
  for (const id of ['emo', 'dti']) {
    await page.click(`#dart [data-a="${id === 'emo' ? 'emoji' : 'text'}"]`);
    await page.click('#' + id);
    await page.evaluate(() => keyboard(420, 0));
    const over = await page.waitForFunction(i => { const d = document.querySelector('#dd').getBoundingClientRect(), f = document.querySelector('#' + i).getBoundingClientRect(), o = document.querySelector('#dok').getBoundingClientRect(); return d.top >= 0 && o.bottom <= 325 && f.width > 200 && f.bottom < o.top; }, id, { timeout: 20000 }).then(() => true, () => false);
    if (id === 'emo') {
      await page.keyboard.type('h');
      check('letters in the emoji field lead to a hint', await page.evaluate(() => document.querySelector('#emo').value === '' && document.querySelector('#dhi').matches('.falsch') && /Smiley/.test(document.querySelector('#dhi').textContent)));
      await shot(page, `${shots}iphone-emoji.png`);
    }
    check(`drone step stays above the keyboard (${id})`, over);
    await page.evaluate(() => { document.activeElement.blur(); keyboard(745, 0); });
    await page.waitForFunction(() => !document.querySelector('#dd').matches('.tast'));
  }
  await context.close();
}

// Tippen auf Android: Karte und aktives Feld bleiben sichtbar, danach ist alles wieder da
{
  const context = await browser.newContext({ viewport: { width: 384, height: 720 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', locale: 'de-DE', userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-A515F) AppleWebKit/537.36 Chrome/136.0.0.0 Mobile Safari/537.36' });
  const page = await context.newPage();
  await page.addInitScript(flatScene);
  await page.goto(page_);
  await page.waitForFunction(() => !!window.pc);
  await page.click('#steps [data-s="3"]');
  await page.click('#head');
  await page.setViewportSize({ width: 384, height: 330 });
  await page.waitForFunction(() => document.body.classList.contains('tippt'));
  await page.waitForFunction(() => {
    const card = document.querySelector('#c').getBoundingClientRect(), field = document.querySelector('#head').getBoundingClientRect();
    return card.top >= 0 && card.height > 150 && field.top >= card.bottom && field.bottom <= innerHeight && !document.querySelector('.bar').offsetHeight;
  }, null, { timeout: 60000 }).then(() => check('typing on Android keeps card and field visible', true), () => check('typing on Android keeps card and field visible', false));
  await shot(page, `${shots}android-typing.png`);
  await page.setViewportSize({ width: 384, height: 720 });
  await page.waitForFunction(() => !document.body.classList.contains('tippt'));
  check('layout returns after typing', await page.isVisible('.bar'));
  // Wischen wechselt die Reiter, nicht aber auf der Karte
  const touch = await context.newCDPSession(page);
  const swipe = async (x0, x1, y) => {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
    for (let i = 1; i < 5; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 4, y }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(300);
    return page.evaluate(() => document.querySelector('#steps [aria-pressed=true]').dataset.s);
  };
  const y = await page.evaluate(() => document.querySelector('#f').getBoundingClientRect().bottom - 30);
  check('swipe changes tabs', await swipe(120, 300, y) === '2' && await swipe(300, 120, y) === '3' && await swipe(120, 300, 120) === '3');
  // Safari meldet beim Ziehen laufend „resize“: Die Karte darf dabei nicht leer werden
  check('no flicker on resize events', await page.evaluate(() => {
    const c = document.querySelector('#c'), w = c.getContext('2d'); w.fillStyle = '#123456'; w.fillRect(0, 0, 4, 4);
    dispatchEvent(new Event('resize')); return w.getImageData(1, 1, 1, 1).data[3] === 255;
  }));
  await context.close();
}

// 5. Browser ohne 3D: verständliche Meldung statt leerer Karte
{
  const context = await browser.newContext({ viewport: { width: 393, height: 739 }, locale: 'de-DE' });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return type === 'webgl2' ? null : get.call(this, type, ...rest); };
  });
  await page.goto(page_);
  await page.waitForSelector('.nogl');
  check('message without 3D is visible', await page.isVisible('.nogl') && !(await page.isVisible('.bar')));
  await shot(page, `${shots}no-3d.png`);
  await page.click('#ui [data-u=en]');
  await page.click('#hb');
  check('help still works without 3D', (await page.textContent('#leg')).length > 100);
  await context.close();
}

// Bote: hat in jedem Motiv ein Versteck. Verdeckt zählt nicht, nach dem Drehen lässt er sich antippen
{
  const page = await open(393, 700, 'en-US', false);
  check('robot has a hiding place in every scene', await page.evaluate(() => [...document.querySelectorAll('#city option')].every(o => /^((geb|dank)bote|mini)$/.test(o.value) || pc.bote(o.value)?.length >= 2)));
  await page.selectOption('#city', 'trier');
  await page.click('#gif'); await page.click('#oL');
  await page.waitForSelector('#lk:not([hidden])');
  const url = await page.inputValue('#lu');
  await page.goto('about:blank'); await page.goto(url);
  await page.waitForFunction(() => !!window.pc);
  await page.click('#pq');
  await page.waitForSelector('#post.s3');
  await page.evaluate(() => pc.dreh(0));
  // Auf langsamen Rechnern dauert ein Bild Sekunden: warten, bis sich nach dem Drehen nichts mehr bewegt
  const ruhig = async vorher => {
    const ort = () => page.evaluate(() => pc.ort().map(Math.round).join());
    if (vorher) for (let i = 0; i < 60 && await ort() === vorher; i++) await page.waitForTimeout(1000);
    for (let i = 0, alt = ''; i < 12; i++) { const neu = await ort(); if (neu === alt) return neu; alt = neu; await page.waitForTimeout(3000); }
  };
  const tap = async () => {
    const [x, y] = await page.evaluate(() => { const r = document.querySelector('#c').getBoundingClientRect(), [a, b] = pc.ort(); return [r.left + a / 600 * r.width, r.top + b / 750 * r.height]; });
    await page.mouse.click(x, y);
    return page.evaluate(() => document.querySelector('#pp').classList.contains('fund'));
  };
  const vorn = await ruhig();
  check('hidden robot does not count', !(await tap()));
  await page.click('#pz');
  await page.evaluate(() => pc.dreh(-3.2));
  await ruhig(vorn);
  check('robot can be found', await tap());
  await shot(page, `${shots}robot-found.png`);
  await page.context().close();
}

// 6. Mali-Grafikchips (viele Samsung-Handys) lehnen Array-Konstruktoren im Shader ab
{
  const engine = readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8');
  check('no array constructors in shaders', !/\b(vec[234]|float|int|mat[234]) ?\[\d*\] ?\(/.test(engine.replace(/^\s*\/\/.*$/gm, '')));
}

await browser.close();
if (failed.length) { console.error(`\n${failed.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
