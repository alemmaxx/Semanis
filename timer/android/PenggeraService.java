package __PKG__;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.Vibrator;

import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

/** Bunyikan loceng ketika app ditutup atau skrin dikunci, sampai pengguna tekan. Berhenti sendiri selepas 3 minit. */
public class PenggeraService extends Service {
    private final Handler jam = new Handler(Looper.getMainLooper());
    private MediaPlayer main;

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent i, int f, int no) {
        if (i == null || "tutup".equals(i.getAction())) { ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE); stopSelf(); return START_NOT_STICKY; }
        NotificationManager m = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel s = new NotificationChannel("timer-siap", "Timer siap", NotificationManager.IMPORTANCE_HIGH);
            s.setSound(null, null); // bunyi dimainkan di bawah
            s.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            m.createNotificationChannel(s);
        }
        int b = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent buka = PendingIntent.getActivity(this, 91, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), b);
        PendingIntent tutup = PendingIntent.getService(this, 93, new Intent(this, PenggeraService.class).setAction("tutup"), b);
        Notification n = new NotificationCompat.Builder(this, "timer-siap")
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(i.getStringExtra("tajuk"))
            .setContentText("Tekan untuk buka")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(buka)
            .setDeleteIntent(tutup)
            .addAction(0, "Tutup loceng", tutup)
            .build();
        ServiceCompat.startForeground(this, 100 + i.getIntExtra("id", 0), n, Build.VERSION.SDK_INT >= 29 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK : 0);
        diam();
        try {
            main = PenggeraPlugin.mainkan(this, i.getStringExtra("bunyi"), true);
            main.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
        } catch (Exception ignored) {}
        if (i.getBooleanExtra("getar", true)) PenggeraPlugin.getarkan(this, true);
        jam.removeCallbacksAndMessages(null);
        jam.postDelayed(this::stopSelf, 180000);
        return START_NOT_STICKY;
    }

    private void diam() {
        if (main != null) { try { main.stop(); } catch (Exception ignored) {} main.release(); main = null; }
        Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null) v.cancel();
    }

    @Override
    public void onDestroy() {
        jam.removeCallbacksAndMessages(null);
        diam();
        PenggeraPlugin.pulang(this);
        super.onDestroy();
    }
}
