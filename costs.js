export const items=[
['19/32″ BC sanded pine · 4 × 8 ft',1,43.43,'b/Lumber-Composites-Plywood/Interior/19-32/4-ft-x-8-ft/N-5yc1vZbqm7Z1z0mcp1Z1z1a5atZ1z1a6x9'],
['Select pine 2 × 2 · 8 ft',1,16.26,'b/Lumber-Composites/2-in-x-2-in/Pine/N-5yc1vZbqpgZ1z0n4uzZ1z1rl6i'],
['#8 × 1¾″ screws · 100',1,11.47,'p/204275509'],
['Titebond II · 16 oz',1,8.49,'p/100144210'],
['M8 × 50 bolts · 10',2,20.65,'p/310484580'],
['M8 flat washers · 4',7,1.25,'p/204276431'],
['M8 locknuts · 4',4,2.75,'p/321071852'],
['Six 2 mm spacers · allowance',1,8,''],
['Non-slip pads · allowance',1,6,'']]
// Seen in listings during December 2026. Timber, screws and glue come from the core list.
const hd='https://www.homedepot.com/'
export const seatItems=[
['15 mm ply for seat base · priced as a full sheet',1,43.43,hd+items[0][3]],
['M8 × 50 bolts · 10',1,20.65,hd+items[4][3]],
['M8 flat washers · 4',4,1.25,hd+items[5][3]],
['M8 locknuts · 4',2,2.75,hd+items[6][3]],
['POWERTEC 17000 retractable casters · 4',1,61.19,hd+'p/POWERTEC-2-1-2-in-Heavy-Duty-Workbench-Caster-with-400-lb-Load-Rating-4-Pack-17000/206801594'],
['Trak Racer dual-lock seat slider kit',1,49,'https://trakracer.com/products/universal-dual-lock-seat-slider-kit-1'],
['Trak Racer recliner seat · check brackets',1,299,'https://simmotion.com/collections/trak-racer-seating'],
['Seat bracket + seat and caster fixings · allowance',1,40,'']]
export const seatTotal=()=>seatItems.reduce((n,[,q,v])=>n+q*v,0).toFixed(2)
export const total=()=>items.reduce((n,[,q,v])=>n+q*v,0).toFixed(2)
export const prices=()=>['Item,Packs,USD per pack,USD total,Source',...items.map(([n,q,v,url])=>[n,q,v,(q*v).toFixed(2),url?'https://www.homedepot.com/'+url:'Allowance'].join(',')),'Subtotal,,,'+total()+',',...seatItems.map(([n,q,v,url])=>['Seat module: '+n,q,v,(q*v).toFixed(2),url||'Allowance'].join(',')),'Seat module subtotal,,,'+seatTotal()+',','Total with seat module,,,'+(+total()+ +seatTotal()).toFixed(2)+','].join('\n')
