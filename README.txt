ChatHub (dulu NEXORA) - Connect Beyond Limits
Deploy: upload folder ini ke Vercel / Netlify / GitHub Pages (index.html sudah siap pakai).
Data tersimpan lokal di browser (localStorage; file & video di IndexedDB).

File: index.html, style.css, app.js, fitur.js (fitur lama), fitur2.js + fitur2.css (fitur baru).

Fitur baru (fitur2.js):
- Chat: edit/hapus pesan (untuk saya / untuk semua), favorit, cari isi percakapan, pesan terjadwal, reaksi, tautan otomatis.
- Panggilan: suara, video, grup, PiP (mini window + PiP bawaan browser), riwayat, mute/speaker/kamera.
- Story 2.0: foto, video, teks, musik, penonton, reaksi/balasan, privasi, Sorotan di profil.
- Personalisasi 2.0: gaya bubble, warna, ukuran teks, wallpaper global & per chat.
- Privasi: pesan menghilang, kunci PIN/biometrik, chat tersembunyi, blokir & laporkan, kontrol panggilan, kode keamanan.
- File: PDF/dokumen, ZIP, video, lokasi, kontak, galeri media, pengelola file & unduh.
- Akun: perangkat tepercaya + verifikasi 2 langkah, riwayat login, ganti sandi, hapus akun.
- Asisten lokal: koreksi tata bahasa, balasan cerdas, ringkas obrolan, transkrip pesan suara (opsional).

Catatan: panggilan nyata antar pengguna, pesan antar perangkat, penonton story asli, dan enkripsi
ujung-ke-ujung butuh backend (Firebase/Supabase + WebRTC). Saat ini lawan bicara/penonton disimulasikan.


=== FITUR 4 (fitur4.js + fitur4.css) ===
Menu 📎 (Kirim) sekarang punya: Kapsul Waktu, Game, Papan, Stiker. Tombol 🏷️ di kolom ketik membuka paket stiker.
1. Kapsul Waktu  - pesan/foto terkunci sampai tanggal pilihan, isinya tersembunyi (juga dari pengirim) + hitung mundur.
2. Mini game     - Tic-Tac-Toe, Suit, Jujur, Berani. Lawan = bot lokal (belum ada server).
3. Aura Mood     - 🌈 di daftar chat / Profil: cincin avatar + warna bubble chat mengikuti mood (1 jam - sampai diganti).
4. Papan Bersama - ⋮ > Papan Bersama: coretan + sticky note per chat, bisa dikirim sebagai foto. Tersimpan lokal, belum sinkron antar perangkat.
5. Stiker        - foto -> stiker (hapus latar otomatis untuk latar polos + kuas), video -> stiker gerak (GIF, maks. 3 detik).
Paket stiker disimpan di IndexedDB perangkat (maks. 24). Cadangan chat menyimpan kapsul, game, aura, papan, dan stiker di pesan;
paket stiker pribadi belum ikut dicadangkan.


=== FITUR 6 (fitur6.js + fitur6.css) ===
1. Terjemahan otomatis - menu ⋮ > Terjemahan otomatis (per chat, pilih bahasa tujuan) + "Terjemahkan" di menu pesan. Memakai Translator bawaan Chrome bila ada, jika tidak MyMemory (butuh internet, kuota gratis harian terbatas).
2. Panggilan - tombol 🖥️ Bagikan layar (browser desktop/Android yang mendukung) dan 🔄 Balik kamera. Lawan bicara masih simulasi; panggilan antar perangkat sungguhan butuh server WebRTC.
3. Polling - 📎 > Polling (pilihan tunggal/ganda, hasil langsung, tutup polling). Suara kontak = simulasi demo.
4. Pesan terjadwal lanjutan - kalender + jam, ulangi harian/mingguan/bulanan, edit teks/waktu, kirim sekarang, batalkan. Kelola semua di ⋮ atau Profil > Terjadwal & Pengingat.
5. Pengingat pesan - ketuk pesan > Ingatkan saya (10 mnt / 1 jam / 3 jam / besok 08:00 / pilih waktu). Muncul kartu + notifikasi browser selama aplikasi terbuka.


=== FITUR 15 (fitur15.js) + schema_panggilan.sql: PANGGILAN SUNGGUHAN ===
Panggilan suara/video/grup sekarang memakai WebRTC antar pengguna online (bukan simulasi).
Setup (sekali): jalankan schema_panggilan.sql di Supabase > SQL Editor (membuat tabel `signals` + RLS + realtime).
Lawan bicara harus kontak online (punya akun) dan sedang membuka aplikasi. Tanpa itu: "Kontak ini belum terhubung online".
TURN (opsional tapi disarankan, ~sebagian jaringan seluler/kantor tidak bisa tersambung dengan STUN saja):
  tambahkan di config.js:  window.NX_ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'turn:HOST:3478',username:'U',credential:'P'}];
Belum ada: dering saat aplikasi tertutup (butuh Web Push), berbagi layar di panggilan suara.
Masih simulasi (belum dikerjakan): Story (penonton), Polling, Mini game, Kapsul Waktu, Papan Bersama, grup chat online.

=== FITUR 16 (fitur16.js): KONTAK = PENGGUNA ONLINE ===
Setelah login email, tombol "Cari pengguna" (✏️ / Buat baru) menampilkan semua pengguna terdaftar + pencarian username. Ketuk untuk langsung chat.
Menu "Akun online" dan "Tambah teman online" tidak dipakai lagi (login sudah satu pintu lewat fitur13).


=== FITUR 17-31 (ringkasan) ===
fitur17  Story online (Supabase: stories, story_views, bucket `stories`).
fitur18  Penyempurnaan sinkron online.
fitur19  Grup chat online (groups, group_members, group_messages).
fitur20  Komunitas, Saluran & verifikasi online (spaces, space_members, space_posts, verify_requests).
fitur21-28 Penyempurnaan UI/UX (gaya iOS, animasi tab, notifikasi, pengaturan).
fitur29  Balasan story membawa thumbnail story ke pesan.
fitur30  Mode APK: tombol kembali, banner offline, mode ringan, menyembunyikan fitur yang belum online (daftar HIDE).
fitur31  Notifikasi saat aplikasi tertutup (FCM) - aktif hanya di APK yang dibuild dengan google-services.json.
Login: email + OTP lewat /api (send-code, verify-code, login, check-username), kode dikirim via Gmail (nodemailer).

=== SETUP DEPLOY ===
1. Supabase: jalankan semua file SQL (schema, panggilan, story, grup, komunitas, otp_log, push_tokens) + buat bucket `media` & `stories`.
2. Vercel: deploy folder ini; isi env var sesuai .env.example. Folder /api otomatis jadi serverless function.
3. config.js: isi window.NX_SERVER (url + publishable key). Opsional: window.NX_ICE (TURN) untuk panggilan di jaringan seluler.
4. Push (opsional): endpoint push.js harus berada di /api/push.js, lalu buat Supabase Database Webhook (tabel messages, INSERT)
   dengan header x-push-secret = PUSH_SECRET.
5. APK: .github/workflows/build-apk.yml (isi API_BASE dengan URL Vercel). Jalankan make-keystore.yml SEKALI (butuh secret KEYSTORE_PASS)
   supaya update APK bisa menimpa versi lama. Secret opsional: GOOGLE_SERVICES_JSON, TURN_URL, TURN_USER, TURN_PASS.
6. Setiap menambah file JS/CSS baru: daftarkan di sw.js (daftar F) dan naikkan versi cache V.

=== STATUS FITUR ===
Masih lokal / simulasi (belum online): Polling, Papan Bersama, Mini game (disembunyikan di APK lewat fitur30 HIDE),
Kapsul Waktu, paket stiker pribadi (belum ikut cadangan), enkripsi ujung-ke-ujung.
Belum ada: dering panggilan saat aplikasi tertutup, berbagi layar di panggilan suara.


=== PEMBARUAN ===
Polling grup online aktif (butuh grup-online.sql). Paket stiker pribadi kini ikut Cadangan & pemulihan (fitur3.js).
Mini game, Papan Bersama, Polling, Kapsul Waktu & foto sekali lihat sudah online untuk kontak online (fitur30 HIDE dikosongkan).
Diagnostik: menu ⋮ > Diagnostik realtime (fitur33.js); realtime-fix.sql mengaktifkan publikasi Realtime.

Panggilan grup online (fitur34.js): WebRTC mesh maks. 4 orang, lewat tabel signals. Mulai dari tombol telepon di grup online / pilih beberapa kontak online. Tambah peserta saat panggilan & berbagi layar di grup belum ada.

Push telepon masuk: jalankan push-panggilan.sql (trigger tabel signals -> /api/push). api/push.js sekarang menangani messages & signals.

Grup online (fitur19.js): reaksi, edit, dan hapus-untuk-semua sekarang tersinkron (hanya untuk pesan yang diterima setelah update ini).


=== PEMBERSIHAN SIMULASI ===
Dihapus: tombol 🧪 simulasi panggilan masuk, story demo kontak lokal, komunitas/saluran seed (ChatHub Official dkk),
balasan otomatis mode pengunjung, indikator mengetik palsu, suara polling acak dari kontak lokal.
Panggilan ke kontak non-online kini menampilkan "Kontak ini belum terhubung online" (tidak ada lagi panggilan demo).
Teks diluruskan: 'NEXORA AI' -> asisten bawaan lokal; klaim enkripsi ujung-ke-ujung dihapus (belum ada).
Masih ada: gelombang suara kosmetik.

=== SEMUA KONTAK ONLINE ===
Pesan hanya bisa dikirim ke: Catatan Saya, kontak online (@username), dan grup online. Kontak lokal lama tetap terlihat tapi tidak bisa dikirimi pesan.
Tambah kontak lokal (addK, qrAdd fallback, simpan kartu kontak) dinonaktifkan; tambah lewat username. Game hanya dengan kontak online (bot dihapus).
Grup wajib punya minimal 1 anggota online. Siaran hanya ke penerima online. Mode pengunjung: hanya melihat-lihat.

=== BATCH 3 ===
Info pesan memakai data nyata (waktu baca dari server; tidak ada lagi jam Diterima/Dibaca karangan). Centang palsu berbasis timer dihapus.
Teks 'simulasi' yang tersisa dibersihkan. Game lama melawan bot tidak bisa dilanjutkan. Gelombang suara sudah asli (fake() hanya placeholder sesaat).

=== BATCH 4 ===
Nama tampilan diganti NEXORA -> ChatHub (judul, manifest, logo, teks UI, email OTP, nama APK). Tidak diubah (sengaja): kunci localStorage 'nexora_*',
IndexedDB 'nexora_f', format cadangan (app:'nexora'), APP_ID com.nexora.app, keystore, URL Vercel - agar data & update APK lama tetap cocok.
Story: hilang otomatis 24 jam (kecuali Sorotan) - dibersihkan berkala di perangkat dan server (fitur17.js); story-24jam.sql menegakkan di sisi server.
Ikon aplikasi (icon-192/512.png, badge-96.png) masih gambar lama, ganti manual bila perlu.

=== FITUR 35 (fitur35.js + fitur35.css): AUDIO ala WhatsApp ===
Pesan suara: tahan 🎤 untuk merekam, lepas = kirim, geser kiri = batal, geser atas = kunci (bebas tangan, maks. 3 menit).
Story foto/video/teks: chip "🎙️ Rekam suara" (maks. 30 dtk) di samping "Dari perangkat"; lama story mengikuti lama audio (5-30 dtk).
Status suara: Buat story > Suara. Disimpan sebagai story teks bertanda "🎙️ m:dd" + audio_path (tanpa perubahan server/SQL).

=== FITUR 36 (fitur36.js + fitur36.css): MUSIK STORY ala Instagram ===
Buat story > chip "🎵 Pilih lagu": pencarian lagu/artis, tab Disarankan / Suasana hati / Genre / Favorit, ketuk cover = putar cuplikan, ☆ = favorit, ➜ = pakai lagu.
Durasi lagu di story 10/15/30 dtk. Penonton melihat label lagu (cover + judul + artis) dan lagunya ikut diputar.
Sumber: iTunes Search API (tanpa API key, cuplikan 30 dtk, storefront ID). Id lagu + durasi disisipkan sebagai karakter tak terlihat di keterangan/teks story (tanpa SQL baru);
penonton mengambil data lagu lewat iTunes lookup. Perlu internet. Ganti sumber lagu: ubah search()/recs()/getSong()/norm() di fitur36.js.
