// Supply one JSON array of [E,N,H,class,return,total,source ID] records on stdin.
// stdout is the complete section table. Angles follow the mapped lines.
import {readFileSync} from 'node:fs'
import proj4 from 'proj4'
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const records=JSON.parse(readFileSync(0,'utf8'))
// Compare vent and stair returns with fixed spring aerial features, no fitted shift.
for(const [x,y,lo,hi,r] of [[661,462,300,326,22],[570,620,331.6,332.6,34]]){
  const rows=records.map(([e,n,h])=>[(e-538000)*10,(4812520-n)*10,h])
    .filter(([u,v,h])=>Math.hypot(u-x,v-y)<r&&h>=lo&&h<=hi)
  const [u,v]=[0,1].map(i=>rows.reduce((sum,p)=>sum+p[i],0)/rows.length)
  console.error('laser feature',rows.length,u,v,'offset m',Math.hypot(u-x,v-y)/10)
}
const points=records.map(([e,n,h,c,,,id])=>{
  const [lon,lat]=utm.inverse([e,n])
  return [(lon+80.542)*80920,(43.47-lat)*111110,h,c,id%256]
})
const fmt=n=>+n.toFixed(3)
function median(a){
  if(!a.length)return ''
  a.sort((a,b)=>a-b)
  return fmt((a[(a.length-1)>>1]+a[a.length>>1])/2)
}
console.log('section,m,x,z,E,N,groundCount,otherCount,Hfit,Hcheck,Hmedian')
function line(name,x,z,dx,dz,start,end,step=.5){
  const l=Math.hypot(dx,dz),u=dx/l,v=dz/l
  const strip=points.filter(([a,b])=>Math.abs((a-x)*v-(b-z)*u)<.75)
    .map(([a,b,h,c,s])=>[(a-x)*u+(b-z)*v,h,c,s])
  for(let t=start;t<=end;t+=step){
    const X=x+t*u,Z=z+t*v
    const p=strip.filter(([d])=>Math.abs(d-t)<.25),g=p.filter(q=>q[2]===2)
    const [e,n]=utm.forward([-80.542+X/80920,43.47-Z/111110])
    const heights=f=>median(g.filter(f).map(q=>q[1]))
    console.log([name,t,...[X,Z,e,n].map(fmt),g.length,p.length-g.length,
      heights(q=>q[3]<128),heights(q=>q[3]>=128),heights(()=>true)].join(','))
  }
}
// The two shorter normals use chords across the vertices on the curve.
line('control',1005.5,664.2,20.09,-11.77,-21,28)
line('bend',1019.2,660.01,10.49,-1.34,-23,6)
line('south',1017.47,671.96,9.76,4.14,-27,5)
line('street',1010.12,691.43,.5145,.8575,-63,29,1)
for(const side of [-1,1]){
  const x=997.44,z=668.94,dx=10.75,dz=20.07,w=side*3.6/Math.hypot(dx,dz)
  line(side<0?'westEdge':'parkEdge',x+w*dz,z-w*dx,dx,dz,-22,0,1)
}
// Top-left pixels, plan crop to city export. Two plaza centres define a similarity.
const a=(264*383+111*543)/(383**2+543**2),b=(111*383-264*543)/(383**2+543**2)
for(const [x,y,u,v] of [[1159,723,661,462],[785,936,570,620],[1459,1354,904,623]]){
  const U=494+(x-869)*a-(y-458)*b,V=430+(x-869)*b+(y-458)*a
  console.error('plan feature',U,V,'offset m',Math.hypot(U-u,V-v)/10)
}
// Common horizontal displacement of the sample pair, preserving their separation.
const near=points.filter(([x,z,,c])=>c===2&&Math.hypot(x-1012,z-660)<14)
const delta=[]
for(let j=0;j<16;j++){
  const phi=j*Math.PI/8,dx=1.1*Math.cos(phi),dz=1.1*Math.sin(phi)
  const h=(x,z)=>median(near.filter(([X,Z])=>Math.hypot(X-x-dx,Z-z-dz)<.65).map(p=>p[2]))
  const top=h(1005.5,664.2),bottom=h(1018.442,656.618)
  if(top!==''&&bottom!=='')delta.push(top-bottom)
}
console.error('offset trials, minimum and maximum drop',delta.length,Math.min(...delta),Math.max(...delta))
