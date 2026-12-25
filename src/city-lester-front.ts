import {fits,front} from './things/storefront-kit/index.ts'
import {BRICK,GLASS,PANEL,STEEL,STONE,type Batch} from './mesh.ts'
import type {Signs,Graphics} from './graphics.ts'
import type {StoreRow} from './city-data.ts'
import type {Layout,Edge} from './layout.ts'
import type {Tenant} from './shops-plan.ts'
import {streetGlass} from './shops-arcade.ts'
import {BRICK_BAY,DARK_BAY,GLAZED_BAY,PRECAST_BAY} from './city-windows.ts'
import {balconies,type Wall} from './city-facades.ts'
import {COURT} from './city-linden-plan.ts'
import {lindenGlass} from './city-linden-front.ts'
import {lesterId,lesterUnit} from './city-lester-plan.ts'

const umber=0x554c4a,ivory=0xe4ded0,red=0xbe4937,frame=0xb6bbbf,dark=0x252527
const glass=0x506976,stone=0xcec7bc,silver=0xc2c8ca

// The podium returns around Lester and Hickory. Two rows of sheltered
// balconies meet the glass lobby, then the upper five floors step back.
// The red dividers at the restaurant bays stop at the third-storey roof.
export function sageElevation(f:Wall,edge:number,bottom:number){
  const {m,w,hi,detail}=f,west=edge===13
  const ledge=10.958,ox=-w*.5
  const wall=(a:number,b:number,y:number,h:number,n:number,col:number,kind:number,bay=3.44)=>{
    const width=b-a
    if(width>.01&&h>.01)m.face(ox+(a+b)*.5,y+h*.5,0,width,h,col,kind,0,
      [0,0,Math.max(1,Math.round(width/bay)),n],.82,.98)
  }
  const upper=hi-ledge,base=ledge-bottom
  const pier=(x:number,y:number,h:number,w:number,d:number,col:number,kind=BRICK)=>{
    if(detail)m.box(ox+x,y+h*.5,d*.47,w,h,d,col,kind)
  }
  const stack=(a:number,b:number,y:number,h:number,n:number,d:number,col:number,finish:number)=>{
    wall(a,b,y,h,n,col,col===umber?DARK_BAY:PRECAST_BAY)
    balconies(f,ox+(a+b)*.5,b-a-.09,y,h,n,finish,d)
  }
  if(west){
    stack(.005,17.949,bottom,base,2,1.18,umber,stone)
    wall(17.949,23.797,bottom,base,2,glass,GLAZED_BAY,1.457)
    stack(23.797,31.069,bottom,base,2,1.18,umber,stone)
    stack(31.069,67.673,bottom,base,2,1.287,0xd1b890,stone)
    stack(67.673,w,bottom,base,2,1.18,umber,stone)
    for(const a of [.221,3.674,7.195,10.661,14.305,17.822,23.903,27.406,31.069,67.673,71.054,74.471,w-.177])
      pier(a,bottom,base,.411,1.298,umber)
    for(const a of [38.516,45.727,53.056])pier(a,bottom-.382,base+.576,.311,1.436,red,PANEL)
    for(const [a,b] of [[0,17.949],[23.797,31.069],[67.673,w]]){
      for(let k=0;k<3;k++)pier((a+b)*.5,bottom+k*base*.5-.123,.357,b-a,1.298,umber)
      if(detail===2)for(let k=0;k<2;k++){
        const n=Math.floor((b-a)/.186)
        for(let j=0;j<n;j++)m.box(ox+a+(j+.5)*(b-a)/n,bottom+k*base*.5+.588,1.135,.026,.941,.028,silver,STEEL)
      }
    }
    wall(0,7.193,ledge,upper,5,umber,BRICK_BAY)
    stack(7.193,14.307,ledge,upper,5,.991,ivory,ivory)
    wall(14.307,17.949,ledge,upper,5,umber,BRICK_BAY)
    wall(17.949,23.797,ledge,upper,5,glass,GLAZED_BAY,1.456)
    wall(23.797,27.406,ledge,upper,5,umber,BRICK_BAY)
    stack(27.406,34.743,ledge,upper,5,.991,ivory,ivory)
    wall(34.743,38.516,ledge,upper,5,umber,BRICK_BAY)
    stack(38.516,67.673,ledge,upper,5,1.272,ivory,ivory)
    wall(67.673,w,ledge,upper,5,umber,BRICK_BAY)
    for(const a of [7.193,14.307,27.406,34.743,38.516,67.673])pier(a,ledge,upper,.312,1.339,umber)
    for(const a of [45.727,53.056,60.358])pier(a,ledge,upper,.194,1.334,ivory,STONE)
    if(detail)for(let j=0;j<=4;j++)m.box(ox+17.949+j*1.462,(ledge+bottom)*.5,.043,.039,base,.104,frame,STEEL)
  }else{
    stack(0,w,bottom,base,2,1.25,umber,ivory)
    for(let i=0;i<=11;i++)pier(.17+(w-.34)*i/11,bottom,base,.307,1.337,umber)
    for(let k=0;k<=2;k++)pier(w*.5,bottom+k*base*.5-.119,.311,w,1.337,umber)
    wall(0,8.571,ledge,upper,5,umber,BRICK_BAY)
    stack(8.571,29.477,ledge,upper,5,1.14,ivory,ivory)
    wall(29.477,w,ledge,upper,5,umber,BRICK_BAY)
    for(const a of [8.571,15.529,22.515,29.477])pier(a,ledge,upper,.248,1.212,umber)
  }
  if(detail)m.box(0,ledge+.063,.6,w+.015,.196,1.368,0x696562,STONE)
}

export function sageLobby(m:Batch,row:StoreRow,a:number,b:number,h:number,detail:number,gfx?:Graphics){
  const w=b-a,u=(a+b)*.5
  if(row.from!==13||w<4.995)return false
  const base=-.889
  m.face(u,(h-3.61)*.5,0,w,h+3.61,0x42454b,STONE)
  m.face(u,(base+h)*.5,.013,w,h-base,0x49626e,GLASS)
  if(!detail)return true
  for(const x of [a,u-1.021,u,u+1.021,b])m.box(x,base+1.626,.066,.069,3.236,.118,silver,STEEL)
  for(const y of [base,base+2.236,base+3.198,h-.042])m.box(u,y,.073,w,.095,.128,silver,STEEL)
  for(const s of [-1,1]){
    m.box(u+s*.131,base+1.061,.157,.042,.583,.055,silver)
    m.box(u+s*(w*.5-.116),base+.86,.045,.227,5.972,.294,umber,BRICK)
  }
  m.box(u,2.871,.869,w-.339,.108,1.838,0x909ca2,GLASS)
  for(const x of [-2.577,-1.311,0,1.311,2.577]){
    m.box(u+x,2.923,.866,.061,.052,1.806,frame,STEEL)
    m.tube([u+x,3.573,.063],[u+x,2.921,1.438],.014,.014,frame,6,STEEL,false)
  }
  m.box(u,2.468,.147,1.136,.568,.092,0x9fa5a6,STEEL)
  if(detail===2&&gfx)gfx.poster.sign(m,'280',u,2.493,.204,1.056,.483,0,0x9fa5a6,0x1e2221)
  return true
}

// On the corner cafe the glazed wall and green awnings turn from the
// north entrance onto Lester. Both sides have a continuous transom.
function canopy(m:Batch,x:number,w:number,y:number,col:number){
  const a=x-w*.5,b=x+w*.5
  m.quad([a,y,.723],[b,y,.723],[b,y+.568,.069],[a,y+.568,.069],col)
  m.box(x,y-.082,.714,w,.177,.07,col)
  m.tri([a,y,.086],[a,y,.727],[a,y+.568,.071],col)
  m.tri([b,y,.727],[b,y,.086],[b,y+.568,.071],col)
  m.box(x,y-.145,.751,w-.061,.022,.013,ivory)
}
function top(m:Batch,w:number,h:number,n:number){
  const high=n>=109,belt=Math.max(2.657,h-(high?1.377:1.128))
  m.box(0,(h+2.61)*.5,-.011,w,h-2.61,.143,high?frame:0xa4a7ab,PANEL)
  if(belt>2.716){
    m.face(0,(belt+2.61)*.5,.105,w,belt-2.61,glass,GLASS)
    const columns=Math.max(1,Math.round(w/1.496))
    for(let i=0;i<=columns;i++)m.box((i/columns-.5)*(w-.065),(belt+2.61)*.5,.128,.052,belt-2.61,.104,frame,STEEL)
  }
  m.box(0,(belt+h)/2,.128,w,h-belt,.294,silver,PANEL)
  m.box(0,belt,.151,w,.047,.323,0x757b7d,STEEL)
  const nPanels=Math.ceil(w/1.275)
  for(let i=1;i<nPanels;i++)m.box((i/nPanels-.5)*w,(h+belt)*.5,.283,.013,h-belt,.018,0x7a7f83)
  return belt
}

export function lesterFront(m:Batch,windows:Batch,l:Layout,e:Edge,t:Tenant,signs:Signs){
  const w=e.length,d=e.door!,u=d.t-w*.5,n=lesterUnit(t.id),h=l.b.h
  const adopted=fits(l)&&e===l.edges[0]
  if(!adopted)streetGlass(m,windows,e,t,frame)
  const belt=adopted?front(m,windows):top(m,w,h,n)
  const side=Math.max(.185,Math.min(.42,(w*.5-Math.abs(u)-d.w*.5-.104)*1.8))
  for(const s of [-1,1]){
    const accent=n===106&&s>0||n===105||n===104||n===103&&s<0
    const k=accent?.216:side
    const x=s*(w*.5-k*.5)
    const ht=accent?h:belt
    m.box(x,(ht-.407)*.5,.093,k,ht+.407,.33,accent?red:umber,accent?PANEL:BRICK)
  }
  const width=Math.min(w-.487,n===106?6.989:n===109?4.643:n===105?3.894:n===101?4.591:n===114?3.273:4.926)
  const ht=Math.min(h-belt-.124,n===106?1.212:n===105?.672:n===109?.689:n===114?.813:.991)
  const y=(h+belt)*.5
  m.box(0,y,.336,width+.103,ht+.064,.112,dark,STEEL)
  signs.sign(m,t.sign,0,y,.405,width,ht,0,t.back,t.ink,'shop')
  signs.sign(m,n===109?'109–110':String(n),u,2.408,adopted?.151:.148,n===109?.59:.32,.156,0,dark,ivory)
  if(n===111){
    const span=(w-.34)*.5
    for(const s of [-1,1])canopy(m,span*.5*s,span-.056,belt-.512,t.back)
  }
  if(n===109||n===101)for(const s of [-1,1]){
    const a=s<0?-w*.5+.282:u+d.w*.5+.156,b=s<0?u-d.w*.5-.156:w*.5-.282
    if(b-a<.56)continue
    const x=(a+b)*.5
    m.box(x,1.328,.066,b-a,2.357,.036,n===109?0xd4dfcf:0xdddfe0,PANEL)
    signs.sign(m,n===109?'WALK-IN   CLINIC':'MEDICAL   SPA',x,1.832,.124,b-a-.14,.426,0,n===109?0x86aa49:0xf2efed,n===109?0xfffbed:dark)
  }
}
export function streetReturn(id:number,i:number){
  return id===lesterId(111)&&i===1||id===COURT&&(i===3||i===5||i===6)
}
export function streetReturnGlass(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  if(l.b.id===COURT)return lindenGlass(m,windows,l,e,signs)
  const w=e.length,h=l.b.h
  const belt=top(m,w,h,111),n=7
  m.box(0,.103,.014,w,.245,.189,stone,STONE)
  for(let i=0;i<=n;i++){
    const pier=i===0||i===2||i===4||i===n
    m.box((i/n-.5)*(w-.149),belt*.5,.069,pier?.211:.056,belt,pier?.293:.139,pier?umber:frame,pier?BRICK:STEEL)
  }
  windows.face(0,1.341,.046,w,2.454,0x93ada8)
  m.box(0,2.551,.053,w,.087,.149,frame,STEEL)
  m.box(0,2.119,.053,w,.064,.149,frame,STEEL)
  for(const v of [3,5.5]){
    const width=v===3?w*2/n-.264:w*3/n-.264,x=(v/n-.5)*w
    canopy(m,x,width,belt-.619,0x08795c)
    signs.sign(m,'BerryBir & Beans',x,belt-.702,.767,width-.297,.153,0,0x08795c,ivory,'shop')
    m.box(x,.717,.071,width,1.052,.031,0xe9ebdf)
    for(let i=0;i<4;i++)m.box(x+((i+.5)/4-.5)*width,.719,.091,.02,1.037,.026,0xe5dfc4)
  }
}
