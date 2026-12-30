// Compact storage: one pure pose function shared by the viewer and storage-check.mjs. Units mm.
// Nothing here changes the frame or seat-module cut files.
import {partsPanel} from './model.js'
export const closed=[710,1630,530]
export const stages=[
['Park the frame','Raise all four caster levers so the wood sits flat on the floor. Nobody in the seat. Unplug everything and let it cool.'],
['Remove wheel and pedals','Unclamp the wheel and unbolt the pedals from E. Bag their fixings. Coil the cables into the tub.'],
['Fold the seat','Slide the compact seat back, then fold its backrest down.'],
['Remove four lock bolts','A helper supports the wheel deck. Take out both lock bolts, nuts and spacers on each side. Leave the two center pivots in.'],
['Fold the wheel frame','Lower the deck 90° toward the pedals. Keep fingers clear of the joint.'],
['Refit four lock bolts','Put all four locks and spacers into the folded holes and tighten. Do this before loading anything.'],
['Load the folded seat','Stand the packing rest on the floor between the rails. Unbolt the seat adapter from its sliders. Lower the seat between the arms so it sits on the folded wheel brace and the rest.'],
['Load the pedals','Stand the pedals on their front edge on C, with the base plate facing the seat base. Pad and strap them.'],
['Load wheel and hardware','Lower the wheel into the pedal-end bay, onto the storage shelf. Put the cable and fixings tub on the seat base between the sliders.'],
['Lower the ottoman shell','Two people lift the empty shell over the rig and lower it straight down. Its two battens rest on the folded arm edges and on two rear props.']]
// Maximum device envelopes, padding included: width x, depth z, height y when stowed.
export const bays=[
{id:'wheel',name:'Wheel',max:[450,270,340],at:[0,94,-530],ref:'G923 is listed at 270 × 260 × 278'},
{id:'seat',name:'Folded seat + adapter',max:[460,510,275],at:[0,175,-235],ref:'Needs a compact folding seat. A recliner does not fit'},
{id:'pedals',name:'Pedals, stood on edge',max:[450,175,420],at:[0,15,283],ref:'G923 set is listed at 428.5 × 167 × 311'},
{id:'tub',name:'Cables and fixings tub',max:[270,330,150],at:[0,265,540],ref:'Cables, power supply, tools and spare fixings'}]
export const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
export const span=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
// Points are [x,y,z,rotation]. Each leg eases in and out. Time is shared by leg length.
export function along(points,t){
if(t<=0)return points[0]; if(t>=1)return points.at(-1)
let len=points.slice(1).map((p,i)=>120+Math.hypot(p[0]-points[i][0],p[1]-points[i][1],p[2]-points[i][2])+180*Math.abs((p[3]||0)-(points[i][3]||0))),d=t*len.reduce((a,b)=>a+b)
for(let i=0;;i++){if(d<=len[i]||i===len.length-1){let k=smooth(d/len[i]);return points[i+1].map((v,j)=>(points[i][j]||0)+(v-(points[i][j]||0))*k)}d-=len[i]}}
const Q=Math.PI/2,H=480
// Lock bolts: [y,z] through F and J, upright then folded.
const locks=[[360,80,200,100],[245,260,380,215]]
// Four lock bolts and their nuts, out to the tub and back into the folded holes.
export function lockBolts(out_,back_,floor){
let bolts=[]
for(let s of [-1,1])locks.forEach(([y,z,y2,z2],i)=>{for(let nut of [false,true]){
let face=nut?262:297,off=nut?180:400,k=(s+1)+i,box=[-835+k*30+(nut?12:0),floor+22,nut?720:780],d=.05*k
let out=[[s*face,y,z],[s*off,y,z],[s*off,y,-120],[-600,360,-120],[box[0],300,box[2]],box]
let back=[box,[box[0],505,box[2]],[s*off,505,z2],[s*off,y2,z2],[s*face,y2,z2]]
bolts.push({s,nut,at:back_>0?along(back,span(back_,d,d+.85)):along(out,span(out_,d,d+.85))})}})
return bolts}
export function pose(progress){
let p=Math.min(100,Math.max(0,+progress||0))/10,f=stages.map((_,i)=>span(p,i,i+1)),lift=1-smooth(f[0]),floor=-19*lift
let wheel=f[8]>0?along([[-720,0,120],[-720,H,120],[0,H,-525],[0,94,-525]],span(f[8],0,.6)):along([[0,715,40],[0,775,40],[-720,775,120],[-720,floor,120]],span(f[1],0,.5))
let pedals=f[7]>0?along([[-760,0,-285,0],[-760,H,-285,0],[-760,H,440,-Q],[0,H,458,-Q],[0,15,458,-Q]],f[7]):along([[0,94,-285,0],[0,260,-285,0],[-760,260,-285,0],[-760,floor,-285,0]],span(f[1],.5,1))
let rest=along([[-760,floor,470],[-760,H,470],[0,H,160],[0,0,160]],span(f[6],0,.42))
let slide=80*smooth(span(f[2],0,.4))
let seat=f[6]>.42?along([[0,277,775],[0,H,775],[0,H,10],[0,175,10]],span(f[6],.42,1)):[0,277,695+slide]
let tub=along([[-760,floor,650],[-760,H,650],[0,H,540],[0,265,540]],span(f[8],.6,1))
let shell=along([[0,-15+floor,-1030,Q],[0,460,-1030,Q],[0,460,230,Q],[0,460,230,0],[0,0,230,0]],f[9])
let bolts=lockBolts(f[3],f[5],floor)
return {progress:p*10,stage:Math.ceil(p-1e-9),lift,fold:smooth(f[4]),back:smooth(span(f[2],.4,1)),wheel,pedals,rest,seat,tub,shell,bolts,loose:f[3]>0&&f[5]<1}}
// Simple solids used for drawing the shell and for collision checks: [x0,x1,y0,y1,z0,z1].
// The shell origin is the middle of its footprint.
export const shellBoxes={
lid:[-345,345,458,470,-805,805],sideL:[-345,-340,15,458,-805,805],sideR:[340,345,15,458,-805,805],endA:[-340,340,15,458,-805,-800],endB:[-340,340,15,458,800,805],
battenL:[-309,-271,420,458,-485,755],battenR:[271,309,420,458,-485,755],propL:[-271,-233,265,458,712,750],propR:[233,271,265,458,712,750],
...Object.fromEntries([[-340,-800],[302,-800],[-340,762],[302,762]].map(([x,z],i)=>['corner'+i,[x,x+38,15,458,z,z+38]]))}
export const loose={shelf:[-240,240,79,94,-533,-287],restTop:[-210,210,160,175,0,100],restLegs:[[-210,0],[172,0],[-210,62],[172,62]].map(([x,z])=>[x,x+38,0,160,z,z+38]),tub:[-135,135,0,100,0,330]}
export const cutList=[
['Lid',1,'1610 × 690','12 mm plywood'],['Long side',2,'1610 × 443','5 mm plywood'],['Short side',2,'680 × 443','5 mm plywood'],
['Corner post',4,'443','38 × 38 timber'],['Lid batten',2,'1240','38 × 38 timber'],['Rear prop',2,'193','38 × 38 timber'],
['Seat adapter blank',1,'400 × 400','15 mm offcut'],['Storage shelf',1,'480 × 246','15 mm offcut'],['Packing rest top',1,'420 × 100','15 mm offcut'],['Packing rest leg',4,'160','38 × 38 timber'],
['Lid foam',1,'1610 × 690 × 50','Upholstery foam'],
['Top fabric',1,'1824 × 904','Fabric'],['Long side fabric',2,'1670 × 515','Fabric'],['Short side fabric',2,'750 × 515','Fabric']]
export const stowNotes=[
['What fits','Wheel, pedals, compact folding seat, cables and hardware all go inside. The closed shell is about 710 × 1630 × 530 mm. Your wheel, pedals and seat must each fit the maximum sizes in the table, padding included. Published G923 sizes leave only 8–10 mm in depth and exclude plugs and clamps, so test with a cardboard box first.'],
['The seat must change','A reclining seat is too large. The space suits a compact folding seat no bigger than 460 × 510 × 275 mm folded, adapter included. One high-back folding boat seat is listed with packed dimensions of 10 × 16 × 20 in, about 254 × 406 × 508 mm. That leaves 2 mm in length, so measure the folded seat before buying. These are small seats with a folding hinge, and we found no approval for sim racing brake loads. Ask the maker before driving with one. If you keep the recliner, it stays outside.'],
['Not a seat when closed','The shell is a cosmetic cover. Do not sit, stand, lean or put heavy things on it. Nothing here has been load tested. The lid overhangs the arms at the pedal end and spans to two props at the back. It looks like a bench, so tell guests and fix a clear “Storage only, do not sit” label near an edge.'],
['Build the packing parts','Rest the storage shelf on the D ledges behind the pedal deck, with its top level with E. It stays there. This needs pedal position 4 (With seat). Screw four 160 mm legs under the packing rest so it stands 175 mm high, level with the folded wheel brace. The 400 × 400 × 15 mm adapter blank is illustrative. Verify joint strength, clearance and bolt access with the seat and slider makers before cutting. Fit the folding seat to an approved adapter that bolts to the sliders with four removable bolts. Follow both makers’ hole patterns and thread limits.'],
['Build the shell','Glue and screw the thin sides to four corner posts, then fix the lid on top with every edge flush. The sides are 443 mm high, so a 15 mm gap stays at the floor. Fix two battens under the lid, 271 mm each side of center to their inside faces, starting 320 mm from the pedal end. They must land on the top edges of the folded arms. Fix a 193 mm prop to the inside face of each batten, flush with the lid and 55 mm from the driver end of the lid. It stands on the seat platform. Use leftover timber from the seat build for two rest legs and both props. Dry-fit the bare shell over the loaded rig before adding foam.'],
['Check side clearance','Inside width is 680 mm. The casters in the viewer reach 660 mm across, but their shape is illustrative. Measure across your raised brackets first. If they are wider than 660 mm, widen the lid and short sides by the same amount.'],
['Upholster the top','Glue 50 mm foam to the lid and cover it with batting. Center the top fabric, pull it over the lid edge and staple into the corner posts and lid edge, starting at the middle of each side. Fold the corners flat. For the button detail, tie ten covered buttons through the foam and lid before stapling, in two rows 165 mm from center and 310 mm apart. Leave them out for a plain top. Cut foam with a long sharp blade and use a foam-safe adhesive with ventilation.'],
['Cover the sides','Wrap the sides in thin batting. Sew the four side pieces into a loop with 13 mm seams and place the seams on the corners. Sew piping to the top edge, or staple it for a no-sew version. Pin the loop just under the lid, staple under the piping, then turn 40 mm under the bottom edge. Add the second piping line at the base.'],
['Cutting the fabric','Allow 5 yards of plain 54 in fabric. The layout uses 4.24 m and has little spare. A stripe, pattern or nap needs more. Choose a fabric rated for upholstery and check its flammability label. Oatmeal with tan piping suits every wood finish here.'],
['Packing order','Refit all four lock bolts before loading. Seat first, then pedals, wheel and tub. Wrap devices in felt or soft foam and strap them so nothing can shift onto the pivots. Unplug and cool all electronics first. Nothing may stand higher than 440 mm above the floor.'],
['Moving it','All four casters stay under the frame. Remove the shell before rolling. Park the bare rig on the floor before refitting the shell. The shell weighs very roughly 20 kg and must be lifted about 475 mm, so use two people. Keep children away from the empty shell.'],
['When you are driving','The shell has to live somewhere. It stands on its own sides and needs 710 × 1630 mm of floor, for example under a wall-mounted screen. It is empty then, and still must not be sat on.'],
['Going back to driving','Reverse the steps. Lift off the shell, unload the tub, wheel, pedals, seat and rest, then remove the four locks with a helper holding the deck. Raise it, refit all four locks and spacers, and check every bolt and both slider locks before anyone sits.']]
export const stowItems=[
['½ in plywood for lid · 4 × 8 ft · allowance',1,40,''],
['5 mm underlayment plywood · 4 × 8 ft · allowance',1,28,''],
['2 × 2 pine · 8 ft',2,16.26,'https://www.homedepot.com/b/Lumber-Composites/2-in-x-2-in/Pine/N-5yc1vZbqpgZ1z0n4uzZ1z1rl6i'],
['Foam sheet · 2 × 30 × 72 in',1,34.5,'https://www.walmart.com/search?q=AK+Trading+foam+2+x+30+x+72'],
['Oatmeal linen-look fabric · 54 in · per yard',5,24.99,'https://www.kovifabrics.com/search/product-detail/74907'],
['Batting and lining felt · allowance',1,25,''],
['Tan piping · 12 yd + ten covered buttons · allowance',1,24,''],
['Staples + spray adhesive + screws + straps · allowance',1,30,''],
['Storage tub and warning label · allowance',1,10,''],
['Compact folding seat · allowance replacing recliner',1,110,''],
['Seat adapter bolts and washers · allowance',1,8,'']]
export const stowTotal=()=>stowItems.reduce((n,[,q,v])=>n+q*v,0).toFixed(2)
export const svg=(w,h,body,font=46)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" style="width:100%;max-height:64mm" font-family="sans-serif" font-size="'+font+'">'+body+'</svg>'
export const block=(x,y,w,h,t,fill='#efe4d3',sub='',small=80)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#6b5136" stroke-width="4"/><text x="'+(x+w/2)+'" y="'+(y+h/2+(sub?-8:16))+'" text-anchor="middle">'+t+'</text>'+(sub?'<text x="'+(x+w/2)+'" y="'+(y+h/2+84)+'" text-anchor="middle" font-size="'+small+'">'+sub+'</text>':'')
// Fabric laid lengthwise from left to right, 1370 mm usable width.
export const fabricPieces=[['Top',0,0,1824,904],['Long side',1830,0,1670,515],['Long side',1830,520,1670,515],['Short side',3506,0,750,515],['Short side',3506,520,750,515]]
export const fabricPlan=()=>svg(4640,1440,'<rect x="20" y="20" width="4572" height="1370" fill="#fbfaf7" stroke="#999" stroke-width="4" stroke-dasharray="18 12"/>'+fabricPieces.map(([n,x,y,w,h])=>block(x+20,y+20,w,h,n,'#efe4d3',w+' × '+h)).join('')+'<text x="40" y="1330">5 yd × 54 in fabric · sizes in mm</text>',100)
// Top view, pedal end on the left.
export const packingPlan=()=>svg(1690,800,'<rect x="20" y="20" width="1630" height="710" rx="24" fill="#e4d9c6" stroke="#9c6b42" stroke-width="10"/><rect x="50" y="78" width="1560" height="594" fill="#fff" stroke="#6b5136" stroke-width="4"/>'+bays.map(({id,max:[w,d],at:[,,z]})=>block(z+600,375-w/2,d,w,{wheel:'Wheel',seat:'Folded seat',pedals:'Pedals',tub:'Tub'}[id],'#dfe5d8')).join('')+'<text x="30" y="785" font-size="40">Pedal end</text><text x="1650" y="785" font-size="40" text-anchor="end">Seat-base end</text>')
export const bayTable=()=>'<table><tr><th>Item</th><th>Maximum, W × D × H mm</th><th>Check</th></tr>'+bays.map(b=>'<tr><td>'+b.name+'</td><td>'+b.max.join(' × ')+'</td><td>'+b.ref+'</td></tr>').join('')+'</table>'
export const cutTable=()=>'<table><tr><th>Piece</th><th>Qty</th><th>Size, mm</th><th>Material</th></tr>'+cutList.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>'
export function saveStorage(){
let out={},f='Ottoman/'
for(let [n,w,h] of [['Lid',1610,690],['Long-side',1610,443],['Short-side',680,443],['Seat-adapter-blank',400,400],['Storage-shelf',480,246],['Packing-rest-top',420,100]]){let [d,s]=partsPanel(w,h);out[f+n+'.dxf']=d;out[f+n+'.svg']=s}
out[f+'Fabric-layout.svg']=fabricPlan();out[f+'Packing-plan.svg']=packingPlan()
out[f+'Cut-list.csv']='Piece,Qty,Size mm,Material\n'+cutList.map(r=>r.join(',')).join('\n')
out[f+'Instructions.txt']='OTTOMAN STORAGE\nClosed size about '+closed.join(' × ')+' mm. Cosmetic cover only. Do not sit, stand or load it.\n\nSTORAGE STEPS\n\n'+stages.map(([h,t],i)=>i+1+'. '+h+'\n'+t).join('\n\n')+'\n\nMAXIMUM DEVICE SIZES, W × D × H MM\n\n'+bays.map(b=>b.name+': '+b.max.join(' × ')+'. '+b.ref+'.').join('\n')+'\n\nCUT LIST, MM\n\n'+cutList.map(([n,q,s,m])=>q+' × '+n+', '+s+', '+m).join('\n')+'\n\n'+stowNotes.map(a=>a.join('\n')).join('\n\n')
return out}
