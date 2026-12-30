// Coordinates follow the DXF origin. Reverse V only for the screen.
import {parts,extras,sample} from './model.js'
const labels=['lower left','lower right','upper right','upper left']
const curves=p=>(p.radii||[]).flatMap((r,i)=>r?[labels[i]+' R'+r]:[])
function outline(p){
 const {w,h,holes}=p,wide=Math.max(w,h)
 const corners=p.outline.map(([x,y,b],i)=>{
  if(!b)return ''
  let [u,v]=p.outline[i+1],r=Math.abs(x-u)
  return '<path d="M'+x+' '+(h-y)+' A'+r+' '+r+' 0 0 '+(b>0?0:1)+' '+u+' '+(h-v)+'" fill="none" stroke="#cf471b" stroke-width="'+wide*.016+'"/>'
 }).join('')
 return `<svg role="img" aria-label="${p.name} profile" viewBox="-15 -15 ${w+30} ${h+30}" style="width:100%;height:100%;display:block"><polygon points="${(p.points||sample(p.outline)).map(([x,y])=>[x,h-y].join(',')).join(' ')}" fill="#f3e6ce" stroke="#333" stroke-width="${wide*.005}"/>${corners}${holes.map(([x,y,d])=>`<circle cx="${x}" cy="${h-y}" r="${Math.max(d/2,wide*.007)}" fill="#323532"/>`).join('')}</svg>`
}
export function partCard(p){
 let list=p.corners?[...new Set(p.corners.map(c=>c[2]).filter(Boolean))].map(r=>"R"+r+" mm"):curves(p)
 return `<div class="box" id="drawing"><b>${p.id} · ${p.name}</b><div style="height:145px;margin:12px 0">${outline(p)}</div><small>${p.w} × ${p.h} × ${p.t} mm · Make ${p.q}</small><p>${list.length?list.join(' · '):'Square corners'}</p>${p.holes.length?`<details><summary>Hole centers (${p.holes.length})</summary><p>Measure right and up from the lower left of the original rectangle. All dimensions in mm. Dots enlarged for visibility.</p><table style="width:100%;text-align:left"><tr><th>Right</th><th>Up</th><th>Ø</th></tr>${p.holes.map(row=>'<tr>'+row.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')}</table></details>`:''}</div>`
}
function pattern(r,x,y){
 const s=r+12
 return `<g transform="translate(${x} ${y})"><path d="M0 0H${s}V${s}H0Z" fill="none" stroke="#222" stroke-width=".25"/><path d="M0 ${r}A${r} ${r} 0 0 1 ${r} 0" stroke="#b33b13" stroke-width=".35" fill="none"/><path d="M0 ${r}H${r}V0" stroke="#888" stroke-dasharray="1 1" stroke-width=".16" fill="none"/><text x="${s-4}" y="${s-4}" text-anchor="end" font-size="5" font-weight="bold">R${r}</text><text x="3" y="5" font-size="2.5">OFFCUT</text></g>`
}
export function pages(){
 const cards=[...parts,...extras].filter(p=>p.radii).map(p=>`<div class="card"><b>${p.id} &nbsp; ${p.name}</b><div class="shape">${outline(p)}</div><strong>${p.w} × ${p.h} mm &nbsp; / &nbsp; ${p.q} pc</strong><div>${curves(p).length===4?'All four corners R40':curves(p).join(' · ')}</div></div>`).join('')
 return `<!doctype html><meta charset=utf-8><style>
 @page{size:letter;margin:0}*{box-sizing:border-box}body{margin:0;color:#202622;font:10pt/1.35 Arial,sans-serif}section{width:184mm;margin:14mm auto 0;break-after:page}section:last-child{break-after:auto}h1{font-size:23pt;letter-spacing:-1px;margin:2mm 0}small{letter-spacing:1.4px;color:#98401f;font-weight:bold}p{margin:2mm 0 4mm}.grid{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.card{border:1px solid #bbb;padding:3mm;font-size:9pt;break-inside:avoid}.shape{height:34mm;margin:1.5mm 0}b{font-size:11pt}strong{display:block;margin-bottom:1mm}footer{border-top:1px solid #aaa;padding-top:3mm;margin-top:5mm}</style>
 <section><small>APEX FOLD &nbsp; / &nbsp; 01 &nbsp; / &nbsp; REFERENCE ONLY</small><h1>Where to round each panel</h1>
 <p>Start with square blanks. Orient each panel using the holes and size below. On A, F, J and K the pedal end is on the left. Mark the outside face before flipping the matching panel. Orange arcs show cuts. Dots show hole locations only.</p>
 <div class="grid">${cards}</div><footer>Use page 2 to trace the radii. Leave all unmarked corners square. On I and M, add the 3 mm × 45° chamfer to the top perimeter after cutting. Keep glue surfaces flat. Check the drawings against your actual stock and hardware.</footer></section>
 <section><small>APEX FOLD &nbsp; / &nbsp; 02 &nbsp; / &nbsp; ACTUAL SIZE</small><h1>Corner templates</h1>
 <p>Print at 100% on US Letter or A4. Disable “Fit to page”. Check both scales with a ruler before using. If either is off, redraw the radius with a compass.</p>
 <svg xmlns="http://www.w3.org/2000/svg" width="184mm" height="198mm" viewBox="0 0 184 198">
 ${pattern(110,1,1)}${pattern(40,130,1)}${pattern(60,110,124)}
 <path d="M2 132H102m-100 -3v6m100 -6v6 M157 62v50m-3 -50h6m-6 50h6" fill="none" stroke="#171717" stroke-width=".32"/>
 <text x="52" y="140" text-anchor="middle" font-size="3.5">100 mm</text><text x="161" y="88" font-size="3.5">50 mm</text></svg>
 <footer>Cut each paper square along its outside border. Align the two edges beside OFFCUT with the original corner. Tape it down and transfer the curve, or glue it to card and trim the arc to make a tracing guide. Rotate for other corners. Saw on the waste side, then sand to the line.</footer></section>`
}
