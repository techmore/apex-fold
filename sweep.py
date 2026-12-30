"""Check plywood and timber envelopes in sagittal section. Units mm."""
from math import sin,cos,radians
# Right half only. x bounds, y bounds, z bounds
moving=[(282,297,210,700,40,300),(0,282,580,700,40,55),(244,282,662,700,55,300),(0,297,700,715,40,300)]
fixed=[(250,265,0,140,-550,450),(265,280,0,410,40,300),(0,250,0,140,-550,-535),(0,250,0,15,290,450),(212,250,41,79,-530,-50)]+[(0,248,79,94,z,z+340) for z in (-530,-460,-390)]
# Seat module: side, three bulkheads, platform, ledge extension, fourth pedal position
seat=[(265,280,0,250,310,1010),(0,265,0,250,465,480),(0,265,0,250,682,697),(0,265,0,250,995,1010),(0,280,250,265,460,1010),(212,250,41,79,-50,50),(0,248,79,94,-285,55)]
# Pedal positions share the same deck, so skip those when checking static overlap
for i,d in enumerate(seat):
 for f in fixed[:-3]+seat[:i]:
  assert any(d[k]>=f[k+1] or f[k]>=d[k+1] for k in (0,2,4)),('seat overlap',d,f)
# Cheek washers at z=70, y=35 and 105 (8 mm radius) clear the ledge extension and pedal deck
assert 70-8>55
fixed+=seat
# Rounded corners: size, radii (lower left, lower right, upper right, upper left), then bolt and screw centers.
bolt,screw=9,4.5
rounded={
'A':(1000,140,(0,0,40,0),[(u,v,bolt) for u in (620,820,900,970) for v in (35,105) if not (u>850 and v==35)]+[(900,45,bolt),(970,45,bolt),(970,7.5,screw)]),
'F':(260,490,(110,60,0,0),[(130,80,bolt),(40,150,bolt),(220,35,bolt)]),
'I':(594,260,(40,)*4,[(u,v,screw) for u in (34,560) for v in (76,176,236)]),
'J':(260,410,(0,0,60,60),[(u,v,bolt) for u in (30,230) for v in (35,105)]+[(130,290,bolt),(40,360,bolt),(220,245,bolt),(60,200,bolt),(175,380,bolt)]),
'K':(700,250,(0,0,0,110),[(u,v,bolt) for u in (40,110) for v in (45,105)]+[(162.5,210,screw)]),
'M':(560,550,(40,)*4,[(u,v,screw) for u in (7.5,552.5) for v in (60,275,490)]+[(u,v,screw) for u in (100,280,460) for v in (12.5,229.5,542.5)])}
def margin(w,h,radii,x,y):
 best=min(x,y,w-x,h-y)
 for r,cx,cy,sx,sy in zip(radii,(0,w,w,0),(0,0,h,h),(1,-1,-1,1),(1,1,-1,-1)):
  a,b=cx+sx*r,cy+sy*r
  if r and (x-a)*sx<0 and (y-b)*sy<0:best=min(best,r-((x-a)**2+(y-b)**2)**.5)
 return best
for name,(w,h,radii,holes) in rounded.items():
 for x,y,d in holes:
  after=margin(w,h,radii,x,y)
  # Bolts keep 25 mm from center to edge. Curves may not bring a screw under 20 mm, or closer if it was already nearer.
  assert after>=(25 if d==bolt else min(20,margin(w,h,(0,)*4,x,y))-1e-6),(name,x,y,after)
# The seat shoulder ends before the platform starts, and arm tops stay full length under the wheel deck.
assert 110<=460-310 and rounded['F'][2][2:]==(0,0)
def corners(part,c=1,s=0):
 return [(290+(y-290)*c+(z-170)*s,170-(y-290)*s+(z-170)*c) for y in part[2:4] for z in part[4:6]]
def separated(a,b,u,v):
 p=[y*u+z*v for y,z in a];q=[y*u+z*v for y,z in b]
 return max(p)<=min(q) or max(q)<=min(p)
for i in range(901):
 t=radians(i/10);c,s=cos(t),sin(t)
 for m in moving:
  assert min(z for _,z in corners(m,c,s))>-330 # front casters, centered at z=-400
  for f in fixed:
   if m[0]>=f[1] or f[0]>=m[1]:continue
   assert any(separated(corners(m,c,s),corners(f),u,v) for u,v in [(1,0),(0,1),(c,-s),(s,c)]),(i,m,f)
for u,v in [(40,360),(220,245)]:
 assert (130-(v-290),290+(u-130)) in [(60,200),(175,380)]
print('901 positions clear for nominal wood geometry. Both locks align. Seat module and caster zone clear. Curves keep fastener margins.')
