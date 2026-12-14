import {type Pt,local} from './geo.ts'
import {half,pi,ivory,ink,silver,book} from './furniture.ts'
import {CARPET,LIGHT,STEEL,WOOD,PLASTER} from './mesh.ts'
import {projection} from './theatre.ts'
import type {Room} from './room.ts'

// The tour is registered on the opposite wall to the display. Distances
// run from that wall to the centre of each line of modular tables.
type Class={id:string,back:Pt,a:number,w:number,d:number,span:number,offset:number,places:number,lines:number[],console:Pt}
const rooms:Class[]=[
  {id:'1501',back:[15.77,3.185],a:0,w:11.32,d:8.35,span:8.042,offset:-.016,places:12,lines:[.867,1.728,2.581,3.497],console:[-2.816,6.986]},
  {id:'1506',back:[16.605,13.531],a:0,w:12.99,d:6.965,span:9.486,offset:.091,places:16,lines:[2.401,3.692,5.002],console:[3.021,5.991]},
  {id:'1507',back:[33.355,13.531],a:0,w:13.49,d:6.965,span:9.156,offset:-.583,places:16,lines:[1.718,3.115,4.498],console:[-3.113,5.526]},
  {id:'2501',back:[10.203,.305],a:-half,w:11.21,d:7.874,span:8.393,offset:.171,places:14,lines:[1.969,4.033,5.91],console:[-1.715,6.819]}
]

function classroom(r:Room,room:Class){
  const {a,w,d,span,offset,places,lines,id,back}=room,m=r.m
  const p=(u:number,v:number)=>local(...back,a,u,-v)
  const name='QNC '+id
  const short=id==='1501',end=id==='2501'
  r.zone(name,...p(0,d/2),w,d,a)
  r.carpet(...p(0,d/2),w-.118,d-.094,short?0xaa9f8e:0x8c836f,a,CARPET)
  const [u,v]=room.console
  const screenX=short?.893:end?.534:0
  const screenW=short?4.174:end?4.163:4.491
  const wall=d-.152
  projection(r,...p(screenX,wall),a,screenW,2.426,2.268,'',p(u,v-.496))
  r.screens.at(-1)!.owner=name
  const [x,z]=p(0,d)
  m.frame(x,0,z,a,()=>{
    for(const side of [-1,1]){
      const edge=side*(w*.5-.552),inner=screenX+side*(screenW*.5+.899),width=Math.abs(edge-inner)
      if(width<.66)continue
      const mid=(edge+inner)*.5
      m.box(mid,1.793,.156,width,1.828,.096,silver,STEEL)
      m.box(mid,1.799,.216,width-.091,1.736,.033,0xe9ebeb,PLASTER)
      m.box(mid,.884,.281,width+.024,.044,.113,0x939597,STEEL)
      m.box(mid,.934,.285,.26,.04,.033,0x35394a)
      m.box(mid+.275,.934,.285,.211,.04,.033,0x8e342f)
    }
    for(let i=0;i<4;i++){
      const centre=(i-1.5)*w*.231
      m.box(centre,r.h-.121,d*.49,.222,.111,d*.84,0x888786,STEEL)
      for(let j=0;j<4;j++)m.box(centre,r.h-.186,d*(.182+j*.206),.184,.047,d*.198,0xfff7ee,LIGHT)
    }
    m.box(u,.554,d-v,1.434,1.095,.727,0xbca688,WOOD)
    m.box(u,1.117,d-v,1.535,.068,.829,ivory,PLASTER)
    m.box(u,.188,d-v+.375,1.415,.279,.023,ink)
    m.box(u+.557,1.155,d-v+.159,.396,.064,.246,0x364053)
    m.box(u+.557,1.197,d-v+.159,.336,.018,.202,0x8fbabc,LIGHT)
    m.box(screenX,r.h-.206,3.711,.449,.26,.414,ivory,STEEL)
    m.box(screenX,r.h-.332,3.512,.235,.068,.064,ink)
  })
  r.block(...p(u,v),1.535,.829,a,1.155)
  r.prop('display',...p(u-.212,v-.047),a+pi,1.165,.927)
  for(const [j,depth] of lines.entries()){
    const pitch=span/places,panels=places/2,bay=2*pitch
    const size=short?.473:.571
    const [x,z]=p(offset,depth)
    m.frame(x,0,z,a,()=>{
      for(let i=0;i<panels;i++){
        const mid=(i-(panels-1)*.5)*bay
        m.box(mid,.735,0,bay-.011,.023,size,0x726f68)
        m.box(mid,.758,0,bay-.012,.037,size,short?0x9f9789:0xe5dccc,WOOD)
        for(const s of [-1,1]){
          const leg=mid+s*(bay*.5-.088)
          m.box(leg,.362,0,.039,.727,.087,0x676965,STEEL)
          m.box(leg,.042,0,.065,.071,size-.064,0x555757,STEEL)
        }
        m.box(mid,.568,-size*.448,bay-.117,.245,.036,0x939592,STEEL)
      }
      if(j===1)book(m,1.132,.793,-.056,.031,0x327062)
    })
    const seat=short?.408:.504
    r.block(...p(offset,depth-seat*.44),span-.025,seat+.385,a,.932,false)
    r.row(()=>{
      for(let i=0;i<places;i++){
        const u=offset+(i-(places-1)/2)*pitch
        const at=p(u,depth-seat)
        r.prop(end?'chair-green':'chair-black',...at,a+pi,0,1,name)
        if((j*5+i*7)%19===1)r.prop('laptop',...p(u,depth),a+pi,.781)
      }
    })
  }
}
export function quantumClassrooms(r:Room){
  for(const room of rooms)if(+room.id[0]===r.level)classroom(r,room)
}
