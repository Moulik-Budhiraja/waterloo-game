import type {CampusProps} from './site.ts'
import {fixture} from './park-kit.ts'
import {practice} from './park-games.ts'
import {sandBeds,sandCourts} from './west-volleyball-plan.ts'
import {STEEL,WOOD,tint} from './mesh.ts'
import {random} from './geo.ts'

const coal=0x36373a,tape=0xf1ecdc,blue=0x335f8e
function sand(site:CampusProps){
  for(const [i,{centre,yaw,w,d}] of sandBeds.entries()){
    fixture(site,centre,yaw,m=>{
      m.horizontal(0,.018,0,w,d,0xe2caa0,46)
      if(i!==1)return
      for(const k of [-1,1]){
        m.box(w*k*.5,-.043,0,.154,.198,d+.154,0x957964,WOOD)
        m.box(0,-.043,d*k*.5,w,.198,.154,0x957964,WOOD)
      }
    })
  }
}

export function volleyball(site:CampusProps){
  sand(site)
  const ground=(x:number,z:number)=>site.plan.terrain.at(x,z)
  for(const {centre,yaw,point,plays,index} of sandCourts){
    const height=ground(...centre)
    const north=index>1,paint=north?0x494040:0x416a8e
    fixture(site,centre,yaw,m=>{
      const rnd=random(713+index*205)
      // Low depressions in the serving and receiving lanes.
      for(const side of [-1,1]){
        for(let k=0;k<80;k++){
          const x=(rnd()-.5)*7.624,z=(.83+rnd()*6.572)*side
          m.horizontal(x,.019+.004*rnd(),z,.057+.143*rnd(),.107+.272*rnd(),
            tint(0xe2caa0,.817+.243*rnd()),46,rnd()*3.1416)
        }
        m.box(4*side,.035,0,.052,.011,16.05,paint)
        m.box(0,.035,8*side,7.96,.011,.052,paint)
        const x=5.067*side
        m.post(x,-.341,0,2.987,.059,coal,9,.053,STEEL)
        m.post(x,2.641,0,.043,.061,tape)
        for(const y of [1.366,2.404]){
          m.post(x,y-.041,0,.086,.075,blue,8,.078,STEEL)
          m.tube([x,y,0],[side*4.323,y-.028,0],.008,.008,coal,5)
        }
        m.box(side*4.306,1.899,0,.041,1.012,.018,tape)
        for(let k=0;k<8;k++)m.post(side*4.033,2.376+k*.099,0,.1,.011,k%2?0xd23836:tape,5)
      }
      // The white top tape bows slightly under the weight of the net.
      for(let j=-43;j<=43;j++){
        const x=j*.1,low=1.362+.047*(x/4.3)**2
        m.box(x,low+.479,0,.009,.967,.009,coal)
      }
      for(let j=-4;j<4;j++){
        const x=1.075*(j+.5),low=1.362+.047*(x/4.3)**2
        for(let k=0;k<11;k++){
          const edge=k===0||k===10
          m.box(x,low+k*.098,0,1.083,edge?k?.064:.033:.009,edge?.019:.01,edge?tape:coal)
        }
      }
    })
    for(const side of [-1,1])site.physics.outdoor.circle(...point(side*5.067,0),.07,height-.18,2.893)
    site.physics.outdoor.line(point(-4.31,0),point(4.31,0),.032,height+1.322,height+2.448,false)
    for(const play of plays)practice(site,site.group,play,ground,play.origin,height,play.yaw)
  }
}
