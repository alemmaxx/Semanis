package __PKG__;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/** Update terus dalam app. Kalau internet terputus, muat turun disambung semula. */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {
    // Hanya terima APK dari Release rasmi. Android juga semak kunci tandatangan yang sama.
    private static final String REPO = "https://github.com/alemmaxx/Semanis/releases/download/";
    private static final String ASAL = REPO + "__TAG__-v";
    private volatile boolean sibuk = false;

    private static HttpURLConnection buka(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setRequestProperty("Accept-Encoding", "identity");
        return c;
    }

    /** Nombor versi terkini, dari fail kecil dalam Release "versi". */
    @PluginMethod
    public void terkini(final PluginCall call) {
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = buka(REPO + "versi/__TAG__.txt");
                c.setUseCaches(false);
                if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
                String s = new BufferedReader(new InputStreamReader(c.getInputStream())).readLine();
                JSObject o = new JSObject();
                o.put("v", Integer.parseInt(s.trim()));
                call.resolve(o);
            } catch (Exception e) {
                call.reject("Tak dapat semak: " + e.getMessage());
            } finally {
                if (c != null) c.disconnect();
            }
        }).start();
    }

    /** Adakah telefon benarkan app ini pasang update? */
    @PluginMethod
    public void boleh(PluginCall call) {
        JSObject o = new JSObject();
        o.put("ok", Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls());
        call.resolve(o);
    }

    @PluginMethod
    public void tetapan(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName())));
        } catch (Exception e) {
            getActivity().startActivity(new Intent(Settings.ACTION_SECURITY_SETTINGS));
        }
        call.resolve();
    }

    @PluginMethod
    public void install(final PluginCall call) {
        final String url = call.getString("url", "");
        if (!url.startsWith(ASAL) || url.contains("..")) { call.reject("Pautan tidak sah"); return; }
        if (sibuk) { call.reject("Sedang muat turun"); return; }
        sibuk = true;
        new Thread(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), "update");
                dir.mkdirs();
                String nama = url.substring(REPO.length()).replaceAll("[^A-Za-z0-9.-]", "_");
                File siap = new File(dir, nama), separuh = new File(dir, nama + ".part");
                File[] lama = dir.listFiles();
                if (lama != null) for (File f : lama) if (!f.equals(siap) && !f.equals(separuh)) f.delete();
                Exception salah = null;
                for (int i = 0; i < 6 && !siap.exists(); i++) {
                    if (i > 0) Thread.sleep(1500L * i);
                    try { muat(url, separuh, siap); } catch (Exception e) { salah = e; }
                }
                if (!siap.exists()) throw salah != null ? salah : new Exception("Terputus");
                Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", siap);
                final Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(u, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().runOnUiThread(() -> {
                    try { getContext().startActivity(i); call.resolve(); } catch (Exception e) { call.reject("Tak dapat buka pemasang: " + e.getMessage()); }
                });
            } catch (Exception e) {
                call.reject("Gagal muat turun: " + e.getMessage());
            } finally {
                sibuk = false;
            }
        }).start();
    }

    private void muat(String url, File separuh, File siap) throws Exception {
        long ada = separuh.exists() ? separuh.length() : 0;
        HttpURLConnection c = buka(url);
        try {
            if (ada > 0) c.setRequestProperty("Range", "bytes=" + ada + "-");
            int kod = c.getResponseCode();
            if (kod == 416) { separuh.delete(); throw new Exception("Mula semula"); }
            if (kod != 200 && kod != 206) throw new Exception("HTTP " + kod);
            if (kod == 200) ada = 0;
            long baki = c.getContentLengthLong(), semua = baki > 0 ? ada + baki : -1, dapat = ada;
            int lepas = -1;
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(separuh, ada > 0)) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) {
                    out.write(b, 0, n);
                    dapat += n;
                    int p = semua > 0 ? (int) (dapat * 100 / semua) : 0;
                    if (p != lepas) {
                        lepas = p;
                        JSObject o = new JSObject();
                        o.put("p", p);
                        notifyListeners("muat", o);
                    }
                }
            }
            if (semua > 0 && dapat != semua) throw new Exception("Terputus");
            if (!separuh.renameTo(siap)) throw new Exception("Ruang telefon penuh?");
        } finally {
            c.disconnect();
        }
    }
}
