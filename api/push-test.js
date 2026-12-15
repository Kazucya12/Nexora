// Tes notifikasi untuk diri sendiri (Pengaturan > Notifikasi > "Tes notifikasi saat aplikasi tertutup").
// Body JSON: { jwt }  (access token sesi Supabase). Mengirim satu pesan FCM ke semua HP milik akun itu dan
// mengembalikan keterangan yang bisa dibaca (msg) supaya penyebab notifikasi tidak muncul kelihatan.
const { admin } = require('./_otp');
const { accessToken } = require('./_fcm');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!(await require('./_rl')(req, res, 'ptest', 6, 60))) return;
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const jwt = String(b.jwt || '');
  if (!jwt) return res.status(401).json({ ok: false, msg: 'Sesi tidak ditemukan, masuk ulang.' });

  const db = admin();
  const u = await db.auth.getUser(jwt);
  if (u.error || !u.data || !u.data.user) return res.status(401).json({ ok: false, msg: 'Sesi habis, masuk ulang.' });
  const uid = u.data.user.id;

  let sa;
  try { sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || ''); } catch (e) {
    return res.status(200).json({ ok: false, msg: 'Server: FIREBASE_SERVICE_ACCOUNT di Vercel kosong atau bukan JSON yang benar. Isi dengan file service account dari Firebase, lalu Redeploy.' });
  }
  const t = await db.from('push_tokens').select('token').eq('user_id', uid);
  if (t.error) return res.status(200).json({ ok: false, msg: 'Tabel push_tokens bermasalah: ' + t.error.message + ' (jalankan SQL push-panggilan di Supabase).' });
  const tokens = (t.data || []).map((x) => x.token);
  if (!tokens.length) {
    return res.status(200).json({ ok: false, msg: 'HP ini belum terdaftar di server (push_tokens untuk akunmu kosong). Pastikan izin notifikasi aktif, tutup lalu buka lagi aplikasi, tunggu beberapa detik, dan coba lagi. Cek juga status di atas: token FCM harus ✔.' });
  }

  // beri waktu menutup aplikasi (notifikasi native tidak tampil saat aplikasi sedang di layar)
  const wait = Math.min(Math.max(Number(b.delay) || 0, 0), 7);
  if (wait) await new Promise((r) => setTimeout(r, wait * 1000));

  try {
    const at = await accessToken(sa);
    const url = `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`;
    let sent = 0, last = '';
    await Promise.all(tokens.map(async (token) => {
      const r = await fetch(url, {
        method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { token, data: { nx: '1', type: 'chat', from: 'ChatHub', body: '✅ Tes notifikasi berhasil' }, android: { priority: 'HIGH', ttl: '120s' } } }),
      });
      if (r.ok) sent++;
      else {
        const j = await r.json().catch(() => ({}));
        last = (j.error && (j.error.status || j.error.message)) || String(r.status);
        if (r.status === 404 || r.status === 400) await db.from('push_tokens').delete().eq('token', token);
      }
    }));
    if (!sent) return res.status(200).json({ ok: false, msg: 'FCM menolak pengiriman: ' + last + '. Biasanya google-services.json (APK) dan FIREBASE_SERVICE_ACCOUNT (Vercel) berasal dari proyek Firebase yang berbeda, atau token lama. Buka ulang aplikasi lalu coba lagi.' });
    return res.status(200).json({ ok: true, msg: 'Terkirim ke ' + sent + ' perangkat. Kalau notifikasi tidak muncul dalam ±10 detik padahal aplikasi sudah ditutup: server beres, penyebabnya ada di HP (penghemat baterai / "Mulai otomatis" untuk ChatHub) atau APK lama yang belum ada notifikasi native.' });
  } catch (e) {
    return res.status(200).json({ ok: false, msg: 'Gagal kirim ke FCM: ' + (e && e.message ? e.message : 'tidak diketahui') });
  }
};
