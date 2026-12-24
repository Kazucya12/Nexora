ChatHub - Connect Beyond Limits
Messenger berbahasa Indonesia (kode sumber memakai kata "Nexora", diganti jadi ChatHub saat build lewat BRAND di build.js): web/PWA (Vercel) + APK (Capacitor lewat GitHub Actions). Backend: Supabase + fungsi serverless di /api.

=== STATUS FITUR ===
Online (lewat Supabase): Reels (video pendek, fitur54), chat 1-1, grup, story (foto/video/teks/suara/musik), panggilan suara/video (WebRTC), komunitas & saluran,
  feed, foto profil, perangkat tertaut (QR), polling, mini game, kapsul waktu, papan bersama, stiker, pesan suara, hapus akun.
Login: username, email, atau nomor HP + kata sandi. Daftar & lupa sandi memakai kode OTP lewat email (Gmail) atau lewat WhatsApp/SMS bila memakai nomor HP.
Enkripsi ujung-ke-ujung (fitur45.js): chat 1-lawan-1 online, dan story (fitur17.js, butuh story-e2e.sql). Sandi login tidak dikirim mentah (api/_pw.js). Terenkripsi: teks, edit, kutipan balasan, foto, stiker, foto sekali-lihat, pesan suara, video, file.
  Juga terenkripsi: lokasi, kontak, kapsul waktu, reaksi, polling/mini game (chat 1-lawan-1), dan SEMUA jenis pesan di chat grup (fitur58.js, butuh grup-e2e.sql).
  Balas cepat grup dari notifikasi APK juga terenkripsi (grup perlu pernah dibuka sekali). Belum: metadata (siapa-ke-siapa, jenis pesan, waktu). Grup tetap terkirim tanpa enkripsi bila ada anggota yang belum aktif enkripsinya.
Berbagi layar: bisa di panggilan suara maupun video (pengirim dari browser desktop atau APK Android lewat fitur55; browser HP belum bisa mengirim, tapi menerima bisa di semua perangkat).
Tanpa TURN, panggilan bisa gagal di jaringan seluler tertentu (lihat langkah 3).

=== SETUP DEPLOY ===
1. Supabase > SQL Editor, jalankan file SQL yang kamu punya: schema_panggilan, schema_story, story-24jam, teman, grup-online, komunitas-online,
   blokir-laporan, perangkat-tertaut, push-panggilan, realtime-fix, feed-online, foto-profil. Lalu jalankan grup-rls-fix.sql (perbaikan chat grup).
   Tambahan baru: e2e.sql (enkripsi ujung-ke-ujung), telepon.sql (login nomor HP), grup-e2e.sql (enkripsi chat grup), dan story-e2e.sql (enkripsi story).
   Buat bucket: media, stories, posts (avatars dibuat oleh foto-profil.sql).
2. Vercel: deploy folder ini. Env var yang dipakai /api: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GMAIL_USER, GMAIL_APP_PASSWORD, OTP_SECRET,
   UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN (pembatas percobaan), PUSH_SECRET, FIREBASE_SERVICE_ACCOUNT (notifikasi),
   GROQ_API_KEY dan JIOSAAVN_API_URL (fitur terkait).
   Login nomor HP: SMS_PROVIDER = fonnte (default, WhatsApp) atau twilio.
     fonnte: FONNTE_TOKEN.  twilio: TWILIO_SID, TWILIO_TOKEN, dan TWILIO_FROM (atau TWILIO_MSG_SID).
3. TURN (disarankan): isi secret TURN_URL, TURN_USER, TURN_PASS di GitHub (untuk APK), atau isi tiga konstanta di config.js (untuk web).
4. Notifikasi saat aplikasi tertutup: buat Supabase Database Webhook (INSERT) untuk tabel messages, group_messages, signals, stories ke
   https://<domain-vercel>/api/push dengan header x-push-secret = PUSH_SECRET. Untuk APK, isi secret GOOGLE_SERVICES_JSON.
5. APK: .github/workflows/build-apk.yml (isi API_BASE dengan URL Vercel). Jalankan make-keystore.yml SEKALI (secret KEYSTORE_PASS)
   supaya update APK bisa menimpa versi lama. Hasil build: APK dan AAB (untuk Play Store).
6. Setiap menambah file JS/CSS baru: cukup daftarkan di index.html (urutan di sana = urutan jalan). Saat deploy, build.js menggabung + minify
   semua CSS/JS jadi 2 file (nx.<hash>.css/js), mengisi daftar cache sw.js, dan menaikkan versi cache otomatis. Hasilnya di folder dist/
   (Vercel memakainya lewat buildCommand di vercel.json). Cek lokal: npm install && npm run build.

=== CATATAN ===
Panggilan butuh lawan bicara online (punya akun, aplikasi terbuka atau notifikasi aktif).
Cadangan chat kini menyertakan paket stiker pribadi (maks. 24 stiker, 2 MB per stiker).

=== PETA FILE (supaya mudah dirawat) ===
Urutan jalan = urutan di index.html (fitur yang lebih baru boleh menimpa fungsi yang lama).
Inti & chat lokal : app.js, fitur.js, fitur2-10 (chat lanjutan, privasi, kapsul waktu, game, dll.)
Akun & online     : fitur12 (Supabase), 13 (masuk/daftar), 14, 16 (teman), 40 (hapus akun), 41 (perangkat tertaut), 42 (foto profil)
Reels             : fitur54 (memakai tabel posts + bucket posts; file video berakhiran .reel)
Panggilan         : fitur15 (1-1), 23 (tampilan), 34 (grup), 39 (layanan latar APK)
Story             : fitur17 (online), 24, 36 (musik), 38 (menu), 46 (pemilih modern)
Grup & komunitas  : fitur19, 20, 21
Tampilan & tema   : fitur11, 22, 25, 26, 27, 28, 32, 47, 48
Keamanan          : fitur45 (E2EE 1-lawan-1), fitur58 (E2EE grup + cadangan stiker)
APK/Native        : fitur30, 31, folder native/
Library           : supabase.js DIBUAT OTOMATIS dari npm (npm run vendor). Ganti versi di package.json lalu npm install.
Catatan: sw.js tidak perlu diisi manual; daftar cache dibuat build.js saat deploy.
