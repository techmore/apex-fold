// Use only the short rail and pedal patterns in a prototype download.
import {parts,extras,nest,profile,panelGeometry,saveParts,savePanels} from './model'
import {shortParts,deckRows,outlinePart,samplePart,saveShort} from './short'
import {saveStorage} from './storage'
import {bom} from './options'
import {steps,notes} from './notes'

const rail={...parts[0],holes:[...parts[0].holes,[880,60,9],[975,60,9]]}
const pedal={...parts[4],holes:[17,479].flatMap(u=>deckRows.map(v=>[u,v,7]))}
const common=parts.map(p=>p.id==='A'?rail:p.id==='E'?pedal:p)
const guide={...parts[3],id:'X',name:'Rail guide',w:160,outline:profile(160,38),holes:[[40,19,9],[135,19,9]]}
guide.geo=panelGeometry(guide)
const base=shortParts.map(p=>({...p,outline:outlinePart(p),points:samplePart(p)}))
export const protoParts=[...common,extras.find(p=>p.id==='N'),...base,guide]

export function shortKit(only){
 const files={},source=saveParts(),extra=saveShort()
 for(let [k,v] of Object.entries(source)){
  if(k.startsWith('Device-templates/'))files[k]=v
  else if(/^(DXF|SVG|STL-1-10)\/[BCDFGHIJ]-/.test(k))files[k]=v
  else if(/^Seat-module\/(DXF|SVG|STL-1-10)\/N-/.test(k))files[k.slice(12)]=v
 }
 for(let [k,v] of Object.entries(saveStorage()))if(k.includes('Seat-adapter-blank'))files[k.slice(8)]=v
 for(let [k,v] of Object.entries(extra))files[k.slice('Prototype-short/'.length)]=v
 Object.assign(files,nest(false,common))
 const x=savePanels([guide])
 for(let [k,v] of Object.entries(x))if(k.includes('/'))files[k]=v
 if(only)return Object.fromEntries(Object.entries(files).filter(([k])=>k.includes('/'+only.id+'-')))
 files['Flat-shopping.csv']=bom(true,true)
 files['Tufted-shopping.csv']=bom(false,true)
 files['Frame-parts.csv']=['ID,Part,Qty,U mm,V mm,Stock mm',...protoParts.map(p=>[p.id,p.name,p.q,p.w,p.h,p.t].join(','))].join('\n')
 files['Hole-centers.csv']=['ID,U mm,V mm,Diameter mm',...protoParts.flatMap(p=>p.holes.map(h=>[p.id,...h].join(',')))].join('\n')
 files['Frame-sequence.txt']=['SHORT PROTOTYPE ONLY · NOT LOAD TESTED','Read READ-FIRST.txt before marking parts. Individual panels and nested layouts are alternatives. Cut one set only. Dimensions in mm. The cover layout is for a saw with a 3 mm kerf. Do not use it as a router toolpath.',
 steps[0].join('\n'),steps[1].join('\n'),
 'Glue N flush against D on the driver side, level with its top. Drive two 4 × 45 screws per side through A at (530,60) and (570,60). Align X with the driver end of A, bottom 41 mm above the floor. Transfer Ø9 holes through A and X together. Follow the short insert plan for E. Do not use the standard E or K–M files.',
 ...steps.slice(3).map(a=>a.join('\n')),
 'Follow the retracting base and hinged cover notes in READ-FIRST.txt. Use the short adapter blank only after checking actual mounting requirements. Accessory fasteners, pilots and supplier-specific bores must be transferred from the hardware.',
 ...notes.slice(4,7).map(a=>a.join('\n'))].join('\n\n')
 return files
}
