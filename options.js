import {items,seatItems} from './costs'
import {finishItems,finish} from './finish'
import {stowItems} from './storage'
import {shortItems} from './short'
export const styles=[
 ['Oatmeal · tufted',0xc4b196,0x9a6239],
 ['Moss · flat',0x68735f,0x363f31],
 ['Graphite · flat',0x45494d,0x252629]]
// The short prototype swaps the storage items and drops the eight M8 × 50 base bolts.
export const list=(flat,short=false)=>[
 ...items.map(r=>['Frame',...r]),
 ...seatItems.filter(row=>!row[0].includes('recliner')&&!(short&&row[0].startsWith('M8 × 50'))).map(r=>['Seat base',...r]),
 ...finishItems().map(r=>[finish().name,...r]),
 ...(short?shortItems:stowItems).filter(r=>!flat||!(/^(Foam sheet|Tan piping)/.test(r[0]))).map(([name,...rest])=>[short?'Short prototype':'Storage',flat?name.replace('Oatmeal','Plain'):name,...rest])]
export const estimate=(flat,short)=>list(flat,short).reduce((sum,[,,q,v])=>sum+q*v,0).toFixed(2)
export function bom(flat,short){
 const rows=[['Group','Purchase','Packs','USD per pack','USD total','Price reference'],...list(flat,short).map(([group,name,q,v,url])=>[group,name,q,v.toFixed(2),(q*v).toFixed(2),!url?'Allowance':url.startsWith('http')?url:'https://www.homedepot.com/'+url]),['Total',flat?'Flat wrap':'Tufted','','',estimate(flat,short),'Excludes tax, tools, labor, shipping and gaming equipment']]
 return rows.map(row=>row.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export const comparison=()=>`<div class="box"><b>Complete storage builds · USD</b><p>Includes the folding seat instead of the recliner, casters, ${finish().name.toLowerCase()} finish and shell. Gaming hardware, tax, shipping and labor excluded.</p>
<table><tr><th>Cover</th><th>Height</th><th>Estimate</th></tr><tr><td>Tufted</td><td>530 mm</td><td>$${estimate(false)}</td></tr><tr><td>Flat wrap</td><td>480 mm</td><td>$${estimate(true)}</td></tr></table>
<h3>Short prototype · difference</h3><table><tr><th>Cover</th><th>Closed size</th><th>Estimate</th><th>Change</th></tr>${[false,true].map(f=>`<tr><td>${f?'Flat wrap':'Tufted'}</td><td>690 × 1135 × ${f?575:625} mm</td><td>$${estimate(f,true)}</td><td>${(d=>(d<0?'−$':'+$')+Math.abs(d).toFixed(2))(estimate(f,true)-estimate(f))}</td></tr>`).join('')}</table><p>Compared as new builds. Many prototype prices are allowances, so treat small differences as even. Converting a finished standard rig means buying these parts as well as a new base and side rails.</p>
<p>Both standard covers are 710 × 1630 mm. Flat wrap saves about 9% in volume and $${(estimate(false)-estimate(true)).toFixed(2)} at these prices. Allow extra space for seams. Fabric colors use the same budget.</p></div>`
export const alternatives=[
['Flat wrap · same CNC files','Omit the foam, buttons and piping. Keep the 12 mm lid and all the supports. Wrap the lid in thin batting and smooth fabric. Start with the same fabric blanks, dry-fit, then trim excess before fastening. Leave the batten faces bare. The closed height is approximately 480 mm. Both covers are storage only.'],
['Faster setup · same frame','Keep the storage shelf in place at pedal position four. Label the four lock sets by side and keep the hardware tub between the sliders when packed. Use a maker-approved wheel clamp where compatible. The seat adapter still unbolts and the frame still needs all four locks.'],
['Shorter footprint · prototype','A telescoping seat base is now modeled as a separate option, 1135 mm long when closed. It needs new parts, load tests and a qualified review. See the short prototype section of the guide. The standard cut files do not include it.'],
['Stock check','From one 8 ft stick cut two 480, two 245, two 100, two 160 and two 193 mm pieces. From each of two more sticks cut one 1240, two 443 and one 160 mm piece. Allow for saw kerfs. Cut the adapter, shelf and rest top from the spare half of the seat plywood sheet.'],
['Before ordering','Confirm actual panel thickness and measure the seat folded with its mounting plate. Verify braking loads and locking hardware with the seat and slider makers. Allowances are placeholders. The seat and caster mounting holes depend on the products you buy.']]

export function timberPlan(){
 const sticks=[[480,480,245,245,100,100,160,160,193,193],[1240,443,443,160],[1240,443,443,160]]
 return '<h2>38 × 38 mm timber · three 8 ft lengths</h2><p>Dimensions in millimeters. Each break reserves 4 mm for the saw blade. Confirm your kerf and trim the ends first.</p>'+sticks.map((row,i)=>{
 let offset=0
 return '<h3>Length '+(i+1)+' · '+row.join(' + ')+'</h3><svg width="100%" viewBox="0 0 2438 114">'+row.map((v,j)=>{
 let x=offset;offset+=v+4
 return '<rect x="'+x+'" y="2" width="'+v+'" height="104" stroke="#333" stroke-width="3" fill="'+(j%2?'#f4e3ce':'#dae4d3')+'"/><text text-anchor="middle" x="'+(x+v/2)+'" y="70" font-size="46">'+v+'</text>'
 }).join('')+'</svg>'
 }).join('')+'<h3>Match the lengths to the parts</h3><p>480 · pedal ledges D &nbsp; / &nbsp; 245 · deck cleats H &nbsp; / &nbsp; 100 · extensions N &nbsp; / &nbsp; 160 · rest legs &nbsp; / &nbsp; 193 · rear props &nbsp; / &nbsp; 1240 · battens &nbsp; / &nbsp; 443 · corner posts</p>'
}
