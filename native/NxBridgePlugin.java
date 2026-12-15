package __APP_ID__;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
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
    public void notify(PluginCall call) {
        try {
            Context c = getContext();
            String title = call.getString("title", "ChatHub");
            String body = call.getString("body", "Pesan baru");
            String tag = call.getString("tag", title);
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
                    .setColor(0xFF4F6BFF);
            if (Build.VERSION.SDK_INT < 26) {
                b.setPriority(Notification.PRIORITY_HIGH);
                b.setDefaults(Notification.DEFAULT_ALL);
            }
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open != null) {
                open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                int imm = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
                b.setContentIntent(PendingIntent.getActivity(c, nid("w:", tag), open, PendingIntent.FLAG_UPDATE_CURRENT | imm));
            }
            nm.notify(nid("w:", tag), b.build());
            call.resolve();
        } catch (Exception e) {
            call.reject("gagal menampilkan notifikasi");
        }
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
