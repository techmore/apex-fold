// All inputs are stored-orientation dimensions, in millimetres. Leave unknown dimensions blank.
const sizes=new Map()
const axes=['Width','Depth','Height']
export function assess(max,values){
 const gaps=max.map((m,i)=>Number.isFinite(values[i])&&values[i]>0?Math.floor((m-values[i])*10+1e-8)/10:null)
 const failures=gaps.flatMap((v,i)=>v!==null&&v<0?[axes[i]+' exceeds the bay by '+(-v)+' mm']:[])
 if(failures.length)return ['warn',failures.join(' · ')]
 if(gaps.includes(null))return ['','Enter all three dimensions in mm.']
 const tight=Math.min(...gaps)
 return [tight<10?'warn':'ok',(tight<10?'Tight fit':'Within the box')+' · '+axes[gaps.indexOf(tight)].toLowerCase()+' has '+tight+' mm total spare.']
}
export function mountFit(target,bays){
 target.innerHTML='<details class="box"><summary>Will my gear fit?</summary><p>Measure in the packed orientation, including padding, plugs and any clamps. Include the adapter under the folded seat. Stand the pedals on edge. Measure across the rig, along it, then up.</p><div class="bayFields"></div><p>This checks the rectangular space only. Confirm the path in and out, connector clearance and support with a mock-up. It cannot check strength.</p><button type="button">Clear measurements</button></details>'
 const container=target.querySelector('.bayFields')
 for(const bay of bays){
  let row=document.createElement('div')
  row.innerHTML='<b>'+bay.name+'</b><p>Limit '+bay.max.join(' × ')+' mm</p><div style="display:flex;gap:6px">'+axes.map(a=>'<label style="min-width:0;flex:1;font-size:12px">'+a+'<input aria-label="'+bay.name+' '+a+'" type="number" min="0.1" step="any" placeholder="mm" style="box-sizing:border-box;width:100%;font:inherit;font-size:15px;padding:8px 3px;border-radius:5px;border:1px solid #aaa;background:white"></label>').join('')+'</div><p role="status"></p>'
  container.append(row)
  const fields=[...row.querySelectorAll('input')],reply=row.querySelector('[role=status]')
  function update(){
   sizes.set(bay.id,fields.map(e=>e.value))
   const [state,label]=assess(bay.max,fields.map(e=>e.valueAsNumber))
   reply.textContent=label;reply.style.color=state==='warn'?'#a43210':state==='ok'?'#235c34':''
  }
  fields.forEach((e,i)=>{e.value=sizes.get(bay.id)?.[i]||'';e.oninput=update})
  update()
 }
 target.querySelector('button').onclick=()=>{sizes.clear();for(let e of container.querySelectorAll('input'))e.value='';for(let e of container.querySelectorAll('input'))e.oninput()}
}
