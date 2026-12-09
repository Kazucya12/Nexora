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
