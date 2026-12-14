import type {CampusProps} from './site.ts'
import {local,segments,type Pt} from './geo.ts'
import {STEEL,STONE,SLATS,WOOD,type Batch,type V} from './mesh.ts'
import {fixture} from './park-kit.ts'
import {planterBeds} from './park-planting.ts'
import {sunBeds,sunTerrace as t,villageYaw as yaw,vPoint as at} from './west-luther-plan.ts'

const iron=0x3b383e,top=0xefede2,warm=0xc1aa84,tan=0xc6bdad
function shade(m:Batch){
  const L=-t.w/2,R=t.w/2
  m.quad([L,2.61,t.d],[R,2.61,t.d],[R,3.628,0],[L,3.628,0],warm,SLATS)
  m.quad([R,2.555,t.d],[L,2.555,t.d],[L,3.567,0],[R,3.567,0],top,SLATS)
  m.box(0,2.518,t.d,t.w+.142,.18,.109,warm,SLATS)
  for(const s of [-1,1]){
    const x=s*t.w*.5
    m.tube([x,2.606,t.d],[x,3.616,0],.064,.064,iron,6,STEEL,false)
    m.post(x,-.183,t.d,2.701,.071,iron,8,.064,STEEL)
    m.post(x,-.079,t.d,.187,.164,iron,8,.131,STEEL)
  }
  for(const i of [-1,0,1])m.tube([i*t.w*.25,2.501,t.d],[i*t.w*.25,3.551,.037],.042,.043,iron,6,STEEL,false)
  m.box(0,2.38,t.d,t.w+.072,.107,.102,iron,STEEL)
}
function cafeTable(m:Batch){
  m.post(0,-.102,0,.203,.347,iron,12,.262,STEEL)
  m.post(0,.099,0,.607,.061,iron,7,.071,STEEL)
  m.post(0,.704,0,.054,.454,iron,20,.453,STEEL)
  m.post(0,.756,0,.021,.446,tan,20,.44,STONE)
  m.post(.236,.781,.134,.143,.067,0x603e2a,8,.084)
  m.post(.236,.897,.134,.112,.142,0x667341,8,.056)
}
function patioChair(m:Batch){
  for(const s of [-1,1]){
    for(const z of [-.197,.202])m.post(s*.194,-.104,z,z<0?.975:.553,.019,iron,7,.019,STEEL)
    m.box(s*.204,.654,-.041,.042,.047,.341,iron,STEEL)
    m.box(s*.204,.536,.116,.033,.232,.044,iron,STEEL)
  }
  m.box(0,.436,0,.471,.059,.437,iron,STEEL)
  for(let i=0;i<5;i++)m.box(0,.476,-.159+i*.077,.408,.024,.063,0x93674e,WOOD)
  for(let j=0;j<4;j++)m.box(0,.561+j*.086,-.208,.431,.076,.034,0x93674e,WOOD)
}
function bars(site:CampusProps,p:Pt,q:Pt){
  const a=at(...p),b=at(...q),land=site.plan.terrain
  const ya=land.at(...a),yb=land.at(...b)
  site.physics.outdoor.line(a,b,.059,Math.min(ya,yb)-.082,Math.max(ya,yb)+.936)
  site.add(...a,m=>{
    const point=(u:number,y:number):V=>[a[0]+(b[0]-a[0])*u,ya+(yb-ya)*u+y,a[1]+(b[1]-a[1])*u]
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.133)
    for(let i=0;i<=n;i++){
      const thick=i%8===0||i===n,r=thick?.024:.011
      m.tube(point(i/n,thick?-.103:.123),point(i/n,.923),r,r,iron,6,STEEL,false)
    }
    for(const h of [.127,.925])m.tube(point(0,h),point(1,h),.026,.026,iron,7,STEEL,false)
  })
}
export function sunGarden(site:CampusProps){
  const bar=site.physics.outdoor
  const p=at(t.x,t.z)
  fixture(site,p,yaw,shade,-1.882)
  for(const k of [-1,1])bar.circle(...at(t.x+k*t.w*.5,t.z+t.d),.082,-2.093,2.759)
  for(const centre of [9.908,13.838]){
    const q=at(centre,49.874)
    const y=fixture(site,q,yaw,cafeTable)
    bar.circle(...q,.435,y-.153,.924)
    for(const k of [-1,1]){
      const [x,z]=local(...q,yaw,k*.996,0),a=yaw-k*Math.PI/2
      const h=fixture(site,[x,z],a,patioChair)
      bar.box(x,z,.441,.474,a,h-.091,.954)
      site.seat(x,h,z,a)
    }
  }
  bars(site,[16.18,48.032],[16.18,52.547])
  bars(site,[16.18,52.547],[10.946,52.547])
  bars(site,[6.277,52.547],[8.449,52.547])
  for(const bed of sunBeds.slice(0,4)){
    for(const [a,b] of segments(bed,true)){
      const p=at(...a),q=at(...b),h=site.plan.terrain
      site.add(...p,m=>m.tube([p[0],h.at(...p)+.033,p[1]],[q[0],h.at(...q)+.033,q[1]],.066,.066,tan,7,STONE,false))
    }
  }
  planterBeds(site,at(27.046,67.233),'Sunshine Centre flower beds',sunBeds.map((p,i)=>[p.map(q=>at(...q)),i<2?.35:i<4?.288:.559]))
}
