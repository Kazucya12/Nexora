// NEXORA build: gabung + minify semua CSS/JS lokal di index.html menjadi 1 file CSS dan 1 file JS.
//
// Pakai:  node build.js [folder-sumber=.] [folder-hasil=dist] [--apk]
//   Vercel : dijalankan otomatis lewat "buildCommand" di vercel.json (hasil: dist/)
//   APK    : dijalankan di build-apk.yml dengan --apk (tanpa sw.js)
//
// Urutan file mengikuti urutan <link>/<script> di index.html, jadi perilaku aplikasi tidak berubah.
// Yang tidak ikut digabung: URL luar (Google Fonts, CDN) dan <script> inline.
// Menambah fitur baru: cukup daftarkan di index.html seperti biasa. sw.js diisi otomatis saat build.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

let esbuild;
try { esbuild = require('esbuild'); } catch (e) {
  console.error('esbuild belum terpasang. Jalankan: npm install');
  process.exit(1);
}

const args = process.argv.slice(2);
const pos = args.filter(a => !a.startsWith('--'));
const APK = args.includes('--apk');
const SRC = path.resolve(pos[0] || '.');
const OUT = path.resolve(pos[1] || 'dist');
// library yang sudah minify: cukup digabung, tidak diproses ulang
const RAW = new Set(['supabase.js']);
// Nama merek yang tampil di aplikasi (judul, teks, manifest, notifikasi web). Kode sumber tetap memakai kata "Nexora";
// diganti saat build. Ubah lewat env var BRAND (mis. BRAND=Nexora untuk memakai nama Nexora). Kunci penyimpanan
// (huruf kecil: nexora_v1, nexora_tema, dst.) sengaja tidak disentuh supaya data pengguna lama tetap terbaca.
const BRAND = process.env.BRAND || 'ChatHub';
const HALF = Math.ceil(BRAND.length / 2);
// judul splash dipecah jadi <h1>Nex<em>ora</em></h1> (dua warna), logo memakai huruf awal "N"
const brand = s => BRAND === 'Nexora' ? s : s
  .replace(/Nex<em>ora<\/em>/g, BRAND.slice(0, HALF) + '<em>' + BRAND.slice(HALF) + '</em>')
  .replace(/<b>N<\/b>/g, '<b>' + BRAND[0].toUpperCase() + '</b>')
  .replace(/Nexora/g, BRAND).replace(/NEXORA/g, BRAND.toUpperCase());
// livekit.js tidak digabung: dimuat hanya saat Live dibuka
const STATIC = ['manifest.webmanifest', 'livekit.js', 'nada-dering.wav', 'icon-192.png', 'icon-512.png', 'badge-96.png', ...[1,2,3,4,5,6,7,8,9].map(i => 'ikon-tema' + i + '.png')];
if (!APK) STATIC.push('privasi.html', 'syarat.html', 'hapus-akun.html'); // halaman publik, hanya untuk web

const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const kb = n => (n / 1024).toFixed(1) + ' KB';

let html = brand(read('index.html'));
const css = [], js = [];
const LINK = /<link rel="stylesheet" href="([^":]+\.css)">[ \t]*\r?\n?/g;
const SCRIPT = /<script src="([^":]+\.js)"><\/script>[ \t]*\r?\n?/g;
for (const m of html.matchAll(LINK)) css.push(m[1]);
for (const m of html.matchAll(SCRIPT)) js.push(m[1]);
if (!css.length || !js.length) { console.error('index.html: tidak ada CSS/JS lokal yang ditemukan'); process.exit(1); }

let rawBytes = 0;
const mini = (file, code, loader) => {
  rawBytes += Buffer.byteLength(code);
  if (RAW.has(file)) return code;
  try {
    return esbuild.transformSync(code, {
      loader, minify: true, legalComments: 'none', target: loader === 'js' ? 'es2020' : undefined, logLevel: 'silent',
    }).code;
  } catch (e) {
    console.error('Gagal memproses ' + file + ':\n' + (e.errors ? e.errors.map(x => '  ' + x.text + (x.location ? ' (baris ' + x.location.line + ')' : '')).join('\n') : e.message));
    process.exit(1);
  }
};

const cssOut = brand(css.map(f => mini(f, read(f), 'css')).join('\n'));
let jsOut = brand(js.map(f => mini(f, read(f), 'js').replace(/\s+$/, '')).join('\n;\n') + '\n');
// TURN untuk web: isi env var TURN_URL, TURN_USER, TURN_PASS di Vercel (APK memakai secret GitHub lewat build-apk.yml)
if (!APK && process.env.TURN_URL && process.env.TURN_USER && process.env.TURN_PASS) {
  const e = process.env;
  jsOut += ';window.NX_ICE=[{urls:\'stun:stun.l.google.com:19302\'},{urls:' + JSON.stringify(e.TURN_URL) + ',username:' + JSON.stringify(e.TURN_USER) + ',credential:' + JSON.stringify(e.TURN_PASS) + '}];\n';
  console.log('TURN: terpasang dari env var');
}

const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const cssName = 'nx.' + hash(cssOut) + '.css';
const jsName = 'nx.' + hash(jsOut) + '.js';

// index.html: tag pertama diganti bundel, sisanya dihapus
let ci = 0, si = 0;
html = html.replace(LINK, () => ci++ ? '' : '<link rel="stylesheet" href="' + cssName + '">\n');
html = html.replace(SCRIPT, () => si++ ? '' : '<script src="' + jsName + '"></script>\n');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, cssName), cssOut);
fs.writeFileSync(path.join(OUT, jsName), jsOut);
for (const f of STATIC) {
  if (!fs.existsSync(path.join(SRC, f))) continue;
  if (f.endsWith('.webmanifest')) fs.writeFileSync(path.join(OUT, f), brand(read(f)));
  else fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
}

if (!APK) {
  // service worker: daftar cache + versi otomatis mengikuti isi bundel
  let sw = read('sw.js');
  const files = ['./', 'index.html', cssName, jsName, ...STATIC];
  const re = /const V='[^']*',F=\[[^\]]*\]/;
  if (!re.test(sw)) { console.error('sw.js: baris "const V=...,F=[...]" tidak ditemukan'); process.exit(1); }
  sw = sw.replace(re, "const V='nexora-" + hash(cssOut + jsOut) + "',F=" + JSON.stringify(files));
  fs.writeFileSync(path.join(OUT, 'sw.js'), brand(sw));
}

const outBytes = Buffer.byteLength(cssOut) + Buffer.byteLength(jsOut);
console.log('Merek: ' + BRAND);
console.log('Digabung: ' + css.length + ' CSS + ' + js.length + ' JS -> ' + cssName + ' + ' + jsName);
console.log('Ukuran: ' + kb(rawBytes) + ' -> ' + kb(outBytes) + ' (' + Math.round((1 - outBytes / rawBytes) * 100) + '% lebih kecil)');
