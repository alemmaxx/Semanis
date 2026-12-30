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

def mula(pkg,apk,izin):
    print('=====',pkg,izin,flush=True);adb('uninstall',pkg);print(adb('install',apk).strip()[-8:],ver(pkg));adb('shell','appops','set',pkg,'REQUEST_INSTALL_PACKAGES','allow' if izin else 'default');buka(pkg)
def buka(pkg):adb('shell','monkey','-p',pkg,'-c','android.intent.category.LAUNCHER','1');time.sleep(5)
def teks():return [a for a,_,_ in nod() if a][-12:]
def habis(pkg):
    q=tekan('^(Update|Install)$',60);gambar('pemasang');print(atas());time.sleep(14);print('>>> VERSI KINI',pkg,ver(pkg),flush=True);tekan('^Done$',6);adb('shell','input','keyevent','3')
adb('shell','settings','put','global','window_animation_scale','0')
P,M='com.semanis.pos','com.semanis.menu'
mula(P,'pos.apk',True);gambar('pos-popup');tekan('Update sekarang',40);habis(P)
mula(M,'menu.apk',True);cari('Update sekarang',40);adb('shell','svc','wifi','disable');adb('shell','svc','data','disable');time.sleep(3);tekan('Update sekarang');cari('terputus',90);gambar('terputus');print('putus:',teks(),atas())
adb('shell','svc','wifi','enable');adb('shell','svc','data','enable');time.sleep(12);tekan('Cuba lagi');habis(M)
mula(M,'menu.apk',False);tekan('Update sekarang',40);cari('Buka tetapan',15);gambar('izin');tekan('Buka tetapan');time.sleep(4);gambar('tetapan');print(atas(),teks());tekan('Allow from this source',10);time.sleep(3);adb('shell','input','keyevent','4');time.sleep(4);print(atas())
if 'semanis' not in str(atas()):buka(M)
gambar('balik');print(teks());habis(M)
print('AKHIR')
