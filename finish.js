// Finish options. Listing prices seen December 2026. Rows without a link are allowances.
const clear=['Minwax Polycrylic clear satin · 1 qt',1,23.48,'https://www.walmart.com/ip/Minwax-63333444-Polycrylic-Protective-Finish-Clear-Satin-Clear-1-Quart-1-Piece-1-Pack/17253539']
const prep=()=>['Sandpaper and wood filler · allowance',1,12,'']
const twoTone=()=>[['BEHR cabinet and trim satin enamel · 1 qt',1,24.98,'https://www.homedepot.com/p/BEHR-PREMIUM-1-qt-MQ2-39-Rare-Wood-Satin-Enamel-Interior-Exterior-Cabinet-Door-Trim-Paint-752304/315366444'],['Primer · allowance',1,12,''],[...clear],prep()]
// wood tints the pine grain. paint covers the lower panels only.
export const finishes=[
{name:'Clear pine',about:'Lowest cost. Satin clear coat on every part.',swatch:['#e3bf8d','#e3bf8d'],wood:'#ffffff',items:[[...clear],prep()]},
{name:'Walnut stain',about:'Conditioned, stained and clear coated. Pine can blotch, so test first.',swatch:['#8a5a39','#8a5a39'],wood:'#80706a',items:[['Varathane American Walnut stain · 1 qt',1,14.98,'https://www.homedepot.com/b/Varathane/American-Walnut/N-5yc1vZ641Z1z13e8u'],['Pre-stain conditioner · allowance',1,15,''],[...clear],prep()]},
{name:'Olive + pine',about:'Painted lower panels with a clear pine wheel frame and seat deck.',swatch:['#5d6550','#e3bf8d'],wood:'#ffffff',paint:'#5d6550',items:twoTone()},
{name:'Bone + pine',about:'Warm off-white lower panels with clear pine above. Shows scuffs sooner.',swatch:['#ddd5c5','#e3bf8d'],wood:'#ffffff',paint:'#ddd5c5',items:twoTone()}]
export const painted='ABJKL'
export const options={
caps:{name:'Black M8 bolt caps',on:true,item:['Black caps for 22 visible M8 heads · allowance',1,8,'']},
band:{name:'Birch edge banding',on:false,item:['Iron-on birch edge banding · 50 ft',1,31.99,'https://www.homedepot.com/p/Unbranded-3-4-In-x-50-Ft-Birch-Edge-Banding-Roll-Pre-Glued-Iron-On-Natural-Wood-1-Roll-EDA0909/700154279']}}
let chosen=2
export const finish=()=>finishes[chosen],finishIndex=()=>chosen,setFinish=i=>chosen=i
export const finishItems=()=>[...finish().items,...Object.values(options).filter(o=>o.on).map(o=>o.item)]
export const sumOf=list=>list.reduce((n,[,q,v])=>n+q*v,0)
export const finishTotal=()=>sumOf(finishItems()).toFixed(2)
export const finishNotes=[
['Cut the curves','Three radii repeat: 40 mm on the rails and both decks, 60 mm on the uprights and cheeks, and 110 mm on the seat shoulder and pedal-facing foot of each swing arm. A CNC follows the DXF arcs. By hand, make one ply or card template per radius, cut just outside the line with a fine jigsaw blade, then clamp each pair and sand to the line together. Every curve stays inside the original rectangle, so the sheet layout and stock are the same.'],
['Chamfer the edges','Add a 3 mm, 45° chamfer around the top edges of I and M with a small router bit or a block plane and sanding block. Ease other exposed edges by 1–2 mm. Keep glue joints, floor edges and deck undersides square. The square supports can project about 12 mm at the rounded corners. Ease their exposed edges after dry-fitting. Chamfers are hand work and are not in the DXF or STL files.'],
['Put the better face outside','For one of each pair A, F, J and K, mirror the profile inside its own nesting rectangle in CAM before cutting. All holes go through, so the better B face of the plywood can then face out on both sides.'],
['Dry-fit, then finish','Drill and dry-fit everything first. Shape the edges, then sand with 120, 180, then 220 grit along the grain and remove the dust. Mask every glue surface, because glue needs bare wood.'],
['Hide the right screws','Set glued-joint screws just below the surface, fill and sand flush. Leave the four pedal deck screws and all M8 bolts accessible. The viewer hides filled screws. Turn on Fasteners to see where they are.'],
['Clear pine','Brush on thin satin coats. Minwax lists about 125 sq ft per quart, 2 hours between coats and 220 grit sanding between them. Two coats on all faces is about 110 sq ft. Use what is left for a third coat on I and M, which get the most wear.'],
['Walnut stain','Condition the pine and test on an offcut with the same clear coat. Wipe off extra stain and let it dry fully per the label before a water-based clear coat. Oil-soaked rags can self-heat, so dry them flat outdoors or store them in water in a sealed metal can.'],
['Two-tone paint','Paint A, B, J, K and L. Leave the rest pine with a clear coat. Fill the visible plywood edges, sand, prime, then use two thin satin coats. Any similar satin cabinet paint works, so a leftover or mis-tinted can lowers the cost. Viewer colors are guides, not paint codes.'],
['Keep moving joints free','Keep paint and banding off the facing sides of F and J around the bolts, and keep the 2 mm spacers. Coatings there can bind the fold or loosen later. Refit and check all four locks after the finish has hardened.'],
['Optional details','Plain plywood edges look good sanded and clear coated, so banding is optional. Use it only on exposed edges, never on glue joints, floor edges or between moving parts. Allow about 48 ft and trim it flush. Push-on caps cover M8 hex heads. Take them off to check bolt tightness, and measure the heads before buying.'],
['At home','Allow at least 594 × 1560 mm, plus the side casters and space to get in. Use thin non-slip pads rather than felt, which can slide under braking. Run cables inside the rails with slack at the pivot. Check the floor finish with your pads, and keep the casters off thick rugs.']]
