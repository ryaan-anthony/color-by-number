"""Draws the home screen's previews (game/looks), so that the app opens without drawing any textures itself.
Run it after changing a medium in media.js or paint.js:  python3 art/looks.py"""
import base64,json,pathlib
from playwright.sync_api import sync_playwright
G=pathlib.Path(__file__).parent.parent/'game';(G/'looks').mkdir(exist_ok=True)
art=lambda c,i:next(t for t in json.loads((G/f'art/{c}.json').read_text()) if t['id']==i)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.set_default_timeout(0);g.set_content('<p>')
    for f in('media.js','paint.js'):g.add_script_tag(path=G/f)
    r=g.evaluate('''([fox,bird])=>{prep(fox);prep(bird);if(!gl2())throw 'no WebGL';const yes=()=>true,out={},page=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);return[c,g]},jpg=c=>c.toDataURL('image/jpeg',.88);
     // one slice of the fox in each medium
     {const[c,g]=page(1000,926);MEDIA.forEach((m,i)=>{const a=i*200-100,b=a+200;g.save();g.beginPath();g.moveTo(a+90,0);g.lineTo(b+90,0);g.lineTo(b-90,926);g.lineTo(a-90,926);g.clip();g.translate(0,-50);paint(g,fox,m,yes);g.restore()});
      g.strokeStyle='#fff';g.lineWidth=7;for(let i=1;i<6;i++){g.beginPath();g.moveTo(i*200-10,0);g.lineTo(i*200-190,926);g.stroke()}out.hero=jpg(c)}
     for(const m of MEDIA){const[c,g]=page(360,180);g.scale(.9,.9);g.translate(0,-300);paint(g,bird,m,yes);out[m.id]=jpg(c)}return out}''',[art('animals','fox'),art('animals','hummingbird')])
    for n,d in r.items():(G/f'looks/{n}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
    b.close();print(', '.join(r))
