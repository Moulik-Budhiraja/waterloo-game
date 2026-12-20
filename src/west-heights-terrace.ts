import {label as words,relabel} from './things/localized-text-system/city.ts'
import {random,segments,type Pt} from './geo.ts'
import {Batch,BRICK,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {fixture} from './park-kit.ts'
import {westStep,westFlight as q,upperRail,upperBeds,openUmbrella,
  heightsTerrace as y,heightsCentre,garageYaw,garagePoint as at} from './west-heights-plan.ts'

const zinc=0x646561,aluminium=0xb1afa9,concrete=0xb8afa3,coping=0xddd5c9,frame=0x484443

function outsideStair(m:Batch){
  const point=(t:number,s:number,h:number):V=>{
    const [u,v]=westStep(t,s)
    return [u,h,v]
  }
  const riser=(y-q.low)/q.count
  for(let i=0;i<q.count;i++){
    const t=i/q.count,b=(i+1)/q.count,h=q.low+(i+.5)*riser
    m.quad(point(t,1,h),point(b,1,h),point(b,-1,h),point(t,-1,h),concrete,STONE)
    m.quad(point(t,-1,h-riser),point(t,1,h-riser),point(t,1,h),point(t,-1,h),coping)
    m.quad(point(t,1,h+.004),point(t+.009,1,h+.004),point(t+.009,-1,h+.004),point(t,-1,h+.004),frame)
    for(const s of [-1,1]){
      const a=s>0?t:b,c=s>0?b:t
      m.quad(point(a,s,-.443),point(c,s,-.443),point(c,s,h),point(a,s,h),concrete,STONE)
    }
  }
  m.box((q.end+q.landing)/2,(y-.443)/2,q.right,q.end-q.landing+.02,y+.443,q.half*2,concrete,STONE)
  for(const s of [-1,1]){
    for(const h of [.16,.906,1.024]){
      const end=point(1,s,y+h),r=h>.98?.034:.022
      m.tube(point(0,s,q.low+h),end,r,r,zinc,7,STEEL,false)
      m.tube(end,[q.end+.101,y+h,end[2]],r,r,zinc,7,STEEL,false)
    }
    for(let i=0;i<=16;i++){
      const [u,v]=westStep(i/16,s),r=i%4?.013:.031
      m.post(u,q.low+i*riser-.088,v,1.124,r,zinc,6,r,STEEL)
    }
  }
}

function guards(m:Batch){
  for(const [a,b,w,yaw] of segments(upperRail)){
    m.frame(a[0],y,a[1],yaw,()=>{
      m.box(w*.5,.09,0,w+.041,.172,.116,coping,STONE)
      const posts=Math.ceil(w/1.472)
      for(let j=0;j<=posts;j++)m.box(j*w/posts,.543,0,.044,1.082,.044,zinc,STEEL)
      for(const h of [.264,.451,.629,.812,1.038])m.box(w*.5,h,0,w+.041,h>1?.064:.028,.044,zinc,STEEL)
    })
  }
  const rnd=random(7011)
  for(const [u,v] of upperBeds){
    m.box(u,y+.444,v,.116,.888,5.17,concrete,STONE)
    m.box(u,y+.907,v,.191,.066,5.233,coping,STONE)
    for(const s of [-1,1]){
      m.box(u+.263*s,y+.176,v,.428,.374,4.955,0x8e715b,BRICK)
      for(let i=0;i<14;i++){
        const z=v+(i-6.5)*.331,h=.19+rnd()*.451
        m.post(u+.273*s,y+.323,z,h,.195,tint(0x56753f,.733+rnd()*.65),7,.142)
        m.post(u+.273*s,y+.324+h,z,.067,.089,i%3?0xc15264:0xe2b879,6,.065)
      }
    }
  }
}

function umbrella(site:CampusProps,u:number,v:number){
  // The cloth rotates with the ribs around the finial as the runner
  // descends. Each rib keeps the same diagonal length throughout.
  const m=new Batch(),[x,z]=at(u,v),n=8,length=1.545
  const seam=(i:number,k:number):V=>[Math.sin(i*2*Math.PI/n)*k,-k,Math.cos(i*2*Math.PI/n)*k]
  const top:V=[0,0,0]
  for(let i=0;i<n;i++){
    const color=i%2?0x5f496b:0x746080
    const a=seam(i,length),b=seam(i+.5,length*.953),c=seam(i+1,length)
    for(const [f,g] of [[a,b],[b,c]]){
      m.tri(top,f,g,color)
      m.tri(top,g,f,0x675776)
    }
    const end:V=[a[0],a[1]-.034,a[2]]
    m.tube([0,-.044,0],end,.012,.021,aluminium,5,STEEL,false)
  }
  const obj=m.mesh(site.gfx.walls)
  obj.position.set(x,y+2.776,z)
  obj.name='Waterloo Heights parasol'
  site.group.add(obj)
  let open=true,t=1
  const set=()=>{
    const a=.109+1.146*t*t*(3-2*t)
    obj.scale.set(Math.sin(a),Math.cos(a),Math.sin(a))
  }
  set()
  const control=site.interact(x,y,z,words('west-heights-terrace.action.close-parasol'),()=>{
    open=!open
    relabel(control,open?words('west-heights-terrace.action.close-parasol'):words('west-heights-terrace.action.open-parasol'))
  },2.173)
  site.animate((dt,p)=>{
    obj.visible=(p.x-x)**2+(p.z-z)**2<138**2
    const next=Math.max(0,Math.min(1,t+(open?1:-1)*dt/.911))
    if(next!==t){t=next;set()}
  })
}

function gardenTable(m:Batch,[u,v]:Pt){
  m.post(u,y,v,.622,.065,frame)
  m.post(u,y+.623,v,.063,.497,aluminium,14,.497,STEEL)
  m.post(u,y+.686,v,2.163,.034,frame)
  for(const k of [-1,1]){
    const z=v+k*1.104,yaw=k>0?Math.PI:0
    m.frame(u,y,z,yaw,()=>{
      for(let j=-2;j<=2;j++)m.box(0,.441,j*.091,.527,.051,.081,0xad8261,WOOD)
      for(let j=0;j<4;j++)m.box(0,.641+j*.082,-.233,.517,.072,.048,0xad8261,WOOD)
      for(const s of [-1,1]){
        m.box(s*.248,.447,-.242,.044,.884,.044,zinc,STEEL)
        m.box(s*.248,.304,.201,.044,.615,.044,zinc,STEEL)
        m.box(s*.248,.621,-.027,.059,.044,.518,zinc,STEEL)
      }
    })
  }
}

function terraceBarriers(site:CampusProps,tables:Pt[]){
  const bar=site.physics.outdoor
  const riser=(y-q.low)/q.count
  for(const s of [-1,1]){
    for(let i=0;i<q.count;i++){
      const a=westStep(i/q.count,s),b=westStep((i+1)/q.count,s)
      bar.line(at(...a),at(...b),.048,-.443,q.low+(i+.5)*riser+1.071)
    }
    bar.line(at(...westStep(1,s)),at(q.end+.101,q.right+s*q.half),.046,-.443,y+1.068)
  }
  for(const [a,b] of segments(upperRail))
    bar.line(at(...a),at(...b),.062,y-.081,y+1.075)
  for(const [u,v] of upperBeds)bar.box(...at(u,v),.961,5.127,garageYaw,y-.031,.991)
  for(const [u,v] of tables){
    bar.circle(...at(u,v),.489,y-.024,.718)
    bar.circle(...at(u,v),.039,y+.655,2.186)
    for(const k of [-1,1]){
      const [x,z]=at(u,v+k*1.104)
      site.seat(x,y,z,(k>0?Math.PI:0)+garageYaw)
      bar.box(x,z,.542,.514,garageYaw,y-.034,1.004,false)
    }
  }
}

export function heightsTerraceSite(site:CampusProps){
  const tables:Pt[]=[openUmbrella,[-26.679,-11.632]]
  terraceBarriers(site,tables)
  fixture(site,heightsCentre,garageYaw,m=>{
    outsideStair(m)
    guards(m)
    for(const p of tables)gardenTable(m,p)
  },0)
  umbrella(site,...openUmbrella)
}
