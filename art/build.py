"""Turns the drawings in art/categories into the files the game loads.
  python3 art/build.py            every category (a few minutes)
  python3 art/build.py bugs food  just these
Contact sheets to look over land in art/sheets. Add new pictures at the END of a category: the order decides what
unlocks when, and changing a picture that people have started would move their colours."""
import base64,json,os,sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('sheets',exist_ok=True)
CATS=['Animals','Landscapes','Mandalas','Flowers','Food','Cities','Vehicles','Space','Fantasy','Holidays','Bugs','Patterns']
first=json.load(open('first-twelve.json'));want=[a.lower() for a in sys.argv[1:]] or [c.lower() for c in CATS]
def draw(b,cat):
    g=b.new_page();g.set_default_timeout(0);errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.set_content('<p>')
    g.add_script_tag(path='kit-base.js');g.evaluate('T_.length=0')
    for f in('kit.js',f'categories/{cat}.js','measure.js','split.js'):g.add_script_tag(path=f)
    if errs:sys.exit(f'{cat}: {errs[0]}')
    n=g.evaluate('()=>{window.PICS=T_;fold();window.ALL=T_;return T_.length}');T=[]
    for i in range(0,n,8):T+=g.evaluate(f'()=>{{window.PICS=ALL.slice({i},{i+8});return measure()}}')
    open(f'sheets/{cat}.jpg','wb').write(base64.b64decode(g.evaluate('T=>sheet(T)',T).split(',')[1]));g.close()
    for t in T:del t['_']
    return T
def split(b,T): # separate patches become separate areas
    g=b.new_page();g.set_default_timeout(0);g.set_content('<p>');g.add_script_tag(path='split.js');T=[g.evaluate('t=>split(t)',t) for t in T];g.close();return T
def numbered(t): # colours that only appear on slivers go last and never get a number
    used={s['c'] for s in t['sh'] if 'l' in s};o=[i for i in range(len(t['pal'])) if i in used]+[i for i in range(len(t['pal'])) if i not in used]
    for s in t['sh']:
        if s['c']>=0:s['c']=o.index(s['c'])
    t['pal']=[t['pal'][i] for i in o];t['k']=len(used);t['v']=2;return t
index=[];seen=set()
with sync_playwright() as p:
    b=p.chromium.launch()
    for c in CATS:
        f=f'../game/art/{c.lower()}.json'
        if c.lower() in want:
            A=[numbered(t) for t in split(b,[t for t in first if t['cat']==c]+draw(b,c.lower()))]
            for t in A:
                if t['id'] in seen:t['id']=c.lower()+'-'+t['id']
                seen.add(t['id'])
            open(f,'w').write('[\n'+',\n'.join(json.dumps(t,separators=(',',':'),ensure_ascii=False) for t in A)+'\n]')
        A=json.load(open(f));seen|={t['id'] for t in A};index+=[dict(id=t['id'],name=t['name'],cat=c,n=sum('l' in s for s in t['sh'])) for t in A];print(c,len(A))
    b.close()
json.dump(index,open('../game/index.json','w'),separators=(',',':'),ensure_ascii=False);print(len(index),'pictures')
