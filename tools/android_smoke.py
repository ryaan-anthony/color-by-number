"""On a running emulator with no internet: installs the app, colors part of a picture, saves it to the gallery,
closes the app completely, and checks that the coloring is still there."""
import os,re,subprocess,sys,time
import xml.etree.ElementTree as ET
P='com.ryaananthony.colorbynumber';os.makedirs('shots',exist_ok=True)
def adb(*a,text=True):return subprocess.run(['adb',*a],capture_output=True,text=text,timeout=120).stdout
def shot(n):open(f'shots/{n}.png','wb').write(adb('exec-out','screencap','-p',text=False))
def nodes():
    for _ in range(12):
        adb('shell','uiautomator','dump','/sdcard/u.xml');x=adb('exec-out','cat','/sdcard/u.xml')
        try:r=[((n.get('text')or n.get('content-desc')or'').strip(),list(map(int,re.findall(r'\d+',n.get('bounds'))))) for n in ET.fromstring(x[x.index('<?xml'):x.rindex('>')+1]).iter('node')]
        except Exception:r=[]
        if any(t for t,_ in r):return r
        time.sleep(3)
    return []
def pictures(): # small copies in the build log, for when the files can't be downloaded
    import base64,io,glob
    from PIL import Image
    for f in sorted(glob.glob('shots/*.png')):
        im=Image.open(f).convert('RGB');im.thumbnail((300,660));b=io.BytesIO();im.save(b,'JPEG',quality=60);print(f'PICTURE {os.path.basename(f)} {base64.b64encode(b.getvalue()).decode()}')
def fail(m):
    log=adb('logcat','-d');open('shots/logcat.txt','w').write(log);shot('failed');print('FAIL:',m,[t for t,_ in nodes() if t][:40])
    print('WHY\n'+'\n'.join([l[:400] for l in log.splitlines() if re.search(r' F DEBUG|F libc|Fatal signal|FATAL EXCEPTION|ANR in|not responding|lowmemorykiller|lmkd.*[Kk]ill|has died|Force finishing|ActivityManager: Killing|exited due to|Input dispatching timed out|OutOfMemory|GL error|Renderer process|gpu.*(crash|lost)',l)][-60:]))
    print(adb('shell','dumpsys','activity','exit-info',P)[:2500])
    print('\n'.join([l for l in log.splitlines() if re.search(r'FATAL|Uncaught|Capacitor|Killing|Fatal signal|AndroidRuntime|'+re.escape(P),l)][-90:]));pictures();sys.exit(1)
def find(label,tries=15):
    for _ in range(tries):
        for t,b in nodes():
            if t==label:return b
        time.sleep(2)
    fail(f'no "{label}" on the screen')
def tap(b):adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2))
def percent():
    for _ in range(15):
        for t,_b in nodes():
            if re.fullmatch(r'\d+%',t):return int(t[:-1])
        time.sleep(2)
    fail('no percentage on the screen')
def start():adb('shell','am','start','-W','-n',P+'/.MainActivity');time.sleep(8)
adb('shell','settings','put','global','hide_error_dialogs','1') # the virtual phone's own hiccups, not ours
adb('shell','cmd','connectivity','airplane-mode','enable');time.sleep(15)
print(subprocess.run(['adb','install','-r','ColorByNumber.apk'],capture_output=True,text=True).stdout);adb('logcat','-c');start()
find('Library');time.sleep(25);shot('1-home') # the virtual phone draws the textures without a graphics chip
tap(find('Color the red fox'));time.sleep(3)
if percent()!=0:fail('a new picture should be at 0%')
shot('2-blank');stage=find('Picture to color')
for _ in range(8):tap(find('Find the next area'));time.sleep(2);tap(stage);time.sleep(2)
tap(find('Show whole picture'));time.sleep(2);p=percent();shot('3-colored')
if p<5:fail(f'eight taps only reached {p}%')
tap(find('Save picture'));time.sleep(3);tap(find('My picture'));find('Saved to Photos');shot('4-saved')
g=adb('shell','content','query','--uri','content://media/external/images/media','--projection','_display_name:relative_path:_size:is_pending');print(g)
if not re.search(r'fox\.png, relative_path=Pictures/Color by Number/, _size=\d{5,}, is_pending=0',g):fail('the picture is not in the gallery')
adb('shell','input','keyevent','BACK');time.sleep(2);adb('shell','input','keyevent','BACK');find('Library')
if P not in next((l for l in adb('shell','dumpsys','activity','activities').splitlines() if 'esumedActivity' in l),''):fail('Back left the app')
adb('shell','am','force-stop',P);time.sleep(2);start();find('My pictures');shot('5-reopened')
tap(find('Color the red fox'));time.sleep(3);q=percent();print('before closing',p,'after reopening',q)
if q!=p:fail(f'was {p}%, now {q}%')
log=adb('logcat','-d');open('shots/logcat.txt','w').write(log)
bad=[l for l in log.splitlines() if re.search(r'AndroidRuntime: Process: '+re.escape(P)+r'|(chromium|Capacitor/Console).*Uncaught',l)]
if bad or not adb('shell','pidof',P).strip():fail('the app crashed: '+' '.join(bad[:3]))
pictures();print('PASS')
