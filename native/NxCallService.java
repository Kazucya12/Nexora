package __APP_ID__;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** Menjaga panggilan suara/video tetap hidup saat aplikasi dipindah ke latar belakang (mikrofon/kamera tidak diputus Android). */
public class NxCallService extends Service {
    static final int ID = 7790;
    static final String CH = "nx_callsvc";
    private PowerManager.WakeLock wl;

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        String title = i != null ? i.getStringExtra("title") : null;
        if (title == null || title.isEmpty()) title = "Panggilan berlangsung";
        boolean video = i != null && i.getBooleanExtra("video", false);
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new NotificationChannel(CH, "Panggilan berlangsung", NotificationManager.IMPORTANCE_LOW));
            }
            Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
            b.setSmallIcon(R.drawable.ic_stat_nx)
                    .setContentTitle(title)
                    .setContentText("Ketuk untuk kembali ke panggilan")
                    .setCategory(Notification.CATEGORY_CALL)
                    .setOngoing(true);
            if (open != null) {
                int imm = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
                b.setContentIntent(PendingIntent.getActivity(this, ID, open, PendingIntent.FLAG_UPDATE_CURRENT | imm));
            }
            Notification n = b.build();
            if (Build.VERSION.SDK_INT >= 29) {
                int type = ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
                if (video) type |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
                startForeground(ID, n, type);
            } else {
                startForeground(ID, n);
            }
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null && wl == null) {
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "nexora:call");
                wl.acquire(4 * 60 * 60 * 1000L);
            }
        } catch (Exception e) {
            stopSelf();
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        try {
            if (wl != null && wl.isHeld()) wl.release();
        } catch (Exception e) {
            // abaikan
        }
        wl = null;
        try {
            stopForeground(true);
        } catch (Exception e) {
            // abaikan
        }
        super.onDestroy();
    }
}
