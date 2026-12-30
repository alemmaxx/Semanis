package __PKG__;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.common.moduleinstall.ModuleInstall;
import com.google.android.gms.common.moduleinstall.ModuleInstallRequest;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation;
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenter;
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions;

import java.io.ByteArrayOutputStream;

/** Buang latar gambar dalam telefon guna Google ML Kit. Model dimuat turun sekali oleh Google Play. */
@CapacitorPlugin(name = "Latar")
public class LatarPlugin extends Plugin {
    private SubjectSegmenter alat;

    private synchronized SubjectSegmenter alat() {
        if (alat == null) alat = SubjectSegmentation.getClient(new SubjectSegmenterOptions.Builder().enableForegroundBitmap().build());
        return alat;
    }

    @Override
    public void load() {
        try {
            ModuleInstall.getClient(getContext()).installModules(ModuleInstallRequest.newBuilder().addApi(alat()).build());
        } catch (Throwable ignored) {}
    }

    @PluginMethod
    public void buang(final PluginCall call) {
        final String data = call.getString("data", "");
        new Thread(() -> {
            try {
                byte[] b = Base64.decode(data, Base64.DEFAULT);
                Bitmap g = BitmapFactory.decodeByteArray(b, 0, b.length);
                if (g == null) { call.reject("Gambar tak dapat dibaca"); return; }
                alat().process(InputImage.fromBitmap(g, 0))
                    .addOnSuccessListener(r -> new Thread(() -> {
                        try {
                            Bitmap f = r.getForegroundBitmap();
                            if (f == null) { call.reject("Tiada objek"); return; }
                            ByteArrayOutputStream o = new ByteArrayOutputStream();
                            f.compress(Bitmap.CompressFormat.PNG, 100, o);
                            JSObject j = new JSObject();
                            j.put("data", Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP));
                            call.resolve(j);
                        } catch (Throwable e) { call.reject("Gagal: " + e.getMessage()); }
                    }).start())
                    .addOnFailureListener(e -> call.reject("Belum sedia: " + e.getMessage()));
            } catch (Throwable e) { call.reject("Gagal: " + e.getMessage()); }
        }).start();
    }
}
