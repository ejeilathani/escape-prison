import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
process.chdir(root);
const mode = process.argv[2] || '--report';
if(!['--report','--clean','--restore','--ci'].includes(mode)) throw Error('Use --report, --clean, --restore or --ci');
const read = f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const exists = fs.existsSync;
const backup=path.resolve('..',path.basename(root)+'-unused-backup');
const door='public/assets/Doors/celldoor.glb';
const copies=['oneroom.json','scripts/public/data/oneroom.json'];
function move(a,b){
 if(exists(b)) throw Error('Refusing to overwrite '+b);
 if(!fs.lstatSync(a).isFile()) throw Error('Expected regular file '+a);
 fs.mkdirSync(path.dirname(b),{recursive:true});
 fs.renameSync(a,b);
 console.log('Moved',a,'->',b);
}
if(mode==='--restore'){
 for(const f of [door,...copies]) if(exists(path.join(backup,f))) move(path.join(backup,f),f);
 process.exit(0);
}
function walk(dir){
 if(!exists(dir))return [];
 return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
   const f=dir+'/'+e.name;
   return e.isDirectory()?walk(f):e.isFile()?[f]:[];
 });
}
const files=walk('public'), code=['app','src','components','lib','pages','scripts'].flatMap(walk)
 .filter(p=>/\.(?:[cm]?[jt]sx?|css|html|py|json)$/i.test(p)&&p!=='scripts/game-audit.mjs'&&!copies.includes(p));
const sources=code.concat(files.filter(p=>/\.(json|gltf|css|js|html)$/i.test(p))).map(p=>read(p)).join('\n');
const text=sources.toLowerCase();
const keep=[];
for(const f of files){
 const url=f.slice(6).toLowerCase();
 if(text.includes(url)||text.includes(url.replace('/oneroom/low/','/oneroom/'))) continue;
 if(url.includes('/speechaudio/')&&text.includes(path.parse(url).name))continue;
 if(f!==door)keep.push(f);
}
console.log('Public files:',files.length,'GLB:',files.filter(p=>/\.glb$/i.test(p)).length,'FBX:',files.filter(p=>/\.fbx$/i.test(p)).length);
for(const f of keep)console.log('Review only (kept):',f);
for(const pkg of ['@belivvr/aframe-react','three-mesh-bvh']){
 if(JSON.parse(read('package.json')).dependencies?.[pkg] && !sources.includes("'"+pkg+"'")&&!sources.includes('"'+pkg+'"'))console.log('No direct import (kept):',pkg);
}
const required=['app/Play/page.jsx','app/oneRoompage/page.jsx','app/_Components/fight/page.jsx','app/_hooks/useVRGameLoop/page.js','app/_hooks/useOneRoomLoop/page.js','app/_utils/settings.js','public/data/oneroom.json','public/assets/police/idle_police.glb','public/assets/Doors/movingcelldoor.glb','src-tauri/tauri.conf.json'];
if(text.includes('touchcontrols/page'))required.push('app/_Components/touchControls/page.jsx','app/_Components/touchControls/controls.css');
if(text.includes('_utils/mousecamera'))required.push('app/_utils/mouseCamera.js');
const missing=required.filter(f=>!exists(f));
if(missing.length)throw Error('Missing from checkout: '+missing.join(', '));
if(text.includes('#logmodel')&&!text.includes('/assets/tools/log.glb')) console.warn('Keep tools/log.glb: logref requests #logModel, but the URL is not registered.');
const candidates=[];
if(exists(door)&&text.includes('/assets/doors/movingcelldoor.glb')&&!/(^|[^a-z0-9_])celldoor\.glb/i.test(sources))candidates.push(door);
const canonical=JSON.parse(read('public/data/oneroom.json'));
function normalized(obj){
 if(!obj.player?.moveSpeed)return JSON.stringify(obj);
 const copy=structuredClone(obj);
 delete copy.player.moveSpeed;
 return JSON.stringify(copy);
}
for(const f of copies){
 if(!exists(f))continue;
 const obj=JSON.parse(read(f));
 if(normalized(obj)===normalized(canonical)&&!sources.includes('scripts/public/data/oneroom.json')&&!/['"](?:\.\.\/|\.\/)*oneroom\.json['"]/.test(sources))candidates.push(f);
 else console.log('Review only (kept):',f);
}
for(const f of candidates)console.log('Candidate:',f,fs.statSync(f).size,'bytes');
if(mode==='--clean'||mode==='--ci'){
 for(const f of candidates)if(exists(path.join(backup,f)))throw Error('Existing backup: '+f);
 for(const f of candidates)move(f,path.join(backup,f));
}
