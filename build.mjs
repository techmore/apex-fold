import {build} from 'esbuild'
import fs from 'node:fs'
let js=(await build({entryPoints:['app.js'],loader:{'.pdf':'binary'},bundle:true,minify:true,write:false})).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('/*CODE*/',()=>js))
