import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
const root=import.meta.dirname
const result=await build({entryPoints:[root+'/scene.js'],bundle:true,minify:true,write:false})
const js='/*'+await readFile(root+'/THREE-LICENSE.txt','utf8')+'*/\n'+result.outputFiles[0].text
const data=await Promise.all(['Katalog.glb','cast.bin','sunrise.hdr','vasra.bin','wild.bin','rock.bin'].map(async name=>gzipSync(await readFile(root+'/'+name),{level:3}).toString('base64')))
const awaited=await readFile(root+"/cast.json","utf8")
let html=await readFile(root+'/index','utf8')
html=html.replace('PLACECAST',()=>data.join('|')).replace('PLACEMETA',()=>awaited).replace('PLACEJS',()=>js)
await writeFile(root+'/../Kul-Gecidi-VIII.html',html)
