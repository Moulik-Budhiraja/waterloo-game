// Catalogue census and independent bearing checks. Inputs stay outside the checkout.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {position,rad} from '../../../../src/things/sun-moon-ephemeris/orbits.ts'
import {load} from '../../wishlist.mjs'

const file=resolve(process.argv[2])
const A=createRequire(import.meta.url)(resolve(process.argv[3]))
if(createHash('sha256').update(readFileSync(file)).digest('hex')!=='d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd')throw Error('Wrong HYG file')
const rows=JSON.parse(execFileSync('python3',['-c',`
import csv,json,sys
rows=list(csv.DictReader(open(sys.argv[1],encoding='utf-8')))
print(json.dumps([len(rows),[[int(r['id']),r['proper'],float(r['ra']),float(r['dec']),float(r['mag']),r['ci'],float(r['pmra'] or 0),float(r['pmdec'] or 0)] for r in rows if r['id']!='0' and float(r['mag'])<=8]]))`,file],{maxBuffer:10000000}))
const stars=rows[1].filter(r=>r[4]<=6.5),faint=rows[1].filter(r=>r[4]>6.5)
const sites=[[57.8,58.1],[1585.2228,683.3265],[4012.272544,2026.768621],[588.2,172.3]]
const tiles=new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)
console.log({rows:rows[0],bright:stars.length,faint:faint.length,missing:stars.filter(r=>!r[5]).length,
  bins:[-2,0,1,2,3,4,5,6,6.5].map(m=>stars.filter(r=>r[4]<=m).length),tiles:tiles.size,
  deps:load().filter(i=>i.deps.includes('stars-and-night-sky')).map(i=>i.id)})
const {sin,cos,asin,atan2}=Math
const centres=[...tiles].map(key=>key.split('_').map(i=>256*Number(i)+128))
const points=[...centres,...sites].map(([x,z])=>position(Date.parse('2026-12-10T05:00Z'),43.47-z/111110,-80.542+x/80920))
if(!points.every(p=>Number.isFinite(p.localSiderealDeg)&&p.latitude>=43&&p.latitude<=44&&p.longitude>=-81&&p.longitude<=-80))throw Error('Observer outside survey')
console.log('Survey observers',points.length,'distinct',new Set(points.map(p=>p.latitude+'/'+p.longitude)).size)
for(const iso of ['2026-12-10T05:00Z','2026-07-14T04:00Z','2026-11-01T05:30Z','2026-11-01T06:30Z']){
  const t=new Date(iso),rot=A.Rotation_EQJ_EQD(t),time=A.MakeTime(t),yr=(+t/86400000-10957.5)/365.25
  const sky=stars.map(([id,name,h,d,m,ci,pm,pd])=>{
    const a=h*15*rad,b=d*rad,k=yr*rad/3600000
    const v=new A.Vector(cos(a)*cos(b)-k*(pm*sin(a)+pd*cos(a)*sin(b)),sin(a)*cos(b)+k*(pm*cos(a)-pd*sin(a)*sin(b)),sin(b)+k*pd*cos(b),time)
    const q=A.SphereFromVector(A.RotateVector(rot,v))
    return {id,name,m,ra:q.lon,dec:q.lat}
  })
  for(const [x,z] of sites){
    const lat=43.47-z/111110,lon=-80.542+x/80920
    const o=position(+t,lat,lon),obs=new A.Observer(lat,lon,0)
    function altaz(ra,dec){
      const h=(o.localSiderealDeg-ra)*rad,d=dec*rad,p=lat*rad
      const east=-cos(d)*sin(h),south=sin(p)*cos(d)*cos(h)-cos(p)*sin(d)
      return {az:(atan2(east,-south)/rad+360)%360,alt:asin(sin(p)*sin(d)+cos(p)*cos(d)*cos(h))/rad}
    }
    const local=sky.map(r=>({...r,...altaz(r.ra,r.dec)}))
    const moonLoss=1.5*o.illuminated*Math.min(1,Math.max(0,o.moonAltitude/20))
    const counts=[0,.5,1].map(g=>local.filter(r=>r.alt>0&&r.m<6.5-3.5*g-moonLoss-1.2*Math.max(0,1-r.alt/20)).length)
    console.log({iso,x,z,lat,lon,sid:o.localSiderealDeg,sun:o.altitude,moon:o.moonAltitude,counts})
    if(x!==57.8||iso.includes('-11-'))continue
    console.table(local.filter(r=>['Sirius','Betelgeuse','Rigel','Polaris','Vega','Altair','Deneb','Procyon','Fomalhaut','Antares','Alnitak','Alnilam','Mintaka'].includes(r.name)))
    console.table(['Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune'].map(body=>{
      const e=A.Equator(body,t,obs,true,true)
      const horizon=A.Horizon(t,obs,e.ra,e.dec)
      const check=altaz(e.ra*15,e.dec)
      const diff=Math.abs(check.az-horizon.azimuth)
      if(Math.min(diff,360-diff)>.02||Math.abs(check.alt-horizon.altitude)>.02)throw Error('Horizontal conversion: '+body)
      return {body,m:A.Illumination(body,t).mag,ra:e.ra*15,dec:e.dec,...altaz(e.ra*15,e.dec)}
    }))
    const centre=A.RotateVector(rot,A.RotateVector(A.Rotation_GAL_EQJ(),new A.Vector(1,0,0,time)))
    const q=A.SphereFromVector(centre)
    console.log('Galactic centre',altaz(q.lon,q.lat))
  }
}
const gal=A.Rotation_EQJ_GAL(),time=A.MakeTime(new Date('2000-01-01T12:00Z'))
const field=faint.map(([,,a,d])=>A.RotateVector(gal,A.VectorFromSphere(new A.Spherical(d,15*a,1),time)))
for(const [l,b] of [[0,0],[80,0],[180,0],[0,90],[0,-90],[60,0],[40,0]]){
  const v=A.VectorFromSphere(new A.Spherical(b,l,1),time)
  const count=field.filter(w=>v.x*w.x+v.y*w.y+v.z*w.z>=cos(6*rad)).length
  console.log('6 degree cap',l,b,count)
}
