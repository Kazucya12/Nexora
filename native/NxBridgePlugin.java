package __APP_ID__;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Map;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Jembatan JS -> Android: nyalakan/matikan layanan latar belakang selama panggilan. */
@CapacitorPlugin(name = "NxBridge")
public class NxBridgePlugin extends Plugin {
    /** Kiriman dari app lain (diisi MainActivity, diambil JS lewat takeShare). */
    static volatile String pendText;
    static volatile String pendImg;

    private static NxBridgePlugin me;
    @Override public void load() { me = this; }
    static void screen(String ev, String data) {
        if (me != null) me.notifyListeners(ev, new JSObject().put("data", data));
    }
    @PluginMethod
    public void screenStart(PluginCall call) {
        android.media.projection.MediaProjectionManager m = (android.media.projection.MediaProjectionManager) getContext().getSystemService(android.content.Context.MEDIA_PROJECTION_SERVICE);
        startActivityForResult(call, m.createScreenCaptureIntent(), "onScreen");
    }
    @com.getcapacitor.annotation.ActivityCallback
    private void onScreen(PluginCall call, androidx.activity.result.ActivityResult r) {
        if (call == null) return;
        if (r.getResultCode() != android.app.Activity.RESULT_OK) { call.reject("batal"); return; }
        android.content.Intent i = new android.content.Intent(getContext(), NxScreenService.class).putExtra("code", r.getResultCode()).putExtra("data", r.getData());
        androidx.core.content.ContextCompat.startForegroundService(getContext(), i);
        call.resolve();
    }
    @PluginMethod
    public void screenStop(PluginCall call) {
        getContext().stopService(new android.content.Intent(getContext(), NxScreenService.class));
        call.resolve();
    }
    @PluginMethod
    public void e2eKey(PluginCall call) {
        getContext().getSharedPreferences("nxe2e", 0).edit().putString(call.getString("from", ""), call.getString("data", "")).apply();
        call.resolve();
    }

    /** Ganti ikon launcher: aktifkan satu activity-alias, matikan yang lain. */
    @PluginMethod
    public void setIcon(PluginCall call) {
        int id = call.getInt("id", 0);
        if (id < 0 || id > 9) { call.reject("ikon tidak ada"); return; }
        try {
            Context c = getContext();
            android.content.pm.PackageManager pm = c.getPackageManager();
            String p = c.getPackageName();
            pm.setComponentEnabledSetting(new android.content.ComponentName(p, p + ".Icon" + id), 1, 1);
            for (int i = 0; i <= 9; i++)
                if (i != id) pm.setComponentEnabledSetting(new android.content.ComponentName(p, p + ".Icon" + i), 2, 1);
            call.resolve();
        } catch (Exception e) {
            call.reject("gagal mengganti ikon");
        }
    }

    @PluginMethod
    public void takeShare(PluginCall call) {
        JSObject r = new JSObject();
        r.put("text", pendText == null ? "" : pendText);
        r.put("img", pendImg == null ? "" : pendImg);
        pendText = null;
        pendImg = null;
        call.resolve(r);
    }

    @PluginMethod
    public void startCall(PluginCall call) {
        try {
            Context c = getContext();
            Intent i = new Intent(c, NxCallService.class);
            i.putExtra("title", call.getString("title", "Panggilan berlangsung"));
            i.putExtra("video", Boolean.TRUE.equals(call.getBoolean("video", false)));
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("gagal memulai layanan");
        }
    }

    @PluginMethod
    public void stopCall(PluginCall call) {
        try {
            getContext().stopService(new Intent(getContext(), NxCallService.class));
        } catch (Exception e) {
            // abaikan
        }
        call.resolve();
    }

    // ---- Notifikasi lokal (tanpa Firebase): dipakai saat aplikasi masih hidup di latar belakang, dan tombol "Coba notifikasi" ----
    private static int nid(String prefix, String key) {
        int id = ((prefix + key).hashCode() & 0x7fffffff);
        return (id % 900000) + 1000; // rumus yang sama dengan NxMessagingService
    }

    @PluginMethod
    public void notifState(PluginCall call) {
        JSObject r = new JSObject();
        try {
            r.put("enabled", androidx.core.app.NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        } catch (Exception e) {
            r.put("enabled", false);
        }
        call.resolve(r);
    }

    @PluginMethod
    public void setAccent(PluginCall call) {
        try {
            getContext().getSharedPreferences("nx_theme", 0).edit()
                .putInt("ac", android.graphics.Color.parseColor(call.getString("color"))).apply();
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void notify(PluginCall call) {
        try {
            Context c = getContext();
            String title = call.getString("title", "ChatHub");
            String body = call.getString("body", "Pesan baru");
            String tag = call.getString("tag", title);
            String rt = call.getString("rt", ""), api = call.getString("api", "");
            boolean grp = Boolean.TRUE.equals(call.getBoolean("group", false));
            if (c.getSharedPreferences("nx_mute", Context.MODE_PRIVATE).getLong("m:" + title, 0) > System.currentTimeMillis()) {
                call.resolve(); // chat ini disenyapkan
                return;
            }
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (!androidx.core.app.NotificationManagerCompat.from(c).areNotificationsEnabled()) {
                call.reject("izin");
                return;
            }
            // kalau notifikasi dari server (FCM, lengkap dengan tombol Balas) untuk chat ini sudah tampil, jangan dobel
            if (Build.VERSION.SDK_INT >= 23 && !"ChatHub".equals(tag)) {
                int a = nid("c:", title), g = nid("g:", title);
                for (android.service.notification.StatusBarNotification sbn : nm.getActiveNotifications()) {
                    if (sbn.getId() == a || sbn.getId() == g) {
                        call.resolve();
                        return;
                    }
                }
            }
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel("nx_chat") == null) {
                NotificationChannel ch = new NotificationChannel("nx_chat", "Pesan", NotificationManager.IMPORTANCE_HIGH);
                ch.enableVibration(true);
                nm.createNotificationChannel(ch);
            }
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, "nx_chat") : new Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_stat_nx)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setStyle(new Notification.BigTextStyle().bigText(body))
                    .setAutoCancel(true)
                    .setShowWhen(true)
                    .setWhen(System.currentTimeMillis())
                    .setColor(getContext().getSharedPreferences("nx_theme", 0).getInt("ac", 0xFF12B5C2));
            if (Build.VERSION.SDK_INT < 26) {
                b.setPriority(Notification.PRIORITY_HIGH);
                b.setDefaults(Notification.DEFAULT_ALL);
            }
            int id = nid("w:", tag);
            int imm = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open != null) {
                open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                b.setContentIntent(PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_UPDATE_CURRENT | imm));
            }
            // Tombol: Balas + Tandai Sudah Dibaca (butuh token dari server), Senyapkan. Ditangani NxActionReceiver (kelas dicari lewat nama).
            String recv = c.getPackageName() + ".NxActionReceiver";
            if (rt.length() > 0 && api.startsWith("https://")) {
                Intent r = new Intent().setClassName(c, recv).setAction("nx.reply");
                r.putExtra("id", id).putExtra("rt", rt).putExtra("api", api).putExtra("from", title).putExtra("group", grp);
                int mut = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;
                PendingIntent rp = PendingIntent.getBroadcast(c, id, r, PendingIntent.FLAG_UPDATE_CURRENT | mut);
                android.app.RemoteInput ri = new android.app.RemoteInput.Builder("nx_reply").setLabel("Ketik balasan…").build();
                b.addAction(new Notification.Action.Builder(R.drawable.ic_stat_nx, "Balas", rp).addRemoteInput(ri).build());
                Intent rd = new Intent().setClassName(c, recv).setAction(grp ? "nx.dismiss" : "nx.read");
                rd.putExtra("id", id).putExtra("rt", rt).putExtra("api", api).putExtra("from", title);
                PendingIntent dp = PendingIntent.getBroadcast(c, id + 1, rd, PendingIntent.FLAG_UPDATE_CURRENT | imm);
                b.addAction(new Notification.Action.Builder(R.drawable.ic_stat_nx, "Tandai Sudah Dibaca", dp).build());
            }
            Intent mu = new Intent().setClassName(c, recv).setAction("nx.mute");
            mu.putExtra("id", id).putExtra("from", title);
            PendingIntent mp = PendingIntent.getBroadcast(c, id + 2, mu, PendingIntent.FLAG_UPDATE_CURRENT | imm);
            b.addAction(new Notification.Action.Builder(R.drawable.ic_stat_nx, "Senyapkan", mp).build());
            nm.notify(id, b.build());
            call.resolve();
        } catch (Exception e) {
            call.reject("gagal menampilkan notifikasi");
        }
    }

    /** Daftar chat yang sedang disenyapkan lewat tombol notifikasi: { judul: waktuSelesaiMs }. */
    @PluginMethod
    public void getMutes(PluginCall call) {
        JSObject r = new JSObject(), m = new JSObject();
        try {
            SharedPreferences sp = getContext().getSharedPreferences("nx_mute", Context.MODE_PRIVATE);
            long now = System.currentTimeMillis();
            for (Map.Entry<String, ?> e : sp.getAll().entrySet()) {
                if (e.getKey().startsWith("m:") && e.getValue() instanceof Long && (Long) e.getValue() > now) {
                    m.put(e.getKey().substring(2), (Long) e.getValue());
                }
            }
        } catch (Exception e) {
            // abaikan
        }
        r.put("mutes", m);
        call.resolve(r);
    }

    @PluginMethod
    public void clear(PluginCall call) {
        try {
            String tag = call.getString("tag", "");
            NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
            nm.cancel(nid("w:", tag));
        } catch (Exception e) {
            // abaikan
        }
        call.resolve();
    }
}
