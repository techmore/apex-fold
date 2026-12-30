import {protoParts,shortKit} from './prototype'
import {mountFit} from './bay-fit'
let coverStyle=0
import {styles,bom,comparison,alternatives,estimate,timberPlan} from './options'
import {partCard} from './corners.js'
import cornerPDF from './corners.pdf'
import {items,total,prices,seatItems,seatTotal} from './costs'
import {devices,decks,boltLength,patternFits,centered,seatCheck,seatNotes,caster} from './fit'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {zipSync,strToU8} from 'fflate'
import {parts,extras,saveParts,saveTemplates} from './model'
import {steps,notes} from './notes'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {boardMaterials,canvas,material,visual} from './look'
import {makeSeat} from './seat'
import {makeRoom} from './room'
import {stages,pose as storagePose,closed,bays,stowNotes,stowItems,stowTotal,fabricPlan,packingPlan,bayTable,cutTable as shellTable,saveStorage} from './storage'
import {shortBays,shortStages,shortPose,closedShort,flatShort,shortPlan,shortBayTable,shortCutTable,shortFabricPlan,coverPlan,shortNotes} from './short'
import {makeShort} from './short-view'
import {makeWheel,makePedals,makeCompactSeat,makePacking,makeShell} from './ottoman'
import {finishes,finish,finishIndex,setFinish,options,finishItems,finishTotal,finishNotes} from './finish'
const $=id=>document.getElementById(id),stage=$('stage'),scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,40,16000),r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
stage.prepend(r.domElement);r.setPixelRatio(Math.min(devicePixelRatio,2))
const ctl=new OrbitControls(cam,r.domElement);ctl.enableDamping=true;ctl.minDistance=480;ctl.maxDistance=7000
r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
let pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.42;pm.dispose()
scene.add(new T.HemisphereLight(0xfffaf2,0xc9b59d,.85))
let sun=new T.DirectionalLight(0xfff5e8,2.4);sun.position.set(1900,2700,1500);sun.target.position.set(0,250,150);scene.add(sun,sun.target)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=3;sun.shadow.radius=5;Object.assign(sun.shadow.camera,{left:-2200,right:2200,top:2000,bottom:-1700,near:200,far:8000})
let fill=new T.DirectionalLight(0xe4ecf5,.5);fill.position.set(-4,3,-5);scene.add(fill)
const ink=material(0x24282b),black=material(0x151718,.5),steel=material(0x9a9fa0,.38,.65),accent=material(0x9c7a55),cue=material(0xef5826),zinc=material(0xb4b7b6,.35,.75)
function mesh(g,m,parent,x=0,y=0,z=0){let a=new T.Mesh(g,m);parent.add(a);a.position.set(x,y,z);return a}
let panels=[],gear=[],pick=null
const allParts=[...parts,...extras]
for(let p of allParts)for(let j=0;j<p.q;j++){
let root=new T.Group(),[x,y,z]=p.copies?p.copies[j]:p.pos,s=j&&!p.copies?-1:1
if(s<0)x=-x-p.t
scene.add(root)
let skin=boardMaterials(p,panels.length),board=mesh(visual(p),[skin.face,skin.edge],root);board.applyMatrix4(p.mat)
let heads=new T.Group();board.add(heads)
for(let [u,v,d] of p.holes){
let side=p.axis=='S'?s:1,depth=side>0?0:p.t
if((p.id=='A'||p.id=='J'&&v>105)&&d==9)continue
const add=(g,m,z,kind)=>{let o=mesh(g,m,heads,u,v,z);o.rotation.x=Math.PI/2;Object.assign(o.userData,{kind,lock:p.id=='F'&&u!==130});return o}
if(d!==9){add(new T.CylinderGeometry(4.6,4.6,1,24),ink,depth-side*.6,'screw');continue}
add(new T.CylinderGeometry(12,12,2,32),zinc,depth-side*.8,'bolt');add(new T.CylinderGeometry(7.5,7.5,5.5,6),zinc,depth-side*4,'hex')
add(new T.CylinderGeometry(9.5,10.5,8,32),black,depth-side*5.4,'cap')
add(new T.CylinderGeometry(7.5,7.5,8,6),zinc,depth+side*(p.id=='F'?36:34),'bolt')}
panels.push({p,board,heads,root,skin,start:new T.Vector3(x,y,z),delta:new T.Vector3(p.away[0]*s,...p.away.slice(1))})
}
function box(g,m,w,h,d,x,y,z,b=5){return mesh(new RoundedBoxGeometry(w,h,d,3,b),m,g,x,y,z)}
function cylinder(g,m,rad,depth,x,y,z){let a=mesh(new T.CylinderGeometry(rad,rad,depth,48),m,g,x,y,z);a.rotation.x=Math.PI/2;return a}
const tones={ink,black,steel,accent},ply=material(0xd9b98a,.7)
let wheel=makeWheel(box,mesh,tones),pedals=makePedals(box,mesh,tones),compact=makeCompactSeat(box,mesh,tones,ply),packing=makePacking(box,mesh,tones,ply),ottoman=makeShell(mesh,box,packing.solid,ply)
scene.add(wheel,pedals,compact.seat,packing.shelf,packing.rest,packing.tub,ottoman.shell)
const short=makeShort(box,mesh,tones,ply,zinc);scene.add(short.root)
// Loose lock hardware, only drawn while the four locks are out.
let looseBolts=Array.from({length:8},(_,k)=>{let g=new T.Group(),nut=k%2,s=k<4?-1:1;scene.add(g)
let part=(rad,len,x,m,n)=>{mesh(new T.CylinderGeometry(rad,rad,len,n),m,g,s*x,0,0).rotation.z=Math.PI/2}
if(nut)part(7.5,8,-5,zinc,6);else{part(12,2,1,zinc,32);part(9.5,8,6,cue,32);part(4,50,-25,zinc,16)}
return g})
// Illustrative seat, sliders and side-mounted retractable casters. Not supplier geometry.
let casters=[],seat=makeSeat(box,mesh,black,steel);scene.add(seat)
let sliders=[-160,160].map(x=>box(scene,steel,36,12,340,x,271,695,2))
for(let [x,z] of [[265,-400],[280,900]])for(let s of [-1,1]){
let g=new T.Group(),arm=new T.Group();scene.add(g);g.position.set(s*x,0,z);g.add(arm)
box(g,steel,5,100,60,s*3,86,0,1);for(let y of [51,120])mesh(new T.CylinderGeometry(6,6,5,6),ink,g,s*8,y,0).rotation.z=Math.PI/2
box(arm,black,44,8,72,s*28,82,0,3);cylinder(arm,steel,7,20,s*32,66,0)
mesh(new T.CylinderGeometry(30,30,24,40),black,arm,s*32,30,0).rotation.z=Math.PI/2
casters.push({g,arm})}
let shadow=canvas(256,256,ctx=>{let grad=ctx.createRadialGradient(128,128,0,128,128,128);grad.addColorStop(0,'#35261150');grad.addColorStop(.7,'#35261118');grad.addColorStop(1,'#35261100');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)})
let ground=mesh(new T.PlaneGeometry(1190,1650),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}),scene,0,-2,-50);ground.rotation.x=-Math.PI/2
let home=makeRoom(box,mesh);scene.add(home.room)
let studio=mesh(new T.PlaneGeometry(9000,9000),new T.ShadowMaterial({opacity:.2}),scene,0,-3,0);studio.rotation.x=-Math.PI/2
scene.traverse(o=>{if(o.isMesh&&o!==ground){o.receiveShadow=true;o.castShadow=o!==studio&&o.geometry.type!=='PlaneGeometry'||o.parent.parent===home.room&&o.geometry.attributes.position.count>30}})
const reaches=[0,70,140,245]
const info=$('info'),time=$('time'),buttons=[...document.querySelectorAll('nav button')]
// Storage layouts. The short prototype is opt-in and never the default.
let shortLayout=false
const layout=()=>shortLayout?{stages:shortStages,pose:shortPose,size:coverStyle?flatShort:closedShort,plan:shortPlan,table:shortBayTable}:{stages,pose:storagePose,size:coverStyle?[710,1630,480]:closed,plan:packingPlan,table:bayTable}
let storing=false,stowTarget=null,before=null;let angle=0,goal=0;let tab=0,reach=245,playing=false,lastStep=-1,dist,zoom=1,highlight=material(0xef7a48)
function camera(){
let ratio=stage.clientWidth/stage.clientHeight
cam.aspect=ratio;cam.updateProjectionMatrix();r.setSize(stage.clientWidth,stage.clientHeight)
zoom=1;let on=$('seat').checked;dist=storing?Math.max(5000,5350/ratio):Math.max(on?4500:3300,(on?3900:2810)/ratio)
let dir=[$('seat').checked?[1.22,.64,1.24]:[1.15,.82,1.34],[0,.12,1],[1,.001,0],[0,1,.001]][$('view').selectedIndex]
let hero=on&&$('view').selectedIndex===0;ctl.target.set(storing?-170:hero&&ratio>1?-130:0,storing?250:hero?375:330,storing?-60:on?170:-30);cam.position.copy(new T.Vector3(...dir).normalize().multiplyScalar(dist)).add(ctl.target);ctl.update()
}
new ResizeObserver(camera).observe(stage);camera()
function paint(){
short.paint()
for(let a of panels)a.skin.apply()
$('swatches').innerHTML=finishes.map((f,i)=>'<button class="swatch'+(i===finishIndex()?' active':'')+'" aria-pressed='+(i===finishIndex())+' aria-label="'+f.name+'" title="'+f.name+'" style="background:linear-gradient(135deg,'+f.swatch[1]+' 50%,'+f.swatch[0]+' 50%)"></button>').join('')+'<span id=finishname></span>'
$('swatches').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{setFinish(i);paint();$('swatches').querySelectorAll('button')[i].focus()})
label();printShop();if(tab===3)show()}
function label(){$('finishname').textContent=finish().name+' · +$'+finishTotal()}
$('reset').onclick=()=>{$('view').selectedIndex=0;$('explode').value=0;camera()}
$('view').onchange=camera
let lift=0
function seatMode(){let on=$('seat').checked;$('seatset').hidden=$('roll').hidden=!on;$('size').textContent=(on?'594 × 1560 × 715':'594 × 1000 × 715')+' mm frame  ·  15 mm ply + timber'
if(!on&&reach>140)reach=140;camera();if(tab===0)show()}
$('roll').onclick=()=>{$('mode').selectedIndex=1-$('mode').selectedIndex}
$('seat').onchange=()=>{reach=$('seat').checked?245:Math.min(reach,140);seatMode()}
$('turn').onclick=()=>ctl.autoRotate=!ctl.autoRotate
for(let id of ['plus','minus'])$(id).onclick=()=>cam.position.sub(ctl.target).multiplyScalar(id=='plus'?.84:1.19).add(ctl.target)
const cutTable=list=>'<table><tr><th>Part</th><th>Qty</th><th>U × V × T (mm)</th></tr>'+list.map(p=>'<tr><td>'+p.id+' · '+p.name+'</td><td>'+p.q+'</td><td>'+p.w+' × '+p.h+' × '+p.t+'</td></tr>').join('')+'</table>',table=cutTable(parts)
const boltText=(d,t)=>d.bolts.map(([m,e,use])=>m+' × '+boltLength(t,e)+' mm, '+use).join('. ')||'Not published in the source checked'
const deviceTable='<table><tr><th>Device</th><th>Bolts</th><th>Notes</th></tr>'+devices.slice(0,-1).map(d=>'<tr><td>'+d.name+'</td><td>'+boltText(d,15)+'</td><td>'+d.note+'</td></tr>').join('')+'</table>'
const prose=a=>a.map(([h,t],i)=>'<h3>'+(a===steps||a===stages||a===shortStages?i+1+'. ':'')+h+'</h3><p>'+t+'</p>').join('')
$('print').innerHTML='<h1>Apex 02 / Cut list</h1>'+table+prose(steps)+'<section><h1>Workshop notes</h1>'+prose(notes)+'</section><section><h1>Seat module</h1>'+cutTable(extras)+prose(seatNotes)+'<h1>Device bolt guide</h1><p>For a 15 mm deck. Recalculate for measured stock.</p>'+deviceTable+'</section><section><h1>Ottoman storage</h1><p>Closed size about '+(coverStyle?[710,1630,480]:closed).join(' × ')+' mm. Cosmetic cover only. Do not sit, stand or load it.</p>'+prose(stages)+packingPlan()+bayTable()+'</section><section><h1>Build the ottoman</h1>'+shellTable()+fabricPlan()+prose(stowNotes)+'</section><section><h1>Short footprint · prototype</h1><p>Optional and separate from the standard build. Closed size about '+closedShort.join(' × ')+' mm. Not built or load tested.</p>'+prose(shortStages)+shortPlan()+shortBayTable()+'</section><section><h1>Prototype cut list</h1>'+shortCutTable()+shortFabricPlan()+'</section><section><h1>Prototype build notes</h1>'+prose(shortNotes)+'</section><section><h1>Home finish guide</h1>'+prose(finishNotes)+'</section>'
$('paper').onclick=()=>window.print()
function download(name,data){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const inPrototype=()=>storing&&shortLayout
function kit(part){
if(inPrototype()){
 let files=shortKit(part)
 for(const name in files)if(typeof files[name]==='string')files[name]=strToU8(files[name])
 download('Apex-Short-'+(part?part.id:'prototype')+'.zip',zipSync(files));return
}
let files={...saveParts(),...(part?{}:saveStorage())},z={}
if(!part){
 files['Ottoman/Tufted-shopping.csv']=bom(false)
 files['Ottoman/Flat-shopping.csv']=bom(true)
 for(const [k,v] of Object.entries(shortKit()))files['Prototype-short/'+k]=v
 files['Ottoman/Options.txt']=alternatives.map(row=>row.join('\n')).join('\n\n')
}
if(!part||part.radii)files['Corner-templates.pdf']=cornerPDF
files['shopping.csv']=shoppingCsv();files['Workshop.txt']='APEX 02 • OPEN FRAME\n\n'+[...steps,...notes].map(a=>a.join('\n')).join('\n\n')+'\n\nSEAT MODULE\n\n'+seatNotes.map(a=>a.join('\n')).join('\n\n')+'\n\nDEVICE BOLTS FOR A 15 MM DECK\n\n'+devices.slice(0,-1).map(d=>d.name+'\n'+boltText(d,15)+'\n'+d.note+'\n'+d.url).join('\n\n')+'\n\nHOME FINISH GUIDE\n\n'+finishNotes.map(a=>a.join('\n')).join('\n\n')
for(let [k,v] of Object.entries(files))if(!part||k.endsWith('.csv')||k.endsWith('.txt')||k.endsWith('.pdf')||k.includes('/'+part.id+'-'))z[k]=typeof v=='string'?strToU8(v):v
download('Apex-02-'+(part?part.id:'build-kit')+'.zip',zipSync(z))}
$('pack').onclick=()=>kit()
const cornerBtn='<button class="row" id="cornerprint">↓ Corner templates · 1:1 PDF</button>'
function show(t=tab){
tab=t;buttons.forEach((b,i)=>b.classList.toggle('active',t==i))
let n=Math.ceil(+time.value);lastStep=n
if(t===0){
if(storing)return showStorage()
info.innerHTML='<h2>Assembly sequence</h2><p>15 core pieces &nbsp; / &nbsp; 6 stages &nbsp; / &nbsp; Metric</p>'+steps.map(([title],i)=>'<button class="step '+(i+1===n?'active':'')+'"><span>'+(i+1<=n?'✓':'0'+(i+1))+'</span>'+title+'</button>').join('')+'<div class=box>'+(n?steps[n-1][1]:'Press play to build the frame from the first pair of rails.')+'</div><div class=row><strong>Pedal reach</strong><select class=push id=reach>'+['Far','Middle','Near',...($('seat').checked?['With seat']:[])].map((v,i)=>'<option '+(reach==reaches[i]?'selected':'')+'>'+v+' · '+(20+reaches[i])+' mm</option>').join('')+'</select></div>'
info.querySelectorAll('.step').forEach((b,i)=>b.onclick=()=>go(i+1))
$('reach').onchange=e=>{reach=reaches[e.target.selectedIndex];if(+time.value<3)go(3)}
}else if(t===1){
const visibleParts=inPrototype()?protoParts:allParts
info.innerHTML=(inPrototype()?'<h2>Short prototype</h2><div class="box warn">Use short A and E only. The standard sheet has different holes. These are untested dimensions.</div><button class="dark" id="protoKit">↓ Short prototype kit</button><h3>Frame and sliding base</h3>':'<h2>Standard cut list</h2>'+cornerBtn)+(pick?partCard(pick)+'<button class="dark row" id=one>↓ '+pick.name+' · DXF / SVG / STL</button>':'<p>Select a part to see its outline, corner radii and hole centers in millimeters.</p>')+visibleParts.map(p=>(p===extras[0]?'<h3>Seat module</h3>':'')+'<button class="part '+(p===pick?'active':'')+'">'+p.id+' &nbsp; '+p.name+' × '+p.q+'<small>'+p.w+' × '+p.h+' × '+p.t+' · '+(p.t==38?'Timber':'Ply')+'</small></button>').join('')+'<p>Full-size routing profiles and 1:10 display prints. Device holes excluded.</p>'
info.querySelectorAll('.part').forEach((b,i)=>b.onclick=()=>{pick=pick===visibleParts[i]?null:visibleParts[i];if(extras.includes(pick)&&!$('seat').checked){$('seat').checked=true;seatMode()}time.value=6;stop();show(1)})
if(inPrototype()){
 $('protoKit').onclick=()=>kit()
 info.insertAdjacentHTML('beforeend','<h3>Stock and cover</h3>'+shortCutTable())
}
if(pick)$('one').onclick=()=>kit(pick)
}else if(t===3){shop()}else if(t===4){fit()}else{info.innerHTML='<h2>Workshop guide</h2>'+cornerBtn+'<button id=print2>Print guide & cut list</button>'+prose(notes)+'<h2>Seat module</h2>'+prose(seatNotes)+'<h2>Ottoman storage</h2>'+packingPlan()+bayTable()+prose(stages)+'<h2>Build the ottoman</h2>'+shellTable()+fabricPlan()+prose(stowNotes)+'<h2>Short footprint · prototype</h2><p>Optional and separate from the standard build. Not built or load tested.</p>'+shortPlan()+shortBayTable()+prose(shortStages)+'<h2>Prototype cut list</h2>'+shortCutTable()+coverPlan()+shortFabricPlan()+prose(shortNotes)+'<h2>Home finish guide</h2>'+prose(finishNotes);$('print2').onclick=()=>window.print()}
if($('cornerprint'))$('cornerprint').onclick=()=>download('Corner-templates.pdf',cornerPDF)
if(t===1&&pick)document.querySelector('aside').scrollTop=0
}
buttons.forEach((b,i)=>b.onclick=()=>{pick=null;show(i);document.querySelector('aside').scrollTop=0})
let device=0,thick=15,offset=centered(devices[0]),slider=['','','80']
function fit(){
info.innerHTML='<h2>Hardware fit</h2><label>Storage layout <select id="fitlayout"><option>Standard</option><option>Short prototype</option></select></label><div id="measure"></div><p>Bolt lengths from maker guidance. Fit is not a strength or torque rating.</p><select style="width:100%" id=device aria-label="Device">'+devices.map((d,i)=>'<option '+(i==device?'selected':'')+'>'+d.name+'</option>').join('')+'</select><label class=field>Measured deck thickness, mm<input id=thick type=number min=1 step=.1 value="'+thick+'"></label><div id=result></div><hr><h2>Seat slider check</h2><strong id=platform></strong><p>Measure from the pedal end of the selected platform. Assumes centered rails and 16 mm clearance around each bolt center. Check the mounting footprint separately.</p>'+['Holes, front to back','Holes, side to side','Front row from platform edge'].map((n,i)=>'<label class=field>'+n+'<input class=slider type=number min=0 value="'+slider[i]+'"></label>').join('')+'<div id=rails></div><p>Casters: <a rel="noopener" target="_blank" href="'+caster.url+'">'+caster.name+' instructions ↗</a></p>'
const mode=$('fitlayout')
mode.selectedIndex=Number(inPrototype())
mode.onchange=()=>{sliderResult();mountFit($('measure'),mode.selectedIndex?shortBays:bays);$('measure').querySelector('details').open=true}
mountFit($('measure'),inPrototype()?shortBays:bays)
$('device').onchange=e=>{device=e.target.selectedIndex;let d=devices[device];if(d.rows)offset=centered(d);result()}
$('thick').oninput=e=>{thick=+e.target.value;result()}
info.querySelectorAll('.slider').forEach((el,i)=>el.oninput=()=>{slider[i]=el.value;sliderResult()})
result();sliderResult()}
function result(){
let d=devices[device],k=decks[d.deck]
$('result').innerHTML='<div class=box><strong>'+(thick>0?boltText(d,thick):'Enter the deck thickness')+'</strong><br>'+d.note+(d.url?'<br><a rel="noopener" target="_blank" href="'+d.url+'">Maker source ↗</a>':'')+'</div>'+(d.rows?'<div id=plan></div><label class=field>First row from pedal edge, mm<input id=offset type=number value="'+offset+'"></label><div id=clear></div><button id=template>↓ Drill template · DXF / SVG</button>':'<p>No drill template. We have not found a published pattern for this device.</p>')
if(!d.rows)return
const draw=()=>{
let ok=patternFits(d,offset)
$('plan').innerHTML='<svg role="img" aria-label="Hole pattern on '+k.name+', pedal edge at top" viewBox="-6 -6 '+(k.w+12)+' '+(k.h+12)+'" style="width:100%"><rect width="'+k.w+'" height="'+k.h+'" fill="#f1dfc4" stroke="#8d673f" stroke-width="2"/>'+k.blocked.map(([x,y,w,h])=>'<rect x="'+Math.max(0,x)+'" y="'+y+'" width="'+Math.min(w,k.w-x,w+x)+'" height="'+h+'" fill="#8d673f66"/>').join('')+'<path d="M'+k.w/2+' 0V'+k.h+'" stroke="#8d673f" stroke-dasharray="8 6"/>'+d.rows.flatMap(r=>[-1,1].map(s=>'<circle cx="'+(k.w/2+s*d.half)+'" cy="'+(r+offset)+'" r="8" fill="'+(ok?'#202320':'#c54817')+'"/>')).join('')+'</svg>'
$('clear').className='box '+(ok?'ok':'warn');$('clear').textContent=ok?'Hole centers clear the timber and brace below. Confirm the position with the device in place.':'Pattern runs off the deck or into the timber below. Move it.'}
$('offset').oninput=e=>{offset=+e.target.value;draw()}
$('template').onclick=()=>{let z={};for(let [n,v] of Object.entries(saveTemplates()))if(n.includes(d.file))z[n]=strToU8(v);download(d.file+'.zip',zipSync(z))}
draw()}
function sliderResult(){
$('platform').textContent=$('fitlayout').selectedIndex?'Short U · 500 × 355 mm · bulkheads at 15, 177 and 340 mm':'Standard M · 560 × 550 mm · bulkheads at 5, 222 and 535 mm'
let blank=slider.some(v=>v===''),bad=blank?[]:seatCheck(...slider.map(Number),$('fitlayout').selectedIndex===1),el=$('rails')
el.className='box '+(blank?'':bad.length?'warn':'ok')
el.textContent=blank?'Checks that bolts miss the bulkheads and stay on the platform.':bad.length?bad.join(' '):'Bolt rows clear the bulkheads and platform edges. Now check seat width, full slider travel and wheel clearance on the real parts.'}
const combined=()=>(+total()+ +seatTotal()).toFixed(2),finished=()=>(+combined()+ +finishTotal()).toFixed(2)
const recliner=seatItems.find(i=>i[0].includes('recliner')),allIn=()=>(+finished()+ +stowTotal()-recliner[1]*recliner[2]).toFixed(2)
const shoppingCsv=()=>[prices(),...finishItems().map(([n,q,v,url])=>['Finish · '+finish().name+': '+n,q,v,(q*v).toFixed(2),url||'Allowance'].join(',')),'Finish subtotal,,,'+finishTotal()+',','Total with seat module and finish,,,'+finished()+',',...stowItems.map(([n,q,v,url])=>['Optional ottoman: '+n,q,v,(q*v).toFixed(2),url||'Allowance'].join(',')),'Optional ottoman subtotal · not in totals above,,,'+stowTotal()+',','All with ottoman and folding seat instead of recliner,,,'+allIn()+','].join('\n')

function choices(){
 const target=$('options');if(!target)return
 target.innerHTML=comparison()+'<div class=row><button id=flatcsv>↓ Flat list</button><button id=fullcsv>↓ Tufted list</button></div>'
 $('flatcsv').onclick=()=>download('Flat-shopping.csv',bom(true))
 $('fullcsv').onclick=()=>download('Tufted-shopping.csv',bom(false))
}
function shop(){
info.innerHTML='<h2>Shopping list</h2><div id=options></div><div class=box><small>With seat and casters · USD</small><h2 style="margin:3px 0" id=sum>$'+combined()+'</h2>Core frame · <span id=corecost>$'+total()+'</span> before tax<br>With '+finish().name.toLowerCase()+' finish · <span id=finishedcost>$'+finished()+'</span></div><p>Tap an item for its listing. Check local prices and actual stock dimensions. Nominal 19/32″ and 2 × 2 stock can vary.</p>'+items.map(([name,q,v,url],i)=>'<div class=row><div style="flex:1">'+(url?'<a rel="noopener" target="_blank" href="https://www.homedepot.com/'+url+'">'+name+'</a>':name)+'</div>'+q+' × $<input aria-label="Pack price '+i+'" type=number step=".01" min=0 value="'+v.toFixed(2)+'" style="width:70px;padding:7px 3px;border:1px solid #ddd;border-radius:5px"></div>').join('')+'<h3>Seat module · <span id=seatsum>$'+seatTotal()+'</span></h3><p>Included in the total above. Uses leftover timber, screws and glue from the core list. The base also fits a 4 × 4 ft sheet.</p>'+seatItems.map(([name,q,v,url],i)=>'<div class=row><div style="flex:1">'+(url?'<a rel="noopener" target="_blank" href="'+url+'">'+name+'</a>':name)+'</div>'+q+' × $<input class=seatprice aria-label="Seat price '+i+'" type=number step=".01" min=0 value="'+v.toFixed(2)+'" style="width:70px;padding:7px 3px;border:1px solid #ddd;border-radius:5px"></div>').join('')+'<h3>Finish · <span id=finishsum>$'+finishTotal()+'</span></h3><p>Extra to the main total. No parts change.</p>'+finishes.map((f,i)=>'<label class="pickfinish'+(i===finishIndex()?' active':'')+'"><input type=radio name=finish '+(i===finishIndex()?'checked':'')+'><b>'+f.name+'</b><span>+$'+f.items.reduce((n,a)=>n+a[1]*a[2],0).toFixed(2)+'</span><small>'+f.about+'</small></label>').join('')+Object.values(options).map(o=>'<label class=row><input type=checkbox class=extra '+(o.on?'checked':'')+'>'+o.name+'<span class=push>+$'+o.item[2].toFixed(2)+'</span></label>').join('')+finishItems().map(([name,q,v,url],i)=>'<div class=row><div style="flex:1">'+(url?'<a rel="noopener" target="_blank" href="'+url+'">'+name+'</a>':name)+'</div>'+q+' × $<input class=finishprice aria-label="Finish price '+i+'" type=number step=".01" min=0 value="'+v.toFixed(2)+'" style="width:70px;padding:7px 3px;border:1px solid #ddd;border-radius:5px"></div>').join('')+'<h3>Ottoman · optional · <span id=stowsum>$'+stowTotal()+'</span></h3><p>Shell, packing parts and a compact folding seat. Not in the totals above. Everything with this seat instead of the recliner: <strong id=allin>$'+allIn()+'</strong></p>'+stowItems.map(([name,q,v,url],i)=>'<div class=row><div style="flex:1">'+(url?'<a rel="noopener" target="_blank" href="'+url+'">'+name+'</a>':name)+'</div>'+q+' × $<input class=stowprice aria-label="Ottoman price '+i+'" type=number step=".01" min=0 value="'+v.toFixed(2)+'" style="width:70px;padding:7px 3px;border:1px solid #ddd;border-radius:5px"></div>').join('')+'<button id=csv>↓ Shopping CSV</button><p>Prices are examples, not live inventory. Includes spare fasteners. Excludes devices, device fixings, tools, brushes, delivery and labor.</p>'
choices();info.querySelectorAll('.seatprice').forEach((el,i)=>el.oninput=()=>{seatItems[i][2]=Math.max(0,+el.value);$('seatsum').textContent='$'+seatTotal();printShop()})
info.querySelectorAll('input[name=finish]').forEach((el,i)=>el.onchange=()=>{setFinish(i);paint();info.querySelectorAll('input[name=finish]')[i].focus()})
info.querySelectorAll('.extra').forEach((el,i)=>el.onchange=()=>{Object.values(options)[i].on=el.checked;paint();info.querySelectorAll('.extra')[i].focus()})
info.querySelectorAll('.stowprice').forEach((el,i)=>el.oninput=()=>{stowItems[i][2]=Math.max(0,+el.value);printShop()})
info.querySelectorAll('.finishprice').forEach((el,i)=>el.oninput=()=>{finishItems()[i][2]=Math.max(0,+el.value);$('finishsum').textContent='$'+finishTotal();label();printShop()})
info.querySelectorAll('input[type=number]:not(.seatprice):not(.finishprice):not(.stowprice)').forEach((el,i)=>el.oninput=()=>{items[i][2]=Math.max(0,+el.value);$('corecost').textContent='$'+total();printShop()})
$('csv').onclick=()=>download('shopping.csv',shoppingCsv())}
$('print').insertAdjacentHTML('beforeend','<section id="printed"></section>')
function printShop(){choices();if($('stowsum')){$('stowsum').textContent='$'+stowTotal();$('allin').textContent='$'+allIn()}if($('sum')){$('sum').textContent='$'+combined();$('finishedcost').textContent='$'+finished()}$('printed').innerHTML='<h1>Complete rig / $'+combined()+'</h1><h2>Core frame / $'+total()+'</h2><p>US retail examples before taxes, shipping, equipment, tools and labor. Check stock before buying.</p><table><tr><th>Item</th><th>Packs</th><th>Price</th><th>Line total</th></tr>'+items.map(([name,q,v])=>'<tr><td>'+name+'</td><td>'+q+'</td><td>$'+v.toFixed(2)+'</td><td>$'+(q*v).toFixed(2)+'</td></tr>').join('')+'</table><h2>Seat module / $'+seatTotal()+'</h2><table><tr><th>Item</th><th>Packs</th><th>Price</th><th>Line total</th></tr>'+seatItems.map(([name,q,v])=>'<tr><td>'+name+'</td><td>'+q+'</td><td>$'+v.toFixed(2)+'</td><td>$'+(q*v).toFixed(2)+'</td></tr>').join('')+'</table><h2>'+finish().name+' finish / $'+finishTotal()+'</h2><table><tr><th>Item</th><th>Packs</th><th>Price</th><th>Line total</th></tr>'+finishItems().map(([name,q,v])=>'<tr><td>'+name+'</td><td>'+q+'</td><td>$'+v.toFixed(2)+'</td><td>$'+(q*v).toFixed(2)+'</td></tr>').join('')+'</table><p>Total with finish: $'+finished()+'</p><h2 style="break-before:page">Optional ottoman / $'+stowTotal()+'</h2><table><tr><th>Item</th><th>Packs</th><th>Price</th><th>Line total</th></tr>'+stowItems.map(([name,q,v])=>'<tr><td>'+name+'</td><td>'+q+'</td><td>$'+v.toFixed(2)+'</td><td>$'+(q*v).toFixed(2)+'</td></tr>').join('')+'</table><p>All with ottoman, folding seat instead of recliner: $'+allIn()+'</p>'+comparison()+'<h2 style="break-before:page">Storage options & stock plan</h2>'+prose(alternatives)+timberPlan()}
$('fold').onclick=()=>{stop();time.value=6;goal=1-goal;$('explode').value=0;pick=null;show(0)}
function stop(){playing=false;$('play').textContent='▶'}
function go(n){stop();time.value=n;pick=null;show(0)}
$('prev').onclick=()=>go(Math.ceil(+time.value)-1);$('next').onclick=()=>go(Math.floor(+time.value)+1)
$('play').onclick=()=>{if(playing)return stop();if(time.value==6)time.value=0;pick=null;$('explode').value=0;playing=true;$('play').textContent='Ⅱ';show(0)}
time.oninput=()=>go(+time.value)
let down,ray=new T.Raycaster()
r.domElement.onpointerdown=e=>down=[e.clientX,e.clientY]
r.domElement.onpointerup=e=>{if(!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>4)return
let b=r.domElement.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam)
const targets=panels.filter(a=>a.root.visible).map(a=>a.board)
if(inPrototype())targets.push(...short.selectable.map(a=>a.board))
let hit=ray.intersectObjects(targets,false)[0]
pick=panels.find(a=>a.board===hit?.object)?.p
if(inPrototype()){
 const id=pick?.id||short.selectable.find(o=>o.board===hit?.object)?.id
 pick=protoParts.find(o=>o.id===id)
}
stop();if(pick||tab==1)show(1)}
// Compact storage. The slider value alone decides every position, so any value can be set for recording.
const bar=$('storageProgress'),atStage=()=>Math.ceil(+bar.value/10-1e-9)
function watchStorage(){
 stowTarget=null
 const dialog=$('film'),video=$('demo')
 const proto=storing&&shortLayout
const src=(location.protocol==='file:'?'https://techmore.github.io/apex-fold/':'')+(proto?'short.mp4':'storage.mp4')
video.src=src;dialog.querySelector('a').href=src
dialog.querySelector('b').textContent=proto?'Short prototype · 51 seconds':'Standard · 48 seconds'
dialog.querySelector('p').textContent=(proto?'The seat stays attached as the base retracts. Digital concept only. ':'The compact seat unbolts for storage. ')+'The cover cannot support a person.'
 dialog.showModal()
 video.play().catch(()=>{})
}
$('film').onclose=()=>$('demo').pause()
$('watch').onclick=watchStorage
function showStorage(){
let L=layout(),k=atStage(),now=k?L.stages[k-1]:['Ready to pack','Drag the slider or press play. Everything ends up inside the ottoman.']
info.innerHTML='<h2>Compact storage</h2><div class=layouts role=group aria-label="Storage layout"><button class=layoutpick aria-pressed='+!shortLayout+'><b>Standard</b>1630 mm long</button><button class=layoutpick aria-pressed='+shortLayout+'><b>Short · prototype</b>1135 mm long</button></div>'+(shortLayout?'<div class="box warn"><strong>Concept only. Not built or load tested.</strong><br>The seat base slides 495 mm into the frame. It needs a new base, extra rail holes and a hinged cover. 32% less floor, 95 mm taller.</div>':'')+'<p>Uses the compact folding seat. The recliner cannot pack inside.</p><button class="dark" id="watchStorage">▶ Watch the '+(shortLayout?'51':'48')+'s demo</button> <button id="unpack">Unpack</button><h3>Preview closed cover</h3><div style="display:grid;gap:5px">'+styles.map(([name,color],i)=>'<button class="coverpick" style="text-align:left;border-left:12px solid #'+color.toString(16)+'">'+name+' · $'+estimate(i>0,shortLayout)+'</button>').join('')+'</div><p>Full build estimates. See Costs for parts lists. The video shows oatmeal.</p><div class="box warn"><strong>Closed: '+L.size.join(' × ')+' mm</strong><br>Storage only. Do not sit, stand or load it.</div>'+L.stages.map(([t],i)=>'<button class="step stow '+(i+1===k?'active':'')+'"><span>'+(i+1<=k?'✓':i+1)+'</span>'+t+'</button>').join('')+'<div class=box id=stowtext><strong>'+now[0]+'</strong><br>'+now[1]+'</div><h3>Packing plan</h3>'+L.plan()+L.table()+'<p>Shown with a compact folding seat. The recliner is too large and would stay outside. Build details are in Guide, materials in Costs.</p>'
info.querySelectorAll('.coverpick').forEach((b,i)=>b.onclick=()=>{
 coverStyle=i;ottoman.style(styles[i],i>0);short.style(styles[i],i>0);
 window.apexStorage.set(100,{inside:false});showStorage()
})
info.querySelectorAll('.layoutpick').forEach((b,i)=>b.onclick=()=>{setLayout(i===1);info.querySelectorAll('.layoutpick')[i].focus()})
$('unpack').onclick=()=>runTo(0);$('watchStorage').onclick=watchStorage; $('watchStorage').after($('stowtext'))
info.querySelectorAll('.stow').forEach((b,i)=>b.onclick=()=>runTo((i+1)*10))}
// Changing layout restarts the sequence, because the stages differ.
function setLayout(on){if(on===shortLayout)return;shortLayout=on;bar.value=0;stowTarget=null;if(storing)showStorage()}
function enterStorage(){
if(storing)return
before={seat:$('seat').checked,type:$('seattype').selectedIndex,mode:$('mode').selectedIndex,gear:$('gear').checked,reach,time:time.value,explode:$('explode').value,angle,goal,lift}
stop();storing=true;pick=null;time.value=6;$('explode').value=0;$('seat').checked=true;$('gear').checked=true;$('seattype').selectedIndex=1;reach=245;angle=goal=0
document.body.classList.add('storing');seatMode();buttons[0].textContent='Storage';show(0)}
function exitStorage(){
if(!storing)return
storing=false;stowTarget=null;$('seat').checked=before.seat;$('seattype').selectedIndex=before.type;$('mode').selectedIndex=before.mode;$('gear').checked=before.gear;$('explode').value=before.explode;time.value=before.time;({reach,angle,goal,lift}=before)
document.body.classList.remove('storing');buttons[0].textContent='Assembly';seatMode();show(0)}
function runTo(v){enterStorage();stowTarget=matchMedia('(prefers-reduced-motion: reduce)').matches?null:v;if(stowTarget===null)bar.value=v}
$('store').onclick=()=>{bar.value=0;enterStorage();document.querySelector('aside').scrollTop=0}
$('storageExit').onclick=exitStorage
bar.oninput=()=>{stowTarget=null;enterStorage()}
$('storagePlay').onclick=()=>{if(stowTarget!==null)return stowTarget=null;runTo(+bar.value>=100?0:100)}
$('storagePrev').onclick=()=>runTo(Math.max(0,Math.ceil(+bar.value/10-.01)*10-10));$('storageNext').onclick=()=>runTo(Math.min(100,Math.floor(+bar.value/10+.01)*10+10))
// For scripts: apexStorage.set(0..100) draws that exact position before it returns.
// Pass {layout:'short'} or {layout:'standard'} to choose the layout. It stays selected until changed.
window.apexStorage={get stages(){return layout().stages.map(a=>a[0])},get layout(){return shortLayout?'short':'standard'},set(v,{inside=$('inside').checked,layout:want}={}){if(want)setLayout(want==='short');stowTarget=null;bar.value=v;$('inside').checked=inside;enterStorage();draw(performance.now(),0);return {progress:+bar.value,label:$('storageStep').textContent}},exit:exitStorage}
const tags=[['Wheel',wheel,[0,300,130]],['Pedals',pedals,[0,190,150]],['Compact seat',compact.seat,[0,250,0]],['Cables + fixings',packing.tub,[0,120,165]],['Ottoman shell',ottoman.shell,[0,720,0]],['Cables + fixings',short.tub,[0,220,130]],['Sliding seat base',short.base,[0,120,1010]],['Cover lid',short.lid,[0,90,0]]].map(([text,obj,at])=>{let el=document.createElement('div');el.className='tag';el.textContent=text;stage.append(el);return {el,text,obj,at:new T.Vector3(...at)}})
show();seatMode();paint()
let lastPose='',haze=new T.Fog(0xe6e1d8,5600,8600)
let then=performance.now()
function tick(now){let dt=Math.min(.2,(now-then)/1000);then=now;draw(now,dt);requestAnimationFrame(tick)}
function draw(now,dt){
const packLabel=inPrototype()?'↓ Short kit':'↓ Download build kit'
if($('pack').textContent!==packLabel)$('pack').textContent=packLabel
if(storing&&stowTarget!==null){let v=+bar.value,d=stowTarget-v;v+=Math.sign(d)*Math.min(Math.abs(d),dt*2.9);bar.value=v;if(v===stowTarget)stowTarget=null}
let L=layout(),st=storing?L.pose(bar.value):null,sh=!!st&&shortLayout
if(playing){time.value=+time.value+dt*.57;if(+time.value>=6)stop()}
let n=+time.value,e=$('explode').value/100
if(n<6||e>0)angle=goal=0
angle+=Math.sign(goal-angle)*Math.min(Math.abs(goal-angle),dt*.58)
let a=-Math.PI/2*(st?st.fold:T.MathUtils.smoothstep(angle,0,1)),moving=st?st.loose:angle!==goal
$('fold').textContent=goal?'Unfold ↑':'Fold ↓'
let msg=$('seat').checked&&$('mode').selectedIndex?'Transport · nobody aboard · park before use':moving?'Devices and lock bolts removed · support deck':goal?'Wheel frame folded · 420 mm high · refit all four locks':$('seat').checked?$('mode').selectedIndex?'Transport · nobody aboard · 19 mm maker-stated lift':'Drive mode · casters raised · frame on floor':'715 mm high · remove devices before folding'
if(st){let k=st.stage,name=k?L.stages[k-1][0]:'Ready to pack',label=(k?k+' / '+L.stages.length+' · ':'')+name,size=st.progress>=100?(sh?'Closed prototype ':'Closed ottoman ')+L.size.join(' × ')+' mm':sh&&st.base<=-495?'Retracted prototype 594 × 1065 × 523 mm':st.fold===1?'Folded frame 594 × 1560 × 420 mm':'Open frame 594 × 1560 × 715 mm'
msg=k===10?'Everything inside · storage only, do not sit':st.loose?'Lock bolts out · helper supports the deck':name
if($('storageStep').textContent!==label){$('storageStep').textContent=label;bar.setAttribute('aria-valuetext',label);if(tab===0)showStorage()}
if($('size').textContent!==size)$('size').textContent=size
$('storagePlay').textContent=stowTarget===null?(+bar.value>=100?'Unpack':'▶'):'Ⅱ'}
if($('status').textContent!==msg)$('status').textContent=msg

if(lastStep!==Math.ceil(n)&&tab==0)show()
$('counter').textContent=Math.ceil(n)+' / 6';$('percent').textContent=Math.round(e*100)+'%'
for(let {p,root,board,heads,start,delta,skin} of panels){
let f=T.MathUtils.smoothstep(n,p.step-1,p.step-.16)
root.visible=n>p.step-1&&(!extras.includes(p)||$('seat').checked);root.position.copy(start).addScaledVector(delta,e+1.8*(1-f))
if(p.id=='E')root.position.z+=reach+(sh?st.deck:0)
if(sh&&'KLM'.includes(p.id))root.visible=false
root.rotation.x=0
if('FGHI'.includes(p.id)){
root.rotation.x=a;let pivot=new T.Vector3(0,290,170);root.position.sub(pivot).applyAxisAngle(new T.Vector3(1,0,0),a).add(pivot)
}
board.material[0]=p.id===pick?.id?highlight:skin.face;heads.visible=e===0&&f===1&&!(sh&&p.id==='E')
if(heads.visible)for(let o of heads.children){
let {kind,lock}=o.userData,caps=options.caps.on
o.visible=!(lock&&moving)&&(kind==='screw'?$('fast').checked:kind==='cap'?caps:kind!=='hex'||!caps)
if(lock&&(kind==='cap'||kind==='hex'))o.material=$('fast').checked?cue:kind==='cap'?black:zinc}
}
wheel.visible=!goal&&!angle&&$('gear').checked&&n>=6;pedals.visible=!goal&&!angle&&$('gear').checked&&n>=3
let on=$('seat').checked,bits=on&&$('gear').checked&&n>=6&&e===0,target=on&&$('mode').selectedIndex&&n>=6?1:0
if(st)lift=st.lift;else lift+=Math.sign(target-lift)*Math.min(Math.abs(target-lift),dt*2)
// The rig stays put on screen, so the floor drops by the lift instead.
ground.position.set(0,-2-19*lift,on?230:-50);ground.scale.y=on?1.45:1
let small=$('seattype').selectedIndex===1;seat.visible=bits&&!small;compact.seat.visible=bits&&small;seat.position.z=695+ +$('slide').value;compact.seat.position.set(0,277,seat.position.z);compact.back.rotation.x=.16;for(let o of sliders)o.visible=bits&&!sh
casters.forEach((o,i)=>{let s=i%2?1:-1;if(i>1)o.g.position.set(s*(sh?265:280),0,sh?378:900)})
for(let o of casters){o.g.visible=on&&n>=6&&e===0;o.arm.position.y=14-33*lift}
$('roll').textContent=$('mode').selectedIndex?'Park to drive':'Transport mode'
let mm=+$('slide').value;$('slideout').textContent=mm?Math.abs(mm)+' mm '+(mm<0?'forward':'back'):'Center'
wheel.position.set(0,715+e*540,40);pedals.position.set(0,94+e*520,-530+reach-e*130);pedals.rotation.x=0
for(let o of [packing.shelf,packing.rest,packing.tub,ottoman.shell])o.visible=!!st&&!sh
short.root.visible=sh
if(sh)for(let {board,id,normal} of short.selectable){
 const m=pick?.id===id?highlight:normal
 if(Array.isArray(board.material))board.material[0]=m
 else board.material=m
}
looseBolts.forEach((o,i)=>{o.visible=!!st&&st.loose;if(st)o.position.set(...st.bolts[i].at)})
if(st){
wheel.visible=pedals.visible=true
for(let [o,q] of [[wheel,st.wheel],[pedals,st.pedals],[compact.seat,st.seat],...(sh?[]:[[packing.rest,st.rest],[packing.tub,st.tub],[ottoman.shell,st.shell]])])o.position.set(q[0],q[1],q[2])
pedals.rotation.x=st.pedals[3];if(sh){short.pose(st);short.see($('inside').checked)}else{ottoman.shell.rotation.y=st.shell[3];ottoman.see($('inside').checked)}compact.back.rotation.x=.16+(-Math.PI/2-.16)*st.back}
if(zoom!==1+e*.44){cam.position.sub(ctl.target).multiplyScalar((1+e*.44)/zoom).add(ctl.target);zoom=1+e*.44}
let inRoom=$('room').checked;home.room.visible=inRoom;scene.background=inRoom?haze.color:null;scene.fog=inRoom?haze:null;haze.near=Math.max(5600,dist*zoom+700);haze.far=haze.near+3000;home.room.position.y=-19*lift;studio.visible=!inRoom;studio.position.y=-3-19*lift
ctl.update();home.update(cam)
for(let {el,text,obj,at} of tags){
let own=obj===ottoman.shell||obj===packing.tub?!sh:obj===short.tub||obj===short.base||obj===short.lid?sh:true,shell=obj===ottoman.shell||obj===short.lid,on=!!st&&own&&(shell||st.progress<=90||$('inside').checked);el.hidden=!on;if(!on)continue
let words=shell&&st.progress>=100?'Closed · '+L.size.join(' × ')+' mm':text;if(el.textContent!==words)el.textContent=words
scene.updateMatrixWorld();cam.updateMatrixWorld();let v=obj===pedals?new T.Vector3(0,st.pedals[3]?at.y+190:at.y,0).add(obj.position):obj.localToWorld(at.clone());v.project(cam);el.style.transform='translate('+((v.x+1)/2*stage.clientWidth).toFixed(1)+'px,'+((1-v.y)/2*stage.clientHeight).toFixed(1)+'px) translate(-50%,-100%)'}
// Shadows only redraw when something moves.
let pose=[n,e,a,lift,mm,reach,on,moving,inRoom,$('gear').checked,$('fast').checked,options.caps.on,$('seattype').selectedIndex,st&&st.progress,$('inside').checked].join()
pose+=coverStyle+','+shortLayout;if(pose!==lastPose){lastPose=pose;r.shadowMap.needsUpdate=true}
r.render(scene,cam)}
requestAnimationFrame(tick)

function openLayout(){
 if(!location.hash||location.hash==='#short')window.apexStorage.set(100,{layout:'short',inside:false})
 else if(location.hash==='#standard'){exitStorage();setLayout(false)}
}
window.addEventListener('hashchange',openLayout)
openLayout()
