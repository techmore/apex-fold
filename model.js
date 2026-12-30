import * as T from 'three'
import {STLExporter} from 'three/addons/exporters/STLExporter.js'
export const parts=[], pairs=(a,b,d=4.5)=>a.flatMap(u=>b.map(v=>[u,v,d]))
// Each face uses positive world axes. Depth is measured from the starting corner.
function add(name,q,w,h,t,axis,pos,holes,step,away){
const s=new T.Shape();s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,h);s.lineTo(0,h);s.closePath()
for(let [u,v,d] of holes){let path=new T.Path();for(let k=0;k<48;k++){let a=(k+.32)*Math.PI/24;path[k?"lineTo":"moveTo"](u+d/2*Math.cos(a),v+d/2*Math.sin(a))}path.closePath();s.holes.push(path)}
let geo=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:20})
const mat=axis=='S'?new T.Matrix4().makeRotationY(-Math.PI/2).setPosition(t,0,0):axis=='H'?new T.Matrix4().makeRotationX(Math.PI/2).setPosition(0,t,0):new T.Matrix4()
parts.push({id:String.fromCharCode(65+parts.length),name,q,w,h,t,axis,pos,holes,step,away,geo,mat})}
add('Side rail',2,1000,140,15,'S',[250,0,-550],[...pairs([7.5],[30,100]),...pairs([872,915,970],[7.5]),...pairs([75,245,445],[60]),...pairs([620,820],[35,105],9)],1,[165,0,0])
add('Rear tie',1,500,140,15,'V',[-250,0,-550],[],1,[0,0,-190])
add('Entry tie',1,500,160,15,'H',[-250,0,290],[],1,[0,0,165])
add('Pedal ledge',2,480,38,38,'S',[212,41,-530],[],2,[65,125,-90])
add('Pedal deck',1,496,340,15,'H',[-248,79,-530],pairs([17,479],[40,300]),3,[0,325,-130])
add('Swing arm',2,260,490,15,'S',[282,210,40],[[130,80,9],[40,150,9],[220,35,9],...pairs([7.5],[400,445]),...pairs([50,130,210],[471])],5,[395,60,0])
add('Wheel brace',1,564,120,15,'V',[-282,580,40],[],5,[0,100,-180])
add('Deck cleat',2,245,38,38,'S',[244,662,55],[],5,[135,180,100])
add('Wheel deck',1,594,260,15,'H',[-297,700,40],pairs([34,560],[76,176,236]),6,[0,305,0])
add('Pivot cheek',2,260,410,15,'S',[265,0,40],[...pairs([30,230],[35,105],9),[130,290,9],[40,360,9],[220,245,9],[60,200,9],[175,380,9]],4,[275,0,0])
export function saveParts(){
let out={},csv='ID,Part,Qty,Length U mm,Width V mm,Thickness mm,Material\n',drill='ID,U mm,V mm,Diameter mm\n'
for(let p of parts){
let {id,name,q,w,h,t,holes,geo}=p,base=id+'-'+name.replaceAll(' ','-')
csv+=[id,name,q,w,h,t,t==38?'Solid timber':'Plywood'].join(',')+'\n'
let d='0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nLWPOLYLINE\n100\nAcDbEntity\n8\nOUTSIDE\n100\nAcDbPolyline\n90\n4\n70\n1\n'
for(let [x,y] of [[0,0],[w,0],[w,h],[0,h]])d+='10\n'+x+'\n20\n'+y+'\n'
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'"><g fill="none" stroke="black" stroke-width=".1"><rect width="'+w+'" height="'+h+'"/>'
for(let [x,y,b] of holes){
drill+=[id,x,y,b].join(',')+'\n'
d+='0\nCIRCLE\n100\nAcDbEntity\n8\nDRILL\n100\nAcDbCircle\n10\n'+x+'\n20\n'+y+'\n30\n0\n40\n'+b/2+'\n'
svg+='<circle cx="'+x+'" cy="'+(h-y)+'" r="'+b/2+'"/>'}
out['DXF/'+base+'.dxf']=d+'0\nENDSEC\n0\nEOF\n'
out['SVG/'+base+'.svg']=svg+'</g></svg>'
let mesh=new T.Mesh(geo);mesh.scale.setScalar(.1);mesh.updateMatrixWorld()
out['STL-1-10/'+base+'.stl']=new Uint8Array(new STLExporter().parse(mesh,{binary:true}).buffer)}
return {...nest(),...out,'cut-list.csv':csv,'drill-map.csv':drill}}
function nest(){
const spots=[[0,20,20],[0,1040,20],[5,20,180,1],[5,740,180,1],[8,1460,180],[1,20,460],[2,540,460],[6,1060,460],[4,1660,460],[9,20,650],[9,300,650]]
let d='0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n',svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2440 1220" width="2440mm" height="1220mm"><rect width="2440" height="1220" fill="#f1eadc" stroke="#333"/>'
for(let [i,x,y,rot] of spots){
let p=parts[i],w=rot?p.h:p.w,h=rot?p.w:p.h
d+='0\nLWPOLYLINE\n100\nAcDbEntity\n8\nOUTSIDE\n100\nAcDbPolyline\n90\n4\n70\n1\n'
for(let [a,b] of [[x,y],[x+w,y],[x+w,y+h],[x,y+h]])d+='10\n'+a+'\n20\n'+b+'\n'
svg+='<rect x="'+x+'" y="'+(1220-y-h)+'" width="'+w+'" height="'+h+'" fill="#fffcf6" stroke="#222" stroke-width="3"/><text font-family="sans-serif" font-size="32" x="'+(x+32)+'" y="'+(1230-y-h/2)+'">'+p.id+'   '+w+' × '+h+'</text>'
for(let [u,v,b] of p.holes){let a=x+(rot?p.h-v:u),c=y+(rot?u:v)
d+='0\nCIRCLE\n100\nAcDbEntity\n8\nDRILL\n100\nAcDbCircle\n10\n'+a+'\n20\n'+c+'\n30\n0\n40\n'+b/2+'\n'
svg+='<circle cx="'+a+'" cy="'+(1220-c)+'" r="'+b/2+'" fill="#ed572b"/>'}}
return {'sheet-2440x1220.dxf':d+'0\nENDSEC\n0\nEOF\n','layout-reference.svg':svg+'<text x="35" y="90" font-size="41" font-family="sans-serif">APEX 02   /   2440 × 1220 × 16 mm   /   Layout only</text></svg>'}}
