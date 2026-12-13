import {Batch,BOARD,BRICK,GLASS,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,WOOD,type V} from './mesh.ts'
import {strips,type Layout,type Edge} from './layout.ts'
import type {Signs} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {Activity} from './actions.ts'
import {marketFront,marketProps} from './shops-portico.ts'
import {streetFront,streetProps} from './city-retail-front.ts'
import {diningWalk,fascia,universityFront} from './shops-arcade.ts'
import {local} from './geo.ts'
import {currentTenant,BABA,CONVENIENCE,DINE,FRESH,HERO,HOU,MOM,SLAP,WOK,YUN,type Tenant} from './shops-plan.ts'

const exterior=0xb8a388,brown=0x5c5044,black=0x1f1e20,paving=0xbeb6a4
const white=0xfaf6e9,grey=0xa6a29a,glass=0x9eafa9
function colonnade(l:Layout,e:Edge){
  const {id}=l.b,w=e.length
  const columns=[-w/2]
  if(id===MOM||id===DINE)columns.push(0)
  if(id===WOK)columns.push(w/2-.136)
  return columns
}
export function shopProps(phys:Physics,l:Layout,site?:Activity){
  const tenant=currentTenant(l.b)
  if(!tenant)return
  for(const d of l.doors){
    const e=l.edges[d.edge]
    if(tenant.style==='street')streetProps(phys,l,e,tenant,site)
    else if(tenant.style==='market'||tenant.style==='station')marketProps(l,e,tenant,phys,undefined,site)
    else if(tenant.style!=='plaza')diningWalk(l,e,tenant,undefined,undefined,phys,site)
    else for(const x of colonnade(l,e)){
      const p=local(e.x,e.z,e.yaw,x,1.424)
      phys.outdoor.circle(...p,.217,l.b.base-.137,2.948)
    }
  }
}
function glazing(m:Batch,windows:Batch,e:Edge,frame:number,head:number,t:Tenant){
  const left=-e.length/2
  for(const [a,b] of strips(e)){
    const width=b-a,x=left+(a+b)*.5
    if(width<.041)continue
    const panels=Math.max(1,Math.round(width/1.448))
    m.box(x,.102,.042,width,.206,.174,frame)
    m.box(x,head-.052,.043,width,.104,.181,frame)
    m.box(x,2.281,.045,width,.064,.118,frame)
    for(let i=0;i<=panels;i++)m.box(left+a+width*i/panels,head*.5,.037,.055,head,.114,frame)
    windows.face(x,head*.5+.046,.026,width,head-.136,glass)
    if(width>1&&[BABA,WOK,CONVENIENCE].includes(t.id)){
      if(t.id===BABA)for(let i=0;i<3;i++)m.face(x,.351+.268*i,.068,width-.072,.154,0xb5b7b1,GLASS)
      else windows.face(x,.553,.049,width-.077,.821,0x9fafab)
    }
  }
  const d=e.door!,x=left+d.t
  m.box(x,(head+2.337)/2,0,d.w+.455,head-2.337,.074,frame)
  windows.face(x,(head+2.351)/2,.089,d.w+.122,head-2.472,0x849790)
}
function terracedRoof(m:Batch,l:Layout,e:Edge,t:Tenant){
  const w=e.length,x=-w/2,h=l.b.h
  const z=1.742,ridge=-1.053,top=5.701
  m.box(0,2.844,z*.5-.091,w,.181,z+.266,exterior,BOARD)
  m.box(0,3.528,z-.112,w,1.445,.245,exterior,SLATS)
  m.box(0,(h+2.648)/2,-.033,w,h-2.648,.155,0x9d826b,BRICK)
  for(let i=0;i<11;i++){
    const y=2.854+i*.134
    m.box(0,y,z+.018,w,.122,.067,0xb59e81,BOARD)
    m.box(0,y-.061,z+.058,w,.014,.034,0x7b6953)
  }
  m.box(0,4.298,z+.038,w,.127,.179,brown)
  m.box(0,2.787,z+.026,w,.105,.128,0x54413a)
  const tile=0x664c44
  const sw:V=[x,4.324,z+.117],se:V=[-x,4.324,z+.117]
  const nw:V=[x,top,ridge],ne:V=[-x,top,ridge]
  const a:V=[x,h,-3.424],b:V=[-x,h,-3.424]
  m.quad(sw,se,ne,nw,tile,28)
  m.quad(nw,ne,b,a,tile,28)
  m.box(0,top,ridge,w,.093,.142,0x48332e)
  if([MOM,SLAP,DINE,WOK].includes(t.id))for(const [c,d,f] of [[sw,nw,a],[se,ne,b]]){
    m.tri(c,d,f,tile,28);m.tri(f,d,c,tile,28)
  }
  const gables=t.id===SLAP?[0]:t.id===DINE?[-w/4]:[]
  for(const u of gables){
    const span=3.045
    const apex:V=[u,5.911,z+.726]
    const west:V=[u-span,4.818,z+.726],east:V=[u+span,4.818,z+.726]
    const back:V=[u,5.899,ridge]
    m.box(u,3.827,z+.336,span*2,1.948,.779,exterior,SLATS)
    m.tri(west,east,apex,exterior,SLATS)
    m.quad(west,apex,back,[west[0],west[1],ridge],tile,28)
    m.quad(apex,east,[east[0],east[1],ridge],back,tile,28)
    for(const v of [west,east]){
      m.tube(v,apex,.104,.098,brown,8)
      m.tube([v[0],v[1]-.205,v[2]+.02],[u,apex[1]-.205,apex[2]+.02],.078,.078,exterior,8)
    }
    m.box(u,2.988,1.876,span*2,.196,1.261,exterior,BOARD)
    m.box(u,3.845,z+.787,span*1.759,1.626,.148,t.back,PAINT)
    m.tri([u-.879*span,4.636,z+.852],[u+.879*span,4.636,z+.852],[u,5.454,z+.852],t.back,PAINT)
  }
  for(const x of colonnade(l,e)){
    m.post(x,-.137,1.424,3.038,.219,0xc6aa88,18,.208,PLASTER)
    m.post(x,-.106,1.424,.159,.231,0xb19378,18)
  }
  const vents=Math.max(1,Math.round(w/6.114))
  for(let i=0;i<vents;i++){
    const x=((i+.5)/vents-.5)*w
    m.box(x,h+.127,-8.769,1.607,.256,2.197,0x443e38)
    m.box(x,h+.579,-8.769,1.209,.916,1.807,grey,STEEL)
    m.box(x,h+1.034,-8.769,1.238,.037,1.856,0xbfb9af)
    m.post(x,h+1.038,-9.003,.059,.415,0x504b42,14)
    m.box(x,h+.597,-7.854,1.131,.585,.049,0x5a5853,SLATS)
  }
  for(let i=0;i<w/2.116;i++){
    const u=w*((i+.5)/Math.ceil(w/2.116)-.5)
    m.post(u,2.729,1.151,.042,.116,0x544133,12)
    m.post(u,2.722,1.151,.016,.094,0xffeaba,10,.098,LIGHT)
  }
  m.box(0,-.111,1.369,w,.239,2.753,paving,STONE)
  m.box(0,-.106,2.693,w,.234,.16,0xb1a48d,STONE)
  for(let i=0;i<4*vents;i++)m.box((i/(4*vents)-.5)*w,.009,1.338,.012,.004,2.674,0x92846d)
}
function backRowGlass(m:Batch,signs:Signs,e:Edge,t:Tenant){
  const {id}=t,w=e.length,d=e.door!,x=d.t-w/2
  const side=x<0?1:-1
  if(id!==HOU&&id!==MOM)signs.sign(m,'OPEN',x+side*(d.w/2+.633),2.001,.151,.669,.268,0,0x251d22,0xff5655)
  if(id===WOK||id===HOU||id===YUN||id===HERO||id===MOM){
    const n=id===WOK?4:id===HOU||id===YUN?2:3
    const span=(w/2-x*side)-d.w/2-.291
    const pw=Math.min(.918,span/n-.074)
    for(let i=0;i<n;i++){
      const u=x+side*(d.w/2+.138+span*(i+.5)/n)
      if(id===YUN&&i===1)continue
      const h=id===YUN?1.195:id===WOK?.903:.916
      const z=.141
      signs.sign(m,t.sign+' window '+i,u,1.393,z,pw,h,0,white,black,'art')
      m.face(u,1.393,z-.011,pw,h,0xe8e1cf,0,Math.PI)
    }
  }
  if(id===SLAP||id===BABA){
    const u=1.872
    signs.sign(m,t.sign+' window 0',u,1.551,.15,1.034,1.212,0,white,black,'art')
  }
  if(id===CONVENIENCE){
    for(const [j,k] of ['LOTTO','6/49','MAX'].entries())signs.sign(m,k,.185+j*.995,1.106,.139,.898,.391,0,j===1?0x173d9c:0xe34129,white)
  }
}
export function surveyedFront(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs,t:Tenant){
  const w=e.length
  if(t.style==='street')return streetFront(m,windows,l,e,signs,t)
  if(t.style==='market'||t.style==='station')return marketFront(m,windows,l,e,signs,t)
  if(t.style==='plaza'){
    terracedRoof(m,l,e,t)
    const y=t.crest?4.177:3.517,z=t.crest||t.id===DINE?2.689:2.009
    const secondary=t.id===YUN&&l.doors[1]===e.door
    const name=secondary?'Yang’s Braised Chicken Rice':t.sign
    const size=t.crest?4.957:t.id===DINE?w*.789:w*(t.span??.971)
    const offset=t.id===YUN?(secondary?-1:1)*((w-size)/2-.017):0
    fascia(m,signs,t,name,offset,y,z,size,t.height??(t.crest?1.143:1.011))
    glazing(m,windows,e,0x231e1e,2.767,t)
    backRowGlass(m,signs,e,t)
  }else universityFront(m,windows,l,e,signs,t)
}
