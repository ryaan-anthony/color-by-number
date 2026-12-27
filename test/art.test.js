// Every picture that ships must be complete, numbered properly and possible to finish
const {test}=require('node:test'),A=require('node:assert'),fs=require('fs'),path=require('path');
const G=path.join(__dirname,'../game'),index=JSON.parse(fs.readFileSync(G+'/index.json')),cats=[...new Set(index.map(t=>t.cat))];
const art=Object.fromEntries(cats.map(c=>[c,JSON.parse(fs.readFileSync(`${G}/art/${c.toLowerCase()}.json`))]));
test('twelve categories of at least 40 pictures, each with its own name inside the category',()=>{A.equal(cats.length,12);for(const c of cats){A.ok(art[c].length>=40,c);A.equal(new Set(art[c].map(t=>t.name)).size,art[c].length,c)}});
test('the index matches the artwork, in the same order',()=>{A.equal(new Set(index.map(t=>t.id)).size,index.length);A.deepEqual(index,cats.flatMap(c=>art[c].map(t=>({id:t.id,name:t.name,cat:t.cat,n:t.sh.filter(s=>s.l).length}))))});
test('ids work as links and cannot clash with the screens',()=>{for(const t of index)A.match(t.id,/^(?!in-|library$)[a-z0-9-]+$/)});
test('every number has an area, and every area has a number',()=>{for(const c of cats)for(const t of art[c]){const used=new Set();for(const s of t.sh){if(s.l){used.add(s.c);A.ok(s.c>=0&&s.c<t.k,t.id);for(const[x,y,r]of s.l)A.ok(x>=0&&y>=0&&x<=1000&&y<=1000&&r>0,t.id)}else if(s.c>=0)A.ok(t.sh[s.f]?.l,t.id+' has a sliver tied to nothing');else A.match(s.x,/^#[0-9a-f]{6}$/i)}A.equal(used.size,t.k,t.id);for(const p of t.pal)A.match(p,/^#[0-9a-f]{6}$/i)}});
test('every area is big enough to tap when zoomed in',()=>{for(const c of cats)for(const t of art[c])for(const s of t.sh)if(s.l)A.ok(Math.max(...s.l.map(l=>l[2]))>=6.5,t.id)});
test('every picture can be unlocked by finishing others in its category',()=>{for(const c of cats){const n=art[c].length;let open=n>=50?5:4,won=0;while(open<n){A.ok(won<open,c);won++;open+=3}A.ok(won<=15)}});
test('nothing loads from the internet',()=>{for(const f of['index.html','app.js','paint.js','media.js']){const s=fs.readFileSync(`${G}/${f}`,'utf8').replaceAll('http://www.w3.org','');A.doesNotMatch(s,/https?:\/\//,f)}});
