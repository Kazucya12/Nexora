package __APP_ID__;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;

/** Tombol di notifikasi: Balas (pribadi & grup), Tandai Sudah Dibaca, Tolak telepon. Aplikasi tidak perlu dibuka. */
public class NxActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(final Context c, final Intent i) {
        final String act = i.getAction();
        final int id = i.getIntExtra("id", 0);
        final String rt = NxMessagingService.nz(i.getStringExtra("rt"));
        final String api = NxMessagingService.nz(i.getStringExtra("api"));
        final String from = NxMessagingService.nz(i.getStringExtra("from"));
        final String cid = NxMessagingService.nz(i.getStringExtra("cid"));
        final boolean group = i.getBooleanExtra("group", false);
        final String gid = NxMessagingService.nz(i.getStringExtra("gid"));
        final NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);

        if ("nx.dismiss".equals(act)) {
            nm.cancel(id);
            NxMessagingService.clear(c, id);
            return;
        }
        if ("nx.mute".equals(act)) {
            NxMessagingService.mute(c, from, 8L * 3600 * 1000);
            nm.cancel(id);
            NxMessagingService.clear(c, id);
            try {
                android.widget.Toast.makeText(c, from + " disenyapkan 8 jam", android.widget.Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                // abaikan
            }
            return;
        }
        String t = "";
        final boolean reply = "nx.reply".equals(act);
        final boolean decline = "nx.decline".equals(act);
        if (reply) {
            Bundle r = android.app.RemoteInput.getResultsFromIntent(i);
            CharSequence cs = r == null ? null : r.getCharSequence(NxMessagingService.KEY_REPLY);
            t = cs == null ? "" : cs.toString().trim();
            if (t.isEmpty()) return;
        } else if (!"nx.read".equals(act) && !decline) {
            return;
        }
        if (decline) nm.cancel(id); // hentikan nada dering segera
        final String text = t;
        final PendingResult pr = goAsync();
        new Thread(new Runnable() {
            @Override
            public void run() {
                boolean ok = false;
                try {
                    String apiAct = decline ? "decline" : reply ? (group ? "greply" : "reply") : "read";
                    JSONObject x = null;
                    if (reply) {
                        x = group ? sealGroup(c, gid, text) : seal(c, from, text); // gagal = tidak dikirim, tidak pernah teks polos
                        ok = x != null && post(api, rt, apiAct, "", x.getString("cid"), x.getJSONObject("e2"));
                    } else ok = post(api, rt, apiAct, text, cid, null);
                } catch (Exception e) {
                    ok = false;
                }
                try {
                    if (decline) {
                        // sudah dibatalkan di atas
                    } else if (!reply) {
                        if (ok) {
                            nm.cancel(id);
                            NxMessagingService.clear(c, id);
                        }
                    } else if (ok) {
                        NxMessagingService.clear(c, id);
                        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                                ? new Notification.Builder(c, NxMessagingService.CH_CHAT)
                                : new Notification.Builder(c);
                        b.setSmallIcon(R.drawable.ic_stat_nx).setContentTitle(from)
                                .setContentText("✔ Balasan terkirim").setOnlyAlertOnce(true).setAutoCancel(true);
                        nm.notify(id, b.build());
                        try {
                            Thread.sleep(1500);
                        } catch (InterruptedException e) {
                            // lanjut
                        }
                        nm.cancel(id);
                    } else {
                        Map<String, String> d = new HashMap<String, String>();
                        d.put("type", group ? "group" : "chat");
                        d.put("from", from);
                        d.put("gid", gid);
                        d.put("rt", rt);
                        d.put("api", api);
                        NxMessagingService.show(c, d, "⚠ Balasan gagal terkirim. Buka chat ini di aplikasi, lalu coba lagi");
                    }
                } catch (Exception e) {
                    // abaikan
                } finally {
                    pr.finish();
                }
            }
        }).start();
    }

    static JSONObject seal(Context c, String from, String text) throws Exception {
        String raw = c.getSharedPreferences("nxe2e", 0).getString(from, "");
        if (raw.isEmpty()) return null;
        JSONObject k = new JSONObject(raw);
        byte[] iv = new byte[12], id = new byte[10];
        java.security.SecureRandom rnd = new java.security.SecureRandom();
        rnd.nextBytes(iv); rnd.nextBytes(id);
        StringBuilder cid = new StringBuilder();
        for (byte v : id) cid.append(String.format("%02x", v));
        javax.crypto.Cipher ci = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
        ci.init(1, new javax.crypto.spec.SecretKeySpec(android.util.Base64.decode(k.getString("key"), 0), "AES"), new javax.crypto.spec.GCMParameterSpec(128, iv));
        ci.updateAAD((k.getString("me") + "|" + k.getString("peer") + "|" + cid + "|text").getBytes("UTF-8"));
        byte[] ct = ci.doFinal(new JSONObject().put("b", text).put("m", new JSONObject()).toString().getBytes("UTF-8"));
        JSONObject e2 = new JSONObject().put("v", 1).put("sp", k.getJSONObject("sp")).put("rp", k.getJSONObject("rp"))
                .put("iv", android.util.Base64.encodeToString(iv, 2)).put("ct", android.util.Base64.encodeToString(ct, 2));
        return new JSONObject().put("cid", cid.toString()).put("e2", e2);
    }

    /** Sama dengan seal() di fitur58.js: AAD = gid|pengirim|cid|text|kid|m */
    static JSONObject sealGroup(Context c, String gid, String text) throws Exception {
        String raw = c.getSharedPreferences("nxe2e", 0).getString("g:" + gid, "");
        if (raw.isEmpty()) return null;
        JSONObject k = new JSONObject(raw);
        byte[] iv = new byte[12], id = new byte[10];
        java.security.SecureRandom rnd = new java.security.SecureRandom();
        rnd.nextBytes(iv); rnd.nextBytes(id);
        StringBuilder cid = new StringBuilder();
        for (byte v : id) cid.append(String.format("%02x", v));
        String kid = k.getString("kid");
        javax.crypto.Cipher ci = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
        ci.init(1, new javax.crypto.spec.SecretKeySpec(android.util.Base64.decode(k.getString("key"), 0), "AES"), new javax.crypto.spec.GCMParameterSpec(128, iv));
        ci.updateAAD((gid + "|" + k.getString("me") + "|" + cid + "|text|" + kid + "|m").getBytes("UTF-8"));
        byte[] ct = ci.doFinal(new JSONObject().put("b", text).put("m", JSONObject.NULL).toString().getBytes("UTF-8"));
        JSONObject e2 = new JSONObject().put("v", 1).put("k", kid)
                .put("iv", android.util.Base64.encodeToString(iv, 2)).put("ct", android.util.Base64.encodeToString(ct, 2));
        return new JSONObject().put("cid", cid.toString()).put("e2", e2);
    }

    static boolean post(String api, String rt, String act, String text, String cid) throws Exception {
        return post(api, rt, act, text, cid, null);
    }

    static boolean post(String api, String rt, String act, String text, String cid, JSONObject e2) throws Exception {
        if (!api.startsWith("https://") || rt.isEmpty()) return false;
        HttpURLConnection h = (HttpURLConnection) new URL(api + "/api/reply").openConnection();
        try {
            h.setConnectTimeout(8000);
            h.setReadTimeout(8000);
            h.setRequestMethod("POST");
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "application/json");
            String json = new JSONObject().put("rt", rt).put("act", act).put("text", text).put("cid", cid).put("e2", e2).toString();
            OutputStream o = h.getOutputStream();
            o.write(json.getBytes("UTF-8"));
            o.close();
            int code = h.getResponseCode();
            return code >= 200 && code < 300;
        } finally {
            h.disconnect();
        }
    }
}
