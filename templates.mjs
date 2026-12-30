import {build} from 'esbuild'
import {chromium} from 'playwright-core'
const js=(await build({entryPoints:['corners.js'],bundle:true,write:false,format:'esm'})).outputFiles[0].text
const {pages}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const browser=await chromium.launch({channel:'chrome'})
try {
 const page=await browser.newPage()
 await page.setContent(pages())
 await page.pdf({path:'corners.pdf',preferCSSPageSize:true,printBackground:true})
} finally {await browser.close()}
