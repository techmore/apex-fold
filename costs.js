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
export const total=()=>items.reduce((n,[,q,v])=>n+q*v,0).toFixed(2)
export const prices=()=>['Item,Packs,USD per pack,USD total,Source',...items.map(([n,q,v,url])=>[n,q,v,(q*v).toFixed(2),url?'https://www.homedepot.com/'+url:'Allowance'].join(',')),'Subtotal,,,'+total()].join('\n')
