// Baut aus src/ eine einzige, eigenständige Datei: dist/index.html
import { readFileSync as read, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = name => read(join(root, 'src', name), 'utf8');
const site = (process.env.SITE_URL || 'https://iw-tv.github.io/postkarte').replace(/\/$/, '');

const font = (family, weight, file) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${read(join(root, 'fonts', file)).toString('base64')}) format('woff2')}`;
const fonts = [
  font('Sofia Sans Extra Condensed', 800, 'sofia-sans-extra-condensed-800.woff2'),
  font('Sofia Sans', '1 1000', 'sofia-sans-variable.woff2'),
  font('Reenie Beanie', 400, 'reenie-beanie-400.woff2'),
].join('\n');

const preview = `<meta property="og:title" content="Postcard builder"><meta property="og:description" content="Build an animated 3D holiday postcard and share it as GIF, video or picture."><meta property="og:type" content="website"><meta property="og:url" content="${site}/"><meta property="og:image" content="${site}/preview.jpg"><meta name="twitter:card" content="summary_large_image">`;

const parts = {
  '/*FONTS*/': fonts,
  '/*MD*/': read(join(root, 'REBUILD.md'), 'utf8'),
  '/*OFL*/': `${read(join(root, 'LICENSE'), 'utf8').trim()}\n\n\n${read(join(root, 'fonts', 'LICENSE.txt'), 'utf8')}`,
  '/*ENGINE*/': src('drones.js') + '\n' + src('engine.js') + '\n' + src('scenes.js'),
  '/*CARD*/': src('stamps.js') + '\n' + src('card.js') + '\n' + src('greetings.js') + '\n' + src('video.js') + '\n' + src('music.js'),
  '/*APP*/': ['link.js', 'pdf.js', 'post.js', 'notes.js', 'app.js'].map(src).join('\n'),
  '/*BOTE*/': `data:image/webp;base64,${read(join(root, 'src', 'bote.webp')).toString('base64')}`,
};
let html = src('page.html');
for (const [mark, text] of Object.entries(parts)) {
  if (html.split(mark).length !== 2) throw new Error(`Platzhalter ${mark} muss genau einmal vorkommen`);
  html = html.split(mark).join(text);
}
html = html.replace('</title>', `</title>\n${preview}`);

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'index.html'), html);
copyFileSync(join(root, 'docs', 'preview.jpg'), join(root, 'dist', 'preview.jpg'));
// Kleine Zwischenseite für Kartenlinks: Messenger zeigen einen Umschlag als Vorschau, der Browser geht sofort weiter zur Karte
mkdirSync(join(root, 'dist', 'p'), { recursive: true });
copyFileSync(join(root, 'docs', 'envelope.jpg'), join(root, 'dist', 'p', 'envelope.jpg'));
writeFileSync(join(root, 'dist', 'p', 'index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Post für dich · Mail for you</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta property="og:title" content="Post für dich · Mail for you"><meta property="og:description" content="Tippen und auspacken. Tap to open your postcard."><meta property="og:type" content="website"><meta property="og:image" content="${site}/p/envelope.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;min-height:100vh;background:#93324C}</style><script>location.replace('../' + (location.hash.length > 9 ? '#k=' + location.hash.slice(1) : ''))</script></head><body><noscript><p style="color:#fff;font:20px sans-serif;padding:24px">Bitte JavaScript einschalten, um die Karte zu öffnen. Please turn on JavaScript to open the card.</p></noscript></body></html>
`);
console.log(`dist/index.html: ${(html.length / 1024).toFixed(0)} KB`);
