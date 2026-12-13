import type {Room} from './room.ts'
import type {CampusProps} from './site.ts'
import {Batch,STEEL,STONE,TILE} from './mesh.ts'
import {clamp,type Ring} from './geo.ts'
import {icefieldEntrance as frame} from './grounds.ts'
import {cifSouth as s,stairPairs} from './west-icefield-plan.ts'
import {gold,iron,trim} from './west-shell.ts'

function steps(m:Batch,x:number,w:number,start:number,end:number,top:number,low:number,n:number){
  const pitch=(end-start)/n,rise=(top-low)/n
  for(let j=0;j<n;j++){
    const z=start+pitch*(j+.5),h=top-rise*(j+.36)
    m.box(x,h-.331,z,w,.661,pitch+.008,0xb1ada4,STONE)
    m.box(x,h+.009,z+pitch*.393,w-.034,.021,.043,j?0x5b5d5d:gold,STEEL)
  }
  for(const k of [-1,1]){
    const u=x+w*.5*k
    m.tube([u,top+.956,start],[u,low+.956,end],.029,.029,iron,8,STEEL)
    m.tube([u,top+.394,start],[u,low+.394,end],.019,.019,iron,8,STEEL)
    for(const a of [0,.5,1])m.post(u,top+.009-(top-low)*a-.144,start+(end-start)*a,1.117,.024,iron,8,.024,STEEL)
    m.tube([u,top+.04,start],[u,low+.04,end],.076,.076,0x91918d,8,STONE)
  }
}

export function icefieldFloor(r:Room){
  const {outer,m}=r
  const u=s.x-s.w*.5,v=s.x+s.w*.5
  const surface:Ring=[...outer.slice(0,16),[u,outer[15][1]],[u,s.inside],[v,s.inside],[v,outer[16][1]],...outer.slice(16)]
  m.slab(surface,0,0xb0b2b0,TILE)
  const inside=s.walk-r.y
  steps(m,s.x,s.w,s.inside,s.apron,0,inside,6)
  m.box(s.x,inside-.114,(s.door+s.apron)*.5,s.w,.229,s.door-s.apron+.021,0xb9b9b3,TILE)
  r.decks.push((x,z)=>Math.abs(x-s.x)<s.w*.5+.111&&z>s.inside&&z<s.door+.217
    ?inside*clamp((z-s.inside)/(s.apron-s.inside),0,1):undefined)
  for(const x of [u,v]){
    m.box(x,inside*.5-.036,(s.inside+s.door)*.5,.114,-inside+.111,s.door-s.inside,0x7c7f7c,STONE)
    m.box(x,.517,(s.apron+s.door)*.5,.086,1.041,s.door-s.apron,trim,STEEL)
    const a=r.world(x,s.inside),b=r.world(x,s.door)
    r.barriers.line(a,b,.063,s.walk-.418,r.y+1.102,true,r.l)
  }
  // Close the narrow stub of the wall to the right of this split landing.
  r.block(15.401,(s.inside+s.door)*.5,.203,s.door-s.inside,0,1.158)
}

export function icefieldSite(site:CampusProps){
  for(const [i,f] of stairPairs.entries()){
    const {x,w,top,mid,low,pause,resume,z,end}=f
    const start=i?z-.406:s.door
    site.add(...frame.world(x,pause),m=>m.frame(frame.origin[0],0,frame.origin[1],frame.angle,()=>{
      steps(m,x,w,z,pause,top,mid,i?8:7)
      steps(m,x,w,resume,end,mid,low,9)
      for(const [a,b,h] of [[start,z,top],[pause,resume,mid],[end,end+.523,low]]){
        m.box(x,h-.16,(a+b)*.5,w,.321,b-a+.014,0xb8b4aa,STONE)
        for(const k of [-1,1]){
          const u=x+k*w*.5
          for(const y of [.394,.956])m.tube([u,h+y,a],[u,h+y,b],.025,.025,iron,7,STEEL)
        }
      }
    }))
    for(const k of [-1,1]){
      const u=x+k*w*.5
      site.physics.outdoor.line(frame.world(u,start),frame.world(u,end+.488),.049,low-.423,top+1.067)
    }
  }
}
