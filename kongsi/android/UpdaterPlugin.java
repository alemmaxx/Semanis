package __PKG__;

import android.content.Intent;
import android.net.Uri;

import androidx.core.content.FileProvider;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {
    // Hanya terima APK dari Release rasmi. Android juga semak kunci tandatangan yang sama.
    private static final String ASAL = "https://github.com/alemmaxx/Semanis/releases/download/__TAG__-v";

    @PluginMethod
    public void install(final PluginCall call) {
        final String url = call.getString("url", "");
        if (!url.startsWith(ASAL) || url.contains("..")) { call.reject("Pautan tidak sah"); return; }
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
                long perlu = c.getContentLengthLong(), dapat = 0;
                File f = new File(getContext().getCacheDir(), "update.apk");
                try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(f)) {
                    byte[] b = new byte[65536];
                    int n;
                    while ((n = in.read(b)) > 0) { out.write(b, 0, n); dapat += n; }
                }
                if (perlu > 0 && dapat != perlu) throw new Exception("Muat turun tak lengkap");
                Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(u, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getContext().startActivity(i);
                call.resolve();
            } catch (Exception e) {
                call.reject("Gagal update: " + e.getMessage());
            } finally {
                if (c != null) c.disconnect();
            }
        }).start();
    }
}
