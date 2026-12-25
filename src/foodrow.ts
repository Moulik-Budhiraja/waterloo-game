import {tableGroup} from './things/restaurant-seating/groups.ts'
import {display,table} from './things/food-and-drink-items/placements.ts'
import type {Room} from './room.ts'
import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type Color,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {clamp,local,random,type Pt} from './geo.ts'
import {beverage,clamshells,down,illustration,pans,spits,vent,GRANITE,LINO} from './takeout.ts'

const front=9.5925,white=0xf5eee2,black=0x19191d,grey=0xb7b8ba,brown=0x412820
const SUBWAY=33,OVEN=34,MARBLE=35
function shell(r:Room,height:number,back:number,floor:number,tile:number,paint:number,ceil:number,ct=PLASTER) {
  r.h=height
  const {m,outer}=r,h=height
  const left=r.bounds[0],right=r.bounds[2],z=(front+back)*.5
  m.slab(outer,0,floor,tile)
  m.slab(outer,h,ceil,ct,[],true)
  for(let i=1;i<outer.length;i++){
    if(r.l.b.id===39606057&&i===outer.length-1)continue
    const patio=r.l.b.id===39606059&&i===1
    const u=patio?[outer[i][0],1.23]:outer[i],v=outer[(i+1)%outer.length]
    const d=Math.hypot(v[0]-u[0],v[1]-u[1])
    const angle=Math.atan2(u[1]-v[1],v[0]-u[0])
    m.frame((v[0]+u[0])/2,0,(v[1]+u[1])/2,angle,()=>{
      m.box(0,h/2,-.036,d,h,.083,paint,PLASTER)
      m.box(0,.062,-.084,d,.124,.044,0x352c28)
    })
  }
  m.box(0,h/2,back,right-left,h,.153,paint,PLASTER)
  r.wall([left,back],[right,back])
  const [glazingStart,glazingEnd]=[outer[0][0],outer[1][0]]
  m.box((glazingStart+glazingEnd)*.5,(h+2.676)*.5,front-.081,glazingEnd-glazingStart,h-2.65,.191,paint,PLASTER)
  const door=r.entrances[0][0]
  r.carpet(door,front-.853,1.337,1.661,0x302f32)
  m.box(door,2.691,front-.198,.419,.236,.149,0x813022)
  r.label('EXIT',door,2.691,front-.28,.381,.191,pi,0xb11c1e,0xfff8e3)
  return {w:right-left,left,right,z,span:front-back}
}
function dome(m:Batch){
  const rnd=random(890)
  for(const x of [-.577,.577])for(const z of [-.504,.504]){
    m.box(x,.521,z,.066,1.046,.066,black)
    m.box(x,.323,0,.078,.076,1.022,black)
    m.box(0,.296,z,1.143,.068,.059,black)
  }
  m.post(0,.966,0,.104,.812,black,46)
  m.post(0,1.035,0,.062,.792,0x5b493a,48)
  const rings=[[1.084,.789],[1.51,.793],[1.627,.79],[1.76,.74],[1.883,.647],[2.015,.488],[2.062,.344],[2.096,.107]]
  const n=60
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){
    const [lo,r]=rings[k],[hi,q]=rings[k+1]
    const s=pi*2*(j/n-.5),t=s+pi*2/n
    const pt=(d:number,y:number,R:number):V=>[Math.sin(d)*R,y,Math.cos(d)*R]
    m.quad(pt(s,lo,r),pt(t,lo,r),pt(t,hi,q),pt(s,hi,q),0xeee8d7,OVEN,[s*.79,lo-1.08,t*.79,hi-1.08])
  }
  m.post(0,2.071,0,.086,.192,0x756e60,18,.13,STEEL)
  m.post(0,2.132,0,1.411,.107,0xaeb0a9,17,.107,STEEL)
  for(let j=0;j<6;j++)m.post(0,2.157+j*.261,0,.03,.121,grey,17,.121,STEEL)
  m.face(0,1.168,.798,.602,.267,0x180e09)
  for(let i=0;i<28;i++){
    const p=(j:number,R:number,d:number):V=>[Math.cos(j*pi/28)*R,1.282+Math.sin(j*pi/28)*R*.667,d]
    m.tri([0,1.235,.812],p(i,.318,.815),p(i+1,.318,.815),tint(0x100b0a,.69+rnd()*.59))
    m.quad(p(i,.313,.813),p(i,.382,.799),p(i+1,.382,.799),p(i+1,.313,.813),i%2?0xb53831:0xc5302e)
  }
  for(const x of [-.332,.332])m.box(x,1.18,.765,.06,.239,.088,0xb5322a)
  m.box(0,1.074,.811,.764,.058,.281,0xd1af82,STONE)
}
function exhaust(m:Batch,x:number,z:number,h:number,length:number,angle:number){
  m.frame(x,0,z,angle,()=>{
    m.box(0,2.384,.131,length,.616,1.247,0x7b7c7c,STEEL)
    m.box(0,2.086,.131,length+.041,.057,1.271,0x373938)
    m.box(0,2.064,.708,length,.064,.078,grey,STEEL)
    m.box(0,2.035,.563,length-.132,.032,.062,0xffefbf,LIGHT)
    const n=Math.floor(length/.126)
    for(let j=0;j<n;j++)m.box(-length/2+.061+j*length/n,2.049,.112,.093,.034,.64,0x777465,STEEL)
    for(const side of [-1,1]){
      m.box(length*.276*side,(h+2.629)/2,0,.62,h-2.629,.62,0x464543,STEEL)
      m.box(length*.276*side,h-.314,0,.663,.062,.663,0x76716b,STEEL)
    }
  })
}
function tap(m:Batch,x:number,y:number,z:number){
  m.post(x,y,z,.377,.021,silver,9,.021,STEEL)
  for(let j=0;j<10;j++){
    const pt=(n:number):V=>[x,y+.377+.128*Math.sin(n*pi*.1),z+.128-.128*Math.cos(n*pi*.1)]
    m.tube(pt(j),pt(j+1),.021,.021,silver,8,STEEL)
  }
  m.post(x,y+.317,z+.256,.069,.031,silver,9,.031,STEEL)
}
export function potato(r:Room){
  const {m}=r,back=-3.246,h=3.579
  const {w,z,span,left,right}=shell(r,h,back,0x65635f,TILE,0x444340,0x201f22)
  const lineX=-.618,end=7.048,start=-2.683,lineZ=(end+start)/2,len=end-start
  m.face(0,1.554,back+.097,w,3.109,0x9b6347,BRICK)
  m.face(right-.093,1.556,z,span,3.107,0xe3e2d6,SUBWAY,-half)
  m.face(left+.096,1.511,z,span,2.934,0xa3a096,SUBWAY,half)
  m.box(-1.027,h-.438,3.171,1.449,.409,10.16,0xf9f9f1,PLASTER)
  for(const side of [-1,1]){
    m.tube([side*2.133,h-.234,back],[side*2.133,h-.234,front],.181,.181,0x585858,10,STEEL)
    for(let j=0;j<12;j++)m.tube([side*2.133,h-.234,back+1.039*j],[side*2.133,h-.234,back+.032+1.039*j],.207,.207,black,9)
  }
  for(let i=0;i<8;i++)down(m,-1.036,7.759-i*1.294,h-.644,.089,0xffeabc)
  const wood=[0x83603e,0xb38052,0x764629,0xaa7652,0x805238,0xc18a50,0x916847]
  r.wall([lineX-.398,back],[lineX-.398,end],.06,1.721,false)
  r.wall([lineX-.398,end],[lineX-.398,front],.055,1.023,false)
  m.frame(lineX,0,lineZ,-half,()=>{
    m.box(0,.486,0,len,.97,.796,0x24211e)
    for(let j=0;j<6;j++){
      let u=-len/2
      while(u<len/2-.004){
        const span=Math.min(len/2-u,1.187+r.rnd()*2.077)
        m.box(u+span/2,.145+j*.145,.412,span-.007,.14,.075,wood[Math.floor(r.rnd()*7)],BOARD)
        u+=span
      }
    }
    m.box(0,.96,0,len+.101,.083,.976,0x51443a,GRANITE)
    m.box(0,.894,.448,len,.033,.028,0xffe7af,LIGHT)
    m.box(.7,1.497,-.132,7.046,.038,.653,silver,STEEL)
    pans(m,1.387,1.004,-.075,5.729,13)
    m.box(1.407,1.061,.283,5.83,.068,.064,0xaba79e,STEEL)
    for(let i=0;i<6;i++)m.box(-2.76+i*1.386,1.226,.181,.044,.467,.056,grey,STEEL)
    for(let j=0;j<4;j++)clamshells(m,-1.251+.212*j,1.521,.028,[14,19,21,14][j])
    m.box(2.51,1.535,.013,2.672,.047,.406,0xebb492)
    for(let j=0;j<16;j++)for(let k=0;k<4;k++){
      const u=1.348+j*.158
      m.box(u,1.591,.131-k*.078,.132,.059,.062,0xbc6341,0,.028)
      m.box(u,1.607,.129-k*.078,.137,.025,.066,0xeee2cf,0,.028)
    }
    tap(m,4.367,1.011,-.181)
    r.prop('register',lineX,.215+start,-half,1.011)
    m.post(-2.982,1.007,.158,.291,.088,brown,9)
    for(let i=0;i<8;i++)m.post(-2.982,1.265+.011*i,.158,.006,.091,white,11)
  })
  r.glass.face(lineX-.224,1.264,lineZ+.697,7.007,.432,0xcadade,0,-half)
  m.box(1.114,.477,7.187,3.172,.959,.664,black)
  m.box(1.104,.979,7.194,3.267,.052,.721,grey,STEEL)
  m.frame(1.821,0,8.578,-half,()=>{
    dome(m)
    m.box(-1.54,.476,-.358,.989,.952,.752,grey,STEEL)
    m.face(-1.38,1.611,-.71,.97,1.041,0x646267,STEEL)
  })
  m.box(-.769,.479,8.325,.46,.956,2.524,0x624b35,WOOD)
  m.box(-.771,.968,8.325,.489,.068,2.528,0x4c3b32,GRANITE)
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)m.post(.324+i*.238,1.012+j*.028,7.106,.053,.109,0xd5a45f,12,.085)
  m.box(2.364,.465,3.181,.796,.931,6.868,0x999d9a,STEEL)
  m.box(2.321,1.584,3.161,.651,1.54,6.735,0x9ea09f,STEEL)
  m.frame(1.888,.947,5.338,-half,()=>spits(m,0,0,0,3))
  exhaust(m,2.07,3.321,h,7.122,-half)
  for(let i=0;i<3;i++){
    const z=-1.909+i*1.402
    m.box(.406,2.389,z,.131,.788,1.394,black)
    illustration(r,'Spud board '+(i+1),.331,2.389,z,1.355,.748,-half)
    m.post(.403,2.711,z,.85,.018,black,6)
  }
  for(let i=0;i<3;i++){
    const z=3.412+i*2.147
    m.post(-.289,2.624,z,h-2.624,.012,black,6)
    m.post(-.289,2.514,z,.202,.182,0xa97743,16,.028,STEEL)
    m.post(-.289,2.51,z,.014,.169,0xffd68b,16,.163,LIGHT)
  }
  m.box(-1.771,1.961,back+.139,1.57,.91,.091,black)
  m.face(-1.771,1.96,back+.189,1.51,.84,0x182126,PAINT)
  beverage(r,1.235,-2.67,0,2)
  for(const v of [1.36,4.211,6.73]){
    m.box(-2.696,1.792,v,.072,.966,1.384,black)
    illustration(r,'Spud board '+(v<3?1:v<5?2:3),-2.655,1.792,v,1.333,.909,half)
  }
  r.patron('counter',.616,-1.937,-half)
  r.patron('counter',1.006,4.377,-half-.25)
  r.patron('browse',-1.583,-.216,half)
}

type Style='seoul'|'rani'|'williams'|'pho'|'teashop'|'pub'|'diner'
function bistroChair(m:Batch,style:Style,high=false){
  // Williams uses a .224 m root lift and a .461 m loaded hip patch.
  const back=high?.679:.453
  const shared=high&&style==='williams'
  const h=shared?.224+.461-.069/2:back
  // The dressed bank pose reaches 315 mm behind the hip, including
  // loose-chair yaw. Keep the front and loaded patch fixed and set the
  // rear frame back, with the nearest slat now 329.5 mm behind contact.
  const extra=shared?.16:0
  const metal=style==='seoul'||style==='teashop',timber=style==='williams'||style==='pho'||style==='pub'
  const paint=timber?0x41281e:metal?0x1b2021:0x231611
  const seat=style==='rani'?0x801e26:metal?0x254b45:style==='pho'?0x9e472e:0x392520
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      const rear=f<0?extra:0
      m.tube([s*.195,.013,f*.186-rear],[s*.173,h-.041,f*.173-rear],metal?.016:.02,metal?.018:.028,paint,6,metal?STEEL:WOOD)
    }
    if(high||timber)m.box(.177*s,h*.421,-extra/2,.025,.021,.368+extra,paint,WOOD)
    m.box(0,h*.328,s*.181-(s<0?extra:0),.372,.024,.021,paint,WOOD)
    if(!metal)m.box(s*.184,back+.172,-.184-extra,.041,.506,.04,paint,WOOD)
    m.box(0,h-.035,s*.171-(s<0?extra:0),.374,.042,.035,paint)
  }
  m.box(0,h,.004-extra/2,.414,.069,.428+extra,seat,metal||style==='rani'?PAINT:WOOD)
  if(metal){
    const at=(j:number):V=>[.202*Math.cos(j*pi/12),h+.236+.212*Math.sin(j*pi/12),-.197]
    for(let j=0;j<12;j++)m.tube(at(j),at(j+1),.017,.017,paint,6,STEEL)
    for(let j=-2;j<=2;j++){
      const x=j*.098
      m.tube([x,h,-.193],[x,h+.237+Math.sqrt(.203**2-x*x),-.193],.014,.014,paint,6,STEEL)
    }
  }else{
    if(style==='rani')for(let j=0;j<4;j++)m.box(0,h+.167+j*.078,-.193,.409,.054,.037,paint,WOOD)
    else {
      m.box(0,back+.361,-.191-extra,.417,.144,.044,paint,WOOD)
      for(let j=-1;j<=1;j++)m.box(.082*j,(h+back)/2+.16,-.183-extra,.024,.305+(back-h),.027,paint,WOOD)
    }
  }
}
function setting(r:Room,x:number,z:number,a:number,y:number,style:Style,dish=false){
  const m=r.m,korean=style==='seoul'||style==='pho'
  m.frame(x,y,z,a,()=>{
    m.box(.114,.007,.012,.106,.012,.199,0xf2eee2)
    if(korean){
      for(let i=0;i<2;i++)m.box(.097+i*.018,.019,.022,.008,.007,.226,style==='seoul'?silver:0x6d4427,0,i?.032:-.032)
    }else{
      m.box(.143,.019,.005,.012,.007,.15,silver,STEEL)
      m.post(.095,.018,.085,.003,.021,silver,7,.021,STEEL)
      m.box(.095,.02,0,.011,.006,.156,silver,STEEL)
      for(let j=0;j<4;j++)m.box(.136+j*.005,.019,.09,.002,.005,.042,silver,STEEL)
    }
    if(dish){
      const start=m.indices.length,c=korean?0x231510:ivory
      m.post(-.081,.004,.01,.017,.114,c,16,.121)
      m.post(-.081,.021,.01,korean?.084:.026,.099,c,18,.116)
      const top=korean?.103:.045
      m.post(-.081,top,.008,.005,.106,style==='seoul'?0xc3461b:0xda9a42,17)
      for(let i=0;i<14;i++){
        const a=i*38.6
        m.box(-.08+Math.cos(a)*.056,top+.008,.011+Math.sin(a)*.055,.031,.014,.03,[0x738a28,0xe4aa41,0xe5d597,0x87391d][i%4],0,i*.47)
      }
      display(r,start,'table',style==='seoul'?'bowl-3':style==='pho'?'bowl-1':'plate-1',-.081,.001,.01,pi)
      if(style==='seoul'){
        m.post(.184,0,-.043,.059,.043,grey,12,.055,STEEL)
        m.post(.184,.068,-.043,.012,.052,0xeee5db,12)
      }
    }
  })
}
export function water(m:Batch,x:number,y:number,z:number,glass=true){
  if(!glass){
    m.post(x,y,z,.142,.043,grey,11,.039,STEEL)
    m.post(x,y+.133,z,.012,.036,0x45413f,12)
    return
  }
  m.post(x,y,z,.028,.051,0x9da6a1,13,.052,STEEL)
  m.post(x,y+.028,z,.144,.052,0xa2b4af,13,.05,PAINT)
  m.post(x,y+.172,z,.058,.05,0xc9d4d5,13,.024,STEEL)
  m.post(x,y+.23,z,.077,.024,0xc9ceca,13,.023,STEEL)
  m.post(x,y+.307,z,.029,.026,silver,13,.024,STEEL)
}
// A person in the aisle can choose a place on either side. Include the
// chair inset, the opposite chair and the half-metre to the aisle centre.
export const tableReach=(depth:number)=>Math.min(2.3,depth+.205+.396+.295+.5)
export function dining(r:Room,x:number,z:number,angle:number,style:Style,seats=2,who=0,benchSide=0){
  const finishGroup=tableGroup(r,'dining',x,z,angle,seats===2?.771:seats===4?1.391:seats*.332,.779,seats>=8?.991:.754)
  const m=r.m,w=seats===2?.771:seats===4?1.391:seats*.332,d=.779
  const high=seats>=8
  const h=high?.991:.754
  const c=style==='rani'?0xd69e7b:style==='seoul'?0xcd8f51:style==='pho'?0x70412c:0x8c5433
  m.frame(x,0,z,angle,()=>{
    const n=Math.max(1,Math.round(w/1.25))
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      m.box(u,.029,0,.526,.049,.483,black)
      m.post(u,.037,0,h-.063,.056,ink,8)
      m.box(u,h-.069,0,.41,.068,.36,black)
    }
    m.box(0,h-.031,0,w,.062,d,brown,WOOD)
    m.box(0,h-.011,0,w+.011,.034,d+.01,c,style==='rani'?MARBLE:BOARD)
    for(const s of [-1,1])r.row(()=>{
      for(let j=0;j<seats/2;j++){
        const u=w*((j+.5)/(seats/2)-.5),v=s*(high?.641:.588)
        const a=s>0?pi:0
        const seated=(who&(1<<(j*2+(s===1?1:0))))>0
        if(benchSide!==s&&benchSide!==2)m.frame(u,0,v,a+(seated?0:(r.rnd()-.5)*.223),()=>bistroChair(m,style,high))
        const p=local(x,z,angle,u,v),lift=high?.224:0
        if(seated)r.patron('dining',...p,a+angle,lift)
        else r.seat(...p,a+angle,lift)
        if(!seated)table(r,u+(s>0?.081:-.081),h+.006,s*.183,a+pi,.26,.316)
        if(style!=='williams'&&style!=='teashop')setting(r,u,s*.193,a,h+.005,style,seated)
        else if(seated){
          const start=m.indices.length
          cup(m,u,h+.009,s*.199,white)
          display(r,start,'table',style==='teashop'?'straw-1':'coffee-1',u,h+.006,s*.199,a+pi)
          m.box(u+.143,h+.008,s*.136,.08,.011,.145,black)
          m.box(u+.143,h+.016,s*.136,.073,.006,.138,0x587587)
        }
      }
    },undefined,{radius:tableReach(d)})
    if(style==='rani'||style==='seoul'||style==='pho'){
      water(m,w/2-.105,h+.006,-.024)
      water(m,w/2-.223,h+.006,.012,false)
      if(style!=='rani'){
        m.box(-w/2+.093,h+.066,0,.149,.133,.088,0x975222)
        m.box(-w/2+.093,h+.151,0,.113,.071,.027,white)
        m.post(-w/2+.228,h+.005,0,.126,.033,0x531710)
        m.post(-w/2+.228,h+.132,0,.044,.03,0xad1919,7,.018)
      }
    }else if(!high) {
      m.box(0,h+.061,0,.174,.12,.094,0x3c3934)
      m.box(0,h+.123,0,.162,.044,.05,white)
    }
  })
  r.block(x,z,w+.049,high&&style==='williams'?1.95:high?1.645:1.564,angle,h+.13,false)
  finishGroup()
}
export function banquette(r:Room,x:number,z:number,w:number,a:number,back:number,seat:number,wood=0x4d2d20) {
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.211,-.039,w,.422,.665,wood,WOOD)
    m.box(0,.475,.033,w,.132,.643,seat,UPHOLSTERY)
    m.box(0,.652,-.296,w,1.304,.131,wood,WOOD)
    m.box(0,.845,-.194,w-.064,.574,.143,back,UPHOLSTERY)
    m.box(0,1.303,-.313,w+.055,.041,.247,wood)
    for(let j=0;j<Math.floor(w/1.123);j++)m.box(-w/2+j*1.123+.031,.843,-.118,.01,.565,.009,tint(back,.6))
  })
  r.block(x,z,w,.705,a,1.317)
}
function crystal(m:Batch,x:number,z:number,h:number){
  m.box(x,h-.149,z,1.314,.296,1.253,0x4c3c32,WOOD)
  m.box(x,h-.306,z,1.021,.029,.973,black)
  m.box(x,h-.333,z,.773,.03,.722,0xfff7df,LIGHT)
  for(let i=0;i<11;i++)for(const d of [-1,1]){
    for(const [u,v] of [[d*.373,(i-5)*.069],[(i-5)*.074,d*.363]]){
      m.post(x+u,h-.671,z+v,.338,.021,0xc6bdad,5,.019,STEEL)
      m.post(x+u,h-.589,z+v,.139,.022,0xffe6b2,5,.016,LIGHT)
      m.post(x+u,h-.705,z+v,.014,.032,ivory,5,.032,STEEL)
    }
  }
}
function carvedCurtain(m:Batch,x:number,z:number,w:number,h:number,a:number){
  m.frame(x,0,z,a,()=>{
    const n=Math.ceil(w/.113)
    for(let j=0;j<n;j++){
      const u=-w/2+w*j/n
      m.face(u+w/(2*n),h*.496,.032+.039*(j%2),w/n+.002,h*.967,0xb22226,36)
      m.post(u,.031,.056,.971*h,.03,0x721619,6,.046,UPHOLSTERY)
    }
    m.box(0,h-.232,.052,w+.041,.364,.162,0x8e171d,UPHOLSTERY)
    m.box(0,h-.369,.154,w+.041,.067,.046,0xefac44,STEEL)
  })
}
export function rani(r:Room){
  const m=r.m,h=3.051,back=-3.824
  const {left,right,w}=shell(r,h,back,0x8b7366,TILE,0xe1ceae,0xffead0,PANEL)
  m.face(right-.083,1.522,2.279,11.866,3.042,0xe6cdb4,37,-half)
  m.face(left+.085,1.533,1.259,10.172,3.061,0xc7b492,37,half)
  for(const side of [-1,1]){
    const u=(right-.137)*side
    const end=side<0?r.outer.at(-1)![1]:7.8
    m.box(u,.472,(end+back)/2,.089,.943,end-back,0x3b271f,BOARD)
    m.box(u,.922,(end+back)/2,.164,.069,end-back,brown,WOOD)
  }
  // Silk curtains turn the corner into the red wall at the dining-room window.
  const [a,c]=r.outer[0], [b,d]=r.outer.at(-1)!
  carvedCurtain(m,(a+b)/2+.115,(c+d)/2-.115,Math.hypot(a-b,c-d)-.177,h,pi-.785)
  carvedCurtain(m,left+.217,4.901,2.876,h,half)
  m.box(2.553,h/2,9.447,.625,h,.193,0x9f1c23,PLASTER)
  m.box(.072,h/2,9.459,.301,h,.196,0xa72423,PLASTER)
  for(const u of [.075,2.095])m.post(u,.042,9.38,h-.074,.13,0x87141b,13,.156,UPHOLSTERY)
  banquette(r,-2.442,3.81,5.872,half,0x8f2a24,0x85271f)
  for(let i=0;i<4;i++)dining(r,-1.784,1.661+i*1.57,half,'rani',4,[0,9,0,6][i],-1)
  for(let i=0;i<3;i++){
    const z=.762+i*1.997
    dining(r,1.829,z,0,'rani',4,[6,0,4][i])
    if(i!==2){
      m.box(1.781,.539,z+1.017,1.908,1.083,.12,brown,WOOD)
      m.box(1.786,.951,z+1.017,1.684,.414,.169,0x8c2e2b,UPHOLSTERY)
    }
  }
  dining(r,-.469,8.371,.02,'rani',2,0)
  m.box(-.189,.592,-.717,2.181,1.184,.681,0xb61c28,SLATS)
  m.box(-.189,1.191,-.72,2.213,.06,.722,0x423832,GRANITE)
  r.wall([-1.283,-.411],[1.278,-.411],.062,1.246,false)
  r.prop('register',.334,-.614,.072,1.221,.771)
  m.box(-2.027,h*.53,-.98,1.732,h,.154,0xf0e9da,PLASTER)
  r.wall([-2.944,-.943],[-1.196,-.943])
  m.box(2.133,.456,-1.418,1.468,.924,.779,brown,WOOD)
  m.box(2.137,.946,-1.42,1.526,.074,.828,0xd2ad85,MARBLE)
  r.block(2.138,-1.416,1.501,.812,0,.967)
  r.wall([.882,-.5],[2.922,-.5])
  m.box(1.954,.612,-.477,2.081,1.25,.091,brown,WOOD)
  m.box(1.946,.811,-.438,1.917,.479,.09,0x872524,UPHOLSTERY)
  m.box(-.581,1.761,-3.622,1.346,1.087,.212,0x272728)
  m.face(-.581,1.768,-3.499,1.263,1.005,0x727777,STEEL)
  for(let i=0;i<5;i++){
    const x=1.744+((i+.319)%4)*.207
    m.box(x,1.416,-3.586,.043,2.862,.394,brown)
    for(let j=0;j<5;j++)m.box(x,1.002+j*.421,-3.593,.338,.023,.391,mahogany)
  }
  m.box(.461,2.333,-2.764,1.374,.781,.19,0x1f1e1c)
  illustration(r,'Rani menu',.461,2.333,-2.661,1.335,.736)
  r.patron('counter',-.158,-1.432,.013)
  for(let i=0;i<3;i++){
    crystal(m,1.457,1.04+i*2.851,h)
    for(const s of [-1,1]){
      const z=1.04+i*(s<0?2.27:2.851)
      const x=(right-.191)*s
      m.box(x,2.393,z,.176,.196,.993,0xe0c09c,STEEL)
      for(let j=0;j<11;j++)m.box(x-.073*s,2.375,z+(j-5)*.076,.047,.214,.054,0xffe3a1,LIGHT)
    }
    for(const x of [-1.492,-.193])down(m,x,i*3.182+.104,h,.081)
  }
  vent(m,-.171,2.026,h);vent(m,-.111,6.461,h)
}
export function seoul(r:Room){
  const m=r.m,h=2.953,back=-2.962
  const {left,right,w,z,span}=shell(r,h,back,0x706457,TILE,0xe7cba3,0xe8e9de)
  for(const side of [-1,1]){
    m.box((right-.071)*side,.423,z,.144,.846,span,0x432316,BOARD)
    m.box((right-.125)*side,.878,z,.089,.072,span,0x281e16,WOOD)
    m.box((right-.094)*side,h-.066,z,.202,.131,span,0x211b1a,WOOD)
    m.box((right-1.573)*side,h-.081,z,.281,.16,span,0x171112,WOOD)
    for(let i=0;i<4;i++){
      dining(r,side*(right-1.035),.516+i*2.117,0,'seoul',4,(side===1?[0,6,6,0]:[0,0,9,2])[i])
      down(m,(right-.784)*side,.361+i*2.172,h,.101)
    }
    m.box(side*1.603,h-.104,8.049,2.976,.221,.221,0x281713,WOOD)
    m.box(side*1.591,h-.104,-.644,3.197,.236,.212,0x271513,WOOD)
  }
  const dishes=['Gamjatang','Bulgogi','Bibimbap','Kimbap','Korean pork','Tteokbokki']
  for(let i=0;i<6;i++){
    const z=7.412-.946*i
    m.box(left+.115,1.795,z,.043,1.202,.792,0xe4d3af)
    illustration(r,dishes[i],left+.144,1.795,z,.772,1.174,half)
  }
  for(const s of [-1,1]){
    const x=s*(right-.158)
    for(const z of (s<0?[1.996,8.121]:[1.459,7.66])){
      m.box(x,1.947,z,.207,.486,.316,0xfce5a8,LIGHT)
      for(const y of [1.712,2.178])m.box(x,y,z,.234,.031,.35,0x3d2216)
      for(const j of [-1,1])m.box(x-.077*s,1.947,z+j*.139,.062,.471,.033,0x391f19)
    }
  }
  m.box(left+.127,2.153,1.441,.211,.926,1.582,black)
  illustration(r,'Seoul screen',left+.242,2.156,1.445,1.53,.874,half)
  m.box(right-.094,1.774,3.391,.081,1.241,2.661,brown)
  illustration(r,'Seoul painting',right-.15,1.774,3.391,2.565,1.173,-half)
  for(const z of [2.108,5.412])vent(m,.028,z,h)
  for(const z of [1.11,3.741,6.936,8.676])down(m,-.252,z,h,.077)
  m.box(-1.022,.503,-1.371,4.196,1.004,.813,0x452915,BOARD)
  m.box(-1.021,1.012,-1.373,4.306,.078,.883,0x2e221d,GRANITE)
  r.prop('register',.353,-1.359,0,1.069)
  r.wall([left,-1.026],[right,-1.026],.058,1.105,false)
  m.box(-.697,1.673,back+.129,2.33,.995,.171,0x756b62,STEEL)
  m.box(-.71,1.761,back+.233,2.062,.724,.06,0x372720)
  for(let j=0;j<5;j++){
    for(let i=0;i<3;i++)m.post(-2.587+j*.197,1.061+i*.037,-1.256,.05,.077,0xe5e4d8,11,.089)
  }
  beverage(r,2.529,-2.324,0,1)
  r.patron('counter',-.247,-2.051,-.121)
  r.patron('browse',.241,-.238,pi)
}

export function pastryCase(r:Room,x:number,z:number,length:number,yaw=0,from=0,lights=0xfff4ca){
  const {m}=r,size=length,base=from+.977
  m.frame(x,0,z,yaw,()=>{
    m.box(0,from+.089,0,size,.179,.819,0x8e7867,STEEL)
    m.box(0,from+.523,0,size,.768,.856,0x4a3b32,BOARD)
    m.box(0,base-.059,0,size+.048,.12,.897,0xc2b49e,STEEL)
    for(const j of [-1,1]){
      m.box(j*size/2,base+.379,-.378,.043,.82,.051,silver,STEEL)
      m.box(j*size/2,base+.217,.406,.036,.452,.037,silver,STEEL)
    }
    for(let level=0;level<2;level++) {
      const y=base+level*.37
      m.box(0,y,-.021,size-.021,.035,.808,0xe4e3e1,STEEL)
      m.box(0,y+.016,.349,size-.05,.026,.041,lights,LIGHT)
      const n=Math.floor(size/.369)
      for(let i=0;i<n;i++){
        const u=size*((i+.5)/n-.5),v=level?.061:.162
        const type=(i*3+level)%5
        m.post(u,y+.04,v,.028,.147,0xebe9df,11,.154)
        if(type===0||type===2||type===3){
          const colour=[0x5f3319,0xffe5a4,0x723316,0xbc7831,0x73381b][type]
          for(let j=0;j<5;j++){
            const a=Math.sin(j*5)*.014
            m.post(u+a,y+.079+j*.019,v,.022,.125,j%2?type===2?0x502314:0xfedfa4:colour,14,.12)
          }
          for(let j=0;j<9;j++){
            const a=j*pi*2/9
            m.post(u+.089*Math.cos(a),y+.177,v+Math.sin(a)*.088,.03,.021,type===0?0xd05c35:ivory,6,.013)
          }
        }else for(let j=0;j<4;j++){
          const sx=u+Math.cos(j*half)*.079,sz=v+Math.sin(j*half)*.079
          m.post(sx,y+.061,sz,.056,.037,0x794120,8,.051)
          m.post(sx,y+.117,sz,.051,.06,type===1?0xe5a94b:0x4e2b1e,9,.03)
        }
        m.box(u-.068,y+.061,.369,.102,.061,.011,ivory)
        m.box(u-.068,y+.065,.378,.086,.009,.005,0x413422)
      }
    }
    m.box(0,base+.767,-.148,size+.021,.066,.529,0x888687,STEEL)
    m.box(0,base+.73,.046,size-.021,.026,.041,lights,LIGHT)
    for(let j=0;j<=10;j++){
      const p=(k:number)=>[base+.411+Math.sin(k*.1571)*.362,.108+Math.cos(k*.1571)*.304]
      const [y,z]=p(j),[v,u]=p(j+1)
      if(j<10){
        for(const d of [-1,1]){
          m.tube([d*size/2,y,z],[d*size/2,v,u],.021,.021,silver,6,STEEL)
        }
        r.glass.quad(m.world(-size/2,y,z),m.world(size/2,y,z),m.world(size/2,v,u),m.world(-size/2,v,u),0xbac7cb)
      }
    }
    r.glass.face(...m.world(0,base+.214,.411),size,.428,0xcedfde,0,yaw)
    for(const side of [-1,1])r.glass.face(...m.world(side*size/2,base+.346,-.053),.724,.692,0xbbd0db,0,yaw+side*half)
  })
  r.block(x,z,size,.887,yaw,base+.781,false)
}
export function service(r:Room,x:number,z:number,w:number,a=0,finish=0x58453c,top=0xac9e89){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.092,0,w,.184,.707,silver,STEEL)
    m.box(0,.526,0,w,.742,.771,finish,BOARD)
    m.box(0,.935,0,w+.038,.091,.813,top,STONE)
    m.box(0,.87,.379,w-.032,.021,.025,0xffebb4,LIGHT)
    for(let j=0;j<Math.floor(w/.692);j++)m.box(-w/2+.05+j*.692,.529,.391,.009,.696,.013,0x362e29)
  })
  r.block(x,z,w,.787,a,.973,false)
}
function coffeeSign(r:Room,name:string,x:number,z:number,a:number,w:number,y:number,h=.799) {
  r.m.frame(x,y,z,a,()=>{
    r.m.box(0,0,0,w+.05,h+.059,.127,0x1d1c1c)
    illustration(r,name,0,0,.074,w,h)
  })
}
function rack(r:Room,x:number,z:number,count:number,h:number){
  const {m}=r
  m.box(x,h,z,count*.106+.18,.043,.258,0x605347,STEEL)
  for(let j=0;j<count;j++){
    const u=x+(j-(count-1)/2)*.106
    if(j%8!==7)m.post(u,h+.028,z,.084,.044,white,8,.039)
  }
}
export function williams(r:Room){
  const {m}=r,h=3.439,back=-5.755
  const {left,right,z,w,span}=shell(r,h,back,0xeac27f,38,0xf1e4cc,0xdbd2b9,PANEL)
  m.face(0,1.559,back+.091,w,3.113,0x857d6b,TILE)
  m.face(0,1.57,back+.115,w,.308,0xeee8d0,SUBWAY)
  for(const side of [-1,1]){
    const u=(right-.127)*side
    const end=side>0?1.23:front
    m.face(u,1.938,(back+end)/2,end-back,2.855,0xf8e9ce,37,-side*half)
    if(side>0)m.box(u,(h+2.27)*.5,(front+end)/2,.136,h-2.27,front-end,0xf3e8cb,PLASTER)
    m.box(u,.494,z,.146,.987,span,0x41372e,BOARD)
    m.box(u,.989,z,.224,.086,span,0x30281f,WOOD)
    for(let j=0;j<13;j++){
      const s=back+(j+.5)*span/13
      m.box(u-side*.101,.5,s,.064,.831,1.066,0x372d24)
      m.box(u-side*.135,.5,s,.033,.765,.99,0x433831,WOOD)
    }
    for(let j=0;j<3;j++){
      const s=.816+j*3.021
      if(s+.44>end)continue
      m.box(u-side*.059,1.951,s,.106,1.042,.873,0x292322)
      m.box(u-side*.116,1.951,s,.018,.974,.804,white)
      illustration(r,'Cafe print '+(j%2+1),u-side*.132,1.951,s,.613,.792,-side*half)
    }
  }
  // U-shaped order line. The curved bakery display extends into the room.
  m.box(.697,h-.34,-3.734,10.159,.674,4.223,0xefdfc7,PLASTER)
  m.box(.689,h-.635,-1.653,10.171,.081,.088,0x5b493c,WOOD)
  m.box(.604,.487,-5.261,10.971,.974,.771,0x756450,BOARD)
  m.box(.604,1.02,-5.256,11.07,.096,.886,silver,STEEL)
  m.box(-.122,1.542,back+.22,2.169,.934,.089,0x20201f)
  m.box(-.139,1.579,back+.298,2.044,.859,.07,0x626160,STEEL)
  r.prop('espresso',-2.884,-5.033,0,1.059)
  r.prop('espresso',-3.811,-5.021,0,1.059)
  for(let i=0;i<2;i++)rack(r,-3.428,-5.389,21,1.661+i*.225)
  for(let i=0;i<2;i++)rack(r,2.661,-5.389,18,1.65+i*.22)
  tap(m,1.41,1.042,-5.408)
  for(let j=0;j<4;j++)coffeeSign(r,'Williams board '+(j+1),-3.003+j*2.29,-4.281,0,2.246,2.414,.936)
  for(let j=0;j<6;j++)down(m,-3.772+j*1.744,-3.53,h-.676,.064)
  service(r,-4.18,-2.068,2.362,0,0x453b35)
  for(let j=0;j<2;j++)for(let i=0;i<9;i++)m.post(-4.478+j*.267,.99+i*.013,-2.142,.019,.118,ivory,16,.124)
  pastryCase(r,-1.435,-2.171,2.932)
  service(r,1.471,-2.246,2.817,0,0x4a4038)
  service(r,-4.953,-3.86,2.865,half,0x4a4038)
  r.prop('register',.686,-2.166,-.018,1.001)
  r.prop('register',2.393,-2.141,.064,.994)
  pastryCase(r,3.982,-2.428,2.032)
  r.wall([left,-2.121],[right,-2.121],.097,1.3,false)
  for(let j=0;j<3;j++){
    const x=5.608+j*.201
    for(let i=0;i<4;i++)m.post(x,1.08+i*.018,-5.119,.022,.083,white,11,.093)
  }
  service(r,5.943,-1.218,2.92,-half,0x433123)
  for(let j=0;j<4;j++){
    const z=-1.514+j*.327
    m.post(5.86,.991,z,.342,.121,silver,13,.118,STEEL)
    m.post(5.86,1.336,z,.042,.123,black,12,.094)
    m.box(5.734,1.104,z,.115,.03,.043,black)
    m.box(5.711,1.087,z,.046,.062,.039,black)
  }
  r.prop('bin',5.983,.66)
  r.patron('counter',.911,-3.135,.128);r.patron('counter',-3.167,-3.171,.37)
  r.patron('browse',1.431,-1.096,pi-.22)
  r.patron('browse',-3.779,-.917,pi-.13)
  // The shared timber table is directly opposite the pastry counter.
  dining(r,.491,4.36,half,'williams',14,0)
  for(let j=0;j<2;j++){
    const z=3.179+j*2.43
    for(const v of [-.644,.644])m.post(.491,h-.93,z+v,.951,.014,silver,6,.014,STEEL)
    m.box(.491,h-.92,z,.46,.331,2.164,0xffdf9f,LIGHT)
    for(const s of [-1,1]){
      m.box(.491,h-.933+.172*s,z,.477,.032,2.183,0x514337,STEEL)
      for(const v of [-1,1])m.box(.491+.221*s,h-.92,z+1.058*v,.026,.347,.029,0x5b5043,STEEL)
      for(let i=-19;i<=19;i++)m.box(.491+.235*s,h-.928,z+i*.055,.018,.304,.009,0xdccaac)
    }
  }
  for(const s of [-1,1]){
    const x=s*5.246
    for(let j=0;j<(s>0?4:3);j++){
      const z=1.437+j*2.072
      dining(r,x,z,0,'williams',4,(s===1?[4,0,3,0]:[1,0,8])[j],2)
      for(const q of [-1,1])banquette(r,x,z+q*.67,1.767,q===1?pi:0,0x734526,0x40271f)
    }
    for(let j=0;j<4;j++){
      const v=1.254+j*2.477
      down(m,s*5.445,v,h,.104)
      down(m,s*2.907,v,h,.083)
    }
  }
  dining(r,-1.704,8.231,.031,'williams',2,1)
  dining(r,1.534,8.209,-.043,'williams',2,0)
  dining(r,3.081,7.81,-.119,'williams',2,2)
  r.plant(6.216,8.967,true,1.32)
  r.plant(-6.122,8.931,true,1.27)
  vent(m,2.642,5.919,h);vent(m,-2.161,2.003,h)
  for(const x of [-2.494,2.802])down(m,x,-.353,h)
}
