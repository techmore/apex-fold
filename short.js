import * as T from 'three'
import {STLExporter} from 'three/addons/exporters/STLExporter.js'
// PROTOTYPE: shorter stored footprint. Separate from the standard build. Units mm.
// The seat base telescopes 495 mm into the folded frame, guided between the pedal ledges.
// One pure pose function is shared by the viewer and short-check.mjs.
import {parts,dxfText,sample} from './model.js'
import {smooth,span,along,lockBolts,svg,block} from './storage.js'
export const deckRows=[40,290]
// Extra holes in A: two base bolts, then two screws into the slide rest Y.
export const railExtras=[[880,60,9],[975,60,9],[540,7.5,4.5],[580,7.5,4.5]]
export const TRAVEL=495,closedShort=[690,1135,625],flatShort=[690,1135,575]
export const shortStages=[
['Park the frame','Raise all four caster levers so the wood sits flat on the floor. Nobody in the seat. Unplug everything and let it cool.'],
['Remove wheel and pedals','Unclamp the wheel and unbolt the pedals from E. Bag their fixings and coil the cables into the tub.'],
['Slide the pedal deck','Loosen the four captive knobs on E. Slide E 250 mm toward the pedal end, against B, and tighten the knobs into the second set of inserts.'],
['Fold the seat','Slide the compact seat 105 mm forward, lock both sliders, then fold its backrest down. The seat stays bolted on.'],
['Remove four lock bolts','A helper supports the wheel deck. Take out both lock bolts, nuts and spacers on each side. Leave the two center pivots in.'],
['Fold the wheel frame','Lower the deck 90° toward the pedals. Keep fingers clear of the joint.'],
['Refit four lock bolts','Put all four locks and spacers into the folded holes and tighten.'],
['Retract the seat base','Turn each rear caster wheel outward, clear of the bolt heads, then pull the four base bolts out to their stops. With the seat still attached, push the base 495 mm into the frame until its rear plate is 50 mm behind the rails. The slide rest Y picks up the front of the base about halfway in. Refit the same four bolts through the rear holes in S.'],
['Load wheel, tub and pedals','Center the wheel 72 mm left of center and the tub 143 mm right on E, viewed from the seat. Keep both clear of the knobs. Stand the pedals on the rear tray with their base plate facing out. Pad and strap everything.'],
['Close the cover','Turn all four caster wheels in line with the rails. Carry in each hinged half, open it to an L and close it around the rig. Join the two free corners. With one person at each end, lower the lid onto the walls. The finger notches at both ends are for lifting it off.']]
// Maximum envelopes when stowed. at: x center, y bottom, z front.
export const shortBays=[
{id:'wheel',name:'Wheel',max:[280,270,360],at:[-72,94,-530],ref:'G923 is listed at 270 × 260 × 278'},
{id:'tub',name:'Cables and fixings tub',max:[136,265,360],at:[143,94,-528],ref:'Cables, power supply, tools and spare fixings'},
{id:'seat',name:'Folded seat + adapter',max:[460,515,275],at:[0,277,-228],ref:'Needs a compact folding seat. It stays on its sliders'},
{id:'pedals',name:'Pedals, stood on edge',max:[450,200,420],at:[0,105,307],ref:'G923 set is listed at 428.5 × 167 × 311'}]
const Q=Math.PI/2,H=480,UP=640
export function shortPose(progress){
let p=Math.min(100,Math.max(0,+progress||0))/10,f=shortStages.map((_,i)=>span(p,i,i+1)),lift=1-smooth(f[0]),floor=-19*lift
let wheel=f[8]>0?along([[-720,0,120],[-720,H,120],[-720,H,-525],[-72,H,-525],[-72,94,-525]],span(f[8],0,.36)):along([[0,715,40],[0,775,40],[-720,775,120],[-720,floor,120]],span(f[1],0,.5))
let tub=along([[-760,floor,650],[-760,H,650],[-760,H,-525],[143,H,-525],[143,94,-525]],span(f[8],.36,.7))
let pedals=f[8]>.7?along([[-760,0,-285,0],[-760,H,-285,0],[-760,H,470,-Q],[0,H,495,-Q],[0,105,495,-Q]],span(f[8],.7,1)):along([[0,94,-285,0],[0,260,-285,0],[-760,260,-285,0],[-760,floor,-285,0]],span(f[1],.5,1))
let base=-TRAVEL*smooth(span(f[7],.2,.8)),pins=75*(smooth(span(f[7],0,.18))-smooth(span(f[7],.82,1)))
let seat=[0,277,620-105*smooth(span(f[3],0,.4))+base]
let half=(start,over,side,end,t)=>{let k=span(t,0,.55),turn=smooth(span(t,.55,.72)),q=along([start,[start[0],UP,start[2],start[3]],...over],k)
if(t>.72)q=along(end,span(t,.72,1));return [...q.slice(0,4),turn]}
let left=half([-555,floor,-1355,Q],[[-1075,UP,-625,Q],[-1075,UP,-625,0],[-1075,0,-625,0]],-1,[[-1075,0,-625,0],[-325,0,-625,0],[-325,0,-565,0]],span(f[9],0,.38))
let right=half([-555,floor,-1310,Q],[[-555,UP,590,Q],[1075,UP,590,Q],[1075,UP,590,2*Q],[1075,0,590,2*Q]],1,[[1075,0,590,2*Q],[325,0,590,2*Q],[325,0,530,2*Q]],span(f[9],.36,.76))
let lid=along([[0,345+floor,-1455,Q,Q],[0,1000,-1455,Q,Q],[0,1000,-17.5,Q,Q],[0,1000,-17.5,0,0],[0,555,-17.5,0,0]],span(f[9],.74,1))
return {progress:p*10,stage:Math.ceil(p-1e-9),lift,fold:smooth(f[5]),back:smooth(span(f[3],.4,1)),wheel,pedals,tub,seat,base,pins,deck:-250*smooth(span(f[2],.2,.8)),knobs:19*(smooth(span(f[2],0,.18))-smooth(span(f[2],.82,1))),left,right,lid,bolts:lockBolts(f[4],f[6],floor),loose:f[4]>0&&f[6]<1}}
// Changed panels. at: position when deployed. Axes match model.js: S u=z v=y, H u=x v=z, V u=x v=y.
// Each outline corner is [u,v,radius], counterclockwise. Inside corners get a 20 mm radius.
const box=(w,h,r=0)=>[[0,0,r],[w,0,r],[w,h,r],[0,h,r]]
const railPart=parts.find(p=>p.id==='A')
export const shortParts=[
{id:'S',name:'Retracting side',q:2,t:15,axis:'S',at:[[195,0,305],[-210,0,305]],corners:[[0,17,10],[650,17,6],[650,0,0],[690,0,0],[690,90,0],[495,90,20],[495,250,10],[80,250,40],[80,155,20],[0,155,10]],holes:[[25,60,9],[120,60,9],[520,60,9],[615,60,9]]},
{id:'T',name:'Narrow bulkhead',q:3,t:15,axis:'V',at:[[-195,17,460],[-195,17,622],[-195,17,785]],corners:box(390,233),holes:[]},
{id:'U',name:'Short seat platform',q:1,t:15,axis:'H',at:[[-250,250,445]],corners:box(500,355,20),holes:[]},
{id:'V',name:'Pedal tray',q:1,t:15,axis:'H',at:[[-230,90,800]],corners:box(460,210,10),holes:[]},
{id:'W',name:'Rear foot plate',q:1,t:15,axis:'V',at:[[-297,0,995]],corners:box(594,90),holes:[]},
// Fixed to the rails, flat on the floor like C. It holds up the front of the base once its weight passes C.
{id:'Y',name:'Slide rest',q:1,t:15,axis:'H',fixed:true,at:[[-250,0,-30]],corners:box(500,120),holes:[]}]
for(let p of shortParts){p.w=Math.max(...p.corners.map(c=>c[0]));p.h=Math.max(...p.corners.map(c=>c[1]))}
const BULGE=Math.tan(Math.PI/8),unit=(a,b)=>{let l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
function rounded(corners,arc){return corners.flatMap((v,i)=>{let a=corners.at(i-1),b=corners[(i+1)%corners.length],r=v[2]
if(!r)return arc?[[v[0],v[1],0]]:[[v[0],v[1]]]
let d=unit(v,a),e=unit(v,b),p=[v[0]+d[0]*r,v[1]+d[1]*r],q=[v[0]+e[0]*r,v[1]+e[1]*r],turn=Math.sign(e[0]*d[1]-e[1]*d[0])
if(arc)return [[...p,turn*BULGE],[...q,0]]
let c=[p[0]+e[0]*r,p[1]+e[1]*r];return Array.from({length:13},(_,k)=>{let t=k/12*Math.PI/2;return [c[0]-e[0]*r*Math.cos(t)-d[0]*r*Math.sin(t),c[1]-e[1]*r*Math.cos(t)-d[1]*r*Math.sin(t)]})})}
export const samplePart=p=>rounded(p.corners||p,false),outlinePart=p=>rounded(p.corners,true)
// Convex pieces for the collision check, in local u, v.
export const solids=p=>p.id==='S'?[[0,80,17,155],[80,495,17,250],[495,690,17,90],[650,690,0,17]]:[[0,p.w,0,p.h]]
// Extra timber guides, screwed inside the rails in line with N and D. Holes line up with the base bolts.
export const guides=[-1,1].map(s=>s>0?[212,250,41,79,290,450]:[-250,-212,41,79,290,450])
export const pinsAt=[330,425],shortTub=[-67,67,0,200,0,260]
// Cover, in local coordinates. A half has its origin at the inside of its hinge corner.
export const cover={long:[-12,0,8,555,-12,1107],short:[0,650,8,555,-12,0],lid:[-337,337,0,12,-559.5,559.5],pad:[-345,345,12,70,-567.5,567.5],
cleats:[[-325,-545.5],[287,-545.5],[-325,507.5],[287,507.5]].map(([x,z])=>[x,x+38,-38,0,z,z+38])}
// Finger notch in the top edge of each short wall. The bottom 40 mm of every wall is bare ply, painted dark.
export const plinth=40,notch={w:120,h:25,r:12}
export const shortWall=(()=>{let a=(650-notch.w)/2,b=a+notch.w,y=547-notch.h,r=notch.r;return [[0,0,0],[650,0,0],[650,547,0],[b,547,0],[b,y,r],[a,y,r],[a,547,0],[0,547,0]]})()
// 12 mm sheet, saw cut. x, y, w, h on 1219 × 2438.
export const coverSheet=[['Lid',0,0,1119,674],['Long wall',0,677,1119,547],['Long wall',0,1227,1119,547],['Short wall',0,1777,547,650],['Short wall',550,1777,547,650]]
export const baseSheet=[['S',20,20],['S',20,290],['V',730,20],['T',730,250],['T',730,503],['T',730,756],['U',20,560],['Y',20,953],['W',20,1110]].map(([id,x,y])=>{let p=shortParts.find(q=>q.id===id);return [id,x,y,p.w,p.h]})
export const shortFabric=[['Lid',0,0,1330,884],['Long wall',1336,0,1200,640],['Long wall',1336,646,1200,640],['Short wall',2542,0,740,640],['Short wall',2542,646,740,640]]
export const shortCuts=[
...shortParts.map(p=>[p.id+' · '+p.name,p.q,p.w+' × '+p.h,'15 mm plywood','New']),
['X · Rail guide',2,'160','38 × 38 timber','New'],['A · Side rail',2,'1000 × 140','15 mm plywood','Changed: two more Ø9 holes and two Ø4.5'],['E · Pedal deck',1,'496 × 340','15 mm plywood','Changed: Ø7 at U 17/479, V 40/290'],
['Seat adapter blank',1,'400 × 400','15 mm offcut','Same blank as standard'],
['Lid',1,'1119 × 674','12 mm plywood','Cover'],['Long wall',2,'1119 × 547','12 mm plywood','Cover'],['Short wall',2,'650 × 547','12 mm plywood','Cover. 120 × 25 finger notch in the top edge'],['Lid cleat',4,'38','38 × 38 timber','Cover'],
['Lid foam',1,'1119 × 674 × 50','Upholstery foam','Cover'],['Lid fabric',1,'1330 × 884','Fabric','Cover'],['Long wall fabric',2,'1200 × 640','Fabric','Cover'],['Short wall fabric',2,'740 × 640','Fabric','Cover']]
export const shortNotes=[
['What changes','The closed cover shrinks from 1630 to 1135 mm long and from 710 to 690 mm wide. That is 32% less floor. It is 95 mm taller, so volume falls about 20%. Driving length stays 1560 mm. Everything still goes inside, and the seat stays bolted to its sliders.'],
['Prototype status','This is a digital layout checked with simplified solid shapes. It has not been built, load tested or reviewed by an engineer. The narrower base uses four bolts instead of eight and relies on its rear foot plate for side support. That may not be enough for braking or for a person moving in the seat. Do not sit on it until a qualified builder has checked and tested it. The standard build remains the default.'],
['What stays the same','B, C, D, F, G, H, I, J and N keep their cut files. The new base replaces K, L and M. The slide rest Y is an extra frame piece. The seat, sliders, four casters and lock bolts are reused. Seat platform height stays 265 mm.'],
['Do not mix the rail holes','The two new holes in A sit at (880,60) and (975,60). The standard base needs holes at (900,45) and (970,45), which are too close to them. Choose one base before drilling A.'],
['Fit the rail guides','Glue and screw X inside each A rail, 41 mm above the floor and flush with the driver end of the rail. X, N and D form one 424 mm wide track. Drill the two bolt holes through A and X together, square to the rail.'],
['Fit the slide rest','Y lies flat on the floor between the A rails, 520 to 640 mm from the pedal end. Glue it and drive two 4 × 45 screws per side at (540,7.5) and (580,7.5). Fit it before the pivot cheeks. Its top must be level with C. Round over its driver-side top edge about 3 mm so the base cannot catch. Without Y the seat and base tip forward off C while the bolts are out. This is estimated for a base of about 7 kg and a seat of up to 12 kg on an average ply density. Weigh yours.'],
['Build the retracting base','Stand the three T bulkheads between the S sides, 155, 317 and 480 mm from the front of S. Their lower edges sit 17 mm above the floor. Fix U on top, V on the low rear section and W across the back, down to the floor. Glue, pilot and screw as in the standard base. W also closes the end of the tray.'],
['Make it slide','Allow up to 2 mm per side for low-friction strips on the outer faces of S and along the lower edge that rides over C and Y. Start the lower strip behind the rounded front corner of S. Two full millimeters leave zero nominal running clearance. Measure and choose thinner strips for a free fit. Test the empty base through its full 495 mm. The rear foot must stay on the floor when deployed, and all lower edges must clear C and Y. Repeat with the folded seat fitted. The front must not dip, and all four bolts should line up without lifting the base.'],
['Base bolts','Use four M8 × 90 bolts through A, X and S into flanged M8 tee nuts on the inside of S. Tee nuts need a larger bore than Ø9, so follow their maker’s size. The same rail holes serve both positions: S holes at 25 and 120 mm for driving, 520 and 615 mm for storage. Check that all four are fully engaged each time.'],
['Captive fasteners','Good candidates are the four base bolts and the four pedal deck knobs. A retaining washer on each lets it back out without coming off. Use M6 knobs with heads no larger than 32 mm across. Back the knobs clear of the ledges before sliding. Deck E uses Ø7 holes at U 17 and 479, V 40 and 290. On each ledge centerline mark inserts 55, 305 and 555 mm from the pedal end of A. The middle insert serves both positions. The final insert goes in N. Transfer while clamped and check against side screws. Test insert pull-out in your timber. Keep plain bolts, spacers and locknuts on the four arm locks. Tee nuts there are not verified.'],
['Move the rear casters','Fit the rear pair to A, centered 72 mm from the driver end and between the two base bolts. The bolt heads are 95 mm apart, so a bracket or pedal wider than about 70 mm will block them. The maker’s sheet gives no width, so measure before drilling A. Each wheel must turn outward to let the bolts back out, then in line with the rail to clear the cover. Try both on a mock-up. Its lower fixings pass through X, so recess their nuts into X. Nothing may stick into the track. Roll the rig only when folded and retracted, with the cover off. With the base extended, the rear foot has no caster near it.'],
['Seat reach','The slider center is 75 mm closer to the wheel than in the standard base. Sit in a mock-up first. The folded seat must stay within 460 × 515 × 275 mm including its adapter. The slider must move at least 105 mm forward and lock there.'],
['Hinged cover','Each half is one long and one short 12 mm wall, joined by a full-height webbing hinge on the inside corner. The halves are identical. Join the two free corners with hook-and-loop straps. The walls stand on 8 mm felt pads. The lid rests on them and is located by four corner cleats. No cover weight goes on the rig.'],
['Integrated cover','Fixing the cover to the frame was considered. Panels tall enough to hide the seat would block the folding arms, your legs or the casters, so a separate cover is used. It folds to about 1140 × 560 × 40 mm per half. That is easier to store than a one-piece shell. Secure stored panels so they cannot fall.'],
['Upholster it','Cover each wall separately, with thin batting outside and a flat lining inside. Leave the hinge edge bare until the webbing is fixed. Pad the lid with 50 mm foam and add piping around its lower edge. A flat version leaves out the foam and piping and is about 575 mm high. Stop the batting and wall fabric 40 mm above the bottom edge. Allow 4 yards of plain 54 in fabric.'],
['Recessed base','Seal and paint the bare 40 mm at the bottom of each wall black before upholstering. It sits about 8 mm behind the fabric, so the cover looks lifted off the floor and the fabric stays clear of dust and mopping. Turn the lower fabric edge under, staple along the line and hide the staples with black trim tape.'],
['Finger notches','Cut a 120 × 25 mm notch with 12 mm inside corners in the middle of the top edge of each short wall. Use Cover-short-wall for the outline. Sand it smooth, wrap the fabric over it and staple inside. Two people reach in under the lid from the ends to lift it. Nothing sticks out, so the closed size does not change.'],
['Not a seat when closed','The cover is decorative. Do not sit, stand, lean or put heavy things on it. Each half weighs very roughly 7 kg and the lid 7 kg. Two people should fit them. Keep children away while the panels are loose.'],
['Before cutting','Mock up S, X, N and D in cheap board first. Check actual ply thickness, caster width, tee nut height and slider size. Make a cardboard box for each limit in the table. Published G923 sizes leave about 5 mm each way for the wheel in depth, before plugs and clamps.']]
export const shortItems=[
['½ in plywood for cover · 4 × 8 ft · allowance',1,40,''],
['Foam sheet · 2 × 30 × 72 in',1,34.5,'https://www.walmart.com/search?q=AK+Trading+foam+2+x+30+x+72'],
['Oatmeal linen-look fabric · 54 in · per yard',4,24.99,'https://www.kovifabrics.com/search/product-detail/74907'],
['Batting and lining · allowance',1,35,''],
['Tan piping · 5 yd · allowance',1,12,''],
['Black paint + 5 yd trim tape for cover base · allowance',1,12,''],
['Hinge webbing + corner straps + felt pads · allowance',1,24,''],
['Staples + spray adhesive + screws + straps · allowance',1,30,''],
['Storage tub and warning label · allowance',1,10,''],
['Compact folding seat · allowance replacing recliner',1,110,''],
['Seat adapter bolts and washers · allowance',1,8,''],
['Four M8 × 90 bolts + tee nuts + retainers · allowance',1,16,''],
['Four M6 knobs + six threaded inserts · allowance',1,16,''],
['2 mm low-friction strip · allowance',1,14,'']]
const table=(head,rows)=>'<table><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>'
export const shortCutTable=()=>table(['Piece','Qty','Size, mm','Material','Status'],shortCuts)
export const shortBayTable=()=>table(['Item','Maximum, W × D × H mm','Check'],shortBays.map(b=>[b.name,b.max.join(' × '),b.ref]))
export const shortFabricPlan=()=>svg(3740,1440,'<rect x="20" y="20" width="3658" height="1370" fill="#fbfaf7" stroke="#999" stroke-width="4" stroke-dasharray="18 12"/>'+shortFabric.map(([n,x,y,w,h])=>block(x+20,y+20,w,h,n,'#efe4d3',w+' × '+h)).join('')+'<text x="40" y="1330">4 yd × 54 in fabric · mm</text>',90)
// Top view with the standard length dashed behind it.
export const shortPlan=()=>svg(1690,800,'<rect x="20" y="20" width="1630" height="710" rx="24" fill="none" stroke="#999" stroke-width="5" stroke-dasharray="22 16"/><rect x="20" y="30" width="1135" height="690" rx="24" fill="#e4d9c6" stroke="#9c6b42" stroke-width="10"/><rect x="55" y="78" width="1065" height="594" fill="#fff" stroke="#6b5136" stroke-width="4"/>'+shortBays.map(({id,max:[w,d],at:[x,,z]})=>block(z+605,375+x-w/2,d,w,{wheel:'Wheel',seat:'Folded seat',pedals:'Pedals',tub:'Tub'}[id],'#dfe5d8')).join('')+'<text x="1402" y="390" text-anchor="middle">495 mm saved</text><text x="30" y="785" font-size="40">Pedal end</text>')
const sheetSvg=(w,h,rows,label)=>svg(w+40,h+110,'<rect x="20" y="20" width="'+w+'" height="'+h+'" fill="#fbfaf7" stroke="#999" stroke-width="4"/>'+rows.map(([n,x,y,a,b])=>block(x+20,y+20,a,b,n,'#efe4d3',a+' × '+b,38)).join('')+'<text x="20" y="'+(h+90)+'">'+label+'</text>')
export const coverPlan=()=>sheetSvg(1219,2438,coverSheet,'12 mm ply · 1219 × 2438 · 3 mm saw kerf').replace('</svg>',coverSheet.filter(r=>r[0]==='Short wall').map(([,x,y,w,h])=>'<rect x="'+(20+x+w-notch.h)+'" y="'+(20+y+(h-notch.w)/2)+'" width="'+notch.h+'" height="'+notch.w+'" fill="#8b7355"/>').join('')+'<text x="1239" y="2528" text-anchor="end" font-size="38">Dark: finger notch</text></svg>')
const file=(outline,holes,w,h)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'"><g fill="none" stroke="black" stroke-width=".1"><path d="'+outline.map(([x,y],i)=>{let prev=outline[i-1],b=prev&&prev[2],r=prev&&Math.abs(x-prev[0]);return (b?'A'+r+' '+r+' 0 0 '+(b>0?0:1)+' ':i?'L':'M')+x+' '+(h-y)}).join('')+'Z"/>'+holes.map(([x,y,d])=>'<circle cx="'+x+'" cy="'+(h-y)+'" r="'+d/2+'"/>').join('')+'</g></svg>'
export function saveShort(){
let f='Prototype-short/',out={},put=(n,o,h,w,t,flat)=>{out[f+'DXF/'+n+'.dxf']=dxfText([[o,h]]);out[f+'SVG/'+n+'.svg']=file(o,h,w,t)
let part=shortParts.find(p=>n.startsWith(p.id+'-'))
let points=flat||(part?samplePart(part):sample(o))
const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
for(const [x,y,d] of h){
 const hole=new T.Path()
 for(let i=0;i<48;i++){let a=(i+.32)*Math.PI/24;hole[i?'lineTo':'moveTo'](x+d/2*Math.cos(a),y+d/2*Math.sin(a))}
 hole.closePath();shape.holes.push(hole)
}
let mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:n.startsWith('Cover-')?12:15,bevelEnabled:false}))
mesh.scale.setScalar(.1);mesh.updateMatrixWorld()
out[f+'STL-1-10/'+n+'.stl']=new Uint8Array(new STLExporter().parse(mesh,{binary:true}).buffer)
mesh.geometry.dispose();mesh.material.dispose()}
for(let p of shortParts)put(p.id+'-'+p.name.replaceAll(' ','-'),outlinePart(p),p.holes,p.w,p.h)
put('A-Side-rail-SHORT-ONLY',railPart.outline,[...railPart.holes,...railExtras],1000,140)
let deck=parts.find(p=>p.id==='E');put('E-Pedal-deck-SHORT-ONLY',deck.outline,[17,479].flatMap(x=>deckRows.map(y=>[x,y,7])),deck.w,deck.h)
for(let [n,w,h,c=box(w,h)] of [['Cover-lid',1119,674],['Cover-long-wall',1119,547],['Cover-short-wall',650,547,shortWall]])put(n,rounded(c,true),[],w,h,rounded(c,false))
out[f+'DXF/Seat-base-sheet-1220x1220.dxf']=dxfText(baseSheet.map(([id,x,y])=>{let p=shortParts.find(q=>q.id===id);return [outlinePart(p).map(([u,v,b])=>[u+x,v+y,b]),p.holes.map(([u,v,d])=>[u+x,v+y,d])]}))
out[f+'Cover-sheet.svg']=coverPlan();out[f+'Fabric-layout.svg']=shortFabricPlan();out[f+'Packing-plan.svg']=shortPlan()
out[f+'Cut-list.csv']='Piece,Qty,Size mm,Material,Status\n'+shortCuts.map(r=>r.join(',')).join('\n')
out[f+'READ-FIRST.txt']='SHORT FOOTPRINT PROTOTYPE\nClosed about '+closedShort.join(' × ')+' mm. NOT BUILT, NOT LOAD TESTED. Do not sit on the base until a qualified builder has checked it.\n\nPACKING STEPS\n\n'+shortStages.map(([h,t],i)=>i+1+'. '+h+'\n'+t).join('\n\n')+'\n\nMAXIMUM DEVICE SIZES, W × D × H MM\n\n'+shortBays.map(b=>b.name+': '+b.max.join(' × ')+'. '+b.ref+'.').join('\n')+'\n\nCUT LIST, MM\n\n'+shortCuts.map(([n,q,s,m,k])=>q+' × '+n+', '+s+', '+m+'. '+k).join('\n')+'\n\n'+shortNotes.map(a=>a.join('\n')).join('\n\n')
return out}
