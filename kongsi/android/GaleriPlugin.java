package __PKG__;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.util.Size;

import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Senarai album dan gambar dalam telefon, serta kamera. Gambar tidak dihantar ke mana-mana. */
@CapacitorPlugin(
    name = "Galeri",
    permissions = {
        @Permission(alias = "g34", strings = { "android.permission.READ_MEDIA_IMAGES", "android.permission.READ_MEDIA_VISUAL_USER_SELECTED" }),
        @Permission(alias = "g33", strings = { "android.permission.READ_MEDIA_IMAGES" }),
        @Permission(alias = "lama", strings = { Manifest.permission.READ_EXTERNAL_STORAGE })
    }
)
public class GaleriPlugin extends Plugin {
    private static final Uri SEMUA = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
    private static final String SUSUN = MediaStore.Images.Media.DATE_ADDED + " DESC, " + MediaStore.Images.Media._ID + " DESC";
    private final ExecutorService kerja = Executors.newFixedThreadPool(3);
    private File foto;

    private boolean ada(String p) {
        return ContextCompat.checkSelfPermission(getContext(), p) == PackageManager.PERMISSION_GRANTED;
    }

    private JSObject status() {
        String s = "tiada";
        if (Build.VERSION.SDK_INT >= 33) {
            if (ada("android.permission.READ_MEDIA_IMAGES")) s = "penuh";
            else if (Build.VERSION.SDK_INT >= 34 && ada("android.permission.READ_MEDIA_VISUAL_USER_SELECTED")) s = "sebahagian";
        } else if (ada(Manifest.permission.READ_EXTERNAL_STORAGE)) s = "penuh";
        JSObject o = new JSObject();
        o.put("izin", s);
        return o;
    }

    @PluginMethod
    public void izin(PluginCall call) { call.resolve(status()); }

    @PluginMethod
    public void minta(PluginCall call) {
        requestPermissionForAlias(Build.VERSION.SDK_INT >= 34 ? "g34" : Build.VERSION.SDK_INT == 33 ? "g33" : "lama", call, "izinSiap");
    }

    @PermissionCallback
    private void izinSiap(PluginCall call) { call.resolve(status()); }

    @PluginMethod
    public void tetapan(PluginCall call) {
        getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getContext().getPackageName(), null)));
        call.resolve();
    }

    @PluginMethod
    public void album(final PluginCall call) {
        kerja.execute(() -> {
            Map<String, JSObject> m = new LinkedHashMap<>();
            int n = 0;
            String kulit = "";
            String[] k = { MediaStore.Images.Media._ID, MediaStore.Images.Media.BUCKET_ID, MediaStore.Images.Media.BUCKET_DISPLAY_NAME };
            try (Cursor c = getContext().getContentResolver().query(SEMUA, k, null, null, SUSUN)) {
                while (c != null && c.moveToNext()) {
                    String id = String.valueOf(c.getLong(0)), b = c.getString(1), nama = c.getString(2);
                    if (n++ == 0) kulit = id;
                    if (b == null) continue;
                    JSObject o = m.get(b);
                    if (o == null) {
                        o = new JSObject();
                        o.put("id", b);
                        o.put("nama", nama == null ? "Lain-lain" : nama);
                        o.put("kulit", id);
                        o.put("n", 0);
                        m.put(b, o);
                    }
                    o.put("n", o.getInteger("n", 0) + 1);
                }
                JSArray a = new JSArray();
                for (JSObject o : m.values()) a.put(o);
                JSObject r = new JSObject();
                r.put("n", n);
                r.put("kulit", kulit);
                r.put("album", a);
                call.resolve(r);
            } catch (Throwable e) { call.reject("Gagal: " + e.getMessage()); }
        });
    }

    @PluginMethod
    public void senarai(final PluginCall call) {
        final String b = call.getString("album", "");
        final int dari = call.getInt("dari", 0), had = call.getInt("had", 120);
        kerja.execute(() -> {
            boolean semua = b == null || b.isEmpty();
            try (Cursor c = getContext().getContentResolver().query(SEMUA, new String[] { MediaStore.Images.Media._ID },
                    semua ? null : MediaStore.Images.Media.BUCKET_ID + "=?", semua ? null : new String[] { b }, SUSUN)) {
                JSArray a = new JSArray();
                if (c != null) for (int i = 0; i < had && c.moveToPosition(dari + i); i++) a.put(String.valueOf(c.getLong(0)));
                JSObject r = new JSObject();
                r.put("id", a);
                call.resolve(r);
            } catch (Throwable e) { call.reject("Gagal: " + e.getMessage()); }
        });
    }

    @PluginMethod
    public void kecil(final PluginCall call) {
        final long id = nombor(call);
        kerja.execute(() -> {
            try {
                ContentResolver cr = getContext().getContentResolver();
                Bitmap b = Build.VERSION.SDK_INT >= 29
                    ? cr.loadThumbnail(ContentUris.withAppendedId(SEMUA, id), new Size(280, 280), null)
                    : MediaStore.Images.Thumbnails.getThumbnail(cr, id, MediaStore.Images.Thumbnails.MINI_KIND, null);
                if (b == null) { call.reject("Tiada"); return; }
                hantar(call, b, false, 78);
            } catch (Throwable e) { call.reject("Gagal: " + e.getMessage()); }
        });
    }

    @PluginMethod
    public void penuh(final PluginCall call) {
        final Uri u = ContentUris.withAppendedId(SEMUA, nombor(call));
        kerja.execute(() -> buka(call, u));
    }

    @PluginMethod
    public void kamera(PluginCall call) {
        try {
            File d = new File(getContext().getCacheDir(), "kamera");
            d.mkdirs();
            foto = new File(d, "foto.jpg");
            if (foto.exists()) foto.delete();
            Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", foto);
            Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u);
            i.setClipData(ClipData.newRawUri("", u));
            i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(call, i, "fotoSiap");
        } catch (Throwable e) { call.reject("Kamera tak dapat dibuka"); }
    }

    @ActivityCallback
    private void fotoSiap(final PluginCall call, ActivityResult r) {
        if (call == null) return;
        if (r.getResultCode() != Activity.RESULT_OK || foto == null || foto.length() == 0) { call.resolve(new JSObject()); return; }
        final Uri u = Uri.fromFile(foto);
        kerja.execute(() -> buka(call, u));
    }

    private static long nombor(PluginCall call) {
        try { return Long.parseLong(call.getString("id", "0")); } catch (Exception e) { return 0; }
    }

    private void buka(PluginCall call, Uri u) {
        ContentResolver cr = getContext().getContentResolver();
        try {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            try (InputStream s = cr.openInputStream(u)) { BitmapFactory.decodeStream(s, null, o); }
            int besar = Math.max(o.outWidth, o.outHeight), had = 2400;
            if (besar <= 0) { call.reject("Gambar tak dapat dibuka"); return; }
            o.inJustDecodeBounds = false;
            o.inSampleSize = 1;
            while (besar / (o.inSampleSize * 2) >= had) o.inSampleSize *= 2;
            Bitmap b;
            try (InputStream s = cr.openInputStream(u)) { b = BitmapFactory.decodeStream(s, null, o); }
            if (b == null) { call.reject("Gambar tak dapat dibuka"); return; }
            int pusing = 0;
            if (Build.VERSION.SDK_INT >= 24) {
                try (InputStream s = cr.openInputStream(u)) {
                    int e = new ExifInterface(s).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                    pusing = e == ExifInterface.ORIENTATION_ROTATE_90 ? 90 : e == ExifInterface.ORIENTATION_ROTATE_180 ? 180 : e == ExifInterface.ORIENTATION_ROTATE_270 ? 270 : 0;
                } catch (Throwable ignored) {}
            }
            float k = Math.min(1f, had / (float) Math.max(b.getWidth(), b.getHeight()));
            if (k < 1f || pusing != 0) {
                Matrix m = new Matrix();
                m.postScale(k, k);
                m.postRotate(pusing);
                b = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
            }
            hantar(call, b, b.hasAlpha() && !"image/jpeg".equals(o.outMimeType), 93);
        } catch (Throwable e) { call.reject("Gagal: " + e.getMessage()); }
    }

    private static void hantar(PluginCall call, Bitmap b, boolean png, int mutu) {
        ByteArrayOutputStream s = new ByteArrayOutputStream();
        b.compress(png ? Bitmap.CompressFormat.PNG : Bitmap.CompressFormat.JPEG, mutu, s);
        JSObject r = new JSObject();
        r.put("jenis", png ? "image/png" : "image/jpeg");
        r.put("data", Base64.encodeToString(s.toByteArray(), Base64.NO_WRAP));
        call.resolve(r);
    }
}
