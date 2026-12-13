import type {Graphics} from './graphics.ts'
import type {Edge,Plan} from './layout.ts'
import type {Block} from './data.ts'
import type {Wall} from './city-facades.ts'
import {clamp,distSq,local} from './geo.ts'
import {BRICK,GLASS,SLATS,STEEL,STONE,type Batch} from './mesh.ts'

const anodized=0x696e6c,sill=0xbbb4a5,cream=0xdad4c7,black=0x282e30
const named=new Set(['uwp','court','king','rev','minota','co-op','fenwick','phillip','society','icon','keats','beechmount','jerome','campus'])
function garageDoor(m:Batch,w:number,detail:number){
  if(w<1.72)return
  m.box(0,1.06,.036,w,2.32,.092,black)
  m.face(0,1.07,.095,w-.154,2.176,0xbcb3a4,SLATS)
  if(detail<2)return
  for(let j=0;j<4;j++)m.box(0,.42+j*.43,.105,w-.129,.019,.018,0x877f75)
  for(const k of [-1,1])m.box(k*(w-.056)*.5,1.183,.122,.089,2.381,.096,cream)
  m.box(0,2.346,.113,w+.048,.102,.124,cream)
  m.box(0,.827,.137,.24,.04,.054,black,STEEL)
}
function homeDoor(f:Wall,w:number){
  const {m,id,detail}=f
  const paint=[0x75503a,0x384447,0x733930,0x344b57,0x404d3c][Math.abs(id)%5]
  m.box(0,.994,.058,w,2.332,.122,cream)
  m.face(0,1.061,.125,w-.168,2.12,paint)
  if(detail!==2)return
  m.box(0,1.58,.149,w*.576,.737,.065,cream)
  m.face(0,1.582,.186,w*.497,.667,0x64767d,GLASS)
  m.box(0,1.58,.191,.026,.684,.021,cream)
  m.box(0,1.58,.191,w*.494,.027,.021,cream)
  for(const s of [-1,1])m.box(w*.201*s,.63,.141,w*.297,.96,.048,paint)
  m.box(w*.315,.991,.173,.066,.125,.088,0x999080,STEEL)
  m.box(0,.018,.144,w+.077,.083,.289,sill,STONE)
  const canopy=Math.min(2.005,w+.51)
  m.box(0,2.326,.332,canopy,.145,.719,0x6c6a64)
  m.box(0,2.247,.304,canopy-.081,.076,.673,cream)
  if(canopy+.635<f.w){
    m.box(-w*.73,1.159,.073,.292,.25,.152,black)
    m.box(-w*.73,1.287,.085,.356,.054,.17,0x55524b)
    m.box(w*.683,1.839,.084,.171,.321,.142,black)
    m.box(w*.683,1.85,.141,.121,.229,.088,0xd8c692)
  }
}
function vestibule(f:Wall,b:Block,gfx:Graphics,w:number){
  const {m,style,detail}=f
  const dark=style==='society'||style==='icon'||style==='fenwick',trim=dark?black:anodized
  const canopy=Math.min(f.w-.094,w+.702),door=Math.min(w-.27,w<2.12?1.048:1.896)
  m.box(0,1.285,.062,w,2.926,.158,trim)
  m.face(0,1.406,.152,w-.214,2.544,0x405960,GLASS)
  if(detail===2){
    for(const u of [-door*.5,0,door*.5]){
      if(u===0&&door<1.5)continue
      m.box(u,1.217,.176,.073,2.52,.093,trim)
    }
    for(const y of [.112,1.009,2.326])m.box(0,y,.17,w-.115,y<.2?.163:.069,.102,trim)
    const pull=door<1.5?[door*.5-.127]:[-.129,.129]
    for(const u of pull){
      m.box(u,1.153,.254,.033,.623,.038,0x929a97,STEEL)
      for(const y of [.841,1.464])m.box(u,y,.217,.033,.036,.109,0x929a97,STEEL)
    }
    m.box(-w*.5-.116,1.134,.084,.192,.346,.123,black)
    m.face(-w*.5-.116,1.181,.151,.093,.109,0x65747c)
    m.box(0,2.787,.639,canopy,.184,1.334,trim)
    m.box(0,2.683,.626,canopy-.059,.068,1.315,0xbfc0b6)
    if(named.has(style)&&b.name&&b.name.length<33){
      const width=canopy-.068
      m.box(0,2.921,1.284,canopy,.353,.078,black)
      gfx.poster.sign(m,b.name.toUpperCase(),0,2.923,1.328,width,.291,0,black,0xe2e0d5)
    }
  }
}
function residential(f:Wall,door?:number){
  const {m,w,style,levels,hi}=f
  if(f.detail<2||w<2.8||style==='garage')return
  const n=Math.max(1,Math.round(w/(style==='terrace'?3.42:3.89)))
  const step=w/n,floor=(hi-.188)/levels
  const ww=step*(style==='terrace'?.536:.457)
  if(w<3.12||w<6.33&&f.seed%5===1)return
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*step
    for(let j=0;j<levels;j++){
      if(door!==undefined&&!j&&Math.abs(door-x)<ww*.5+1.13)continue
      const y=.188+floor*(.57+j)
      m.box(x,y-floor*.261,.064,ww+.184,.109,.163,sill,STONE)
      if(f.id%4===2&&w>5.7)for(const side of [-1,1])m.box(x+side*(ww*.5+.164),y,.05,.237,floor*.49,.091,0x3e4a4b,SLATS)
      if(f.id%3===0)m.box(x,y+floor*.268,.032,ww+.145,.131,.12,0x9d6c50,BRICK)
    }
  }
  if(w>4.1&&f.seed%3===0&&(!door||Math.abs(door-w*.46)>1.27)){
    const u=w*.5-.209
    m.box(u,(hi-.303)*.5,.079,.098,hi+.303,.129,cream)
    m.box(u,.441,.133,.104,.248,.161,anodized)
  }
}

export function streetEntry(f:Wall,e:Edge,b:Block,plan:Plan,gfx:Graphics){
  if(!f.detail||!f.ground||f.w<1.65)return
  const {style,w,m}=f,front=b.city?.front
  const home=style==='home'||style==='terrace'||style==='courtyards'
  const full=Math.min(w-.348,home?1.148:style==='garage'?2.814:3.501)
  const margin=Math.max(0,w*.5-full*.5-.519)
  let door:number|undefined
  if(front&&distSq(...front,e.a,e.b)<.022){
    const u=local(0,0,-e.yaw,front[0]-e.x,front[1]-e.z)[0]
    door=clamp(u,-margin,margin)
  }
  if(home)residential(f,door)
  if(door===undefined)return
  const enter=(u:number)=>{
    const [x,z]=local(e.x,e.z,e.yaw,u,.162)
    const dy=clamp(plan.terrain.at(x,z)-b.base,-3.1,2.3)
    m.frame(u,dy,0,0,()=>{
      if(style==='garage')garageDoor(m,full,f.detail)
      else if(home)homeDoor(f,full)
      else vestibule(f,b,gfx,full)
    })
  }
  if(style==='terrace'&&w>12){
    const count=Math.max(2,Math.round(w/7.7))
    for(let i=0;i<count;i++)enter((i+.5-count*.5)*w/count)
  }else enter(door)
}
