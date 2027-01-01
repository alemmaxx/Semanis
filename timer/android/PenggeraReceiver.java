package __PKG__;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

/** Masa tamat ketika app tidak dipapar: keluarkan notis berbunyi. Tekan notis untuk buka timer. */
public class PenggeraReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (PenggeraPlugin.depan && i.getAction() == null) return; // app terbuka, app sendiri yang berbunyi
        try {
            ContextCompat.startForegroundService(c, new Intent(c, PenggeraService.class).putExtras(i));
            return;
        } catch (Exception ignored) {} // tak dibenarkan telefon: guna notis berbunyi
        int id = i.getIntExtra("id", 0);
        String bunyi = i.getStringExtra("bunyi"), saluran = "timer-" + bunyi;
        if ("senyap".equals(i.getAction())) { PenggeraPlugin.pulang(c); return; } // notis ditutup
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel s = new NotificationChannel(saluran, "Timer siap (" + bunyi + ")", NotificationManager.IMPORTANCE_HIGH);
            s.setSound(PenggeraPlugin.fail(c, bunyi), PenggeraPlugin.JENIS);
            s.enableVibration(true);
            s.setVibrationPattern(new long[] { 0, 500, 300, 500 });
            s.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            m.createNotificationChannel(s);
        }
        PendingIntent buka = PendingIntent.getActivity(c, 91, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new NotificationCompat.Builder(c, saluran)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(i.getStringExtra("tajuk"))
            .setContentText("Tekan untuk buka")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setSound(PenggeraPlugin.fail(c, bunyi), android.media.AudioManager.STREAM_ALARM)
            .setVibrate(new long[] { 0, 500, 300, 500 })
            .setContentIntent(buka)
            .setDeleteIntent(PendingIntent.getBroadcast(c, 92, new Intent(c, PenggeraReceiver.class).setAction("senyap"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .setAutoCancel(true)
            .setTimeoutAfter(180000)
            .build();
        n.flags |= Notification.FLAG_INSISTENT; // ulang sampai ditekan
        PenggeraPlugin.kuat(c);
        m.notify(100 + id, n);
    }
}
