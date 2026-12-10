NEXORA - Connect Beyond Limits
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


=== FITUR 15 (fitur15.js) + schema.sql: PANGGILAN SUNGGUHAN ===
Panggilan suara/video/grup sekarang memakai WebRTC antar pengguna online (bukan simulasi).
Setup (sekali): jalankan schema.sql di Supabase > SQL Editor (membuat tabel `signals` + RLS + realtime).
Lawan bicara harus kontak online (punya akun) dan sedang membuka aplikasi. Tanpa itu: "Kontak ini belum terhubung online".
TURN (opsional tapi disarankan, ~sebagian jaringan seluler/kantor tidak bisa tersambung dengan STUN saja):
  tambahkan di config.js:  window.NX_ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'turn:HOST:3478',username:'U',credential:'P'}];
Belum ada: dering saat aplikasi tertutup (butuh Web Push), berbagi layar di panggilan suara.
Masih simulasi (belum dikerjakan): Story (penonton), Polling, Mini game, Kapsul Waktu, Papan Bersama, grup chat online.

=== FITUR 16 (fitur16.js): KONTAK = PENGGUNA ONLINE ===
Setelah login email, tombol "Cari pengguna" (✏️ / Buat baru) menampilkan semua pengguna terdaftar + pencarian username. Ketuk untuk langsung chat.
Menu "Akun online" dan "Tambah teman online" tidak dipakai lagi (login sudah satu pintu lewat fitur13).
