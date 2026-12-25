// Makes a new version: node tools/release.mjs 1.0.1
// Writes the version into js/app.js, and the version and the list of files (with a short fingerprint of each) into sw.js.
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';import {fileURLToPath} from 'url';
const R=path.resolve(process.argv[3]||path.join(path.dirname(fileURLToPath(import.meta.url)),'..')),v=process.argv[2];if(!/^\d+\.\d+\.\d+$/.test(v||''))throw Error('give a version, for example 1.0.1');
const put=(f,a,b)=>{const p=path.join(R,f),s=fs.readFileSync(p,'utf8');if(!a.test(s))throw Error('nothing to change in '+f);fs.writeFileSync(p,s.replace(a,b))};
put('js/app.js',/VERSION='[\d.]+'/,`VERSION='${v}'`);
const files={},walk=d=>{for(const e of fs.readdirSync(path.join(R,d),{withFileTypes:true})){const p=path.posix.join(d,e.name);if(e.isDirectory())walk(p);else files[p]=createHash('sha256').update(fs.readFileSync(path.join(R,p))).digest('hex').slice(0,12)}};
for(const d of['audio','fonts','icons','js','lib','models'])walk(d);for(const p of['index.html','manifest.webmanifest'])files[p]=createHash('sha256').update(fs.readFileSync(path.join(R,p))).digest('hex').slice(0,12);
put('sw.js',/const VERSION = "[^"]*", FILES = \{[\s\S]*?\};/,`const VERSION = "${v}", FILES = ${JSON.stringify(files,null,1).replace(/\n\s*/g,'\n  ').replace(/\n {2}\}$/,'\n}')};`);
console.log(v,Object.keys(files).length,'files');
