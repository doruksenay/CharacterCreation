const fs=require('fs'),val=require('gltf-validator')
for(let file of process.argv.slice(2)) val.validateBytes(new Uint8Array(fs.readFileSync(file))).then(({issues:i})=>console.log(file,i.numErrors,i.numWarnings,i.messages.filter(m=>m.severity<2).slice(0,2)))
