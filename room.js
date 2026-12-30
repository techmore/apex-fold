// Optional home setting. Sizes are typical furniture, shown for scale only.
import * as T from 'three'
import {canvas,texture,material,oak} from './look'
export function makeRoom(box,mesh){
let room=new T.Group(),rear=new T.Group(),side=new T.Group();room.add(rear,side)
let wall=material(0xdfddd7,.95),trim=material(0xf3efe7,.8),wood=material(0x7a5a41,.6),black=material(0x1b1d1e,.5)
let map=oak();map.repeat.set(5.5,5.5)
let floor=mesh(new T.PlaneGeometry(9000,9000),new T.MeshStandardMaterial({map,roughness:.62}),room,0,-3,900);floor.rotation.set(-Math.PI/2,0,Math.PI/2)
mesh(new T.PlaneGeometry(9000,6000),wall,rear,1500,3000,-1500);box(rear,trim,9000,95,16,1500,45,-1492,3)
let left=mesh(new T.PlaneGeometry(9000,6000),wall,side,-1750,3000,3000);left.rotation.y=Math.PI/2;box(side,trim,16,95,9000,-1742,45,3000,3)
// Media console, 1600 wide, and a 43 inch screen
box(rear,wood,1600,24,380,0,470,-1270,4);box(rear,wood,1600,24,380,0,150,-1270,4)
for(let x of [-788,-262,262,788])box(rear,wood,24,300,376,x,310,-1270,3)
for(let x of [-525,525])box(rear,trim,498,284,14,x,310,-1084,4)
for(let x of [-700,700])box(rear,black,26,140,300,x,70,-1270,3)
let view=canvas(512,288,(c,w,h)=>{
let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4f6472');g.addColorStop(.5,'#d9a67e');g.addColorStop(.56,'#5b5d50');g.addColorStop(1,'#353a33');c.fillStyle=g;c.fillRect(0,0,w,h)
for(let [y,a,col] of [[150,26,'#6f7470'],[160,15,'#525a50']]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,y-a*Math.sin(x/61+a)-a*.4*Math.sin(x/23));c.lineTo(w,h);c.fill()}
c.fillStyle='#3a3b3c';c.beginPath();c.moveTo(250,165);c.quadraticCurveTo(282,205,60,h);c.lineTo(420,h);c.quadraticCurveTo(330,205,262,165);c.fill()
c.strokeStyle='#e9e2d2';c.lineWidth=3;c.setLineDash([16,18]);c.beginPath();c.moveTo(256,170);c.quadraticCurveTo(306,215,240,h);c.stroke()})
box(rear,black,972,562,32,0,822,-1300,6);mesh(new T.PlaneGeometry(952,536),new T.MeshBasicMaterial({map:texture(view),toneMapped:false}),rear,0,824,-1283)
box(rear,black,420,14,200,0,489,-1280,4);box(rear,black,60,70,40,0,520,-1300,4)
// Floor lamp and plant
let shade=new T.MeshStandardMaterial({color:0xfff2dc,emissive:0xffd9a0,emissiveIntensity:.45,roughness:.9,side:T.DoubleSide})
mesh(new T.CylinderGeometry(130,140,22,48),black,rear,1180,11,-1120);mesh(new T.CylinderGeometry(9,9,1400,16),black,rear,1180,710,-1120);mesh(new T.CylinderGeometry(135,190,250,48,1,true),shade,rear,1180,1480,-1120)
let pot=material(0xb9aa96,.9),leaf=new T.MeshStandardMaterial({color:0x4d6244,roughness:.7,side:T.DoubleSide})
mesh(new T.CylinderGeometry(150,115,270,48),pot,rear,-1250,135,-1180);mesh(new T.CylinderGeometry(138,138,8,40),material(0x3a2e25,1),rear,-1250,268,-1180)
for(let i=0;i<15;i++){
let a=i*2.4,l=480+(i*97%360),g=new T.PlaneGeometry(95,l,4,14),p=g.attributes.position
for(let k=0;k<p.count;k++){let t=p.getY(k)/l+.5,x=p.getX(k);p.setXYZ(k,x*Math.pow(Math.sin(Math.PI*(.06+t*.92)),.7),t*l*(1-.24*t),t*t*l*(.3+i%4*.1)+Math.abs(x)*.25)}
g.computeVertexNormals();mesh(g,leaf,rear,-1250,262,-1180).rotation.y=a}
rear.position.set(-330,0,-420);side.position.set(-150,0,-420)
return {room,update(cam){rear.visible=cam.position.z>-1700;side.visible=cam.position.x>-1600}}}
