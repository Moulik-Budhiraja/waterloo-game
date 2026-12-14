import {local,segments,type Pt} from './geo.ts'
import {STEEL,STONE,type Batch,type V} from './mesh.ts'
import {eastSection} from './eng-east-plan.ts'
import {stopHeight} from './levels.ts'
import type {CampusProps} from './site.ts'
import type {Layout} from './layout.ts'

// Centreline distances from the CPH facade. Only the middle pair land
// between lanes, one in the grass beside Ring Road and one in the median.
export const lotAPiers=[15.82,31.77,48.04,64.65]
const metal=0x32363a,edge=0x8c8277,concrete=0xa89e92

// At CPH the deck ends at a diagonal wall. Clip the two parapets and
// the soffit independently, so none of them projects through that wall.
function abutment(l:Layout,origin:Pt,yaw:number,end:number){
  const relative=([x,z]:Pt)=>local(0,0,-yaw,x-origin[0],z-origin[1])
  // The lower forecourt is open. At the bridge height the abutment is
  // the separate stair block south of it, already present on the survey.
  const boundary=l.b.ref==='CPH'&&eastSection(l.b)&&l.b.survey||l.b.p
  const wall=boundary.map(relative)
  return (v:number)=>{
    let result=end,delta=Infinity
    for(const [a,b] of segments(wall,true)){
      if(a[1]===b[1]||(v-a[1])*(v-b[1])>0)continue
      const u=a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])
      if(Math.abs(u-end)<delta){delta=Math.abs(u-end);result=u}
    }
    return result
  }
}

export function lotABridge(site:CampusProps,m:Batch,glass:Batch){
  const {plan,physics}=site
  const line=plan.data.streets.find(s=>s.sky&&s.name==='CPH to Lot A')
  const cph=plan.layouts.find(l=>l.b.ref==='CPH'),lot=plan.layouts.find(l=>l.b.city?.style==='nrb')
  if(!line||!cph||!lot)return
  const [[start,,length,yaw]]=[...segments(line.p)]
  const west=abutment(cph,start,yaw,0),east=abutment(lot,start,yaw,length)
  const half=line.w*.5,y=cph.b.base+stopHeight(cph,3)+.031,depth=1.173
  const at=(d:number,v=0)=>local(...start,yaw,d,v)
  const piers=lotAPiers.map(d=>{
    const p=at(d),base=plan.terrain.at(...p)-y-.22,h=-depth-base
    physics.outdoor.box(...p,.945,line.w-.304,yaw,y+base,h)
    return {d,base,h}
  })
  for(const s of [-1,1]){
    const v=s*(half-.047)
    physics.outdoor.line(at(west(v),v),at(east(v),v),.051,y-depth,y+1.186)
  }
  m.frame(start[0],y,start[1],yaw,()=>{
    const a=(v:number,h:number):V=>[west(v)-.031,h,v]
    const b=(v:number,h:number):V=>[east(v)+.031,h,v]
    m.quad(a(half,0),b(half,0),b(-half,0),a(-half,0),0xaaa096,STONE)
    m.quad(a(-half,-depth),b(-half,-depth),b(half,-depth),a(half,-depth),concrete,STONE)
    for(const s of [-1,1]){
      const v=half*s,u=west(v),d=east(v)-u,c=u+d/2
      m.face(c,-depth*.5,v,d+.04,depth,edge,STONE,s>0?0:Math.PI)
      m.box(c,-depth+.071,v-s*.063,d,.132,.143,0x756d65)
      m.box(c,.055,v-s*.077,d,.113,.158,concrete,STONE)
      m.box(c,1.153,v-s*.089,d,.084,.113,metal,STEEL)
      m.box(c,.15,v-s*.089,d,.064,.078,metal,STEEL)
      glass.frame(start[0],y,start[1],yaw,()=>glass.face(c,.64,v-s*.089,d,1,0xb7c7c7))
      const count=Math.round(d/1.365)
      for(let i=0;i<=count;i++){
        const x=u+(i+.046)*d/(count+.092)
        m.box(x,.628,v-s*.083,.072,1.052,.102,metal,STEEL)
        if(i%3===0)m.face(x,-.535,v+s*.009,.021,1.061,0x675f57,0,s>0?0:Math.PI)
      }
    }
    for(const v of [-.614,.614]){
      const u=west(v),d=east(v)-u
      m.box(u+d/2,-depth,v,d,.013,.031,0x726d66)
    }
    for(const {d,base,h} of piers){
      const lower=h*.535
      m.box(d,base+lower/2,0,.947,lower,line.w-.303,0xc1bbae,STONE)
      m.box(d,base+(h+lower)*.5,0,.943,h-lower,line.w-.307,0xa39887,STONE)
      m.box(d,-depth-.038,0,1.137,.096,line.w-.172,0x887e73,STONE)
    }
    // The 2026 construction photos show the open-air deck still in place.
    // The bridge does not provide an exit while the residence is being built.
    for(const d of [Math.max(west(half),west(-half))+.205,length-.232]){
      for(const s of [-1,1])m.box(d,.897,s*(half-.266),.12,1.794,.091,0x605e50,STEEL)
      m.box(d,1.304,0,.105,.228,line.w-.377,0xdf712e)
      m.box(d,.53,0,.105,.167,line.w-.377,0xe9dfcc)
      physics.outdoor.line(at(d,-half),at(d,half),.066,y,y+1.8)
    }
  })
}
