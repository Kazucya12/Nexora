// Pengirim kode lewat nomor HP. Pilih penyedia lewat env SMS_PROVIDER:
//   fonnte  (default) -> WhatsApp via Fonnte.   Env: FONNTE_TOKEN
//   twilio            -> SMS via Twilio.        Env: TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM (atau TWILIO_MSG_SID)
// Mengembalikan null bila berhasil, atau string pesan galat.
async function sendOtpMessage(phone, text) {
  const provider = (process.env.SMS_PROVIDER || 'fonnte').toLowerCase();
  try {
    if (provider === 'twilio') {
      const sid = process.env.TWILIO_SID, tok = process.env.TWILIO_TOKEN;
      if (!sid || !tok || !(process.env.TWILIO_FROM || process.env.TWILIO_MSG_SID)) return 'Pengirim SMS belum dikonfigurasi';
      const body = new URLSearchParams({ To: phone, Body: text });
      if (process.env.TWILIO_MSG_SID) body.set('MessagingServiceSid', process.env.TWILIO_MSG_SID);
      else body.set('From', process.env.TWILIO_FROM);
      const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: 'Basic ' + Buffer.from(`${sid}:${tok}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      if (!r.ok) { console.error('Twilio gagal:', r.status, (await r.text()).slice(0, 200)); return 'Gagal mengirim SMS'; }
      return null;
    }
    if (provider === 'fonnte') {
      if (!process.env.FONNTE_TOKEN) return 'Pengirim WhatsApp belum dikonfigurasi';
      const r = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: { Authorization: process.env.FONNTE_TOKEN, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ target: phone.replace('+', ''), message: text }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.status === false) { console.error('Fonnte gagal:', r.status, JSON.stringify(j).slice(0, 200)); return 'Gagal mengirim pesan WhatsApp'; }
      return null;
    }
    return 'SMS_PROVIDER tidak dikenal';
  } catch (e) {
    console.error('Kirim kode HP gagal:', e.message);
    return 'Gagal mengirim kode ke nomor HP';
  }
}
module.exports = { sendOtpMessage };
