import subprocess as sp,re,time,sys,os,xml.etree.ElementTree as ET
os.makedirs('hasil',exist_ok=True);n=[0]
def adb(*a,t=90):
    r=sp.run(['adb',*a],capture_output=True,timeout=t);return r.stdout.decode('utf8','replace')+r.stderr.decode('utf8','replace')
def gambar(s):
    n[0]+=1;open(f'hasil/{n[0]:02d}-{s}.png','wb').write(sp.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
def nod():
    adb('shell','uiautomator','dump','/sdcard/u.xml');x=adb('shell','cat','/sdcard/u.xml')
    try:return [(e.get('text') or e.get('content-desc') or '',e.get('bounds'),e.get('package')) for e in ET.fromstring(x[x.index('<?xml'):]).iter('node')]
    except Exception:return []
def cari(p,had=30):
    t=time.time()
    while time.time()-t<had:
        for a,b,_ in nod():
            if re.search(p,a,re.I):
                x=list(map(int,re.findall(r'\d+',b)));return (x[0]+x[2])//2,(x[1]+x[3])//2
        time.sleep(1.5)
def tekan(p,had=30):
    q=cari(p,had);print('tekan',p,q,flush=True)
    if q:adb('shell','input','tap',*map(str,q))
    return q
atas=lambda:re.findall(r'(?:mResumedActivity|topResumedActivity|ResumedActivity)[:=].*',adb('shell','dumpsys','activity','activities'))[:1]
def ver(p):return re.findall(r'versionName=\S+',adb('shell','dumpsys','package',p))[:1]


T='com.semanis.timer'
adb('shell','settings','put','global','hide_error_dialogs','1');time.sleep(40)
for i in range(3):
    if not tekan('^Wait$',4):break
adb('uninstall',T);print(adb('install','timer.apk').strip()[-8:],ver(T),flush=True)
print('izin',sorted(set(re.findall(r'android.permission.\w+',adb('shell','dumpsys','package',T)))))
def buka():adb('shell','monkey','-p',T,'-c','android.intent.category.LAUNCHER','1');time.sleep(5)
def teks():return [a for a,_,_ in nod() if a]
def bunyi():
    d=adb('shell','dumpsys','audio');return [l.strip()[:200] for l in d.splitlines() if 'USAGE_ALARM' in l and 'state:started' in l][-2:]
def kuat():
    d=adb('shell','dumpsys','audio');m=re.search(r'- STREAM_ALARM:(.*?)- STREAM_',d,re.S);return ' '.join(re.findall(r'(?:Max|streamVolume|Current)\S* ?[^\n]{0,60}',m.group(1)))[:150] if m else '?'
def notis():
    d=adb('shell','dumpsys','notification').split('mArchive')[0];return bool(re.search(r'NotificationRecord\([^\n]*pkg='+T,d))
buka();tekan('Set masa');time.sleep(1)
for _ in range(3):tekan('Kurang minit',6)
for _ in range(25):
    q=q if _ else cari('Tambah saat',8)
    if q:adb('shell','input','tap',*map(str,q))
tekan('Simpan');time.sleep(1);print(teks()[:6],'kelantangan asal',kuat())
tekan('Tekan untuk mula');time.sleep(3);print('dialog izin:',teks()[:4]);tekan('^Allow$',8)
for i in range(40):
    b=bunyi()
    if b:break
    time.sleep(1.5)
print('>>> APP TERBUKA bunyi:',bool(b),b,'| kuat',kuat(),teks()[:3],flush=True);tekan('untuk tutup',8);time.sleep(2);print('senyap lepas tekan:',not bunyi(),'| kuat',kuat(),teks()[:3])
for cara,k in(('APP DITUTUP','3'),('SKRIN DIKUNCI','26')):
    tekan('Tekan untuk mula',8);time.sleep(1);print('dijadual:',T in adb('shell','dumpsys','alarm'));adb('shell','input','keyevent',k)
    for i in range(40):
        if notis():break
        time.sleep(1.5)
    time.sleep(1);print('>>>',cara,'notis:',notis(),'bunyi:',bool(bunyi()),bunyi(),'| kuat',kuat(),flush=True)
    time.sleep(8);print('masih ulang lepas 8 saat:',bool(bunyi()))
    if k=='26':adb('shell','input','keyevent','224');adb('shell','wm','dismiss-keyguard');time.sleep(2)
    buka();print('buka semula:',teks()[:3],'notis hilang:',not notis(),'bunyi app:',bool(bunyi()));tekan('untuk tutup',8);time.sleep(1);print('senyap:',not bunyi(),'| kuat',kuat())
L=[l[:220] for l in adb('logcat','-d').splitlines() if re.search(r'FATAL EXCEPTION|semanis.timer.*(Exception|Error)',l)];print('ranap:',L[:5]);print('AKHIR')
