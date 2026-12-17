// Offline. All photo coordinates relative to (820,145) in the original diptych.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import proj4 from 'proj4'
import {earthWorld,earthLocal} from '../../../../src/eng-east-plan.ts'
import {porchPiers,southPier} from '../../../../src/eng-physics-plan.ts'
import {canopyBases} from '../../../../src/eng-physics-canopy.ts'
import {wasteSites} from '../../../../src/waste-sites.ts'

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url)))
const {x,z,from,yaw} = wasteSites.find(s=>s.id==='physics')
export const centre=[x,z]
const dist=([a,b],[c,d])=>Math.hypot(a-c,b-d)
const fmt=n=>n.toFixed(3)
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const grid=([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110]
export function px([x,z]){
  const [e,n]=utm.forward([-80.542+x/80920,43.47-z/111110])
  return [(e-537040)*20,(4813170-n)*20]
}
const ground=([u,v])=>earthLocal(...grid(utm.inverse([537040+u/20,4813170-v/20])))
export const aerial=i=>'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537040,4813110,537110,4813170&bboxSR=26917&imageSR=26917&size=1400,1200&format=png&layers=show:'+i+'&f=image'
export const photo='https://uwaterloo.ca/physics-astronomy/sites/default/files/uploads/images/thenandnow_physbuilding.jpg'
export const racks='https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0'
assert.ok(dist(grid([-80.5416428,43.4702341]),from)<.007)
console.log('OSM pin offset m',fmt(dist(from,centre)), 'site pixel',px(centre).map(fmt))
// Stable ground marks, spring 2025 then spring 2026. D is held out.
export const marks=[
 ['A',[736,412],[734,411]],['B',[1041,505],[1043,504]],
 ['C',[961,606],[959,604]],['D',[540,824],[531,824]]]
const deltas=marks.map(([,p,q])=>q.map((v,i)=>v-p[i]))
const shift=[0,1].map(i=>deltas.slice(0,3).reduce((s,p)=>s+p[i]/3,0))
const errors=deltas.map(t=>dist(t,shift)/20)
console.log('2025 to 2026 E,S m',shift.map(x=>fmt(x/20)),'residual, D held out',errors.map(fmt))
assert.ok(errors.every(e=>e<.5))
const point=(a,w,d)=>[x+w*Math.cos(a)+d*Math.sin(a),z-w*Math.sin(a)+d*Math.cos(a)]
const outline=a=>[-1,1].flatMap(i=>[-1,1].map(j=>point(a,i*.7874,j*.2413)))
export const angles=[yaw,yaw+Math.PI]
export const probes=angles.map(a=>point(a,0,1))
for(const [i,q] of probes.entries()){
  assert.ok(dist(q,[[27.438,-25.913],[28.362,-27.687]][i])<.001)
  for(const v of outline(angles[i]))assert.ok(outline(angles[1-i]).some(p=>dist(v,p)<1e-9))
}
console.log('Identical plan corners. Probes',probes.map(p=>p.map(fmt)))
// Sightlines use photo GPS and true heading, NOT the location of the rack.
const inventory=read('../fix-model-campus-rack-1/survey/inventory.json')
const site=id=>inventory.features.find(f=>f.attributes.OBJECTID===id)
const loc=id=>grid([site(id).geometry.x,site(id).geometry.y])
const visits=[[73,62,34.62,-41.97,312.16],[73,393,40.24,-46.91,129.49],
 [70,544,36.86,-56.17,224.63],[155,206,-349.75,-423.45,87.23],[43,32,95.76,124.38,300.73]]
for(const [id,img,e,s,heading] of visits){
  const target=(Math.atan2(x-e,s-z)*180/Math.PI+360)%360
  const gap=Math.abs((target-heading+540)%360-180)
  console.log(id,img,'rack offset m',fmt(dist(loc(id),centre)),'bearing, gap degrees',fmt(target),fmt(gap))
  if(id===73)assert.ok(gap>80)
  if(id===155||id===43)assert.ok(dist(loc(id),centre)>150)
}
// Horizontal pinhole resection. Use lateral errors in metres, not heights:
// camera elevation, terrain slope and cropping of the source are unknown.
const piers=porchPiers.filter(([u,v])=>v===southPier.z&&u< -49.631).reverse()
export const controls=[
 ...[1259,1081,913,756].map((col,i)=>['P'+(i+1),[piers[i][0],southPier.z+.155],col,.10]),
 ['K',canopyBases[0],1265,.18],
 ['G',ground([695,270]),1178,.32], // August 2023 grate
 ['L',ground([775,424]),1125,.45], // east end of lawn bevel, same image
 ['T',ground([714,640]),37,.70]] // spring 2025 trunk, uncertain under branches
// For fixed tangent and focal length solve the camera position by least squares.
// Each bearing gives a line nx*u + nz*v = c in the building frame.
function ray(a,f,col){
  const t=(col-646)/f, h=Math.hypot(1-a*t,a+t)
  return [(1-a*t)/h,(a+t)/h]
}
function solve(data,a,f){
  let xx=0,xz=0,zz=0,bx=0,bz=0
  const rows=data.map(([,p,col,sigma])=>{
    const [l,m]=ray(a,f,col),n=l*p[0]+m*p[1],w=1/(sigma*sigma)
    xx+=l*l*w;xz+=l*m*w;zz+=m*m*w;bx+=l*n*w;bz+=m*n*w
    return [l,m,n,sigma]
  })
  const det=xx*zz-xz*xz,u=(bx*zz-bz*xz)/det,v=(bz*xx-bx*xz)/det
  const residual=rows.map(([l,m,n])=>l*u+m*v-n)
  return {a,f,u,v,residual,score:residual.reduce((s,r,i)=>s+(r/rows[i][3])**2,0)}
}
function fit(data){
  let best={score:Infinity}
  for(let i=-80;i<=20;i+=2)for(let f=800;f<=3000;f+=20){
    const p=solve(data,i/100,f)
    if(p.score<best.score)best=p
  }
  for(let step=.01;step>1e-7;step/=2){
    const {a,f}=best
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      const p=solve(data,a+i*step,f+j*step*1000)
      if(p.score<best.score)best=p
    }
  }
  return best
}
export const cam=fit(controls)
const miss=({a,f,u,v},p,col)=>{
  const [l,m]=ray(a,f,col)
  return Math.abs(l*(p[0]-u)+m*(p[1]-v))
}
const local=p=>earthLocal(...p)
console.log('controls',controls,'fit',cam, 'camera grid',earthWorld(cam.u,cam.v))
console.log('site cross-track m at disc column',fmt(miss(cam,local(centre),6)))
// Test the conditional hypothesis: an XS35-3, whose front posts are six
// inches taller than its rear ones. Use the near end even when yaw flips.
function slope(c,a){
  const {u,v,f}=c
  const depth=([i,j])=>(v-j+c.a*(i-u))/Math.hypot(1,c.a)
  const column=([i,j])=>646+f*((i-u)-c.a*(v-j))/Math.hypot(1,c.a)/depth([i,j])
  const range=w=>dist(local(point(a,w,0)),[u,v])
  const w=range(.7874)<range(-.7874)?.7874:-.7874
  const front=local(point(a,w,.2413)),back=local(point(a,w,-.2413))
  const dx=column(back)-column(front)
  // Level camera approximation, 1.6 m above the station pad.
  const dy=f*((1.6-1.06045)/depth(back)-(1.6-1.21285)/depth(front))
  return {end:w>0?'right':'left',dx,dy,gradient:dy/dx}
}
export const observed=(598-590)/(23-1)
export const predictions=angles.map(a=>slope(cam,a))
console.log('observed',observed,'predicted',predictions)
const rms=Math.sqrt(cam.residual.reduce((s,r)=>s+r*r,0)/controls.length)
console.log('RMS m',fmt(rms))
assert.ok(rms<.25)
const off=miss(cam,local(centre),6)
const feature={gradient:observed,end:'right'}
function supports(c,a,observation,offset){
  if(!observation||offset>1)return false
  const p=slope(c,a)
  return p.end===observation.end&&Math.abs(p.gradient-observation.gradient)<.15
}
assert.ok(supports(cam,yaw,feature,off))
assert.ok(!supports(cam,yaw+Math.PI,feature,off))
for(const a of angles){
  assert.ok(!supports(cam,a,null,off))
  for(const id of [155,43])assert.ok(!supports(cam,a,feature,dist(loc(id),centre)))
}
for(const [i,[name,p,col]] of controls.entries()){
  const c=fit(controls.filter((_,j)=>i!==j))
  console.log('omit',name,'held out m',fmt(miss(c,p,col)),'site m',fmt(miss(c,local(centre),6)),
    'slopes',angles.map(a=>fmt(slope(c,a).gradient)))
  assert.ok(slope(c,yaw).gradient>0&&slope(c,yaw+Math.PI).gradient<0)
}
// Disc position is from the shared model and was excluded from the fit.
const disc=local(point(yaw,.771,-.1278))
const range=dist([cam.u,cam.v],disc)
console.log('disc cross-track m',fmt(miss(cam,disc,6)),'distance m',fmt(range),
  'approx disc diameter px',fmt(cam.f*.054/range))
assert.ok(miss(cam,disc,6)<1)
// Slope must discriminate even if discs were fitted to BOTH ends.
assert.ok(Math.abs(predictions[0].gradient-observed)<.15)
assert.ok(Math.abs(predictions[1].gradient-observed)>.5)
// Independent check on 544. The two long rails run along the glass.
// Intersect lines through near/far feet in the original portrait frame.
const a=(921.4-587.3)/(598.2-421.8),b=(871.4-573.6)/(855.9-548.2)
const vanishingX=(573.6-587.3+421.8*a-548.2*b)/(a-b)
const [ex,ez]=earthWorld(-60,203.21),[wx,wz]=earthWorld(-61,203.21)
const bearing=(Math.atan2(wx-ex,ez-wz)*180/Math.PI+360)%360
const f24=1600*24/Math.hypot(36,24)
const span=(Math.atan(480/f24)-Math.atan((480-vanishingX)/f24))*180/Math.PI
console.log('544 vanishing x, facade bearing, degrees to left edge',fmt(vanishingX),fmt(bearing),fmt(span))
assert.ok(bearing-197>span+15)
