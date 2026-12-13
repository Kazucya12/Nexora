package __APP_ID__;

import android.app.ActivityManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.RemoteInput;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.List;
import java.util.Map;

/**
 * Notifikasi pesan/story saat aplikasi ditutup: tampil seperti notifikasi chat biasa,
 * dengan tombol "Balas" (balas langsung) dan "Tandai Sudah Dibaca".
 * Server (api/push.js) mengirim pesan data-only: nx=1, type=chat|story, from, body, sid, api, rt.
 */
public class NxMessagingService extends MessagingService {
    static final String CH_CHAT = "nx_chat", CH_STORY = "nx_story", KEY_REPLY = "nx_reply";

    @Override
    public void onMessageReceived(RemoteMessage m) {
        Map<String, String> d = m.getData();
        if (d != null && "1".equals(d.get("nx"))) {
            if (!foreground(this)) {
                try {
                    show(this, d, null);
                } catch (Exception e) {
                    // jangan sampai gagal tampil membuat layanan crash
                }
            }
            // beri tahu pengirim: pesan sudah sampai di HP ini (centang dua abu-abu)
            if ("chat".equals(d.get("type"))) {
                try {
                    NxActionReceiver.post(nz(d.get("api")), nz(d.get("rt")), "delivered", "");
                } catch (Exception e) {
                    // abaikan; aplikasi akan menandai saat dibuka
                }
            }
        }
        super.onMessageReceived(m);
    }

    static boolean foreground(Context c) {
        try {
            ActivityManager am = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
            List<ActivityManager.RunningAppProcessInfo> l = am.getRunningAppProcesses();
            if (l == null) return false;
            for (ActivityManager.RunningAppProcessInfo p : l) {
                if (p.processName.equals(c.getPackageName())) {
                    return p.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
                }
            }
        } catch (Exception e) {
            // anggap tidak di depan
        }
        return false;
    }

    static String nz(String s) {
        return s == null ? "" : s;
    }

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("nx_notif", Context.MODE_PRIVATE);
    }

    static String lines(Context c, int id) {
        return sp(c).getString("l" + id, "");
    }

    static String addLine(Context c, int id, String line) {
        String old = lines(c, id);
        String[] a = old.isEmpty() ? new String[0] : old.split("\n");
        StringBuilder sb = new StringBuilder();
        for (int i = Math.max(0, a.length - 4); i < a.length; i++) sb.append(a[i]).append("\n");
        sb.append(line.replace("\n", " "));
        String r = sb.toString();
        sp(c).edit().putString("l" + id, r).apply();
        return r;
    }

    static void clear(Context c, int id) {
        sp(c).edit().remove("l" + id).apply();
    }

    static void channels(NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel a = new NotificationChannel(CH_CHAT, "Pesan", NotificationManager.IMPORTANCE_HIGH);
        a.enableVibration(true);
        NotificationChannel b = new NotificationChannel(CH_STORY, "Story", NotificationManager.IMPORTANCE_DEFAULT);
        nm.createNotificationChannel(a);
        nm.createNotificationChannel(b);
    }

    /** notice != null: tampilkan ulang notifikasi dengan catatan (mis. balasan gagal). */
    static void show(Context c, Map<String, String> d, String notice) {
        boolean story = "story".equals(d.get("type"));
        String from = nz(d.get("from")), body = nz(d.get("body")), rt = nz(d.get("rt")), api = nz(d.get("api"));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        channels(nm);
        int id = ((story ? "s:" : "c:") + from).hashCode() & 0x7fffffff;
        id = (id % 900000) + 1000;
        String all = notice == null ? addLine(c, id, body) : lines(c, id);
        if (all.isEmpty()) all = body;

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(c, story ? CH_STORY : CH_CHAT)
                : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_nx)
                .setContentTitle(from)
                .setContentText(notice != null ? notice : body)
                .setStyle(new Notification.BigTextStyle().bigText(notice != null ? all + "\n" + notice : all))
                .setAutoCancel(true)
                .setShowWhen(true)
                .setWhen(System.currentTimeMillis())
                .setColor(0xFF4F6BFF);
        if (Build.VERSION.SDK_INT < 26) {
            b.setPriority(Notification.PRIORITY_HIGH);
            b.setDefaults(Notification.DEFAULT_ALL);
        }

        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open != null) {
            open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int imm = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
            b.setContentIntent(PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_UPDATE_CURRENT | imm));
        }

        if (!story && rt.length() > 0 && api.startsWith("https://")) {
            Intent r = new Intent(c, NxActionReceiver.class).setAction("nx.reply");
            r.putExtra("id", id).putExtra("rt", rt).putExtra("api", api).putExtra("from", from);
            int mut = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;
            PendingIntent rp = PendingIntent.getBroadcast(c, id, r, PendingIntent.FLAG_UPDATE_CURRENT | mut);
            RemoteInput ri = new RemoteInput.Builder(KEY_REPLY).setLabel("Ketik balasan…").build();
            Notification.Action reply = new Notification.Action.Builder(R.drawable.ic_stat_nx, "Balas", rp)
                    .addRemoteInput(ri).build();

            Intent rd = new Intent(c, NxActionReceiver.class).setAction("nx.read");
            rd.putExtra("id", id).putExtra("rt", rt).putExtra("api", api).putExtra("from", from);
            int imm = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
            PendingIntent dp = PendingIntent.getBroadcast(c, id + 1, rd, PendingIntent.FLAG_UPDATE_CURRENT | imm);
            Notification.Action read = new Notification.Action.Builder(R.drawable.ic_stat_nx, "Tandai Sudah Dibaca", dp).build();
            b.addAction(reply);
            b.addAction(read);
        }
        nm.notify(id, b.build());
    }
}
