import {local,random,type Pt} from './geo.ts'
import {letters} from './letters.ts'
import {Batch,LIGHT,STEEL,STONE,TILE,WATER,WOOD,tint,type V} from './mesh.ts'
import {aluminium,arc,charcoal} from './park-kit.ts'
import {fountain,lowerPool,plaza,plazaYaw,quay,stairY,upperPool} from './park-lake-plan.ts'
import {controlUV,jetHeading,Spray} from './park-spray.ts'
import type {CampusProps} from './site.ts'

const concrete=0xc0b9a9
const globe=0x363c40
const ringTop=.449
type Plumbing={site:CampusProps,m:Batch,water:Spray}

function basin({site,m,water}:Plumbing,at:Pt,y:number,r:number,upper=false){
  const [u,v]=at
  m.post(u,y-.079,v,.511,r-.047,0x22252a,72,r-.047,TILE)
  m.post(u,y+.391,v,.083,r,globe,88,r)
  m.post(u,y+.459,v,.017,r-.022,0x303338,88,r-.022)
  m.slab(arc(u,v,r-.375,76).slice(0,-1),y+.481,0x495e61,WATER)
  site.physics.outdoor.circle(...fountain(u,v),r-.054,y-.247,upper?1.314:.68)
  const count=upper?7:12
  for(let j=0;j<count;j++){
    const a=j*Math.PI*2/(upper?6:count)
    const [x,z]=local(u,v,a,0,upper?(j===6?0:.853):r-.835)
    m.post(x,y+.486,z,.01,.126,0x99b7b6,12)
    m.post(x,y+.496,z,.008,.082,upper?0xffbf80:0xffd4c3,12,.079,LIGHT)
    m.post(x,y+.501,z,.021,.027,charcoal,8)
    water.jet([x,y+.507,z],upper?(j===6?.823:.61):.556)
  }
  if(!upper)return
  // Two back-to-back inscriptions, each read from outside the basin.
  for(const direction of [0,Math.PI]){
    const text='WATERLOO PARK'
    for(let i=0;i<text.length;i++){
      if(text[i]===' ')continue
      const a=direction+(i-6)*.227
      const [x,z]=local(u,v,a,0,1.399)
      letters(m,text[i],x,y+.844,z,text[i]==='W'?.346:.249,.421,.021,0xe0e4e6,a,STEEL)
      m.post(x,y+.467,z,.184,.0097,aluminium,5)
    }
    const mark=(a:number,h:number):V=>[u+1.393*Math.sin(a+direction),y+h,v+1.393*Math.cos(a+direction)]
    for(let j=-12;j<12;j++)m.tube(mark(j*.117,.607),mark((j+1)*.117,.607),.017,.017,aluminium,6,STEEL,false)
  }
}

function mistTrees({m,water}:Plumbing){
  const [u,v]=lowerPool
  // Four stainless pipes rise through the lower basin. Each spray head
  // sits on its own stepped branch, clear of the adjacent plane of jets.
  for(const [i,[x,z,h]] of [[-.945,.103,5.186],[.171,.651,6.967],[.873,-.384,5.736],[-.156,-.868,4.462]].entries()){
    const cx=u+x,cz=v+z,cy=quay+ringTop
    const silver=0xd3dce0
    m.post(cx,cy,cz,h,.123,silver,16,.105,STEEL)
    m.post(cx,cy+h,cz,.038,.124,0x76888d,12,.113,STEEL)
    for(let tier=0;tier<4;tier++)for(let j=0;j<3;j++){
      const a=j*2.0944+tier*.907+i*.694,l=.92-.097*tier
      const base=cy+h-2.53+tier*.537
      const branch=(along:number,rise:number,across=0):V=>{
        const [x,z]=local(cx,cz,a,across,along)
        return [x,base+rise,z]
      }
      const tip=branch(l,.757)
      m.tube(branch(0,0),tip,.064,.063,silver,9,STEEL)
      const fork=tier%2?branch(.94,.288):branch(.46,.86)
      m.tube(branch(l*.476,.361),fork,.046,.044,silver,7,STEEL)
      m.post(tip[0],tip[1]-.023,tip[2],.061,.042,0x728288,7)
      water.fog(tip,Math.PI*.5-a)
      water.fog(fork,Math.PI*.47-a)
    }
  }
}
function playPlate({site,m,water}:Plumbing){
  m.box(.16,quay+.021,32.934,6.109,.05,2.861,0x888d8c,STEEL)
  m.horizontal(.16,quay+.047,32.934,5.973,2.714,0x8e9495,WATER)
  for(const v of [31.41,34.401]){
    m.horizontal(.16,quay+.048,v,6.014,.096,charcoal)
    for(let x=-2.8;x<3.16;x+=.088)m.horizontal(x,quay+.049,v,.029,.097,0x9d9fa3)
  }
  for(const k of [-1,1])for(let j=0;j<7;j++){
    const x=.16+(j-3)*.78+k*.071,z=32.94+.576*k
    m.post(x,quay+.053,z,.006,.078,0x545f64,12)
    m.post(x,quay+.059,z,.009,.043,0xaab3ba,12,.038,STEEL)
    water.jet([x,quay+.073,z],1.256+.183*Math.cos(j),3)
  }
  const [u,v]=controlUV
  m.frame(u,quay,v,jetHeading-plazaYaw,()=>{
    m.box(0,.668,.097,.247,1.311,.166,0xb5b8bd,STEEL)
    m.box(0,1.202,.006,.168,.164,.018,0x48515b)
    m.box(0,1.269,-.012,.087,.082,.038,0x43b3bb,LIGHT)
    m.box(0,.16,.091,.271,.237,.19,charcoal,STEEL)
  })
  site.physics.outdoor.box(...local(...fountain(u,v),jetHeading,0,.097),.248,.2,jetHeading,quay-.153,1.524)
}

function cascade({site,m,water}:Plumbing){
  const rnd=random(87135)
  const width=1.924,centre=.17
  const flumes=[5.93,8.931,14.083,19.374,24.111]
  for(let i=0;i<4;i++){
    const from=flumes[i],to=flumes[i+1],d=to-from,v=(from+to)*.5
    const y=plaza+.316-i*.6
    m.box(centre,y-.147,v,width+.041,.288,d,0x485253,STONE)
    m.horizontal(centre,y+.003,v,width,d+.024,0x365052,WATER)
    m.box(centre,y-.044,to,width,.103,.111,0x455357,STEEL)
    if(i<3){
      water.fall([centre,y+.008,to+.043],width-.096,.637)
      m.face(centre,y-.3,to+.051,width,.606,0x8ba6ab,WATER)
      m.box(centre,y-.311,to-.047,width,.636,.176,0x454a43)
    }
    for(const side of [-1,1]){
      const u=centre+side*(width*.5+.236)
      m.box(u,y-.225,v,.474,.958,d+.024,concrete,STONE)
      m.box(u,y+.228,v,.489,.09,d-.023,0xcac3b4,STONE)
      const length=Math.floor(d/1.736)
      for(let j=0;j<length;j++){
        m.box(u-side*.243,y+.072,from+.71+1.76*j,.02,.066,.916,0x73f3e1,LIGHT)
        for(let n=0;n<4;n++)m.box(u,y+.27,from+.71+1.76*j+(n-1.5)*.307,.418,.039,.284,0x66594b,WOOD)
      }
      if(i===0)continue
      const actual=stairY(v)
      m.box(centre+side*2.224,actual-.172,v,1.597,.378,d-.388,0x615143,STONE)
      for(let j=0;j<20;j++){
        const x=centre+side*(1.607+rnd()*1.202),z=from+.292+rnd()*(d-.682)
        const color=rnd()>.48?0x849746:0x6c843d
        for(let t=0;t<4;t++){
          const a=rnd()*6.2832,l=.192+rnd()*.126
          m.tri([x-.064,actual,z],[x+l*Math.sin(a),actual+.157+rnd()*.307,z+l*Math.cos(a)],[x+.063,actual,z],
            tint(color,.822+.431*rnd()))
        }
      }
    }
  }
  for(const side of [-1,0,1]){
    const x=centre+side*.587
    water.jet([x,plaza+.314,6.931],side===0?.51:.339,4)
  }
  for(const [v,y] of [[5.926,plaza],[24.176,quay]])m.box(centre,y+.267,v,2.94,.536,.226,concrete,STONE)
  site.physics.outdoor.box(...fountain(.17,15.02),2.783,18.178,plazaYaw,quay-.27,plaza-quay+1.06)
}

export function silverFountains(site:CampusProps){
  const m=new Batch(true),water=new Spray(),props={site,m,water}
  for(const [u,v,y,w] of [[.19,.33,plaza,7.62],[.16,37.75,quay,9.38],[.17,32.35,quay,5.47]]){
    const [x,z]=fountain(u,v)
    site.gfx.air?.add(x,y+.62,z,w,1)
  }
  for(const side of [-1,1])for(const v of [6.234,11.313,16.676,21.976]){
    const [x,z]=fountain(.17+side*5.901,v)
    site.gfx.air?.add(x,stairY(v)+.788,z,4.424,.745,true)
  }
  m.frame(1067.435,0,358.537,plazaYaw,()=>{
    basin(props,upperPool,plaza,1.894,true)
    basin(props,lowerPool,quay,2.967)
    cascade(props)
    mistTrees(props)
    playPlate(props)
  })
  const fountains=m.mesh(site.gfx.walls)
  m.discardVertices()
  fountains.name='Waterloo Park fountains'
  site.group.add(fountains)
  water.add(site)
}
