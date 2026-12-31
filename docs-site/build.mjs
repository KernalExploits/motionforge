import {cp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const root=dirname(here);
const out=join(root,'dist','site');
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
for(const name of ['index.html','app.mjs','site.css']){
 const source=await readFile(join(here,name),'utf8');
 await writeFile(join(out,name),source.replaceAll('../components/','./components/'));
}
await cp(join(root,'components'),join(out,'components'),{recursive:true});
await writeFile(join(out,'.nojekyll'),'');
console.log('Documentation built to dist/site');
