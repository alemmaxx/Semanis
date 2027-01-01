package __PKG__;

import android.os.Bundle;
import android.view.WindowManager;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(UpdaterPlugin.class);
        registerPlugin(GaleriPlugin.class);
        registerPlugin(LatarPlugin.class);
        registerPlugin(SkrinPlugin.class);
        // PLUGIN_APP
        super.onCreate(savedInstanceState);
        if (getResources().getBoolean(R.bool.skrin_sentiasa_hidup)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    @Override
    public void onWindowFocusChanged(boolean ada) {
        super.onWindowFocusChanged(ada);
        if (ada && SkrinPlugin.penuh) SkrinPlugin.tetapkan(this, true);
    }
}
