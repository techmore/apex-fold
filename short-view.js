// Viewer models for the short-footprint prototype. Geometry comes from short.js.
import * as T from 'three'
import {boardMaterials,material} from './look'
import {makeCloth} from './ottoman'
import {deckRows,shortParts,samplePart,guides,pinsAt,shortTub,cover,plinth,shortWall} from './short'
export function makeShort(box,mesh,{ink,black,steel,accent},ply,zinc){
let selectable=[];let root=new T.Group(),base=new T.Group(),knobs=new T.Group(),pins=[],skins=[],group=()=>{let g=new T.Group();root.add(g);return g}
let solid=(g,m,[a,b,c,d,e,f],r=2)=>box(g,m,b-a,d-c,f-e,(a+b)/2,(c+d)/2,(e+f)/2,r)
root.add(base,knobs)
for(let p of shortParts){let s=new T.Shape(samplePart(p).map(q=>new T.Vector2(...q)));for(let [u,v,d] of p.holes){let h=new T.Path();h.absarc(u,v,d/2,0,Math.PI*2,true);s.holes.push(h)}
let geo=new T.ExtrudeGeometry(s,{depth:15,bevelEnabled:false,curveSegments:12}),mat=p.axis=='S'?new T.Matrix4().makeRotationY(-Math.PI/2).setPosition(15,0,0):p.axis=='H'?new T.Matrix4().makeRotationX(Math.PI/2).setPosition(0,15,0):new T.Matrix4()
for(let at of p.at){let look=boardMaterials({id:'STW'.includes(p.id)?'K':'M',t:15},60+skins.length);skins.push(look);let g=new T.Group();(p.fixed?root:base).add(g);g.position.set(...at);let board=mesh(geo,[look.face,look.edge],g);board.applyMatrix4(mat);selectable.push({board,id:p.id,normal:look.face})}}
for(let x of [-160,160])box(base,steel,36,12,340,x,271,620,2)
for(let b of guides)selectable.push({board:solid(root,ply,b,1),id:"X",normal:ply})
// Captive bolts and knobs move out to their stops but never leave the rig.
let rod=(g,m,r,l,x)=>{mesh(new T.CylinderGeometry(r,r,l,28),m,g,x,0,0).rotation.z=Math.PI/2}
for(let s of [-1,1])for(let z of pinsAt){let g=group();g.position.set(s*265,60,z);rod(g,zinc,4,90,s*-44);rod(g,zinc,11,2,s*1);rod(g,black,9.5,8,s*6);pins.push([g,s])}
for(let x of [-231,231])for(let z of deckRows){let g=new T.Group();knobs.add(g);g.position.set(x,94,z);mesh(new T.CylinderGeometry(3,3,34,16),zinc,g,0,-14,0);mesh(new T.CylinderGeometry(14,16,14,8),black,g,0,8,0)}
// A tall tub that stands beside the wheel.
let tub=group(),grey=material(0x5d6550,.7),[a,b,,h,,d]=shortTub
for(let q of [[a,b,0,5,0,d],[a,a+4,5,h,0,d],[b-4,b,5,h,0,d],[a+4,b-4,5,h,0,4],[a+4,b-4,5,h,d-4,d]])solid(tub,grey,q,1.5)
for(let [z,r] of [[75,50],[190,49]])for(let i=0;i<5;i++)mesh(new T.TorusGeometry(r+i%2*5,4.5,10,48),i%3?black:accent,tub,0,150+i*8,z).rotation.x=Math.PI/2
// Two identical hinged halves and a lid.
let {side,top,trim}=makeCloth(),inner=ply.clone(),line=(g,pts,r)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),true,'catmullrom',.02),260,r,8,true),trim,g)
let halves=[0,1].map(()=>{let g=group(),flap=new T.Group();g.add(flap);let [x0,x1,y0,y1,z0,z1]=cover.long;solid(g,inner,cover.long,1);let long=mesh(new T.ExtrudeGeometry(new T.Shape([[0,0],[z1-z0+14,0],[z1-z0+14,y1-y0-plinth-2],[0,y1-y0-plinth-2]].map(q=>new T.Vector2(...q))),{depth:8,bevelEnabled:false}),side,g,x0,y0+plinth,z0-7);long.rotation.y=-Math.PI/2;solid(g,black,[x0-.6,x0,y0,y0+plinth,z0,z1],.2)
// Short wall with its finger notch. The fabric stops above the dark recessed base.
let panel=(m,pts,depth,z)=>{let e=mesh(new T.ExtrudeGeometry(new T.Shape(pts.map(q=>new T.Vector2(...q))),{depth,bevelEnabled:false}),m,flap,0,y0,z);return e},wall=samplePart(shortWall)
panel(inner,wall,12,-12);panel(side,wall.map(([x,y])=>[x,Math.max(plinth,Math.min(y,y1-y0-2))]),8,-20);solid(flap,black,[0,650,y0,y0+plinth,-12.6,-12],.2)
for(let y of [y0+plinth+2]){let b=mesh(new T.CylinderGeometry(3,3,z1-z0+12,10),black,g,x0-7,y,(z0+z1)/2);b.rotation.x=Math.PI/2;mesh(new T.CylinderGeometry(3,3,650,10),black,flap,325,y,-19).rotation.z=Math.PI/2}
for(let y of [120,280,440])box(flap,black,34,46,1.5,18,y,.8,.5)
return {g,flap}})
let lid=group(),[l0,l1,,,m0,m1]=cover.pad;lid.rotation.order='YXZ';solid(lid,inner,cover.lid,1);for(let b of cover.cleats)solid(lid,inner,b,1)
let pad=box(lid,top,l1-l0,58,m1-m0,0,41,0,22),corner=(x,z,r=18)=>[[x-r,-z],[x,-z+r],[x,z-r],[x-r,z],[-x+r,z],[-x,z-r],[-x,-z+r],[-x+r,-z]]
let skirt=solid(lid,side,[l0,l1,1,14,m0,m1],5),trims=[line(lid,corner(l1-1,m1-1).map(([x,z])=>[x,13,z]),5)]
let buttons=new T.Group();lid.add(buttons);for(let x of [-160,160])for(let i=-1;i<=1;i++)mesh(new T.SphereGeometry(17,24,12),side,buttons,x,70,i*330).scale.y=.32
let mats=[side,top,trim,inner],clear=null
return {root,tub,lid,base,selectable,
paint(){skins.forEach(s=>s.apply())},
pose(st){base.position.z=st.base;pins.forEach(([g,s])=>g.position.x=s*(265+st.pins));knobs.position.set(0,st.knobs,-285+st.deck);tub.position.set(...st.tub)
;[st.left,st.right].forEach(([x,y,z,yaw,open],i)=>{halves[i].g.position.set(x,y,z);halves[i].g.rotation.y=yaw;halves[i].flap.rotation.y=-Math.PI/2*(1-open)})
let [x,y,z,yaw,roll]=st.lid;lid.position.set(x,y,z);lid.rotation.set(0,yaw,roll)},
style([,color,edge],flat){side.color.setHex(color);top.color.setHex(color);trim.color.setHex(edge);pad.scale.y=flat?8/58:1;pad.position.y=flat?16:41;for(let o of [...trims,buttons])o.visible=!flat},
see(on){if(on===clear)return;clear=on;mats.forEach((m,i)=>{m.transparent=on;m.opacity=on?[.14,.1,.65,.1][i]:1;m.depthWrite=!on;m.needsUpdate=true});for(let g of [lid,...halves.map(h=>h.g)])g.traverse(o=>{if(o.isMesh)o.castShadow=!on})}}}
