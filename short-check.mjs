// Checks the short prototype for overlaps in every stage, with the viewer's own pose function. Units mm.
import {parts,extras} from './model.js'
import {make,boxOf,clashes,hit} from './storage-check.mjs'
import {deckRows,shortPose,shortParts,solids,guides,shortTub,cover,shortBays,shortFabric,coverSheet,baseSheet,closedShort,flatShort,pinsAt,TRAVEL,samplePart,railExtras,shortWall} from './short.js'
import assert from 'node:assert'
const Q=Math.PI/2,spin=(b,[x,y,z,yaw=0])=>make(b,[x,y,z],0,yaw)
const wood=[...parts,extras.find(p=>p.id==='N')].flatMap(p=>Array.from({length:p.q},(_,j)=>{let at=[...p.pos];if(j)at[0]=-at[0]-p.t;if(p.id=='E')at[2]+=245;return {name:p.id+j,id:p.id,swing:'FGHI'.includes(p.id),box:boxOf(p,at)}}))
// Lid turns about its long axis, then about y.
function lidBox(b,[x,y,z,yaw,roll]){
let c=Math.cos(roll),s=Math.sin(roll),C=Math.cos(yaw),S=Math.sin(yaw),t=([u,v,w])=>{let a=u*c-v*s,d=u*s+v*c;return [a*C+w*S,d,-a*S+w*C]}
return {c:t([(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2]).map((v,i)=>v+[x,y,z][i]),a:[[1,0,0],[0,1,0],[0,0,1]].map(t),h:[0,2,4].map(i=>(b[i+1]-b[i])/2)}}
export function shortBodies(v){
let p=shortPose(v),out=[],add=(group,name,o)=>out.push({group,name,...o}),floor=-19*p.lift
for(let w of wood){let b=[...w.box];if(w.id=='E'){b[4]+=p.deck;b[5]+=p.deck}add(w.id=='E'?'deck':w.swing?'arms':'frame',w.name,w.swing?make(b,[0,0,0],-Q*p.fold,0,[0,290,170]):make(b))}
for(let x of [-231,231])for(let z of deckRows.map(v=>v-285)){
 add('deck','knob',make([x-16,x+16,94,110,z-16,z+16],[0,p.knobs,p.deck]))
}
guides.forEach(b=>add('frame','X',make(b)))
for(let s of [-1,1]){for(let z of [-400,378])add('frame','caster',make(s>0?[265,315,14,136,z-(z>0?30:50),z+(z>0?30:50)]:[-315,-265,14,136,z-(z>0?30:50),z+(z>0?30:50)]))
// Frame nuts inside the rails, 9 mm proud with 12 mm washers.
for(let z of [70,270])for(let y of [35,105])add('frame','rail nut',make([s*250-(s>0?9:0),s*250+(s>0?0:9),y-12,y+12,z-12,z+12]))
// Caster nuts: front lower pair stands inside D, rear lower pair is recessed into X.
add('frame','caster nut',make([s*250-(s>0?9:0),s*250+(s>0?0:9),108,132,366,390]));add('frame','caster nut',make([s*212-(s>0?9:0),s*212+(s>0?0:9),39,63,-412,-388]))
add('frame','pivot nut',make([s*265-(s>0?11:0),s*265+(s>0?0:11),278,302,158,182]))}
// Heads and exposed shanks of the captive base bolts, against the caster brackets, cover and loads.
for(let s of [-1,1])for(let z of pinsAt){let a=265,b=275+p.pins;add('pins','base bolt',make([s>0?a:-b,s>0?b:-a,50.5,69.5,z-9.5,z+9.5]))}
for(let q of shortParts)for(let at of q.at)for(let [a,b,c,d] of solids(q)){let [x,y,z]=at;add(q.fixed?'frame':'base',q.id,make(q.axis=='S'?[x,x+15,y+c,y+d,z+a,z+b]:q.axis=='H'?[x+a,x+b,y,y+15,z+c,z+d]:[x+a,x+b,y+c,y+d,z,z+15],[0,0,q.fixed?0:p.base]))}
for(let s of [-1,1])add('base','slider',make([s*160-18,s*160+18,265,277,450,790],[0,0,p.base]))
for(let b of [[-200,200,0,15,-200,200],[-205,205,15,123,-215,190]])add('seat','cushion',make(b,p.seat))
add('seat','back',make([-205,205,130,570,170,260],p.seat,.16+(-Q-.16)*p.back,0,[0,170,215]))
add('wheel','wheel',make([-135,135,0,278,0,260],p.wheel));add('pedals','pedals',make([-214.25,214.25,0,167,0,311],p.pedals,p.pedals[3]));add('tub','tub',make(shortTub,p.tub))
for(let side of ['left','right']){let q=p[side];add(side,'long wall',spin(cover.long,q))
// The short wall turns about the hinge line at the origin of its half.
add(side,'short wall',make(cover.short,[q[0],q[1],q[2]],0,q[3]-Q*(1-q[4])))}
for(let [n,b] of [['lid',cover.lid],['pad',cover.pad],...cover.cleats.map(b=>['cleat',b])])add('lid',n,lidBox(b,p.lid))
add('room','console',make([-1130,470,0,482,-1880,-1497],[0,floor,0]))
return out}
assert.deepEqual([...new Set([15,265].flatMap(start=>deckRows.map(v=>v+start)))],[55,305,555])
let fails=new Map(),N=4000
for(let i=0;i<=N;i++){let p=shortPose(i*100/N),b=shortBodies(i*100/N)
for(let c of clashes(b)){let v=fails.get(c)||[];v.push(i*100/N);fails.set(c,v)}
for(let o of b){let low=o.c[1]-o.h.reduce((s,h,k)=>s+h*Math.abs(o.a[k][1]),0);if(low<-19*p.lift-.6)fails.set('below floor '+o.name,[i*100/N])}
if(p.loose)for(let n of p.bolts){let c=make([-12,12,-12,12,-12,12],n.at);for(let r of b)if(!/^[FJ]/.test(r.name)&&r.group!=='tub'&&r.name!=='pivot nut'&&hit(c,r))fails.set('lock hardware / '+r.name,[i*100/N])}}
// Largest allowed devices in their final places.
let env=shortBays.map(b=>({group:b.id+' limit',name:b.id+' limit',...make([b.at[0]-b.max[0]/2,b.at[0]+b.max[0]/2,b.at[1],b.at[1]+b.max[2],b.at[2],b.at[2]+b.max[1]])}))
for(let c of clashes([...shortBodies(100).filter(b=>!['wheel','seat','pedals','tub'].includes(b.group)).map(b=>({...b,group:'fixed'})),...env]))fails.set(c,[100])
// Both base positions use the same rail holes.
let S=shortParts.find(p=>p.id==='S');for(let shift of [0,-TRAVEL])for(let z of pinsAt)assert(S.holes.some(([u,v])=>v===60&&305+u+shift===z),'base bolt '+z)
for(let [u,v] of S.holes)for(let [a,b,c,d] of solids(S))if(u>=a&&u<=b)assert(u-Math.min(...S.corners.map(q=>q[0]))>=25&&v-c>=25&&d-v>=25||c===0,'bolt edge margin')
// Balance while the base bolts are out. Ply at 550 kg/m3, folded seat 0 to 12 kg over its sliders.
// The weight must stay behind the front edge of C until the nose of S is on Y, and behind the front of Y after that.
let Y=shortParts.find(p=>p.id==='Y'),tie=parts.find(p=>p.id==='C'),front=tie.pos[2],yFront=Y.at[0][2],yRear=yFront+Y.h,mass=0,moment=0,least=1e9
assert.equal(Y.at[0][1]+Y.t,tie.pos[1]+tie.t,'Y level with C')
for(let q of shortParts.filter(p=>!p.fixed)){let pts=samplePart(q),A=0,cx=0,cy=0
pts.forEach(([x,y],i)=>{let [a,b]=pts[(i+1)%pts.length],c=x*b-a*y;A+=c/2;cx+=(x+a)*c/6;cy+=(y+b)*c/6})
for(let at of q.at){let m=A*q.t*550e-9;mass+=m;moment+=m*(at[2]+(q.axis==='S'?cx/A:q.axis==='H'?cy/A:q.t/2))}}
for(let kg=0;kg<=12;kg++)for(let v=70;v<=80;v+=.1){let p=shortPose(v),cg=(moment+mass*p.base+kg*p.seat[2])/(mass+kg),nose=305+S.corners[0][2]+p.base,edge=nose<=yRear-10?yFront:front
least=Math.min(least,cg-edge);assert(cg-edge>=30,'base tips at '+v+' with a '+kg+' kg seat')}
// Y sits between the rails, and its screws land inside it.
for(let [u,v] of railExtras.slice(2))assert(u-550>=yFront+15&&u-550<=yRear-15&&v===Y.t/2,'slide rest screws')
assert(Math.min(...shortWall.map(c=>c[1]))===0&&Math.max(...shortWall.map(c=>c[0]))===650&&Math.max(...shortWall.map(c=>c[1]))===547,'short wall size')
// Closed outside size.
let ext=[0,1,2].map(k=>{let lo=1e9,hi=-1e9;for(let b of shortBodies(100).filter(b=>['left','right','lid'].includes(b.group))){let e=b.h.reduce((s,h,i)=>s+h*Math.abs(b.a[i][k]),0);lo=Math.min(lo,b.c[k]-e);hi=Math.max(hi,b.c[k]+e)}return [lo,hi]})
let size=[ext[0][1]-ext[0][0],ext[2][1]-ext[2][0],ext[1][1]];size.forEach((v,i)=>assert(Math.abs(v-closedShort[i])<1,'closed size '+size));assert.equal(flatShort[2],closedShort[2]-50)
for(let b of shortBodies(100))if(!['left','right','lid','room'].includes(b.group))for(let k of [0,2]){let e=b.h.reduce((s,h,i)=>s+h*Math.abs(b.a[i][k]),0);assert(b.c[k]-e>ext[k][0]+20&&b.c[k]+e<ext[k][1]-20,'outside cover: '+b.name)}
// Flat layouts.
for(let [rows,w,h,gap,edge] of [[shortFabric,3658,1370,0,0],[coverSheet,1219,2438,3,0],[baseSheet,1220,1220,20,20]])rows.forEach(([n,x,y,a,b],i)=>{assert(x>=edge&&y>=edge&&x+a<=w-edge&&y+b<=h-edge,'layout '+n);rows.slice(0,i).forEach(([m,c,d,e,f])=>assert(x>=c+e+gap||c>=x+a+gap||y>=d+f+gap||d>=y+b+gap,'layout '+n+m))})
for(let [k,v] of fails)console.log('OVERLAP',k,v[0],'to',v.at(-1))
if(fails.size)process.exit(1)
console.log((N+1)+' short-prototype positions clear. Base balance margin '+least.toFixed(0)+' mm at estimated weights. Device limits, base bolts, closed size and cutting layouts agree.')
