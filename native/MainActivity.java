package __APP_ID__;

import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import com.getcapacitor.BridgeActivity;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NxBridgePlugin.class);
        super.onCreate(savedInstanceState);
        pegangShare(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        pegangShare(intent);
    }

    /** "Bagikan ke aplikasi" dari app lain: teks dan satu gambar (dikecilkan, maks 800px) diteruskan ke JS. */
    private void pegangShare(Intent it) {
        try {
            if (it == null || !Intent.ACTION_SEND.equals(it.getAction())) return;
            String type = it.getType();
            String text = it.getStringExtra(Intent.EXTRA_TEXT);
            String img = null;
            if (type != null && type.startsWith("image/")) {
                Uri u = it.getParcelableExtra(Intent.EXTRA_STREAM);
                if (u != null) img = kecil(u);
            }
            if (text == null && img == null) return;
            NxBridgePlugin.pendText = text;
            NxBridgePlugin.pendImg = img;
            try {
                getBridge().triggerWindowJSEvent("nxshare");
            } catch (Exception e) {
                // JS akan mengambilnya sendiri lewat takeShare()
            }
        } catch (Exception e) {
            // abaikan: share gagal dibaca
        }
    }

    private String kecil(Uri u) throws Exception {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        InputStream a = getContentResolver().openInputStream(u);
        if (a == null) return null;
        try {
            BitmapFactory.decodeStream(a, null, o);
        } finally {
            a.close();
        }
        int s = 1;
        while (Math.max(o.outWidth, o.outHeight) / (s * 2) >= 1600) s *= 2;
        BitmapFactory.Options p = new BitmapFactory.Options();
        p.inSampleSize = s;
        Bitmap b;
        InputStream c = getContentResolver().openInputStream(u);
        if (c == null) return null;
        try {
            b = BitmapFactory.decodeStream(c, null, p);
        } finally {
            c.close();
        }
        if (b == null) return null;
        int m = Math.max(b.getWidth(), b.getHeight());
        if (m > 800) {
            float f = 800f / m;
            Bitmap d = Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * f), Math.round(b.getHeight() * f), true);
            if (d != b) b.recycle();
            b = d;
        }
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.JPEG, 70, bo);
        b.recycle();
        return "data:image/jpeg;base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
    }
}
