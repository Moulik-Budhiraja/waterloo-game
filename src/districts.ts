import {localLabel,mounted} from './things/campus-building-registry/presentation.ts'
import {english,fixed} from './things/localized-text-system/screen.ts'
import {onboardBus} from './terminal-plan.ts'
import {pixel} from './perimeter-plan.ts'
import {mathLocal} from './math-plan.ts'
import {gathering,unionLocal,inEast} from './union-plan.ts'
import {warrior} from './grounds.ts'
import {stationAt,plazaFloor,busway} from './rail-line.ts'
import {local,bounds,distSq,Grid,inRing,nearLine} from './geo.ts'
import {onPride} from './arts-quad.ts'
import type {Area,Line} from './data.ts'
import type {Plan} from './layout.ts'
import type {Destination} from './hud.ts'

export class Districts {
  areas=new Grid<Area>(48)
  water=new Grid<Line>(48)
  campus?:Line['p']
  plan:Plan
  places:Destination[]
  constructor(plan:Plan,places:Destination[]){
    this.campus=plan.data.drives?.find(r=>r.name==='Ring Road'&&r.p.length>2&&
      r.p[0][0]===r.p.at(-1)![0]&&r.p[0][1]===r.p.at(-1)![1])?.p
    this.plan=plan;this.places=places
    for(const a of plan.data.areas){
      if(a.name&&['district','pitch','garden','grass'].includes(a.type)){
        this.areas.addBox(a,bounds(a.p),1)
      }
    }
    for(const s of plan.data.streets)if(s.type==='stream'&&s.name==='Laurel Creek')this.water.addBox(s,bounds(s.p),21)
  }
  title(x:number,z:number,yaw?:number,describe?:(text:Destination['text'])=>void){
    const bus=onboardBus(x,z)
    if(bus)return (bus.go?'GO Transit ':'GRT ')+bus.head.replace(/ +/, ' · ')
    for(const [i,p] of this.places.entries())if(Math.hypot(x-p.x,z-p.z)<[21,9,13,12,13,25,9,12,32,22][i]){describe?.(p.text);return p.label}
    if(x>1078&&x<1207&&z>480&&z<554){
      const [u,v]=pixel(x,z)
      if(u>15&&u<817&&v>42&&v<(u<194?384:494))return 'Perimeter Institute'
    }
    if(x< -102&&x> -210&&z< -156&&z> -290){
      const [u,v]=mathLocal(x,z)
      if(u< -24.1&&u> -40.793&&v> -34.645&&v<40.39||u>24.4&&u<32.134&&v> -27.411&&v<23.582)return mounted('MC').short
    }
    if(x< -172&&x> -392&&z< -116&&z> -373){
      if(Math.hypot(x-gathering[0],z-gathering[1])<9.541)return mounted('gathering-space').short
      const [u,v]=inEast(...unionLocal(x,z))
      if(u>=-4&&u<=16&&v>-59.34&&v<=74.83)return v< -25?mounted('PAC').short:mounted('SLC').short
    }
    if(x< -500&&z< -350){
      const [u,v]=warrior.uv(x,z)
      if(Math.abs(u)<=81.8&&v> -55.47&&v<47.041)return mounted('WFF').short
    }
    if(plazaFloor(x,z)!==undefined){
      const v=busway.uv(x,z)[1]
      return v>5.8&&v<15.11?'Transit Plaza Road':'University of Waterloo Station'
    }
    const e=this.plan.engineering
    if(e&&x>96&&x<145&&z> -310&&z< -265){
      const [u,v]=local(0,0,-e.yaw,x-e.origin[0],z-e.origin[1])
      if(u>=-6.67&&u<1.94&&v>=78&&v<=113)return v>=95?mounted('laurel-trail').short:mounted('E5').short
    }
    const platform=stationAt(x,z,7.72)
    if(platform)return platform.station.name+' Station'
    if(onPride(x,z))return mounted('arts-quad').short
    const area=this.areas.at(x,z)?.find(a=>inRing(x,z,a.p)&&!a.holes?.some(h=>inRing(x,z,h)))
    if(area?.name)return area.name
    if(this.water.at(x,z)?.some(s=>nearLine(x,z,s.p,15)))return mounted('laurel-creek').short
    let nearest=37**2,title='',shop=false,front=12,facing=''
    let approach=15,entrance='',aimed=false
    for(const l of new Set(this.plan.blocks.around(x,z,38))){
      const b=l.b
      if(!b.visit&&b.ref!=='M4'||!b.name)continue
      // In narrow courts a window behind you can be closer than the
      // doorway at the end of the stairs. Give the threshold's actual
      // approach priority over the side or rear of a different building.
      if(!b.shop&&b.visit)for(const d of [...l.doors,...l.outlets||[]]){
        const [u,v]=local(0,0,-d.yaw,x-d.x,z-d.z)
        if(v<-.05||Math.abs(u)>Math.min(4.1,d.w*.5+.949+v*.123))continue
        const facing=yaw!==undefined&&Math.cos(d.yaw-yaw)>.934
        const distance=v+.718*Math.abs(u)-(facing?Math.min(2.36,v*.241):0)
        if(distance<approach){
          aimed=facing
          approach=distance
          entrance=localLabel(this.plan,b)?.short??b.name
        }
      }
      for(const e of l.edges){
        const ds=distSq(x,z,e.a,e.b)
        // On a stepped row the neighbouring unit's outside corner can
        // be closer than the storefront directly across the sidewalk.
        if(b.shop&&e.door&&ds<front*front){
          const [u,v]=local(0,0,-e.yaw,x-e.x,z-e.z)
          if(v>=0&&Math.abs(u)<=e.length*.5){
            front=v
            facing=b.name
          }
        }
        if(ds<nearest){
          nearest=ds
          shop=!!b.shop
          title=localLabel(this.plan,b)?.short??b.name
        }
      }
    }
    if(shop&&facing&&front<=Math.sqrt(nearest)+3.6)return facing
    if(entrance&&approach<Math.sqrt(nearest)+(aimed?9.108:8.12))return entrance
    if(nearest<14**2)return title
    for(const l of this.plan.roads.at(x,z)||[]){
      if(l.type==='road'&&l.name&&nearLine(x,z,l.p,l.w*.5+3.18))return l.name
    }
    if(title)return title
    const field=fixed(this.campus&&inRing(x,z,this.campus)?'map.location.campus':'map.location.city')
    describe?.(field)
    return english(field)
  }
}
