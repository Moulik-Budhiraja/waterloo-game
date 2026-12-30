import {wrightSwivel,wrightChair} from './eng-wright-desk.ts'
import {optShell,optTheatreSeat,optSwivel} from "./optometry-seats.ts"
import {biologySeat,biologyTask,biologyCushion} from './biology-seats.ts'
import {scienceSeat} from './stc-desks.ts'
import {mathTheatreSeat} from './math-seats.ts'
import {pasChair} from './psychology-seat.ts'
import {artsSeat,swivel,taskSeat} from './raked.ts'
import {couttsSeat,couttsFanSeat} from './coutts-seat.ts'
import {cinemaChair} from './theatre.ts'
import {banquet,chapelChair,renChair,unitedChair,vanstoneSeat} from './west-banquet.ts'
import {equipment} from "./fitness.ts"
import {fountainMass} from './drinking-fountain.ts'
import * as T from 'three'
import {furnitureBatch} from './things/level-of-detail/furnishings.ts'
import {Batch,BRICK,GLASS,LIGHT,MARKET,PAINT,PLASTER,STACK,SLATS,STEEL,STONE,TERMINAL,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {random} from './geo.ts'
export const ink=0x242c31,ivory=0xe4e1d7,oak=0xc28752,mahogany=0x794526,silver=0xb2b9ba,teal=0x1b6571,amber=0xedb62a,red=0xac3430
export const pi=Math.PI,half=pi/2
export function chair(m:Batch,c:number,legs=ink,upholstered=false) {
  const material=upholstered?UPHOLSTERY:0
  const o=upholstered?.042:.023
  for(const i of [-1,1])for(const j of [-1,1]){
    m.tube([i*.225,0,j*.24],[i*.19,.43,j*.18],o*.74,o,legs,5,0,false)
  }
  m.box(0,.45,0,.472,upholstered?.083:.046,.454,c,material)
  for(const i of [-1,1])m.tube([i*.192,.39,-.168],[i*.19,.854,-.257],.02,.021,legs,6)
  m.box(0,.73,-.222,.486,.222,.064,c,material)
  m.box(0,.86,-.243,.484,.058,.065,c,material)
  if(upholstered)for(const i of [-1,1]){
    m.box(i*.25,.645,-.014,.05,.055,.36,ink)
    m.box(i*.25,.54,-.01,.044,.222,.052,ink)
  }
}
export function tableTop(m:Batch,w:number,d:number,c:number,h=.76,post=false){
  m.box(0,h-.041,0,w,.074,d,c,c===ivory?PLASTER:WOOD)
  m.box(0,h-.091,0,w-.04,.049,d-.04,mahogany)
  if(post){
    m.post(0,0,0,h-.07,.061,ink,8)
    m.post(0,.012,0,.035,Math.min(d,w)*.38,ink,12)
  }else for(const i of [-1,1])for(const j of [-1,1])m.box(i*(w/2-.09),h/2-.038,j*(d/2-.084),.056,h-.076,.056,ink)
}
export function laptop(m:Batch,screen=true) {
  m.box(0,.015,0,.352,.026,.264,silver,STEEL)
  m.box(0,.031,-.029,.32,.011,.145,ink)
  m.box(0,.03,.084,.145,.006,.072,0x898c94)
  m.box(0,.135,-.12,.356,.23,.018,0x565b63,STEEL)
  if(screen)m.face(0,.134,-.109,.337,.21,0x307999,TERMINAL,0,[0,0,1,1])
}
export function book(m:Batch,x:number,y:number,z:number,a:number,c:number) {
  m.frame(x,y,z,a,()=>{
    m.box(0,.02,0,.223,.034,.29,ivory)
    m.box(0,.039,0,.229,.006,.294,c)
    m.box(-.11,.023,0,.011,.041,.294,c)
    m.box(0,.043,-.081,.165,.002,.016,0xf5dfbb)
  })
}
function screen(m:Batch,col:number) {
  m.box(0,.033,0,.316,.03,.19,ink)
  m.box(0,.17,-.032,.132,.337,.064,0x50565b)
  m.box(0,.297,0,.576,.363,.05,ink)
  m.face(0,.304,.027,.55,.319,col,TERMINAL,0,[0,0,1,1])
  m.box(.23,.136,.028,.011,.004,.004,0x81ffa3,LIGHT)
  m.box(-.012,.027,.251,.43,.028,.154,0x2a3033)
  m.box(.305,.034,.237,.069,.058,.118,0x3e4245)
}
export function cup(m:Batch,x:number,y:number,z:number,c=ivory) {
  m.post(x,y,z,.134,.036,c,9,.048)
  m.post(x,y+.132,z,.016,.051,ink,9)
  m.post(x,y+.035,z,.071,.041,0x966132,9,.048)
}
function carrel(m:Batch){
  tableTop(m,1.03,.73,oak)
  for(const i of [-1,1])m.box(i*.49,.648,0,.036,1.297,.73,oak,WOOD)
  m.box(0,1.03,-.347,1,.55,.04,0xc2a475,WOOD)
  m.box(0,1.215,-.314,.878,.037,.053,0xffefcb,LIGHT)
  book(m,.232,.765,.1,-.056,0x9d6047)
  m.frame(0,0,.543,pi,()=>chair(m,teal,ink))
}
function hood(m:Batch) {
  const wood=0xc27a41
  m.box(0,.713,0,1.122,.051,.773,0xe9dfc8,PLASTER)
  m.box(0,1.123,-.379,1.139,.831,.043,wood,WOOD)
  m.box(0,1.456,-.271,1.123,.043,.224,wood,WOOD)
  m.box(0,1.41,-.282,.842,.05,.084,0xffefd1,LIGHT)
  for(const s of [-1,1]){
    const x=s*.561
    m.box(x,.371,0,.035,.715,.768,0x484345,SLATS)
    m.box(x,1.166,-.2,.036,.808,.401,wood,WOOD)
    const p=(i:number)=>Math.acos(i/8)
    for(let i=0;i<8;i++){
      const z=i*.05,h=.396*Math.sin(p(i+.5))
      m.box(x,.96+h*.51,z+.025,.036,.416+h,.051,wood,WOOD)
      m.tube([x,1.17+.397*Math.sin(p(i)),z],[x,1.17+.397*Math.sin(p(i+1)),z+.05],.016,.016,wood,5,WOOD)
    }
    m.post(x,.04,.331,.666,.017,ink,6)
  }
  m.frame(0,.007,.613,pi,()=>chair(m,0x292b44,ink))
}
function workstation(m:Batch) {
  tableTop(m,1.33,.78,ivory)
  m.frame(0,.75,-.137,0,()=>screen(m,0x255a77))
  m.box(0,.604,-.36,1.273,.264,.035,0xb9bec1)
  m.frame(.026,0,.608,pi-.17,()=>chair(m,0x42484a,ink,true))
}
function lounge(m:Batch,c:number,width=1.63){
  const n=width>1?2:1
  for(const i of [-1,1])for(const j of [-1,1])m.box(i*(width/2-.15),.086,j*.32,.08,.177,.08,mahogany,WOOD)
  m.box(0,.252,0,width,.268,.852,tint(c,.77),UPHOLSTERY)
  m.box(0,.582,-.328,width,.69,.233,c,UPHOLSTERY)
  for(const i of [-1,1])m.box(i*(width/2-.084),.496,.025,.177,.382,.799,c,UPHOLSTERY)
  for(let i=0;i<n;i++){
    const x=(width-.354)*((i+.5)/n-.5)
    m.box(x,.425,.105,(width-.376)/n,.158,.689,tint(c,1.08),UPHOLSTERY)
    m.box(x,.71,-.178,(width-.386)/n,.448,.145,tint(c,1.18),UPHOLSTERY)
  }
}
function rack(m:Batch,shop=false,low=false){
  const w=1.2,c=shop?ivory:0x887158,kind=shop?MARKET:STACK
  const step=shop?.256:.30,count=low?3:7,h=step*count+.13
  for(const side of [-1,1])m.box(side*.591,h/2,0,.034,h,.594,c,shop?0:WOOD)
  m.box(0,.077,0,1.2,.139,.567,ink)
  m.box(0,h-.019,0,1.2,.039,.602,c)
  const seed=shop?.42:5.7
  for(const j of [-1,1]){
    m.face(0,.117+.5*step*count,j*.259,w-.041,step*count,ivory,kind,j===1?0:pi,[seed,0,seed+w,step*count])
    for(let i=0;i<=count;i++){
      const y=i*step+.124
      m.box(0,y,j*.147,w-.032,.025,.294,c)
      if(shop)m.box(.16,y,j*.299,.116,.039,.01,amber)
    }
    if(!shop){
      m.box(0,h-.159,j*.302,.31,.133,.019,ink)
      m.box(0,h-.139,j*.318,.23,.036,.014,ivory)
    }
  }
}
function greenery(m:Batch,high:boolean) {
  const rng=random(high?4529:879)
  m.post(0,.009,0,.437,.214,0x938778,12,.318,STONE)
  m.post(0,.413,0,.068,.331,0xaca190,12,.332,STONE)
  m.post(0,.481,0,.005,.313,0x362419,12)
  // Curved, folded blades emerge in tiers along separate stems.
  const stems=high?4:1
  for(let i=0;i<stems;i++){
    const a=i*2.54,u=Math.cos(a),v=Math.sin(a),y=high?1.33+rng()*.563:.752
    const step=high?.146:0
    const root:V=[step*u*.38,.476,step*v*.38],top:V=[u*step,y,v*step]
    if(high)m.tube(root,top,.023,.008,0x635733,6)
    const n=high?15:27
    for(let j=0;j<n;j++){
      const angle=a+j*2.399
      const c=Math.cos(angle),s=Math.sin(angle)
      const f=.27+.709*j/n
      const start:V=[step*u*(.38+.61*f),.476+(y-.476)*f,step*v*(.38+.61*f)]
      const len=(high?.296:.469)*(.707+.593*rng()),rise=(high?.223:.364)*(.5+.718*rng())
      const curl=(.112+.297*rng())*(1.31-f*.65)
      const tone=tint([0x39692f,0x3a682f,0x6f8e3d,0x38713f,0x7c9738,0x446531][j%6],.69+f*.44)
      const path=(t:number,side:number):V=>{
        const width=(.011+.059*Math.sin(pi*t**.83))*(high?.659:1)*side
        return [start[0]+c*len*t-s*width,start[1]+rise*t*(1.89-t)-curl*t**3-Math.abs(width)*.377,start[2]+s*len*t+c*width]
      }
      for(const q of [-1,1])for(let k=0;k<4;k++){
        const a=path(k/4,0),b=path(k/4,q),d=path((k+1)/4,q),c=path((k+1)/4,0)
        m.quad(a,b,d,c,tone)
        m.quad(b,a,c,d,tone)
      }
    }
  }
}
function vendor(m:Batch,c:number) {
  m.box(0,.965,0,1.11,1.923,.815,c)
  m.box(0,.086,0,1.077,.17,.843,ink)
  m.box(-.113,1.062,.399,.82,1.331,.089,ink)
  m.face(-.113,1.049,.448,.762,1.226,0x131518)
  const set=[0xc71921,0x2363a1,0xe4aa24,0x37754d,0xe04713,0x398b9e]
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){
    const x=-.433+i*.106,y=.484+j*.244,tone=set[(j*5+Math.floor(i/3)+(c===0xb12520?1:4))%6]
    if(i===4&&j%2===0)continue
    const bottle=c!==0xb12520||j===0
    if(bottle){
      m.post(x,y,.412,.164,.043,0x37353a,6,.035)
      m.post(x,y+.039,.412,.09,.044,tone,6)
      m.post(x,y+.161,.412,.031,.021,tone,5)
    }else{
      m.box(x,y+.084,.442,.094,.168,.039,tone)
      m.box(x,y+.083,.466,.075,.049,.011,0xefd57c)
      m.box(x,y+.125,.466,.064,.019,.009,ivory)
    }
    m.box(x,y-.009,.464,.064,.019,.017,0xffebaf)
  }
  for(const dir of [-1,1])m.box(-.113+dir*.389,1.063,.45,.018,1.246,.026,0xfff3c6,LIGHT)
  for(let j=0;j<5;j++)m.box(-.113,.454+j*.25,.453,.776,.03,.018,silver)
  m.box(0,1.795,.431,1.019,.156,.049,0xffe6a3,LIGHT)
  m.box(-.113,.277,.426,.741,.152,.064,ink)
  m.box(.412,1.232,.425,.176,.326,.041,ink)
  m.box(.408,1.299,.451,.134,.118,.012,0x5190b5,LIGHT)
}
export function espresso(m:Batch){
  m.box(0,.25,0,.863,.412,.406,0x3a4043,STEEL)
  m.box(0,.34,.13,.892,.224,.35,0x8d9391,STEEL)
  m.box(0,.04,.11,.896,.063,.539,silver,STEEL)
  for(let j=0;j<3;j++){
    const x=(j-1)*.27
    m.post(x,.19,.23,.091,.061,ink,7)
    m.box(x+.061,.207,.281,.169,.026,.032,ink)
    m.post(x,.065,.23,.094,.048,ivory,9,.056)
    m.box(x,.357,.31,.173,.069,.025,ink)
    m.post(x,.462,0,.161,.06,ivory,10,.067)
  }
}
function deskPod(m:Batch){
  tableTop(m,2.26,1.22,oak)
  for(const i of [-1,1])for(const j of [-1,1]){
    m.frame(i*.553,0,j*.793,(j>0?pi:0)+i*j*.083,()=>chair(m,0x4c5656,ink))
  }
  book(m,-.57,.76,-.35,-.19,0x557184)
  m.frame(.55,.762,.302,.18,()=>laptop(m))
  cup(m,.133,.761,.32)
}
function pendant(m:Batch,c:number,low=false){
  m.post(0,0,0,low?.85:1.21,.013,ink,6)
  m.post(0,-.071,0,.143,.066,ink,8)
  m.post(0,-.26,0,.241,.268,c,16,.067,PAINT)
  m.post(0,-.273,0,.026,.258,0xffda8b,16,.238,LIGHT)
}
function arenaSeat(m:Batch,shell:number){
  m.box(0,.268,0,.427,.092,.363,shell)
  m.box(0,.413,-.141,.417,.303,.087,shell)
  m.box(0,.581,-.148,.389,.063,.083,shell)
  m.box(0,.112,0,.204,.211,.213,ink)
  m.box(0,.521,-.087,.102,.046,.019,0xd8d5ce)
}
const builders:Record<string,(m:Batch)=>void>={
  'dc-swivel-wright':wrightSwivel,'chair-wright':m=>wrightChair(m,'light'),'chair-wright-blue':m=>wrightChair(m,'blue'),
  'chair-wright-dark':m=>wrightChair(m,'black'),'chair-wright-navy':m=>wrightChair(m,'two-tone'),
  'chair-opt-blue':m=>optShell(m,true),'chair-opt-brown':m=>optShell(m),'chair-opt-347':optTheatreSeat,'chair-opt-1129':optSwivel,
  'chair-biology':biologySeat,'chair-biology-task':biologyTask,'biology-cushion':biologyCushion,
  'al-seat':m=>artsSeat(m),'al-tablet':m=>artsSeat(m,true),swivel,
  'm3-chair':m=>pasChair(m,false,0xbeb9ae),
  'chair-mc':mathTheatreSeat,'chair-mc-pivot':m=>pasChair(m,false,0x535454),
  'pas-gold':m=>pasChair(m,true),'pas-black':m=>pasChair(m,false),
  'dc-swivel':m=>taskSeat(m,false),'dc-swivel-blue':m=>taskSeat(m,true),'dc-swivel-stc':scienceSeat,
  'dc-swivel-coutts':couttsSeat,'dc-swivel-fan':couttsFanSeat,
  'chair-utd':unitedChair,'chair-banquet':banquet,'chair-chapel':chapelChair,'chair-renison':renChair,'chair-vanstone':vanstoneSeat,
  ...equipment,hood,workstation,carrel,deskPod,auditorium:cinemaChair,
  sunLifeBlue:m=>arenaSeat(m,0x334d67),sunLifeTeal:m=>arenaSeat(m,0x24737b),
  blackChair:m=>arenaSeat(m,0x222327),goldChair:m=>arenaSeat(m,0xf1b633),
  stack:m=>rack(m),lowStack:m=>rack(m,false,true),market:m=>rack(m,true),
  green:m=>greenery(m,true),pot:m=>greenery(m,false),stool:m=>{
    m.post(0,.005,0,.043,.205,ink,10)
    m.post(0,.01,0,.683,.035,silver,7,.034,STEEL)
    m.post(0,.687,0,.086,.222,oak,12,.222,WOOD)
    m.box(0,.26,.124,.272,.033,.046,silver)
  },
  vend:m=>vendor(m,0xb12520),drinks:m=>vendor(m,0x1a454c),
  lampshade:m=>pendant(m,amber),bell:m=>pendant(m,ink),
  espresso,laptop:m=>laptop(m),display:m=>screen(m,0x2e7490),
  'round':m=>{m.post(0,.014,0,.039,.286,ink,12);m.post(0,.025,0,.714,.051,ink,7);m.post(0,.704,0,.078,.522,oak,18,.521,WOOD)},
  'table':m=>tableTop(m,.816,.754,oak,.754,true),
  'longTable':m=>tableTop(m,1.79,.877,ivory),
  'coffee':m=>tableTop(m,1.25,.651,oak,.427,true),
  'register':m=>{
    m.box(0,.018,0,.25,.034,.22,ink)
    m.box(0,.125,0,.089,.24,.08,ink)
    m.box(0,.24,0,.366,.224,.049,ink)
    m.face(0,.234,.028,.327,.18,0x163451,TERMINAL,0,[0,0,1,1])
    m.box(.259,.078,.02,.102,.146,.164,0x3c4142)
    m.box(.259,.107,.109,.075,.041,.017,0x70b3a1,LIGHT)
  },
  // Plain stand-ins for the Blender models in lounge-seating.glb.
  'seat-tub':m=>{
    m.post(0,0,0,.05,.29,ink,16)
    m.post(0,.05,0,.39,.32,0x18406a,16,.32,UPHOLSTERY)
    m.box(0,.56,-.28,.54,.36,.08,0x18406a,UPHOLSTERY)
    for(const i of [-1,1])m.box(i*.29,.53,-.02,.08,.3,.48,0x18406a,UPHOLSTERY)
  },
  'table-lounge':m=>{m.post(0,0,0,.03,.26,ink,12);m.post(0,.03,0,.67,.03,ink,10);m.post(0,.7,0,.03,.37,0x9c5a34,24,.37,WOOD)},
  'gate':m=>{
    m.box(0,.075,0,.142,.15,.512,0x686a6b)
    m.box(0,.55,0,.064,1.065,.405,0xc9d6d6,STEEL)
    m.box(0,1.059,0,.078,.082,.4,0x405356)
    m.box(0,1.109,0,.063,.026,.29,0x68cea7,LIGHT)
  },
  fountain:fountainMass,
  'bin':m=>{
    m.post(0,.018,0,.774,.215,ink,12,.265)
    m.post(0,.759,0,.045,.271,silver,12,.29,STEEL)
    m.post(0,.792,0,.011,.201,0x181818,12)
  },
  'deskLight':m=>{
    m.post(0,0,0,.032,.084,ink,10)
    m.tube([0,.025,0],[.012,.38,-.048],.012,.012,ink,6)
    m.box(0,.37,.035,.338,.043,.176,0x245744)
    m.box(0,.342,.035,.308,.021,.147,0xffdf9c,LIGHT)
  },
}
for(const [key,color] of Object.entries({cream:ivory,black:ink,yellow:amber,red,lime:0xa8bb39,blue:teal,grey:0x485267,green:0x486237,wood:oak})){
  builders['chair-'+key]=m=>chair(m,color,key==='wood'?mahogany:ink,key==='grey')
  builders['sofa-'+key]=m=>lounge(m,color)
  builders['seat-'+key]=m=>lounge(m,color,.919)
}
const shapes=new Map<string,T.BufferGeometry>()
// Detailed models arrive before any room opens. The matching builder is
// the stand-in for tools that run without loading assets.
export function supply(name:string,shape:T.BufferGeometry){
  if(!builders[name])throw Error('Unknown prop '+name)
  shapes.set(name,shape)
}
export class Furnishings {
  entries=new Map<string,T.Matrix4[]>()
  // A bound model replaces the draw only. Survey and service still read its matrix.
  private replacements?:WeakSet<T.Matrix4>
  replaceDraw(matrix:T.Matrix4){
    this.replacements??=new WeakSet()
    this.replacements.add(matrix)
  }
  add(name:string,x:number,y:number,z:number,a=0,scale=1) {
    let row=this.entries.get(name)
    if(!row)this.entries.set(name,row=[])
    const mat=new T.Matrix4().makeRotationY(a)
    if(scale!==1)mat.scale(new T.Vector3(scale,scale,scale))
    row.push(mat.setPosition(x,y,z))
    return mat
  }
  populate(g:T.Group,mat:T.Material){
    for(const [name,row] of this.entries){
      const instances=this.replacements?row.filter(m=>!this.replacements!.has(m)):row
      if(!instances.length)continue
      let shape=shapes.get(name)
      if(!shape){
        const b=new Batch()
        if(!builders[name])throw Error('Unknown prop '+name)
        builders[name](b);shape=b.geometry();shapes.set(name,shape)
      }
      const mesh=new T.InstancedMesh(shape,mat,instances.length)
      mesh.userData.shared=true;mesh.name=name
      mesh.castShadow=true;mesh.receiveShadow=true
      instances.forEach((m,i)=>mesh.setMatrixAt(i,m))
      mesh.computeBoundingSphere()
      furnitureBatch(mesh)
      g.add(mesh)
    }
  }
}
