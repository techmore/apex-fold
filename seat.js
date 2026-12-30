// Illustrative reclining seat, not supplier geometry. Origin is the slider center.
import * as T from 'three'
import {fabric,leather,material} from './look'
const tube=(pts,r,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed),closed?90:44,r,14,closed)
export function makeSeat(box,mesh,black,steel){
let seat=new T.Group(),piping=material(0xa98259,.7)
const bolster=(g,pts,r)=>{mesh(tube(pts,r),leather,g);for(let p of [pts[0],pts.at(-1)])mesh(new T.SphereGeometry(r,24,16),leather,g,...p)}
// Cushion
for(let x of [-160,160])box(seat,black,34,14,330,x,284,0,2)
box(seat,leather,452,62,470,0,323,-32,26)
for(let i=0;i<4;i++)box(seat,fabric,296,38,97,0,358-(i===0?5:0),-206+i*98,17)
for(let s of [-1,1])bolster(seat,[[s*192,346,-218],[s*196,361,-120],[s*196,362,20],[s*190,350,130]],35)
mesh(tube([[-150,366,-250],[0,369,-258],[150,366,-250]],3),piping,seat)
// Adjuster bar and recliner hardware
mesh(tube([[-160,280,-150],[-158,278,-255],[-120,276,-282],[120,276,-282],[158,278,-255],[160,280,-150]],6),black,seat)
for(let s of [-1,1]){
box(seat,black,9,96,150,s*231,330,150,4);mesh(new T.CylinderGeometry(33,33,14,40),black,seat,s*238,362,186).rotation.z=Math.PI/2}
let lever=box(seat,black,12,20,118,247,372,130,6);lever.rotation.x=.16
// Back, with a tapered shoulder outline
let back=new T.Group();seat.add(back);back.position.set(0,350,190);back.rotation.x=.22
let o=new T.Shape();o.moveTo(-205,0);o.lineTo(205,0)
o.bezierCurveTo(226,140,246,300,240,440);o.bezierCurveTo(236,530,150,560,138,640);o.bezierCurveTo(132,700,130,740,112,768)
o.bezierCurveTo(92,790,-92,790,-112,768);o.bezierCurveTo(-130,740,-132,700,-138,640);o.bezierCurveTo(-150,560,-236,530,-240,440);o.bezierCurveTo(-246,300,-226,140,-205,0)
let shell=new T.ExtrudeGeometry(o,{depth:26,bevelEnabled:true,bevelSize:20,bevelThickness:22,bevelOffset:-20,bevelSegments:7,curveSegments:22})
// UVs arrive in mm. Scale them to suit the grain texture.
let uv=shell.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/300,uv.getY(i)/300)
mesh(shell,leather,back,0,0,-12)
for(let i=0;i<6;i++)box(back,fabric,i>4?252:270,76,34,0,72+i*77,-42,16)
for(let s of [-1,1]){
bolster(back,[[s*186,40,-44],[s*200,170,-72],[s*208,330,-70],[s*192,470,-44]],36)
box(back,black,62,26,8,s*62,582,-34,4);box(back,black,62,26,8,s*62,582,36,4)}
box(back,leather,216,122,44,0,684,-38,20);box(back,fabric,150,74,14,0,684,-58,7)
let edge=o.getSpacedPoints(90).slice(0,-1).map(p=>[p.x*.955,p.y*.985+6,31])
mesh(tube(edge,2.6,true),piping,back)
box(back,leather,300,330,10,0,250,38,5)
mesh(tube([[-146,418,44],[-60,410,45],[60,410,45],[146,418,44]],2.6),piping,back)
return seat}
