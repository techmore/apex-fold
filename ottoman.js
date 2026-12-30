// Viewer models for compact storage: device stand-ins, folding seat, packing parts and upholstered shell.
import * as T from 'three'
import {canvas,texture,material,fabric,leather} from './look'
import {shellBoxes,loose} from './storage'
const group=()=>new T.Group()
// Built to the published Logitech G923 envelope: 270 × 278 × 260 mm. Shape is illustrative.
export function makeWheel(box,mesh,{ink,black,steel,accent}){
let g=group(),cyl=(p,m,r,d,x,y,z)=>{mesh(new T.CylinderGeometry(r,r,d,48),m,p,x,y,z).rotation.x=Math.PI/2}
box(g,ink,204,150,126,0,82,67,20);box(g,black,236,14,126,0,7,64)
for(let i=-4;i<=4;i++)box(g,black,7,3,70,i*16,157,66,1)
cyl(g,black,36,62,0,142,155)
let rim=group();g.add(rim);rim.position.set(0,142,207);rim.rotation.x=-.2
mesh(new T.TorusGeometry(119,16,20,90),black,rim);mesh(new T.TorusGeometry(119,16,20,12,.13),accent,rim).rotation.z=Math.PI/2-.065
for(let i of [-1,1]){box(rim,ink,104,34,16,i*64,4,0).rotation.z=i*.1;box(rim,steel,26,88,8,i*78,8,-22,3);for(let j of [0,1])cyl(rim,j?accent:steel,5,5,i*(56+j*16),7,10)}
box(rim,ink,30,112,16,0,-60,0);cyl(rim,ink,46,26,0,0,0);cyl(rim,black,32,30,0,0,0);cyl(rim,accent,13,32,0,0,0)
return g}
// Published G923 pedal set envelope: 428.5 × 167 × 311 mm.
export function makePedals(box,mesh,{ink,black,steel}){
let g=group();box(g,ink,428.5,28,311,0,14,155.5,11);box(g,black,404,6,112,0,30,246,3)
for(let x of [-132,0,132]){box(g,black,74,48,82,x,48,66);box(g,steel,24,92,14,x,84,88).rotation.x=-.28
let plate=box(g,ink,72,88,12,x,118,90);plate.rotation.x=-.3;for(let y of [-28,-14,0,14,28])box(plate,steel,54,4,2,0,y,6.5,1)}
return g}
// Generic folding seat with its slider adapter. Not supplier geometry.
export function makeCompactSeat(box,mesh,{black,steel},ply){
let g=group(),back=group();box(g,ply,400,15,400,0,7.5,0,2)
box(g,black,330,14,330,0,22,0,3);box(g,leather,410,66,405,0,62,-12,26);box(g,fabric,292,34,372,0,105,-14,16)
for(let s of [-1,1])box(g,steel,8,120,46,s*201,115,192,3)
g.add(back);back.position.set(0,170,215)
box(back,leather,392,440,62,0,180,14,28);box(back,fabric,288,390,30,0,176,-30,14)
for(let y of [70,176,282])box(back,black,270,2,2,0,y,-44.5,.8)
return {seat:g,back}}
export function makePacking(box,mesh,{black,accent},ply){
let solid=(g,m,[a,b,c,d,e,f],r=2)=>box(g,m,b-a,d-c,f-e,(a+b)/2,(c+d)/2,(e+f)/2,r)
let shelf=group(),rest=group(),tub=group();solid(shelf,ply,loose.shelf);solid(rest,ply,loose.restTop);for(let b of loose.restLegs)solid(rest,ply,b)
let grey=material(0x5d6550,.7);for(let b of [[-135,135,0,5,0,330],[-135,-131,5,96,0,330],[131,135,5,96,0,330],[-131,131,5,96,0,4],[-131,131,5,96,326,330]])solid(tub,grey,b,1.5)
for(let [x,z,r] of [[-62,235,48],[58,245,44]])for(let i=0;i<4;i++)mesh(new T.TorusGeometry(r+i%2*4,4.5,10,48),i%3?black:accent,tub,x,58+i*8,z).rotation.x=Math.PI/2
return {shelf,rest,tub,solid}}
// Shared upholstery look for the shell and the short prototype's cover.
export function makeCloth(){
let weave=texture(canvas(128,128,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){let v=226+((x*13+y*29+(x*y)%37)%24);c.fillStyle='rgb('+v+','+v+','+(v-5)+')';c.fillRect(x+((y/4)%2)*2,y,3,3)}}))
weave.wrapS=weave.wrapT=T.RepeatWrapping
let map=k=>{let t=weave.clone();t.repeat.set(k,k);t.needsUpdate=true;return t}
let side=new T.MeshStandardMaterial({color:0xc4b196,map:map(1/90),bumpMap:map(1/90),bumpScale:.8,roughness:.95}),top=side.clone(),trim=material(0x9a6239,.6)
top.map=top.bumpMap=weave.clone();top.map.repeat.set(9,9);top.map.needsUpdate=true
return {side,top,trim}}
export function makeShell(mesh,box,solid,ply){
let shell=group()
let {side,top,trim}=makeCloth(),inner=ply.clone()
let round=(w,d,r)=>{let s=new T.Shape(),x=w/2,z=d/2;s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.absarc(x-r,-z+r,r,-Math.PI/2,0);s.lineTo(x,z-r);s.absarc(x-r,z-r,r,0,Math.PI/2);s.lineTo(-x+r,z);s.absarc(-x+r,z-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-z+r);s.absarc(-x+r,-z+r,r,Math.PI,Math.PI*1.5);return s}
let ring=round(708,1628,20);ring.holes.push(round(690,1610,1))
let cloth=mesh(new T.ExtrudeGeometry(ring,{depth:455,bevelEnabled:false,curveSegments:8}),side,shell,0,470,0);cloth.rotation.x=Math.PI/2
const pad=box(shell,top,710,62,1630,0,499,0,22)
let line=(w,d,r,y,k)=>{let pts=round(w,d,r).getSpacedPoints(260).slice(0,-1).map(p=>new T.Vector3(p.x,y,p.y));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),520,k,8,true),trim,shell)}
const trimStart=shell.children.length;line(706,1626,22,472,5);line(704,1624,20,24,4.5)
line(690,1610,22,525.5,2.4)
const trims=shell.children.slice(trimStart);for(let x of [-1,1])for(let z of [-1,1])mesh(new T.CylinderGeometry(1.4,1.4,440,8),side,shell,x*348.5,247,z*808.5)
for(let b of Object.values(shellBoxes))solid(shell,inner,b,1)
// Covered buttons sit in shallow dimples, shown as a dark ring under each button.
let dimple=new T.MeshBasicMaterial({map:texture(canvas(64,64,c=>{let q=c.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'#5a452e70');q.addColorStop(1,'#5a452e00');c.fillStyle=q;c.fillRect(0,0,64,64)})),transparent:true,depthWrite:false})
const buttonStart=shell.children.length;for(let x of [-165,165])for(let i=-2;i<=2;i++){let d=mesh(new T.PlaneGeometry(120,120),dimple,shell,x,530.6,i*310);d.rotation.x=-Math.PI/2;mesh(new T.SphereGeometry(17,24,12),side,shell,x,530,i*310).scale.y=.32}
let mats=[side,top,trim,inner],clear=null
return {shell,style([name,color,edge],flat){
 side.color.setHex(color);top.color.setHex(color);trim.color.setHex(edge)
 pad.scale.y=flat?12/62:1;pad.position.y=flat?474:499
 for(const item of [...trims,...shell.children.slice(buttonStart)])item.visible=!flat
 },see(on){if(on===clear)return;clear=on;mats.forEach((m,i)=>{m.transparent=on;m.opacity=on?[.13,.1,.65,.12][i]:1;m.depthWrite=!on;m.needsUpdate=true});dimple.visible=!on;shell.traverse(o=>{if(o.isMesh)o.castShadow=!on&&o.material!==dimple})}}}
