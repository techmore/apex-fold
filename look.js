// Viewer-only appearance. Nothing here is used by the cut files in model.js.
import * as T from 'three'
import {sample} from './model'
import {finish,options,painted} from './finish'
const hash=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function noise(x,y){
let i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j
f=f*f*(3-2*f);g=g*g*(3-2*g)
let a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1)
return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}
export function canvas(w,h,draw){
let el=document.createElement('canvas');el.width=w;el.height=h
draw(el.getContext('2d'),w,h);return el}
export function texture(el,color=true){
let t=new T.CanvasTexture(el);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8
if(color)t.colorSpace=T.SRGBColorSpace
return t}
const pixels=(w,h,f)=>canvas(w,h,c=>{
let im=c.createImageData(w,h)
for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){let [r,g,b]=f(x,y);im.data[k]=r;im.data[k+1]=g;im.data[k+2]=b;im.data[k+3]=255}
c.putImageData(im,0,0)})
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// Flat-sawn growth rings: distance from a wandering, tapering heart. 1024 × 512 covers 1250 × 625 mm.
const pine=pixels(1024,512,(x,y)=>{
let heart=(y<256?125:385)+34*(noise(x/330,y<256?2:9)-.5),h=16+70*noise(x/420,y<256?4:7)
let d=Math.hypot(y-heart,h)+7*noise(x/150,y/38)
let ring=d/12.5%1,late=Math.pow(ring,3.2)*(ring>.96?(1-ring)*25:1)
let fibre=noise(x/46,y*1.3)*.5+noise(x/9,y*2.1)*.22
let tone=mix([235,205,160],[199,146,91],Math.min(1,late*.62+fibre*.24+.12*noise(x/240,y/90)))
for(let [kx,ky,s] of [[262,300,7],[790,170,9]]){let q=Math.hypot((x-kx)/1.5,y-ky)/s;if(q<2.4)tone=mix(tone,[126,76,42],Math.max(0,1-q/2.4)*(q<1?.85:.5))}
return tone})
const plies=pixels(256,64,(x,y)=>{
let p=y/64*5,i=Math.floor(p),f=p-i,n=noise(x/(i%2?3:26),y/3+i*9)
return f<.05||f>.95?[136,96,60]:mix(i%2?[196,155,108]:[226,193,146],[168,122,78],n*.42)})
const grain=texture(pine),ply=texture(plies)
ply.repeat.set(1/260,1/15)
// Copy of a part with hand-finished edges and the same envelope. Filled screw holes are left out.
// Decks I and M get a 3 mm chamfer on top. Their lower edge stays square to meet the panels below.
export function visual(p){
let s=new T.Shape(sample(p.outline).map(([x,y])=>new T.Vector2(x,y)))
for(let [u,v,d] of p.holes)if(d===9){let h=new T.Path();h.absarc(u,v,d/2,0,Math.PI*2,true);s.holes.push(h)}
let deck=p.id==='I'||p.id==='M',r=deck?3:1.5,g=new T.ExtrudeGeometry(s,{depth:p.t-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelOffset:-r,bevelSegments:deck?1:2,curveSegments:14})
g.translate(0,0,r)
if(deck){
let a=g.attributes.position,R=p.radii[0]
for(let i=0;i<a.count;i++){
if(a.getZ(i)>.01)continue
let x=a.getX(i),y=a.getY(i),cx=Math.min(p.w-R,Math.max(R,x)),cy=Math.min(p.h-R,Math.max(R,y)),l=Math.hypot(x-cx,y-cy)
if(l>1)a.setXY(i,cx+(x-cx)*R/l,cy+(y-cy)*R/l)}
g.computeVertexNormals()}
return g}
// Grain follows the sheet layout: F is nested sideways, everything else runs along U.
export function boardMaterials(p,i){
let map=grain.clone();map.repeat.set(1/1250,1/625);map.offset.set(hash(i,3),hash(i,8))
if(p.id==='F')map.rotation=Math.PI/2
let face=new T.MeshStandardMaterial({roughness:.58}),edge=new T.MeshStandardMaterial({roughness:.7})
return {face,edge,apply(){
let f=finish(),paint=f.paint&&painted.includes(p.id)
face.map=paint?null:map;face.bumpMap=map;face.bumpScale=paint?.25:.6;face.color.set(paint?f.paint:f.wood);face.roughness=paint?.68:.55
edge.map=paint?null:p.t===38||options.band.on?map:ply;edge.color.set(paint?f.paint:f.wood)
face.needsUpdate=edge.needsUpdate=true}}}
export const material=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
const weave=texture(pixels(64,64,(x,y)=>{let v=150+60*(((x>>2)+(y>>2))%2)+40*hash(x,y);return [v,v,v]}),false)
weave.repeat.set(9,9)
const hide=texture(pixels(128,128,(x,y)=>{let v=120+90*noise(x/3,y/3)+40*noise(x/1.4,y/1.4);return [v,v,v]}),false)
hide.repeat.set(4,4)
export const fabric=new T.MeshStandardMaterial({color:0x6d675e,roughness:.95,bumpMap:weave,bumpScale:1.4})
export const leather=new T.MeshStandardMaterial({color:0x2c2b2a,roughness:.56,bumpMap:hide,bumpScale:.8})
export const oak=()=>{
let t=texture(pixels(1024,1024,(x,y)=>{
let row=Math.floor(y/128),shift=hash(row,1)*1024,plank=Math.floor((x+shift)/512),gap=y%128<1.6||(x+shift)%512<1.6
let n=noise(x/70+row*31,y/3.2)*.55+noise(x/18,y/1.7+row*7)*.25,base=mix([176,166,152],[156,145,130],hash(row,plank+4)*.45+n*.45)
return gap?[132,121,107]:base}))
t.wrapS=t.wrapT=T.RepeatWrapping;return t}
