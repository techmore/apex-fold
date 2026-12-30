// Only maker-published hole patterns are exported. Everything else says "measure".
const logi='https://support.logi.com/hc/en-gb/articles/360051038494-Mounting-templates-for-the-G923-racing-wheel'
const fanatec='https://www.fanatec.com/eu/en/explorer/products/pedals/bolts-to-mount-csl-dd-gt-dd-pro-csl-pedals/'
const moza='https://support.mozaracing.com/en/support/solutions/articles/70000668745-moza-r5-wheel-base-support'
// pattern: hole centers from the device centerline (x) and first row (y). keep: clear deck area for hole centers.
export const devices=[
{name:'Logitech G923 wheel',deck:'I',file:'Logitech-G923-wheel',half:34,rows:[0],bolts:[['M6 × 1',15,'2 bolts']],url:logi,note:'The built-in clamp is an alternative to bolts. Two holes 68 mm apart. The 126 mm dimension is from Logitech’s reference line to the bolt row. Verify placement on the actual wheel before drilling.'},
{name:'Logitech G923 pedals',deck:'E',file:'Logitech-G923-pedals',half:93,rows:[0,112,204],bolts:[['M6 × 1',15,'6 bolts']],url:logi,note:'The rows are unevenly spaced: 112 then 92 mm. Hold the printed template against the underside to confirm which end faces you.'},
{name:'Fanatec CSL DD / GT DD Pro',deck:'I',bolts:[['M6',10,'into the T-nut rails']],url:fanatec,note:'No fixed pattern. T-nuts slide in rails, so mark holes from your own base. Long bolts can damage the housing.'},
{name:'Fanatec CSL Pedals',deck:'E',bolts:[['M6',22,'front pair, with the supplied hard-mount spacers']],url:fanatec,note:'The rear pair uses M8 bolts with nuts. No hole spacing found in the source, so mark holes from your pedals.'},
{name:'MOZA R5 wheel base',deck:'I',bolts:[],url:moza,note:'MOZA lists a clamp for surfaces up to 50 mm thick, four-hole bottom mounting and an optional 40–66 mm adapter plate. Minimum clamp thickness, thread and bolt depth were not found, so check your manual.'},
{name:'Other device',deck:'I',bolts:[],note:'Use the maker’s full-size template or mark from the device. Confirm thread, bolt engagement and clamp range before drilling.'}]
export const decks={I:{name:'Wheel deck',w:594,h:260,lo:27,hi:248,side:41,blocked:[[0,0,594,15],[15,15,38,245],[541,15,38,245]]},E:{name:'Pedal deck',w:496,h:340,lo:12,hi:328,side:48,blocked:[[-2,0,38,340],[460,0,38,340]]}}
export const boltLength=(t,extra)=>Math.round((t+extra)*10)/10
export function patternFits(d,start){
let k=decks[d.deck],v=d.rows.map(r=>r+start)
return Math.min(...v)>=k.lo&&Math.max(...v)<=k.hi&&k.w/2-d.half>=k.side}
export const centered=d=>Math.round((decks[d.deck].h-Math.max(...d.rows))/2)
export const caster={name:'POWERTEC 17000 / 17001',url:'https://images.thdstatic.com/catalog/pdfImages/52/521dd5f9-91c3-4e49-901f-7d849c397878.pdf'}
// Bulkheads sit under the platform at these distances from its front edge. Bolts need room for a wide washer.
export const seatBase={w:560,h:550,bulkheads:[5,222,535],washer:16}
export function seatCheck(along,across,front,short=false){
if(![along,across,front].every(v=>v>0))return ['Enter all three measurements.']
let bad=[],k=short?{w:500,h:355,bulkheads:[15,177,340],washer:16}:seatBase
for(let v of [front,front+along]){
if(v<k.washer||v>k.h-k.washer)bad.push('A bolt row at '+v+' mm is too close to, or past, the platform edge.')
else if(k.bulkheads.some(b=>v>b-k.washer&&v<b+15+k.washer))bad.push('The bolt row at '+v+' mm lands on a bulkhead. Move the slider.')}
if(across/2>(short?195:265)-k.washer)bad.push('Slider rails are too far apart for the platform.')
if(across<2*k.washer)bad.push('Washer footprints overlap across the rails.')
if(along<2*k.washer)bad.push('Washer footprints overlap along the rails.')
return bad}
export const seatNotes=[
['What it adds','A plywood base for a commercial seat on locking sliders, bolted to the driver end of the frame. The base rests on the floor, so seat weight does not hang from the rails. Overall length becomes 1560 mm. Prototype only: no occupant, braking or crash rating.'],
['Buy the seat hardware first','Choose a seat, brackets and dual-locking sliders that their makers list as compatible with each other. Trak Racer’s universal slider is listed with 110 mm of travel each way. Get the hole spacing from its manual or the part in your hand, then use the seat check in the Fit tab. No seat holes are supplied in the cut files.'],
['Extend the pedal ledges','Glue N against the inside of each rail, directly in front of D and level with it. Add two 4 × 45 screws per side from outside, at A (530,60) and (570,60). This gives a fourth pedal position, 265 mm from the pedal end. The seat sits behind the uprights, so most drivers will need the pedals closer.'],
['Build the seat base','Stand the three L bulkheads between the K sides, flush at top and bottom. From the front of K, their front faces sit at 155, 372 and 685 mm. Check square, glue and drive nine screws per side. Mount the rear casters now, while you can still reach inside. Glue M on top, 150 mm back from the front of K, with 15 screws.'],
['Join the frame','Set the base over the outside of the rails, with the front of K 10 mm behind J and all lower edges on the floor. Clamp and transfer the four holes per side through A. Fit eight M8 × 50 bolts with heads outside, washers under both ends and locknuts inside. Remove these eight bolts to separate the seat.'],
['Mount the sliders and seat','Position the sliders from your check, transfer the holes and drill M. Use the maker’s bolts with 30 mm wide washers and locknuts under the platform. Both rails must be parallel and lock together. Check the full travel for contact with the wheel, uprights and your knees.'],
['Fit the retractable casters','This layout uses the POWERTEC 17000 or 17001 kit. Its instructions put the bracket screws 51 and 120 mm above the bottom edge. Center one bracket per side on A, 150 mm from the pedal end, and one on K, 590 mm from its front. Mark hole positions from the bracket. The panels are only 15 mm thick, so use through-bolts, washers and locknuts instead of the supplied wood screws. The lower front bolts also pass through D.'],
['Drive mode','Raise all four caster levers so the frame sits flat on its lower edges or thin non-slip pads. Confirm that no wheel touches the floor. Check both slider locks by pushing the seat each way. Only then sit down.'],
['Transport mode','Nobody in the seat. Remove or secure loose devices and cables, and lock the seat. Fold and lock the wheel frame if you need the lower height. Press the levers down by foot, one end at a time. POWERTEC states a 19 mm lift and 400 lb per set. Thick pads reduce the lift. Use level, hard floors and never ramps or stairs. Lower the frame before anyone sits.'],
['Before anyone sits','Have a qualified builder assess the joints, stability and loading before use. Stop if it creaks, slides, rocks or deforms. Keep the seat back upright and inside the rear edge. Recheck every bolt and slider after the first sessions.']]
