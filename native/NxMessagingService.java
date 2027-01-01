package __APP_ID__;

import android.net.Uri;
import android.app.ActivityManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.RemoteInput;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.os.Build;
import android.provider.Settings;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.List;
import java.util.Map;

/**
 * Notifikasi saat aplikasi ditutup/di latar belakang, seperti aplikasi chat biasa:
 *  - chat pribadi: Balas + Tandai Sudah Dibaca
 *  - chat grup: Balas
 *  - telepon masuk: layar penuh + nada dering + Terima / Tolak
 *  - story baru
 * Server (api/push.js) mengirim pesan data-only: nx=1, type=chat|group|call|story, from, body, api, rt, ...
 */
public class NxMessagingService extends MessagingService {
    static final String CH_CHAT = "nx_chat", CH_STORY = "nx_story", CH_CALL = "nx_call3", KEY_REPLY = "nx_reply";
    static final int CALL_ID = 7771, SUMMARY_ID = 7779;
    static final String GROUP = "nx_msgs";

    @Override
    public void onMessageReceived(RemoteMessage m) {
        Map<String, String> d = m.getData();
        if (d != null && "1".equals(d.get("nx"))) {
            String type = nz(d.get("type"));
            if (!foreground(this)) {
                try {
                    if ("call".equals(type)) showCall(this, d);
                    else show(this, d, null);
                } catch (Exception e) {
                    // jangan sampai gagal tampil membuat layanan crash
                }
            }
            // beri tahu pengirim: pesan sudah sampai di HP ini (centang dua abu-abu)
            if ("chat".equals(type)) {
                try {
                    NxActionReceiver.post(nz(d.get("api")), nz(d.get("rt")), "delivered", "", "");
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

    /** Senyapkan: simpan sampai kapan chat/grup ini tidak boleh memunculkan notifikasi (dibagi dengan NxBridge.notify). */
    static boolean muted(Context c, String key) {
        return c.getSharedPreferences("nx_mute", Context.MODE_PRIVATE).getLong("m:" + key, 0) > System.currentTimeMillis();
    }

    static void mute(Context c, String key, long ms) {
        c.getSharedPreferences("nx_mute", Context.MODE_PRIVATE).edit().putLong("m:" + key, System.currentTimeMillis() + ms).apply();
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
        sp(c).edit().putString("l" + id, r).putInt("n" + id, sp(c).getInt("n" + id, 0) + 1).apply();
        return r;
    }

    static void clear(Context c, int id) {
        sp(c).edit().remove("l" + id).remove("n" + id).apply();
    }

    static void channels(Context c, NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel a = new NotificationChannel(CH_CHAT, "Pesan", NotificationManager.IMPORTANCE_HIGH);
        a.enableVibration(true);
        NotificationChannel b = new NotificationChannel(CH_STORY, "Story", NotificationManager.IMPORTANCE_DEFAULT);
        NotificationChannel r = new NotificationChannel(CH_CALL, "Panggilan masuk", NotificationManager.IMPORTANCE_HIGH);
        AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        r.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/raw/nada_dering"), aa);
        r.enableVibration(true);
        r.setVibrationPattern(new long[] {0, 800, 500, 800, 500, 800});
        r.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(a);
        nm.createNotificationChannel(b);
        nm.createNotificationChannel(r);
    }

    static Intent launch(Context c) {
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open != null) open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return open;
    }

    static int immutable() {
        return Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
    }


    /** Gaya percakapan (nama pengirim per pesan), seperti WhatsApp. Hanya Android 7+. */
    static Notification.Style conversation(String from, boolean group, String all, String notice) {
        Notification.MessagingStyle ms = new Notification.MessagingStyle("Saya");
        if (group) ms.setConversationTitle(from);
        long t = System.currentTimeMillis() - 1000L * 60;
        String[] ls = all.split("\n");
        for (String l : ls) {
            if (l.isEmpty()) continue;
            String who = from, text = l;
            if (group) {
                int k = l.indexOf(": ");
                if (k > 0 && k < 40) {
                    who = l.substring(0, k);
                    text = l.substring(k + 2);
                }
            }
            ms.addMessage(text, t, who);
            t += 1000;
        }
        if (notice != null) ms.addMessage(notice, System.currentTimeMillis(), "ChatHub");
        return ms;
    }

    /** Ringkasan "N pesan dari M chat" saat ada beberapa percakapan. */
    static void summary(Context c, NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 23) return;
        try {
            int convos = 0, total = 0;
            for (android.service.notification.StatusBarNotification sbn : nm.getActiveNotifications()) {
                if (sbn.getId() == SUMMARY_ID || !GROUP.equals(sbn.getNotification().getGroup())) continue;
                convos++;
                total += Math.max(1, sp(c).getInt("n" + sbn.getId(), 1));
            }
            if (convos < 2) {
                nm.cancel(SUMMARY_ID);
                return;
            }
            String txt = total + " pesan dari " + convos + " chat";
            Notification.Builder sb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH_CHAT) : new Notification.Builder(c);
            sb.setSmallIcon(R.drawable.ic_stat_nx)
                    .setContentTitle("ChatHub")
                    .setContentText(txt)
                    .setStyle(new Notification.InboxStyle().setSummaryText(txt))
                    .setGroup(GROUP)
                    .setGroupSummary(true)
                    .setAutoCancel(true)
                    .setColor(c.getSharedPreferences("nx_theme", 0).getInt("ac", 0xFF12B5C2));
            Intent open = launch(c);
            if (open != null) sb.setContentIntent(PendingIntent.getActivity(c, SUMMARY_ID, open, PendingIntent.FLAG_UPDATE_CURRENT | immutable()));
            nm.notify(SUMMARY_ID, sb.build());
        } catch (Exception e) {
            // abaikan
        }
    }

    /** Telepon masuk: layar penuh, nada dering berulang, tombol Terima / Tolak. */
    static void showCall(Context c, Map<String, String> d) {
        String from = nz(d.get("from")), body = nz(d.get("body")), rt = nz(d.get("rt")), api = nz(d.get("api")), cid = nz(d.get("cid"));
        boolean grp = "1".equals(d.get("grp"));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        channels(c, nm);
        Intent accept = launch(c);
        if (accept == null) return;
        accept.putExtra("nx_call", "1").putExtra("nx_accept", "1");
        PendingIntent ap = PendingIntent.getActivity(c, CALL_ID + 1, accept, PendingIntent.FLAG_UPDATE_CURRENT | immutable());
        Intent show = launch(c);
        show.putExtra("nx_call", "1");
        PendingIntent full = PendingIntent.getActivity(c, CALL_ID + 2, show, PendingIntent.FLAG_UPDATE_CURRENT | immutable());

        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH_CALL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_nx)
                .setContentTitle(from)
                .setContentText(body)
                .setCategory(Notification.CATEGORY_CALL)
                .setOngoing(true)
                .setAutoCancel(false)
                .setContentIntent(full)
                .setFullScreenIntent(full, true)
                .setColor(c.getSharedPreferences("nx_theme", 0).getInt("ac", 0xFF12B5C2));
        if (Build.VERSION.SDK_INT >= 26) {
            b.setTimeoutAfter(45000);
        } else {
            b.setPriority(Notification.PRIORITY_MAX);
            b.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/raw/nada_dering"));
            b.setVibrate(new long[] {0, 800, 500, 800, 500, 800});
        }
        if (!grp && rt.length() > 0 && api.startsWith("https://") && cid.length() > 0) {
            Intent dc = new Intent(c, NxActionReceiver.class).setAction("nx.decline");
            dc.putExtra("id", CALL_ID).putExtra("rt", rt).putExtra("api", api).putExtra("cid", cid);
            PendingIntent dp = PendingIntent.getBroadcast(c, CALL_ID + 3, dc, PendingIntent.FLAG_UPDATE_CURRENT | immutable());
            b.addAction(new Notification.Action.Builder(R.drawable.ic_stat_nx, "Tolak", dp).build());
        }
        b.addAction(new Notification.Action.Builder(R.drawable.ic_stat_nx, "Terima", ap).build());
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;
        nm.notify(CALL_ID, n);
    }

    /** notice != null: tampilkan ulang notifikasi dengan catatan (mis. balasan gagal). */
    static void show(Context c, Map<String, String> d, String notice) {
        String type = nz(d.get("type"));
        boolean story = "story".equals(type), group = "group".equals(type);
        String from = nz(d.get("from")), body = nz(d.get("body")), rt = nz(d.get("rt")), api = nz(d.get("api"));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        channels(c, nm);
        if (notice == null && muted(c, from)) return; // disenyapkan
        int id = ((story ? "s:" : group ? "g:" : "c:") + from).hashCode() & 0x7fffffff;
        id = (id % 900000) + 1000;
        // notifikasi lokal (NxBridge.notify) untuk chat yang sama diganti versi ini, supaya tidak dobel
        nm.cancel(((("w:" + from).hashCode() & 0x7fffffff) % 900000) + 1000);
        String all = notice == null ? addLine(c, id, body) : lines(c, id);
        if (all.isEmpty()) all = body;

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(c, story ? CH_STORY : CH_CHAT)
                : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_nx)
                .setContentTitle(from)
                .setContentText(notice != null ? notice : body)
                .setGroup(GROUP)
                .setAutoCancel(true)
                .setShowWhen(true)
                .setWhen(System.currentTimeMillis())
                .setColor(c.getSharedPreferences("nx_theme", 0).getInt("ac", 0xFF12B5C2));
        if (Build.VERSION.SDK_INT < 26) {
            b.setPriority(Notification.PRIORITY_HIGH);
            b.setDefaults(Notification.DEFAULT_ALL);
        }
        if (!story && Build.VERSION.SDK_INT >= 24) {
            b.setStyle(conversation(from, group, all, notice));
        } else {
            b.setStyle(new Notification.BigTextStyle().bigText(notice != null ? all + "\n" + notice : all));
        }

        Intent open = launch(c);
        if (open != null) {
            b.setContentIntent(PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_UPDATE_CURRENT | immutable()));
        }

        if (!story && rt.length() > 0 && api.startsWith("https://")) {
            Intent r = new Intent(c, NxActionReceiver.class).setAction("nx.reply");
            r.putExtra("id", id).putExtra("rt", rt).putExtra("api", api).putExtra("from", from).putExtra("group", group).putExtra("gid", nz(d.get("gid")));
            int mut = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;
            PendingIntent rp = PendingIntent.getBroadcast(c, id, r, PendingIntent.FLAG_UPDATE_CURRENT | mut);
            RemoteInput ri = new RemoteInput.Builder(KEY_REPLY).setLabel("Ketik balasan…").build();
            Notification.Action reply = new Notification.Action.Builder(R.drawable.ic_stat_nx, "Balas", rp)
                    .addRemoteInput(ri).build();

            Intent rd = new Intent(c, NxActionReceiver.class).setAction(group ? "nx.dismiss" : "nx.read");
            rd.putExtra("id", id).putExtra("rt", rt).putExtra("api", api).putExtra("from", from);
            PendingIntent dp = PendingIntent.getBroadcast(c, id + 1, rd, PendingIntent.FLAG_UPDATE_CURRENT | immutable());
            Notification.Action read = new Notification.Action.Builder(R.drawable.ic_stat_nx, "Tandai Sudah Dibaca", dp).build();
            b.addAction(reply);
            b.addAction(read);
        }
        if (!story) {
            Intent mu = new Intent(c, NxActionReceiver.class).setAction("nx.mute");
            mu.putExtra("id", id).putExtra("from", from);
            PendingIntent mp = PendingIntent.getBroadcast(c, id + 2, mu, PendingIntent.FLAG_UPDATE_CURRENT | immutable());
            b.addAction(new Notification.Action.Builder(R.drawable.ic_stat_nx, "Senyapkan", mp).build());
        }
        nm.notify(id, b.build());
        summary(c, nm);
    }
}
