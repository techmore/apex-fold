// Checks the storage animation for overlaps, using the same pose function as the viewer. Units mm.
import {parts,extras} from './model.js'
import {pose,bays,shellBoxes,loose,fabricPieces} from './storage.js'
const eps=.6,Q=Math.PI/2
// Oriented boxes: center, three axes, half sizes.
export const make=(b,at=[0,0,0],rx=0,ry=0,pivot=[0,0,0])=>{
let turn=([x,y,z])=>{let c=Math.cos(rx),s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ry);s=Math.sin(ry);return [x*c+z*s,y,-x*s+z*c]}
let mid=[0,2,4].map((i,k)=>(b[i]+b[i+1])/2-pivot[k]);return {c:turn(mid).map((v,k)=>v+at[k]+pivot[k]),a:[[1,0,0],[0,1,0],[0,0,1]].map(turn),h:[0,2,4].map(i=>(b[i+1]-b[i])/2)}}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function hit(p,q){
let d=p.c.map((v,i)=>q.c[i]-v)
for(let n of [...p.a,...q.a,...p.a.flatMap(u=>q.a.map(v=>cross(u,v)))]){
let l=Math.hypot(...n);if(l<1e-6)continue
let r=o=>o.h.reduce((s,h,i)=>s+h*Math.abs(dot(o.a[i],n)),0)
if(Math.abs(dot(d,n))/l>=(r(p)+r(q))/l-eps)return false}
return true}
export const boxOf=({axis,w,h,t},[x,y,z])=>axis=='S'?[x,x+t,y,y+h,z,z+w]:axis=='H'?[x,x+w,y,y+t,z,z+h]:[x,x+w,y,y+h,z,z+t]
const wood=[...parts,...extras].flatMap(p=>Array.from({length:p.q},(_,j)=>{
let at=[...(p.copies?p.copies[j]:p.pos)];if(j&&!p.copies)at[0]=-at[0]-p.t;if(p.id=='E')at[2]+=245
return {name:p.id+j,swing:'FGHI'.includes(p.id),box:boxOf(p,at)}}))
wood.push({name:'shelf',box:loose.shelf})
for(let s of [-1,1])wood.push({name:'slider'+s,box:[s*160-18,s*160+18,265,277,525,865]})
const casters=[[265,-400],[280,900]].flatMap(([x,z])=>[-1,1].map(s=>({name:'caster',box:s>0?[x,x+50,14,136,z-50,z+50]:[-x-50,-x,14,136,z-50,z+50]})))
// Lock hardware stays on the arms after stage 6. Heads and nuts add to the arm faces.
export function bodies(t){
let p=pose(t),out=[]
for(let w of [...wood,...casters])out.push({group:'rig',name:w.name,...(w.swing?make(w.box,[0,0,0],-Q*p.fold,0,[0,290,170]):make(w.box))})
let [sx,sy,sz]=p.seat
for(let b of [[-200,200,0,15,-200,200],[-205,205,15,123,-215,190]])out.push({group:'seat',name:'cushion',...make(b,[sx,sy,sz])})
let hinge=[0,170,215],lean=.16+(-Q-.16)*p.back
out.push({group:'seat',name:'back',...make([-205,205,130,570,170,260],[sx,sy,sz],lean,0,hinge)})
out.push({group:'wheel',name:'wheel',...make([-135,135,0,278,0,260],p.wheel)})
out.push({group:'pedals',name:'pedals',...make([-214.25,214.25,0,167,0,311],p.pedals,p.pedals[3])})
for(let b of [loose.restTop,...loose.restLegs])out.push({group:'rest',name:'rest',...make(b,p.rest)})
out.push({group:'tub',name:'tub',...make(loose.tub,p.tub)})
for(let [n,b] of Object.entries(shellBoxes))out.push({group:'shell',name:n,...make(b,p.shell,0,p.shell[3])})
out.push({group:'shell',name:'cushion',...make([-355,355,470,530,-815,815],p.shell,0,p.shell[3])})
return out}
export function clashes(list){let bad=[];for(let i=0;i<list.length;i++)for(let j=0;j<i;j++)if(list[i].group!==list[j].group&&hit(list[i],list[j]))bad.push(list[j].name+' / '+list[i].name);return bad}
if(process.argv[1].endsWith('storage-check.mjs')){
let fails=new Map()
for(let i=0;i<=4000;i++)for(let c of clashes(bodies(i/40)))fails.set(c,[...(fails.get(c)||[]),i/40])
for(let [k,v] of fails)console.log('OVERLAP',k,v[0],'to',v.at(-1))
// Bolts and nuts in flight, as 24 mm cubes, against everything except the arm and cheek they pass through.
for(let i=0;i<=4000;i++){let p=pose(i/40);if(!p.loose)continue
let rig=bodies(i/40).filter(b=>!/^[FJ]/.test(b.name)&&b.group!=='tub')
for(let b of p.bolts){let c=make([-12,12,-12,12,-12,12],b.at);for(let r of rig)if(hit(c,r)){fails.set('bolt '+r.name,1);console.log('OVERLAP bolt',r.name,i/40)}}}
// Full device envelopes in their final bays.
let end=bodies(100).filter(b=>['rig','shell','rest'].includes(b.group)),env=bays.map(b=>({group:b.id,name:b.id+' envelope',...make([b.at[0]-b.max[0]/2,b.at[0]+b.max[0]/2,b.at[1],b.at[1]+b.max[2],b.at[2],b.at[2]+b.max[1]])}))
for(let c of clashes([...end.map(b=>({...b,group:'fixed'})),...env])){fails.set(c,1);console.log('OVERLAP',c)}
// Fabric pieces fit 5 yd of 54 in cloth without touching.
fabricPieces.forEach(([n,x,y,w,h],i)=>{if(x+w>4572||y+h>1370)fails.set(n,1);fabricPieces.slice(0,i).forEach(([,a,b,c,d])=>{if(x<a+c&&a<x+w&&y<b+d&&b<y+h)fails.set(n,1)})})
if(fails.size){console.log(fails.size+' storage problems');process.exit(1)}
console.log('4001 storage positions clear. Device envelopes fit the closed shell. Fabric layout fits.')}
