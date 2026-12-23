// From the viewer directory, run npm ci and then node build.mjs
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
const root=import.meta.dirname;
const result=await build({entryPoints:[root+'/scene.js'],bundle:true,minify:true,write:false});
const bin=gzipSync(await readFile(root+'/../Katalog.glb'),{level:5}).toString('base64')
const js='/*'+await readFile(root+'/THREE-LICENSE.txt','utf8')+'*/\n'+result.outputFiles[0].text;
await writeFile(root+'/../../Kul-Gecidi.html',(await readFile(root+'/index','utf8')).replace('MODELDATA',()=>bin).replace('LIBRARY',()=>js))
