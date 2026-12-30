import * as T from 'three'
import {STLExporter} from 'three/addons/exporters/STLExporter.js'
import {devices} from './fit.js'
export const parts=[], extras=[], pairs=(a,b,d=4.5)=>a.flatMap(u=>b.map(v=>[u,v,d]))
// Rounded rectangle, counterclockwise from the lower left. radii: [lower left, lower right, upper right, upper left].
// Each point is [x,y,bulge], where bulge is the DXF arc value for the segment that starts there.
const BULGE=Math.tan(Math.PI/8)
export function profile(w,h,radii=[0,0,0,0]){
let [a,b,c,d]=radii,q=[]
let corner=(r,p1,p2,p)=>r?q.push([...p1,BULGE],[...p2,0]):q.push([...p,0])
corner(a,[0,a],[a,0],[0,0]);corner(b,[w-b,0],[w,b],[w,0]);corner(c,[w,h-c],[w-c,h],[w,h]);corner(d,[d,h],[0,h-d],[0,h])
return q}
// Straight-line version for meshes. All arcs are convex quarter circles.
export function sample(path,steps=16){
return path.flatMap(([x,y,b],i)=>{
if(!b)return [[x,y]]
let [u,v]=path[(i+1)%path.length],cx=(x+u-(v-y))/2,cy=(y+v+(u-x))/2,r=Math.hypot(x-cx,y-cy),t=Math.atan2(y-cy,x-cx)
return Array.from({length:steps},(_,k)=>[cx+r*Math.cos(t+k/steps*Math.PI/2),cy+r*Math.sin(t+k/steps*Math.PI/2)])})}
const svgPath=(path,h)=>'M'+path.map(([x,y],i)=>{
let prev=path[i-1];if(!i)return x+' '+(h-y)
return prev[2]?'A'+Math.abs(x-prev[0])+' '+Math.abs(x-prev[0])+' 0 0 0 '+x+' '+(h-y):'L'+x+' '+(h-y)}).join('')+'Z'
// Each face uses positive world axes. Depth is measured from the starting corner.
function add(name,q,w,h,t,axis,pos,holes,step,away,radii,list=parts){
const outline=profile(w,h,radii),geo=panelGeometry({outline,t,holes})
const mat=axis=='S'?new T.Matrix4().makeRotationY(-Math.PI/2).setPosition(t,0,0):axis=='H'?new T.Matrix4().makeRotationX(Math.PI/2).setPosition(0,t,0):new T.Matrix4()
list.push({id:String.fromCharCode(65+parts.length+extras.length),name,q,w,h,t,axis,pos,holes,step,away,outline,radii,geo,mat})}
export function panelGeometry({outline,t,holes}){
const s=new T.Shape(sample(outline).map(([x,y])=>new T.Vector2(x,y)))
for(let [u,v,d] of holes){let path=new T.Path();for(let k=0;k<48;k++){let a=(k+.32)*Math.PI/24;path[k?"lineTo":"moveTo"](u+d/2*Math.cos(a),v+d/2*Math.sin(a))}path.closePath();s.holes.push(path)}
return new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false})}
// Curves use three repeated radii: 40 for rails and decks, 60 and 110 for uprights and the seat shoulder.
// They only remove material from the original rectangles.
add('Side rail',2,1000,140,15,'S',[250,0,-550],[...pairs([7.5],[30,100]),...pairs([872,915,970],[7.5]),...pairs([75,245,445],[60]),...pairs([620,820],[35,105],9)],1,[165,0,0],[0,0,40,0])
add('Rear tie',1,500,140,15,'V',[-250,0,-550],[],1,[0,0,-190])
add('Entry tie',1,500,160,15,'H',[-250,0,290],[],1,[0,0,165])
add('Pedal ledge',2,480,38,38,'S',[212,41,-530],[],2,[65,125,-90])
add('Pedal deck',1,496,340,15,'H',[-248,79,-530],pairs([17,479],[40,300]),3,[0,325,-130])
add('Swing arm',2,260,490,15,'S',[282,210,40],[[130,80,9],[40,150,9],[220,35,9],...pairs([7.5],[400,445]),...pairs([50,130,210],[471])],5,[395,60,0],[110,60,0,0])
add('Wheel brace',1,564,120,15,'V',[-282,580,40],[],5,[0,100,-180])
add('Deck cleat',2,245,38,38,'S',[244,662,55],[],5,[135,180,100])
add('Wheel deck',1,594,260,15,'H',[-297,700,40],pairs([34,560],[76,176,236]),6,[0,305,0],[40,40,40,40])
add('Pivot cheek',2,260,410,15,'S',[265,0,40],[...pairs([30,230],[35,105],9),[130,290,9],[40,360,9],[220,245,9],[60,200,9],[175,380,9]],4,[275,0,0],[0,0,60,60])
// Seat module. z=310 leaves 10 mm behind the pivot cheeks. Seat and caster holes are marked from purchased parts.
add('Seat side',2,700,250,15,'S',[265,0,310],[...pairs([40,110],[45,105],9),...pairs([162.5,379.5,692.5],[40,125,210])],6,[150,0,170],[0,0,0,110],extras)
add('Seat bulkhead',3,530,250,15,'V',[-265,0,465],[],6,[0,0,260],undefined,extras)
extras[1].copies=[[-265,0,465],[-265,0,682],[-265,0,995]]
add('Seat platform',1,560,550,15,'H',[-280,250,460],[...pairs([7.5,552.5],[60,275,490]),...pairs([100,280,460],[12.5,229.5,542.5])],6,[0,230,260],[40,40,40,40],extras)
add('Ledge extension',2,100,38,38,'S',[212,41,-50],[],6,[70,150,0],undefined,extras)
const head='0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1015\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n',tail='0\nENDSEC\n0\nEOF\n'
const poly=pts=>'0\nLWPOLYLINE\n100\nAcDbEntity\n8\nOUTSIDE\n100\nAcDbPolyline\n90\n'+pts.length+'\n70\n1\n'+pts.map(([x,y,b])=>'10\n'+x+'\n20\n'+y+'\n'+(b?'42\n'+b+'\n':'')).join('')
const circle=(x,y,b)=>'0\nCIRCLE\n100\nAcDbEntity\n8\nDRILL\n100\nAcDbCircle\n10\n'+x+'\n20\n'+y+'\n30\n0\n40\n'+b/2+'\n'
const guideline=(a,b,c,d)=>'0\nLINE\n100\nAcDbEntity\n8\nREFERENCE\n100\nAcDbLine\n10\n'+a+'\n20\n'+b+'\n30\n0\n11\n'+c+'\n21\n'+d+'\n31\n0\n'
export function saveParts(){
let folder='Seat-module/',core=savePanels(parts),opt=savePanels(extras,folder)
opt[folder+'seat-sheet-1220x1220.dxf']=nest(true)['sheet-2440x1220.dxf']
return {...nest(),...core,...opt,...saveTemplates()}}
export function saveTemplates(){
let out={}
for(let {file,half,rows} of devices.filter(d=>d.file)){
let m=20,w=half*2+m*2,h=rows.length===1?80:Math.max(...rows)+m*2,holes=[-1,1].flatMap(s=>rows.map(r=>[w/2+s*half,rows.length===1?60:m+r,8])),base='Device-templates/'+file
out[base+'.dxf']=head+holes.map(a=>circle(...a)).join('')+guideline(w/2,0,w/2,h)+tail
out[base+'.svg']='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'"><g fill="none" stroke="black" stroke-width=".2"><rect x=".1" y=".1" width="'+(w-.2)+'" height="'+(h-.2)+'"/><path stroke-dasharray="6 2" d="M'+w/2+' 0V'+h+'"/>'+holes.map(([x,y,d])=>'<circle cx="'+x+'" cy="'+(h-y)+'" r="'+d/2+'"/><path d="M'+(x-7)+' '+(h-y)+'h14M'+x+' '+(h-y-7)+'v14"/>').join('')+'<path d="M'+(w/2-50)+' '+(h/2)+'h100m0-3v6m-100-6v6"/></g><g font-family="sans-serif" font-size="5" text-anchor="middle"><text x="'+w/2+'" y="'+(h/2-5)+'">Check: this line is 100 mm</text><text x="'+w/2+'" y="'+(h/2+10)+'">'+file.replaceAll('-',' ')+' / 8 mm holes</text></g></svg>'}
return out}
function drawing({w,h,holes,outline}){
let d=head+poly(outline)
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'"><g fill="none" stroke="black" stroke-width=".1"><path d="'+svgPath(outline,h)+'"/>'
for(let [x,y,b] of holes){d+=circle(x,y,b);svg+='<circle cx="'+x+'" cy="'+(h-y)+'" r="'+b/2+'"/>'}
return [d+tail,svg+'</g></svg>']}
// DXF text for any outline with bulge arcs, used by the short prototype.
export const dxfText=(items)=>head+items.map(([outline,holes])=>poly(outline)+holes.map(h=>circle(...h)).join('')).join('')+tail
// Plain rectangles for the optional ottoman.
export const partsPanel=(w,h)=>drawing({w,h,holes:[],outline:profile(w,h)})
export function savePanels(list,prefix=''){
let out={},csv='ID,Part,Qty,Length U mm,Width V mm,Thickness mm,Material\n',drill='ID,U mm,V mm,Diameter mm\n'
for(let p of list){
let {id,name,q,w,h,t,holes,geo}=p,base=id+'-'+name.replaceAll(' ','-')
csv+=[id,name,q,w,h,t,t==38?'Solid timber':'Plywood'].join(',')+'\n'
let [dxf,svg]=drawing(p)
for(let [x,y,b] of holes)drill+=[id,x,y,b].join(',')+'\n'
out[prefix+'DXF/'+base+'.dxf']=dxf;out[prefix+'SVG/'+base+'.svg']=svg
let mesh=new T.Mesh(geo);mesh.scale.setScalar(.1);mesh.updateMatrixWorld()
out[prefix+'STL-1-10/'+base+'.stl']=new Uint8Array(new STLExporter().parse(mesh,{binary:true}).buffer)}
return {...out,[prefix+'cut-list.csv']:csv,[prefix+'drill-map.csv']:drill}}
export function nest(seat,core=parts){
const spots=[[0,20,20],[0,1040,20],[5,20,180,1],[5,740,180,1],[8,1460,180],[1,20,460],[2,540,460],[6,1060,460],[4,1660,460],[9,20,650],[9,300,650]]
if(seat)spots.splice(0,spots.length,[10,20,20],[10,20,290],[11,740,20,1],[12,20,560],[11,600,570],[11,600,840])
const all=[...core,...extras]
let d=head,svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2440 1220" width="2440mm" height="1220mm"><rect width="2440" height="1220" fill="#f1eadc" stroke="#333"/>'
for(let [i,x,y,rot] of spots){
let p=all[i],w=rot?p.h:p.w,h=rot?p.w:p.h
let path=p.outline.map(([u,v,b])=>rot?[x+p.h-v,y+u,b]:[x+u,y+v,b])
d+=poly(path)
svg+='<path d="'+svgPath(path,1220)+'" fill="#fffcf6" stroke="#222" stroke-width="3"/><text font-family="sans-serif" font-size="32" x="'+(x+32)+'" y="'+(1230-y-h/2)+'">'+p.id+'   '+w+' × '+h+'</text>'
for(let [u,v,b] of p.holes){let a=x+(rot?p.h-v:u),c=y+(rot?u:v)
d+=circle(a,c,b)
svg+='<circle cx="'+a+'" cy="'+(1220-c)+'" r="'+b/2+'" fill="#ed572b"/>'}}
return {'sheet-2440x1220.dxf':d+tail,'layout-reference.svg':svg+'<text x="35" y="90" font-size="41" font-family="sans-serif">APEX 02   /   2440 × 1220 × 15 mm   /   Layout only</text></svg>'}}
