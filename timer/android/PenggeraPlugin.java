package __PKG__;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;

import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Penggera timer: berbunyi ikut kelantangan penggera telefon, walaupun app ditutup atau skrin dikunci. */
@CapacitorPlugin(name = "Penggera", permissions = { @Permission(alias = "notis", strings = { "android.permission.POST_NOTIFICATIONS" }) })
public class PenggeraPlugin extends Plugin {
    static volatile boolean depan = false;
    private MediaPlayer main;

    static final AudioAttributes JENIS = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();

    static Uri fail(Context c, String nama) {
        String n = "bip".equals(nama) || "siren".equals(nama) ? nama : "loceng";
        return Uri.parse("android.resource://" + c.getPackageName() + "/" + c.getResources().getIdentifier(n, "raw", c.getPackageName()));
    }

    private static PendingIntent niat(Context c, int id, String tajuk, String bunyi, boolean getar) {
        Intent i = new Intent(c, PenggeraReceiver.class).putExtra("id", id).putExtra("tajuk", tajuk).putExtra("bunyi", bunyi).putExtra("getar", getar);
        return PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Mainkan bunyi pada kelantangan penggera yang penuh. */
    static MediaPlayer mainkan(Context c, String nama, boolean ulang) throws Exception {
        MediaPlayer p = new MediaPlayer();
        try {
            p.setAudioAttributes(JENIS);
            p.setDataSource(c, fail(c, nama));
            p.setLooping(ulang);
            p.prepare();
            kuat(c);
            p.start();
            return p;
        } catch (Exception e) { p.release(); throw e; }
    }

    static void getarkan(Context c, boolean ulang) {
        Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null) return;
        long[] r = { 0, 500, 300 };
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(r, ulang ? 0 : -1), JENIS);
        else v.vibrate(r, ulang ? 0 : -1, JENIS);
    }

    /** Naikkan kelantangan penggera ke paling tinggi; kelantangan asal disimpan untuk dipulangkan. */
    static void kuat(Context c) {
        try {
            AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            SharedPreferences s = c.getSharedPreferences("penggera", Context.MODE_PRIVATE);
            int kini = a.getStreamVolume(AudioManager.STREAM_ALARM), had = a.getStreamMaxVolume(AudioManager.STREAM_ALARM);
            if (kini >= had) return;
            if (!s.contains("asal")) s.edit().putInt("asal", kini).commit();
            a.setStreamVolume(AudioManager.STREAM_ALARM, had, 0);
        } catch (Exception ignored) {}
    }

    static void pulang(Context c) {
        try {
            SharedPreferences s = c.getSharedPreferences("penggera", Context.MODE_PRIVATE);
            if (!s.contains("asal")) return;
            ((AudioManager) c.getSystemService(Context.AUDIO_SERVICE)).setStreamVolume(AudioManager.STREAM_ALARM, s.getInt("asal", 5), 0);
            s.edit().remove("asal").commit();
        } catch (Exception ignored) {}
    }

    @Override
    protected void handleOnResume() { depan = true; }

    @Override
    protected void handleOnPause() { depan = false; }

    @Override
    protected void handleOnDestroy() { depan = false; padam(); }

    @PluginMethod
    public void minta(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notis") != PermissionState.GRANTED) requestPermissionForAlias("notis", call, "dahMinta");
        else call.resolve();
    }

    @PermissionCallback
    private void dahMinta(PluginCall call) { call.resolve(); }

    @PluginMethod
    public void set(PluginCall call) {
        Context c = getContext();
        int id = call.getInt("id", 0);
        long at = call.getData().optLong("at", 0);
        if (at <= 0) { call.reject("Masa tidak sah"); return; }
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = niat(c, id, call.getString("tajuk", "Timer siap"), call.getString("bunyi", "loceng"), Boolean.TRUE.equals(call.getBoolean("getar", true)));
        try {
            PendingIntent app = PendingIntent.getActivity(c, 90, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
            a.setAlarmClock(new AlarmManager.AlarmClockInfo(at, app), p);
        } catch (SecurityException e) {
            a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        }
        call.resolve();
    }

    @PluginMethod
    public void batal(PluginCall call) {
        Context c = getContext();
        int id = call.getInt("id", 0);
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(niat(c, id, "", "", false));
        c.stopService(new Intent(c, PenggeraService.class));
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(100 + id);
        if (main == null) pulang(getContext());
        call.resolve();
    }

    @PluginMethod
    public void bunyi(PluginCall call) {
        boolean ulang = Boolean.TRUE.equals(call.getBoolean("ulang", true));
        synchronized (this) {
            padam();
            try { main = mainkan(getContext(), call.getString("nama", "loceng"), ulang); }
            catch (Exception e) { padam(); call.reject("Bunyi gagal: " + e.getMessage()); return; }
            if (Boolean.TRUE.equals(call.getBoolean("getar", true))) getarkan(getContext(), ulang);
        }
        call.resolve();
    }

    @PluginMethod
    public void senyap(PluginCall call) { padam(); call.resolve(); }

    private synchronized void padam() {
        pulang(getContext());
        if (main != null) { try { main.stop(); } catch (Exception ignored) {} main.release(); main = null; }
        Vibrator v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null) v.cancel();
    }
}
