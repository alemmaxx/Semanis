package __PKG__;

import android.app.Activity;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Skrin penuh untuk paparan kaunter. */
@CapacitorPlugin(name = "Skrin")
public class SkrinPlugin extends Plugin {
    static volatile boolean penuh = false;

    static void tetapkan(Activity a, boolean on) {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(a.getWindow(), a.getWindow().getDecorView());
        if (on) {
            c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsetsCompat.Type.systemBars());
        } else {
            c.show(WindowInsetsCompat.Type.systemBars());
        }
    }

    @PluginMethod
    public void penuh(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        penuh = on;
        getActivity().runOnUiThread(() -> {
            tetapkan(getActivity(), on);
            call.resolve();
        });
    }
}
