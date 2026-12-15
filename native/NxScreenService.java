package __APP_ID__;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.hardware.display.*;
import android.media.*;
import android.media.projection.*;
import android.os.*;
import android.util.*;
import android.view.WindowManager;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;

/** Tangkap layar (MediaProjection), kirim frame JPEG ke WebView. */
public class NxScreenService extends Service {
    private MediaProjection mp; private VirtualDisplay vd; private ImageReader ir; private HandlerThread th; private long last;
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int flags, int startId) {
        if (i == null || mp != null) return START_NOT_STICKY;
        if (Build.VERSION.SDK_INT >= 26) ((NotificationManager) getSystemService(NOTIFICATION_SERVICE))
                .createNotificationChannel(new NotificationChannel("nxscreen", "Berbagi layar", NotificationManager.IMPORTANCE_LOW));
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "nxscreen") : new Notification.Builder(this);
        Notification n = b.setSmallIcon(R.drawable.ic_stat_nx).setContentTitle("Layar sedang dibagikan").build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(77, n, 32 /* mediaProjection */); else startForeground(77, n);
        try {
            mp = ((MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE)).getMediaProjection(i.getIntExtra("code", 0), (Intent) i.getParcelableExtra("data"));
            th = new HandlerThread("nxscreen"); th.start(); Handler h = new Handler(th.getLooper());
            mp.registerCallback(new MediaProjection.Callback() { @Override public void onStop() { stopSelf(); } }, h);
            DisplayMetrics m = new DisplayMetrics();
            ((WindowManager) getSystemService(WINDOW_SERVICE)).getDefaultDisplay().getRealMetrics(m);
            final int w = 480, ht = (m.heightPixels * w / m.widthPixels) / 2 * 2;
            ir = ImageReader.newInstance(w, ht, PixelFormat.RGBA_8888, 2);
            ir.setOnImageAvailableListener(r -> {
                try (Image im = r.acquireLatestImage()) {
                    if (im == null || SystemClock.elapsedRealtime() - last < 150) return;
                    last = SystemClock.elapsedRealtime();
                    Image.Plane p = im.getPlanes()[0];
                    ByteBuffer buf = p.getBuffer();
                    Bitmap bm = Bitmap.createBitmap(p.getRowStride() / p.getPixelStride(), ht, Bitmap.Config.ARGB_8888);
                    bm.copyPixelsFromBuffer(buf);
                    Bitmap c = Bitmap.createBitmap(bm, 0, 0, w, ht);
                    ByteArrayOutputStream o = new ByteArrayOutputStream();
                    c.compress(Bitmap.CompressFormat.JPEG, 55, o);
                    NxBridgePlugin.screen("screenFrame", Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP));
                } catch (Exception e) { /* lewati frame */ }
            }, h);
            vd = mp.createVirtualDisplay("nx", w, ht, m.densityDpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, ir.getSurface(), null, h);
        } catch (Exception e) { stopSelf(); }
        return START_NOT_STICKY;
    }
    @Override public void onDestroy() {
        if (vd != null) vd.release(); if (ir != null) ir.close(); if (mp != null) mp.stop(); if (th != null) th.quitSafely();
        NxBridgePlugin.screen("screenEnd", "");
        super.onDestroy();
    }
}
