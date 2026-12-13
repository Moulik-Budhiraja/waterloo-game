import {half,ink,ivory,pi,silver} from './furniture.ts'
import {local} from './geo.ts'
import {PAINT,PLASTER,STEEL,UPHOLSTERY,WOOD,tint,type Batch,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {board} from './shoproom.ts'
const gold=0xedab18,black=0x1d2025,white=0xeeeae5
// Horizontal elliptical cross-sections for knitwear, bags and their pockets.
function shape(m:Batch,rings:number[][],c:number,n=12){
  const p=(i:number,j:number):V=>{
    const [y,w,d,x=0,z=0]=rings[i]
    const a=j*2*pi/n
    return [x+w*Math.sin(a),y,z+d*Math.cos(a)]
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++)
    m.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),tint(c,.975+.046*Math.sin(j*i)),UPHOLSTERY)
}
export function backpack(m:Batch,c:number){
  shape(m,[[.001,.138,.073],[.035,.179,.098],[.35,.175,.096],[.437,.151,.086],[.467,.109,.069],[.486,.059,.042],[.494,.002,.002]],c)
  shape(m,[[.05,.119,.047,0,.084],[.081,.146,.052,0,.089],[.179,.147,.053,0,.089],[.212,.122,.045,0,.089],[.23,.01,.013,0,.084]],c,10)
  m.box(0,.051,.129,.216,.039,.029,0x73482e,WOOD)
  m.box(0,.188,.143,.134,.015,.014,silver,STEEL)
  m.box(0,.333,.098,.082,.079,.008,0xb48859)
  for(const s of [-1,1]){
    m.tube([s*.048,.45,0],[s*.035,.519,0],.007,.007,0x303238,5)
    m.tube([s*.097,.399,-.073],[s*.126,.13,-.109],.021,.021,0x292933,5)
  }
  m.tube([-.038,.519,0],[.038,.519,0],.006,.006,0x303238,6)
}
function hoodie(r:Room,c:number){
  const m=r.m
  shape(m,[[.045,.222,.071],[.094,.23,.089],[.153,.249,.102],[.323,.232,.101],[.531,.262,.092],[.644,.268,.088],[.699,.194,.079],[.728,.102,.068]],c)
  shape(m,[[.656,.135,.093,0,-.016],[.712,.173,.112,0,-.017],[.791,.161,.107,0,-.024],[.865,.078,.06,0,-.038],[.876,.003,.002,0,-.039]],c)
  shape(m,[[.693,.029,.009,0,.093],[.768,.104,.015,0,.082],[.814,.091,.011,0,.071],[.84,.035,.007,0,.052]],0x403b33,8)
  for(const s of [-1,1]){
    shape(m,[[.049,.047,.036,s*.351,.071],[.109,.061,.044,s*.351,.066],[.168,.071,.061,s*.349,.058],[.349,.062,.068,s*.32,.037],[.394,.078,.063,s*.312,.019],[.609,.071,.077,s*.267,-.004],[.67,.065,.059,s*.23,-.003],[.691,.018,.029,s*.202]],c,9)
    m.tube([s*.053,.728,.11],[s*.048,.546,.117],.004,.004,ivory,4)
    m.tube([s*.053,.724,-.014],[s*.24,.652,0],.008,.008,silver,4)
  }
  m.box(0,.21,.102,.267,.088,.018,c,UPHOLSTERY)
  m.box(0,.263,.097,.19,.057,.012,c,UPHOLSTERY)
  r.label('WATERLOO',0,.467,.106,.404,.131,0,c,c===gold?black:gold)
  m.box(0,.368,.104,.057,.059,.006,c===gold?black:gold)
}
export function clothes(r:Room,x:number,z:number,a:number,c=gold){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    for(const s of [-1,1]){
      m.box(s*.273,.035,0,.069,.066,1.447,white,STEEL)
      m.post(s*.273,0,-.548,1.888,.028,white,8)
      m.tube([s*.273,1.878,-.548],[0,1.878,-.518],.029,.029,white,6)
    }
    m.tube([0,1.878,-.519],[0,1.878,.663],.028,.028,silver,8,STEEL)
    for(let j=0;j<7;j++){
      const v=.586-j*.158
      m.post(0,1.721,v,.174,.009,silver,5)
      if(j!==0&&j!==6){
        m.box(0,1.391,v,.639,.62,.139,c,UPHOLSTERY)
        m.box(0,1.684,v,.284,.192,.122,c,UPHOLSTERY)
        for(const s of [-1,1])m.box(s*.347,1.261,v,.087,.428,.128,c,UPHOLSTERY)
      }else m.frame(0,.972,v,0,()=>hoodie(r,c))
    }
    m.box(0,.098,-.547,.621,.081,.098,white,STEEL)
  })
  r.block(x,z,.856,1.453,a,1.907)
}
export function display(r:Room,x:number,z:number,a:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    for(const [v,y,c] of [[0,.812,0xb27c47],[.722,.415,gold]]){
      m.post(0,.039,v,y,.761,c,28,.761,c===gold?PAINT:WOOD)
      m.post(0,y+.023,v,.033,.761,c,28,.761,c===gold?PAINT:WOOD)
    }
    m.box(0,.534,0,1.739,1.054,.794,0x252527,PLASTER)
    m.box(-.437,.782,-.181,.691,.596,.836,0x29292a,PLASTER)
    m.box(.484,.698,.639,.772,.319,.596,0xa56e3f,WOOD)
    for(let j=0;j<5;j++)m.box(.489,.88+j*.049,.889,.491,.041,.233,j%2?ivory:gold)
    for(const s of [-1,1]){
      m.box(.478+s*.109,1.089,.567,.194,.433,.159,0x4d555c)
      m.box(.478+s*.109,1.121,.65,.136,.289,.017,0xe3c695)
      for(let i=0;i<5;i++)m.box(-.361,.48+i*.043,.937,.484,.039,.34,i%3===0?black:white,UPHOLSTERY)
    }
    r.label('WATERLOO',-.354,.566,1.114,.433,.095,0,black,ivory)
    m.box(0,1.391,-.29,1.48,.78,.417,white)
    m.box(0,1.399,-.062,1.391,.678,.056,0xb6b4b4)
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.219
      m.box(u,1.239,.018,.174,.311,.176,[0xa52b25,0x444957,0xf4b824,0x252930][j%4])
      m.box(u,1.27,.108,.124,.113,.012,white)
    }
    m.frame(-.318,1.794,-.326,0,()=>backpack(m,0x212532))
  })
  r.block(...local(x,z,a,0,.308),1.701,2.297,a,1.706)
}
export function cubes(r:Room,x:number,z:number,a:number){
  const m=r.m
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
    const u=i*.836,y=1.29+.829*j+.164*Math.sin(i*2.99+i*3.191)+.211*Math.sin(i*2)
    m.frame(x,y,z,a,()=>{
      const c=(i+j)%3===0?gold:white
      m.box(u,0,0,.832,.806,.038,0xe0ddd9,PLASTER)
      for(const s of [-1,1]){
        m.box(u+s*.394,0,.161,.045,.806,.382,c,PAINT)
        m.box(u,s*.381,.161,.808,.042,.382,c,PAINT)
      }
      if(j===1||i===2)m.frame(u,-.348,.203,0,()=>backpack(m,[0x1f242b,0x1c314e,0x3e4656][(2+i)%3]))
      else for(let k=0;k<5;k++)m.box(u,-.292+k*.059,.148,.431,.059,.296,k%3===0?gold:black,UPHOLSTERY)
    })
  }
  r.block(...local(x,z,a,0,.201),4.239,.433,a,2.675)
}
export function spindle(r:Room,x:number,z:number,a:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.post(0,.019,0,.212,.635,black,12)
    m.post(0,.174,0,1.346,.225,walnut,12)
    for(let j=0;j<4;j++){
      const y=.213+.331*j
      m.post(0,y,0,.036,.809,0xa8784e,12,.809,WOOD)
      for(let k=0;k<12;k++)m.frame(0,y,0,k*pi/6,()=>{
        const c=[black,ivory,0x2d6fa1,gold][(j+k*7)%4]
        m.box(0,.166,.583,.317,.255,.357,c)
        m.box(0,.18,.765,.229,.158,.018,0xccc4ad)
        m.box(0,.327,.661,.257,.049,.219,c)
      })
    }
    m.post(0,1.246,0,.073,.819,white,12)
    m.post(0,1.309,0,.502,.809,gold,12)
    m.post(0,1.819,0,.043,.817,0xc3861c,12)
  })
  r.block(x,z,1.526,1.525,a,1.844)
}
const walnut=0x705036
export function essentials(r:Room){
  display(r,-10.826,-22.292,-half)
  spindle(r,-10.327,-18.992,-half)
  cubes(r,-4.63,-19.934,-half)
  for(const [i,x] of [-8.342,-6.391].entries())clothes(r,x,-22.184,-half,i===0?gold:black)
  r.shelf(-8.043,-28.677,5,0,'market')
  r.shelf(-7.587,-17.911,4,pi,'market')
  r.m.box(-9.748,1.668,-24.216,6.769,r.h,.128,0xe7e3de,PLASTER)
  r.m.box(-11.99,1.669,-24.106,1.641,3.137,.221,gold)
  r.m.box(-11.881,2.012,-23.912,1.219,1.547,.218,white)
  board(r,'W store tech',-11.885,2.035,-23.694,1.146,1.437)
  r.block(-9.748,-24.201,6.769,.154,0,r.h)
  r.prop('register',-8.221,-23.488,0,1.021)
  r.m.box(-8.361,.492,-23.556,3.118,1.023,.769,0xbbbcb9)
  r.m.box(-8.361,1.014,-23.556,3.163,.059,.846,0xe4e3dd)
  r.block(-8.357,-23.56,3.158,.879,0,1.218)
  r.patron('browse',-7.426,-19.711,.354)
  r.label('MC 3009',-13.289,1.694,-22.861,.592,.196,-half,black,ivory)
}
