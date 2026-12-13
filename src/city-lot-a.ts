import {lotAYard,lotAWorld,lotAYaw} from './city-lot-plan.ts'
import {local,segments,type Pt} from './geo.ts'
import {SLATS,STEEL,WOOD,type Batch} from './mesh.ts'
import type {CampusProps} from './site.ts'

const steel=0x8f9192,ink=0x283137,yellow=0xe8b52c

function fence(site:CampusProps){
  const {physics,plan,gfx}=site
  const h=(p:Pt)=>plan.terrain.at(...p)
  for(const [a,b,len,yaw] of segments(lotAYard,true)){
    const n=Math.ceil(len/3.174),step=len/n
    physics.outdoor.line(a,b,.067,Math.min(h(a),h(b))-.43,Math.max(h(a),h(b))+2.11)
    for(let i=0;i<n;i++){
      const [x,z]=local(...a,yaw,step*(i+.5),0),base=h([x,z])
      const sign=i%8===2
      site.add(x,z,m=>m.frame(x,base,z,yaw,()=>{
        m.box(-step/2,1,0,.066,2.289,.066,steel,STEEL)
        m.box(-step/2,.038,0,.226,.119,.581,0x4b4c43)
        m.box(0,1.061,0,step-.041,1.897,.034,0x29485c,SLATS)
        m.box(0,2.043,0,step,.054,.056,steel,STEEL)
        if(sign){
          m.box(0,1.347,0,1.803,.66,.083,yellow)
          for(const s of [-1,1]){
            const face=s===1?0:Math.PI
            gfx.poster.sign(m,'CONSTRUCTION',0,1.491,.058*s,1.41,.188,face,yellow,ink)
            gfx.poster.sign(m,'New Residence Building',0,1.239,.058*s,1.69,.197,face,ink,0xf5f1e7)
          }
        }
      }))
    }
  }
}

function trailers(site:CampusProps){
  const {physics,plan}=site
  function place(u:number,v:number,w:number,d:number,h:number,draw:(m:Batch)=>void){
    const [x,z]=lotAWorld(u,v),y=plan.terrain.at(x,z)
    physics.outdoor.box(x,z,w,d,lotAYaw,y-.24,h+.24)
    site.add(x,z,m=>m.frame(x,y,z,lotAYaw,()=>draw(m)))
  }
  const units=[
    [-14.331,32.118,6.09,0x99553b],[-14.329,35.092,6.09,0x7f3927],
    [-14.554,38.178,6.08,0xb9934e],[-14.671,41.171,6.09,0xa0593c],
    [-14.891,44.163,6.12,0xdfd8bc],[-15.07,47.195,6.12,0x9a7b54],
    [-15.242,50.214,6.12,0xd8ceb2],[-15.432,53.333,6.12,0x787973],
    [1.734,38.78,11.824,0x3a443c],[1.588,42.935,12.158,0xccceca],
    [1.184,47.27,11.914,0x59675f],[1.075,51.745,11.919,0x354540],
    [.944,55.814,10.659,0x573730]
  ]
  for(const [u,v,w,color] of units){
    const office=w>8,d=office?3.422:2.536,h=office?3.321:2.653
    place(u,v,w,d,h,m=>{
      m.box(0,h/2-.113,0,w,h+.159,d,color,SLATS)
      m.box(0,h,0,w+.079,.118,d+.148,color,STEEL)
      for(const s of [-1,1]){
        m.box(w*.482*s,h*.464,0,.106,h,d+.056,steel,STEEL)
        if(!office){
          m.box(s*w*.501,h*.487,0,.076,h*.901,d*.836,color,STEEL)
          for(const v of [-.15,.15])m.box(s*(w*.5+.053),h*.474,v,.066,h*.811,.062,steel)
        }
      }
      if(!office)return
      m.box(-w*.331,1.231,d*.497,.925,2.159,.109,0xceccc9)
      for(const x of [-.131,.117,.364]){
        m.box(w*x,1.866,d*.5,1.225,.978,.102,0xcfd2d1)
        m.face(w*x,1.866,d*.5+.067,1.093,.81,0x384858)
      }
    })
  }
  // Bands of wrapped construction materials beside the access drive.
  const packs=[[-16,14,6,3],[-42,17.32,3,2],[-46.9,46.29,2,3],[-42.61,115.2,3,2],
    [-49.12,68.75,2,7],[33,15,5,3],[43.96,18.6,4,2],[13.21,17.65,2,3],[-9.38,-2.68,4,2]]
  for(const [u,v,n,d] of packs){
    const h=(n+d)%2?1.436:.869
    place(u,v,n*1.371,d*1.257,h,m=>{
      m.box(0,.052,0,n*1.423,.184,d*1.246,0xaa855b,WOOD)
      for(let i=0;i<n;i++){
        const x=1.371*(i+.5-n/2)
        m.box(x,h/2+.11,0,1.341,h,d*1.211,i%3===2?0xc4c3b8:0xdedfdc)
        m.box(x-.241,h/2+.11,0,.025,h+.021,d*1.251,0x5c7578,STEEL)
      }
    })
  }
}

export function lotAWork(site:CampusProps){
  if(!site.plan.layouts.some(l=>l.b.city?.style==='nrb'))return
  fence(site)
  trailers(site)
}
