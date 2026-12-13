import {dockSite} from './west-dock.ts'
import {villageGardens} from './west-gardens.ts'
import {local,type Ring} from './geo.ts'
import type {CampusProps} from './site.ts'
import {PAINT,STEEL,STONE} from './mesh.ts'
import {arc,fixture,stripe} from './park-kit.ts'
import {fanBackboard} from './park-sports.ts'
import {practice} from './park-games.ts'
import {vCourt,vSteps,vWorld,vYaw} from './west-plan.ts'

const pi=Math.PI
function villageHoops(site:CampusProps){
  const {x,z,hoop}=vCourt
  const at=(u:number,v:number)=>vWorld(u+x,v+z)
  const ground=(x:number,z:number)=>site.plan.terrain.at(x,z)
  const gold=0xf1b82d,ink=0x534f49
  const [cx,cz]=at(0,0)
  site.add(cx,cz,m=>{
    const draw=(ps:Ring,w=.051,c=ink)=>stripe(site,m,ps.map(q=>at(...q)),w,c,.029)
    const length=hoop+1.455,width=7.043
    draw([[-width,-length],[-width,length],[width,length],[width,-length],[-width,-length]])
    draw([[-width,0],[width,0]])
    m.frame(cx,ground(cx,cz),cz,vYaw,()=>{
      m.slab(arc(0,0,1.766,40).slice(0,-1),.036,gold,PAINT)
      m.box(0,.041,0,.297,.007,.154,0x865424)
    })
    draw(arc(0,0,1.781),.057)
    for(const k of [-1,1]){
      const y=k*(hoop-4.281)
      draw([[-2.447,length*k],[-2.447,y],[2.447,y],[2.447,length*k]])
      draw(arc(0,y,1.812,42))
      draw(arc(0,hoop*k,6.436,55,k<0?0:pi,k<0?pi:pi*2))
      for(const side of [-1,1])draw([[side*6.436,hoop*k],[side*6.436,length*k]])
    }
  })
  for(const side of [-1,1]){
    const yaw=vYaw+(side<0?pi:0),range=4.281
    fanBackboard(site,at(0,hoop*side),yaw,1.517)
    const origin=at(0,(hoop-range)*side)
    practice(site,site.group,{kind:'basketball',origin,yaw,range,flight:1.061,side},ground,origin,ground(...origin),yaw)
  }
}

export function villageSite(site:CampusProps){
  villageHoops(site)
  dockSite(site)
  villageGardens(site)
  const s=vSteps,end=s.top+s.width*.5
  const guard=(a:number,b:number,c:number,d:number)=>
    site.physics.outdoor.line(vWorld(a,b),vWorld(c,d),.061,s.low-.527,s.high+1.102,false)
  guard(s.left,end,s.right,end)
  guard(s.right,end,s.right,s.near)
  guard(s.right,s.near,s.inner,s.near)
  guard(s.inner,s.near,s.inner,s.foot)
  guard(s.outer,s.first,s.outer,s.foot)
  guard(s.left,s.back,s.inner,s.back)
  // Black and gold campus blade at the split in the eastern approach.
  const p=vWorld(83.241,-10.862)
  const h=fixture(site,p,vYaw+pi*.5,m=>{
    m.box(0,-.061,0,.746,.139,.346,0xb1ab9e,STONE)
    m.box(0,1.119,0,.627,2.237,.198,0x252426)
    for(const a of [0,pi])m.frame(0,0,0,a,()=>{
      const gold=0xf4bd27,black=0x252426,white=0xf2efe7
      for(let j=0;j<8;j++){
        const u=j*.078-.308
        m.quad([u,1.989,.102],[u+.069,2.01,.102],[u+.069,2.187,.102],[u,2.166,.102],gold)
        for(let n=0;n<4;n++)m.face(u+.034,2.014+n*.043,.104,.019,.013,black)
      }
      for(const [title,y,w,h,c] of [['V1',1.804,.366,.199,gold],['Student',1.517,.414,.106,white],['Village',1.409,.395,.104,white],['1',1.304,.064,.103,white]] as const){
        site.gfx.poster.sign(m,title,.233-w/2,y,.103,w,h,0,black,c)
      }
      m.box(0,.077,.071,.629,.119,.056,0x343131,STEEL)
    })
  })
  site.physics.outdoor.box(...p,.642,.223,vYaw+pi*.5,h-.11,2.352)
}
