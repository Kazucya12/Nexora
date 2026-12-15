// Membuat supabase.js dari paket npm @supabase/supabase-js (versi diatur di package.json).
// Pakai:  npm run vendor   (otomatis dijalankan sebelum "npm run build")
// Hasilnya window.supabase (createClient, dst.) — sama seperti file lama.
const esbuild = require('esbuild');
const fs = require('fs');
const out = esbuild.buildSync({
  stdin: { contents: "window.supabase=require('@supabase/supabase-js')", resolveDir: __dirname },
  bundle: true, minify: true, format: 'iife', platform: 'browser', target: 'es2020',
  legalComments: 'none', write: false, logLevel: 'warning',
});
fs.writeFileSync('supabase.js', out.outputFiles[0].text);
console.log('supabase.js dibuat: ' + (out.outputFiles[0].text.length / 1024).toFixed(1) + ' KB');
