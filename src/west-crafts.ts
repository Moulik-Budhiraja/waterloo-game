import {Batch,BRICK,STEEL,PLASTER,STONE,ROOF,LIGHT,SLATS,type V} from './mesh.ts'
import {officeCentre,officeYaw,officeLocal} from './west-office-plan.ts'
import {craftDoor as mid,craftFront as front,craftPoint,craftGround as ground,craftRoof,
  craftCoping as coping,craftOpening,lanternPoint,signLeft,signRight,signDepth,signCap} from './west-crafts-plan.ts'
import type {Graphics} from './graphics.ts'
import type {Layout} from './layout.ts'
import type {CampusProps} from './site.ts'

const stucco=0xd4c2ac,cream=0xeeeae7,sill=0x846657,red=0xb51929,metal=0x9fa3a3,brick=0x995539
const posts=[signLeft+1.639,signRight-1.639],supportZ=(front+signDepth)/2
const world=(m:Batch,draw:()=>void)=>m.frame(officeCentre[0],0,officeCentre[1],officeYaw,draw)
const lantern=(i:number,y:number,r:number):V=>{
  const [x,z]=lanternPoint(i,r)
  return [x,y,z]
}
function octagon(m:Batch,detail:boolean){
  for(let j=0;j<8;j++){
    const side=(u:number,y:number,r:number):V=>lantern(j+u,y,r)
    for(const [a,r,b,d,c,k] of [[4.498,7.304,4.713,7.304,cream,PLASTER],[4.713,7.304,6.615,5.306,0x68574a,SLATS],
      [6.615,5.306,6.814,5.306,cream,STEEL],[6.814,5.306,6.814,5.142,metal,STEEL],[6.814,5.142,6.643,5.142,sill,STEEL]]){
      m.quad(side(1,a,r),side(0,a,r),side(0,b,d),side(1,b,d),c,k)
    }
    if(detail)m.tube(side(0,4.704,7.332),side(0,6.628,5.326),.048,.045,0xa59d91,6,STEEL,false)
  }
  m.slab(Array.from({length:8},(_,i)=>lanternPoint(i,5.164)),6.669,0xa79f97,ROOF)
}
function roof(m:Batch,l:Layout,detail:boolean){
  m.slab(l.b.p.map(p=>officeLocal(...p)),craftRoof,0xc7c4b8,ROOF)
  octagon(m,detail)
  if(!detail)return
  for(const [x,z,w,h,d] of [[60.937,-45.2,2.844,1.837,3.531],[55.08,-44.784,2.246,1.731,2.797],
    [65.41,-68.4,1.829,1.314,1.383],[53.96,-86.182,1.579,1.107,1.433],[64.45,-77.78,1.924,1.334,1.662]]){
    m.box(x,craftRoof+.059,z,w+.49,.124,d+.49,0x675e59)
    m.box(x,craftRoof+h*.5,z,w,h,d,0xc8c6bc,STEEL)
    m.box(x,craftRoof+h*.5,z+d/2,w*.332,h*.76,.04,0x6b6c6c,SLATS)
    for(const s of [-1,1])m.post(x,craftRoof+h,z+s*d*.236,.043,Math.min(w*.281,d*.188),0x474542,10)
  }
}
function advertising(m:Batch,gfx:Graphics,detail:boolean){
  const center=(signLeft+signRight)/2,cap=(signCap+2.311)/2,face=signDepth-.248
  m.box(center,cap,face-.992,signRight-signLeft-1.31,signCap-2.311,1.982,cream,PLASTER)
  m.box(center,signCap-.084,signDepth-1.386,signRight-signLeft,.167,2.781,cream,STEEL)
  m.box(center,signCap-.239,face-.224,signRight-signLeft-.48,.152,.625,0xc9c5bd)
  for(const x of posts){
    m.box(x,3.691,supportZ-.131,1.851,9.071,1.887,cream,PLASTER)
    m.box(x,ground+.312,supportZ-.126,1.995,1.367,1.995,sill,STONE)
    m.box(x,ground+1.034,supportZ-.126,2.062,.125,2.063,0xb7a9a0,STONE)
  }
  gfx.poster.sign(m,'Michaels',center,5.78,face+.011,7.482,2.529,0,cream,red,'letters')
  if(!detail)return
  for(const u of [-5.025,5.025]){
    m.box(center+u,5.433,face,.042,5.969,.027,0xcec8bc)
    m.box(center+u,5.431,face+.026,.286,5.969,.033,cream)
  }
  gfx.poster.sign(m,'Balloons!',mid+3.428,1.775,front+.163,2.91,.764,0,red,0xfff7ef,'coffee')
  m.box(mid+2.751,ground+.302,front+.531,1.125,.945,.837,red,STEEL)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)m.post(mid+2.35+i*.245,ground+.757,front+.269+j*.224,
    .313+(i+j)%3*.095,.102,[0xf8e2d7,0xa7d4e1,0xfdfaf3][(i+j)%3],8)
  for(const u of [-3.279,0,3.279])m.post(mid+u,2.256,supportZ,.061,.146,0xfff1d4,8,.146,LIGHT)
}
export function craftsExterior(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  for(const [i,e] of l.edges.entries())if(i!==6){
    const top=i===7?4.837:4.754,h=top-ground+.446
    m.frame(e.x,0,e.z,e.yaw,()=>{
      m.box(0,top-h*.5,-.035,e.length+.025,h,.071,brick,BRICK)
      m.box(0,top-.055,-.102,e.length+.058,.121,.314,cream,STEEL)
      if(i!==7)return
      m.box(-e.length/2+3.096,5.717,-.219,6.196,1.971,.326,stucco,PLASTER)
      m.box(-e.length/2+3.097,6.73,-.219,6.311,.121,.377,cream)
      if(!near)return
      for(let j=0;j<7;j++){
        const u=-e.length*.5+j*9.49+5.59
        m.box(u,2.951,.097,.273,.196,.238,0x493d34)
        m.box(u,2.851,.124,.212,.022,.178,0xffecc7,LIGHT)
      }
    })
  }
  world(m,()=>{
    roof(m,l,near)
    for(const [a,b,loBay,hiBay] of [[30.908,mid-5.446,32.898,mid-6.164],
      [mid+5.446,67.303,mid+6.012,64.167]]){
      const w=b-a,x=(a+b)*.5
      m.box(x,2.871,front-.081,w,7.693,.424,stucco,PLASTER)
      m.box(x,coping-.036,front-.095,w,.132,.541,cream,STEEL)
      m.box(x,ground+.159,front+.133,w,.665,.152,sill,STONE)
      m.box((loBay+hiBay)/2,1.023,front+.129,hiBay-loBay,2.305,.075,0xb69f72,BRICK)
    }
    m.box(mid,3.614,front-.106,11.152,2.648,.212,cream,PLASTER)
    const h=craftOpening+ground
    for(const s of [-1,1]){
      for(const d of [2.093,3.182,4.288,5.351])m.box(mid+s*d,(2.311+ground)/2,front-.109,.071,2.948,.131,metal,STEEL)
      for(const y of [ground+.067,ground+1.047])m.box(mid+s*3.298,y,front-.096,4.491,.086,.116,metal,STEEL)
      m.box(mid+s*1.566,h-.044,front-.099,1.019,.143,.116,metal,STEEL)
    }
    m.box(mid,(2.311+h)/2,front-.034,4.332,2.311-h,.233,metal,STEEL)
    m.box(mid,h+.191,front+.094,.361,.127,.187,0x353436)
    advertising(m,gfx,near)
  })
  world(g,()=>{
    for(const s of [-1,1])g.face(mid+s*3.335,(2.311+ground)/2,front-.124,4.472,2.962,0x97a3a4,166)
  })
}
export function craftsSite(site:CampusProps){
  const b=site.physics.outdoor
  for(const x of posts)b.box(...craftPoint(x,supportZ-.126),1.995,1.995,officeYaw,ground-.343,8.866)
  b.box(...craftPoint(mid+2.751,front+.531),1.126,.837,officeYaw,ground-.207,1.384)
  const [x,z]=craftPoint(mid,supportZ)
  site.gfx.air?.add(x,2.153,z,8.016,1.361,false)
}
