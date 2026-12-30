import {items,total,prices} from './costs'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {zipSync,strToU8} from 'fflate'
import {parts,saveParts} from './model'
import {steps,notes} from './notes'
const $=id=>document.getElementById(id),stage=$('stage'),scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,15000),r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
stage.prepend(r.domElement);r.setPixelRatio(Math.min(devicePixelRatio,2))
const ctl=new OrbitControls(cam,r.domElement);ctl.enableDamping=true;ctl.minDistance=480;ctl.maxDistance=7000
scene.add(new T.HemisphereLight(0xfffaff,0xd4cabb,1.8))
let sun=new T.DirectionalLight(0xfff5e1,2.05);sun.position.set(4,8,3);scene.add(sun)
let fill=new T.DirectionalLight(0xe6f2ff,.8);fill.position.set(-4,3,-5);scene.add(fill)
const tex=document.createElement('canvas');tex.width=1024;tex.height=512
let c=tex.getContext('2d');c.fillStyle='#dfb37f';c.fillRect(0,0,1024,512)
for(let i=0;i<4600;i++){let x=Math.random()*1200-200,y=Math.random()*512;c.strokeStyle=i%2?'#693e1715':'#fff7da26';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+130,y+Math.sin(y/25)*8,x+Math.random()*550,y+3);c.stroke()}
let grain=new T.CanvasTexture(tex);grain.colorSpace=T.SRGBColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(1/650,1/360)
const material=color=>new T.MeshStandardMaterial({color,roughness:.65}),wood=new T.MeshStandardMaterial({map:grain}),edge=material(0xbd8b58),ink=material(0x24282b),black=material(0x111415),steel=material(0x858e90),accent=material(0xff5119)
function mesh(g,m,parent,x=0,y=0,z=0){let a=new T.Mesh(g,m);parent.add(a);a.position.set(x,y,z);return a}
let panels=[],gear=[],pick=null
for(let p of parts)for(let j=0;j<p.q;j++){
let root=new T.Group(),[x,y,z]=p.pos,s=j?-1:1
if(j)x=-x-p.t
scene.add(root)
let board=mesh(p.geo,[wood,edge],root);board.applyMatrix4(p.mat)
let line=new T.LineSegments(new T.EdgesGeometry(p.geo,38),new T.LineBasicMaterial({color:0x62462e,transparent:true,opacity:.52}));board.add(line)
let heads=new T.Group();board.add(heads)
for(let [u,v,d] of p.holes){
let side=p.axis=='S'?s:1,depth=side>0?0:p.t
if((p.id=='A'||p.id=='J'&&v>105)&&d==9)continue
let head=mesh(new T.CylinderGeometry(d==9?12:4.6,d==9?12:4.6,d==9?2:1,24),ink,heads,u,v,depth-side*.6);head.rotation.x=Math.PI/2;if(p.id=="F"&&d===9)head.material=u===130?ink:accent
if(d==9){mesh(new T.CylinderGeometry(7.6,7.6,6,6),steel,heads,u,v,depth-side*4).rotation.x=Math.PI/2;mesh(new T.CylinderGeometry(8,8,8,6),ink,heads,u,v,depth+side*(p.id=='F'?36:34)).rotation.x=Math.PI/2}}
panels.push({p,board,heads,root,start:new T.Vector3(x,y,z),delta:new T.Vector3(p.away[0]*s,...p.away.slice(1))})
}
function box(g,m,w,h,d,x,y,z,b=5){return mesh(new RoundedBoxGeometry(w,h,d,3,b),m,g,x,y,z)}
function cylinder(g,m,rad,depth,x,y,z){let a=mesh(new T.CylinderGeometry(rad,rad,depth,48),m,g,x,y,z);a.rotation.x=Math.PI/2;return a}
let wheel=new T.Group(),pedals=new T.Group();scene.add(wheel,pedals)
box(wheel,ink,228,126,204,0,63,133,22);box(wheel,black,240,14,200,0,7,132)
for(let i=-4;i<=4;i++)box(wheel,black,8,4,102,i*17,126,130)
cylinder(wheel,black,42,95,0,76,270)
let rim=new T.Group();wheel.add(rim);rim.position.set(0,76,320);rim.rotation.x=-.20
mesh(new T.TorusGeometry(142,17,20,90),black,rim)
mesh(new T.TorusGeometry(142,17.8,20,12,.13),accent,rim).rotation.z=Math.PI/2-.065
for(let i of [-1,1]){box(rim,ink,124,38,17,i*78,4,0).rotation.z=i*.1;box(rim,steel,31,105,9,i*94,9,-27);for(let j of [0,1])cylinder(rim,j?accent:steel,6,5,i*(68+j*19),8,11)}
box(rim,ink,35,135,17,0,-72,0);cylinder(rim,ink,54,28,0,0,0);cylinder(rim,black,37,31,0,0,0);cylinder(rim,accent,15,33,0,0,0)
box(pedals,ink,378,32,290,0,16,160,12);box(pedals,black,356,10,110,0,36,240)
for(let x of [-117,0,117]){box(pedals,black,68,55,75,x,53,99);box(pedals,steel,24,123,17,x,105,100).rotation.x=-.28;let plate=box(pedals,ink,69,96,13,x,158,93);plate.rotation.x=-.3;for(let y of [-31,-15,1,17,33])box(plate,steel,51,4,2,0,y,7)}
let shadow=document.createElement('canvas');shadow.width=shadow.height=256;let ctx=shadow.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128);grad.addColorStop(0,'#35261166');grad.addColorStop(.7,'#35261120');grad.addColorStop(1,'#35261100');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
mesh(new T.PlaneGeometry(1190,1650),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}),scene,0,-2,-50).rotation.x=-Math.PI/2
const info=$('info'),time=$('time'),buttons=[...document.querySelectorAll('nav button')]
let angle=0,goal=0;let tab=0,reach=70,playing=false,lastStep=-1,dist,zoom=1,highlight=material(0xff6929)
function camera(){
let ratio=stage.clientWidth/stage.clientHeight
cam.aspect=ratio;cam.updateProjectionMatrix();r.setSize(stage.clientWidth,stage.clientHeight)
zoom=1;dist=Math.max(3300,2810/ratio)
let dir=[[1.15,.82,1.34],[0,.12,1],[1,.001,0],[0,1,.001]][$('view').selectedIndex]
ctl.target.set(0,330,-30);cam.position.copy(new T.Vector3(...dir).normalize().multiplyScalar(dist)).add(ctl.target);ctl.update()
}
new ResizeObserver(camera).observe(stage);camera()
$('reset').onclick=()=>{$('view').selectedIndex=0;$('explode').value=0;camera()}
$('view').onchange=camera
$('turn').onclick=()=>ctl.autoRotate=!ctl.autoRotate
for(let id of ['plus','minus'])$(id).onclick=()=>cam.position.sub(ctl.target).multiplyScalar(id=='plus'?.84:1.19).add(ctl.target)
let table='<table><tr><th>Part</th><th>Qty</th><th>U × V × T (mm)</th></tr>'+parts.map(p=>'<tr><td>'+p.id+' · '+p.name+'</td><td>'+p.q+'</td><td>'+p.w+' × '+p.h+' × '+p.t+'</td></tr>').join('')+'</table>'
const prose=a=>a.map(([h,t],i)=>'<h3>'+(a===steps?i+1+'. ':'')+h+'</h3><p>'+t+'</p>').join('')
$('print').innerHTML='<h1>Apex 02 / Cut list</h1>'+table+prose(steps)+'<section><h1>Workshop notes</h1>'+prose(notes)+'</section>'
$('paper').onclick=()=>window.print()
function download(name,data){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function kit(part){
let files=saveParts(),z={}
files['shopping.csv']=prices();files['Workshop.txt']='APEX 02 • OPEN FRAME\n\n'+[...steps,...notes].map(a=>a.join('\n')).join('\n\n')
for(let [k,v] of Object.entries(files))if(!part||k.endsWith('.csv')||k.endsWith('.txt')||k.includes('/'+part.id+'-'))z[k]=typeof v=='string'?strToU8(v):v
download('Apex-02-'+(part?part.id:'build-kit')+'.zip',zipSync(z))}
$('pack').onclick=()=>kit()
function show(t=tab){
tab=t;buttons.forEach((b,i)=>b.classList.toggle('active',t==i))
let n=Math.ceil(+time.value);lastStep=n
if(t===0){
info.innerHTML='<h2>Assembly sequence</h2><p>15 pieces &nbsp; / &nbsp; 6 stages &nbsp; / &nbsp; Metric</p>'+steps.map(([title],i)=>'<button class="step '+(i+1===n?'active':'')+'"><span>'+(i+1<=n?'✓':'0'+(i+1))+'</span>'+title+'</button>').join('')+'<div class=box>'+(n?steps[n-1][1]:'Press play to build the frame from the first pair of rails.')+'</div><div class=row><strong>Pedal reach</strong><select class=push id=reach>'+['Far','Middle','Near'].map((v,i)=>'<option '+(reach==i*70?'selected':'')+'>'+v+' · '+(20+70*i)+' mm</option>').join('')+'</select></div>'
info.querySelectorAll('.step').forEach((b,i)=>b.onclick=()=>go(i+1))
$('reach').onchange=e=>{reach=e.target.selectedIndex*70;if(+time.value<3)go(3)}
}else if(t===1){
info.innerHTML='<h2>Cut list</h2><p>Choose a part to highlight both copies where paired. All sizes in mm.</p>'+parts.map(p=>'<button class="part '+(p===pick?'active':'')+'">'+p.id+' &nbsp; '+p.name+' × '+p.q+'<small>'+p.w+' × '+p.h+' × '+p.t+' · '+(p.t==38?'Timber':'Ply')+'</small></button>').join('')+(pick?'<button class="dark row" id=one>↓ '+pick.name+' · DXF / SVG / STL</button>':'')+'<p>Full-size routing profiles and 1:10 display prints. Device holes excluded.</p>'
info.querySelectorAll('.part').forEach((b,i)=>b.onclick=()=>{pick=pick===parts[i]?null:parts[i];time.value=6;stop();show(1)})
if(pick)$('one').onclick=()=>kit(pick)
}else if(t===3){shop()}else{info.innerHTML='<h2>Workshop guide</h2><button id=print2>Print guide & cut list</button>'+prose(notes);$('print2').onclick=()=>window.print()}
}
buttons.forEach((b,i)=>b.onclick=()=>{pick=null;show(i);document.querySelector('aside').scrollTop=0})
function shop(){
info.innerHTML='<h2>Shopping list</h2><div class=box><small>Estimated USD · before tax</small><h2 style="margin:3px 0" id=sum>$'+total()+'</h2>Home Depot US · editable pack prices</div><p>Tap an item for its listing. Check local prices and actual stock dimensions. Nominal 19/32″ and 2 × 2 stock can vary.</p>'+items.map(([name,q,v,url],i)=>'<div class=row><div style="flex:1">'+(url?'<a rel="noopener" target="_blank" href="https://www.homedepot.com/'+url+'">'+name+'</a>':name)+'</div>'+q+' × $<input aria-label="Pack price '+i+'" type=number step=".01" min=0 value="'+v.toFixed(2)+'" style="width:70px;padding:7px 3px;border:1px solid #ddd;border-radius:5px"></div>').join('')+'<button id=csv>↓ Shopping CSV</button><p>Prices are examples, not live inventory. Includes spare fasteners. Excludes devices, device fixings, chair, tools, delivery, labor and finishing.</p>'
info.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>{items[i][2]=Math.max(0,+el.value);$('sum').textContent='$'+total();printShop()})
$('csv').onclick=()=>download('shopping.csv',prices())}
$('print').insertAdjacentHTML('beforeend','<section id="printed"></section>')
function printShop(){$('printed').innerHTML='<h1>Shopping list / $'+total()+'</h1><p>US retail examples before taxes, shipping, equipment, tools and labor. Check stock before buying.</p><table><tr><th>Item</th><th>Packs</th><th>Price</th><th>Line total</th></tr>'+items.map(([name,q,v])=>'<tr><td>'+name+'</td><td>'+q+'</td><td>$'+v.toFixed(2)+'</td><td>$'+(q*v).toFixed(2)+'</td></tr>').join('')+'</table>'+prose(notes.slice(1,3))}
printShop()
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
let hit=ray.intersectObjects(panels.filter(a=>a.root.visible).map(a=>a.board),false)[0]
pick=panels.find(a=>a.board===hit?.object)?.p;stop();if(pick||tab==1)show(1)}
show()
let then=performance.now()
function tick(now){
let dt=Math.min(.2,(now-then)/1000);then=now
if(playing){time.value=+time.value+dt*.57;if(+time.value>=6)stop()}
let n=+time.value,e=$('explode').value/100
if(n<6||e>0)angle=goal=0
angle+=Math.sign(goal-angle)*Math.min(Math.abs(goal-angle),dt*.58)
let a=-Math.PI/2*T.MathUtils.smoothstep(angle,0,1),moving=angle!==goal
$('fold').textContent=goal?'Unfold ↑':'Fold ↓'
let msg=moving?'Devices and lock bolts removed · support deck':goal?'Folded · 420 mm high · refit all four locks':'715 mm high · remove devices before folding'
if($('status').textContent!==msg)$('status').textContent=msg

if(lastStep!==Math.ceil(n)&&tab==0)show()
$('counter').textContent=Math.ceil(n)+' / 6';$('percent').textContent=Math.round(e*100)+'%'
for(let {p,root,board,heads,start,delta} of panels){
let f=T.MathUtils.smoothstep(n,p.step-1,p.step-.16)
root.visible=n>p.step-1;root.position.copy(start).addScaledVector(delta,e+1.8*(1-f))
if(p.id=='E')root.position.z+=reach
root.rotation.x=0
if('FGHI'.includes(p.id)){
root.rotation.x=a;let pivot=new T.Vector3(0,290,170);root.position.sub(pivot).applyAxisAngle(new T.Vector3(1,0,0),a).add(pivot)
if(p.id=='F')heads.children.forEach((o,i)=>o.visible=!moving||i<3||i>=9)
}
board.material[0]=p===pick?highlight:wood;heads.visible=$('fast').checked&&e===0&&f===1
}
wheel.visible=!goal&&!angle&&$('gear').checked&&n>=6;pedals.visible=!goal&&!angle&&$('gear').checked&&n>=3
wheel.position.set(0,715+e*540,40);pedals.position.set(0,94+e*520,-530+reach-e*130)
if(zoom!==1+e*.44){cam.position.sub(ctl.target).multiplyScalar((1+e*.44)/zoom).add(ctl.target);zoom=1+e*.44}
ctl.update();r.render(scene,cam);requestAnimationFrame(tick)}
requestAnimationFrame(tick)
