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
def update(pkg,apk,izin):
    print('=====',pkg,'izin' if izin else 'tanpa izin');adb('uninstall',pkg);print(adb('install',apk).strip(),ver(pkg))
    adb('shell','appops','set',pkg,'REQUEST_INSTALL_PACKAGES','allow' if izin else 'default');adb('logcat','-c')
    adb('shell','monkey','-p',pkg,'-c','android.intent.category.LAUNCHER','1');time.sleep(14);gambar('mula');tekan('Update sekarang',40)
    for i in range(6):time.sleep(4);print(i,atas())
    gambar('lepas');print([a for a,_,_ in nod() if a][:14])
    if izin:
        tekan('^(Update|Install)$',10);time.sleep(12);gambar('siap');print('versi kini',ver(pkg))
    L=[l for l in adb('logcat','-d').splitlines() if re.search(r'Capacitor|AndroidRuntime|chromium|ActivityTaskManager: START|FileProvider|PackageInstaller|Background',l)];print('\n'.join(l[:260] for l in L[-30:]))
if 'galeri' in sys.argv:
    pkg='com.semanis.menu';adb('uninstall',pkg);adb('install','menu-baru.apk')
    for i in range(3):adb('push',f'g{i}.jpg',f'/sdcard/{["DCIM/Camera","Pictures/Screenshots","Download"][i]}/g{i}.jpg');adb('shell','am','broadcast','-a','android.intent.action.MEDIA_SCANNER_SCAN_FILE','-d',f'file:///sdcard/{["DCIM/Camera","Pictures/Screenshots","Download"][i]}/g{i}.jpg')
    adb('shell','monkey','-p',pkg,'-c','android.intent.category.LAUNCHER','1');time.sleep(8);tekan('Ubah menu');time.sleep(1);tekan('Waffle Coklat RM');time.sleep(1);tekan('Pilih gambar');time.sleep(3);gambar('izin');tekan('Allow all|^Allow$|Always allow',10);time.sleep(4);gambar('galeri')
    tekan('Tukar album|Terkini',8);time.sleep(3);gambar('album');print([a for a,_,_ in nod() if a][:20]);tekan('Screenshot',8);time.sleep(3);gambar('isi');tekan('^Gambar$',8);time.sleep(25);gambar('potong');tekan('Kongsi PNG',8);time.sleep(5);gambar('kongsi');print(atas())
else:
    for a in(('com.semanis.menu','menu-lama.apk',True),('com.semanis.menu','menu-lama.apk',False),('com.semanis.pos','pos-lama.apk',True)):update(*a)
