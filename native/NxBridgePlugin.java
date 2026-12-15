package __APP_ID__;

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
}
