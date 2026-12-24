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

// 6. Mali-Grafikchips (viele Samsung-Handys) lehnen Array-Konstruktoren im Shader ab
{
  const engine = readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8');
  check('no array constructors in shaders', !/\b(vec[234]|float|int|mat[234]) ?\[\d*\] ?\(/.test(engine.replace(/^\s*\/\/.*$/gm, '')));
}

await browser.close();
if (failed.length) { console.error(`\n${failed.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
