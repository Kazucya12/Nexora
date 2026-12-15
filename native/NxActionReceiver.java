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
                    ok = post(api, rt, apiAct, text, cid);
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
                        d.put("rt", rt);
                        d.put("api", api);
                        NxMessagingService.show(c, d, "⚠ Balasan gagal terkirim, coba lagi");
                    }
                } catch (Exception e) {
                    // abaikan
                } finally {
                    pr.finish();
                }
            }
        }).start();
    }

    static boolean post(String api, String rt, String act, String text, String cid) throws Exception {
        if (!api.startsWith("https://") || rt.isEmpty()) return false;
        HttpURLConnection h = (HttpURLConnection) new URL(api + "/api/reply").openConnection();
        try {
            h.setConnectTimeout(8000);
            h.setReadTimeout(8000);
            h.setRequestMethod("POST");
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "application/json");
            String json = new JSONObject().put("rt", rt).put("act", act).put("text", text).put("cid", cid).toString();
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
