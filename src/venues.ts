import {serveHere} from './service.ts'
import {frontFinish} from './buildings.ts'
import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,MARKET,PAINT,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint} from './mesh.ts'
import {clamp,local,type Pt} from './geo.ts'
import {Room} from './room.ts'
import {amber,cup,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
const tea=/café|tea|cafe|fresh|coffee|bingsu|alley|machi|browsers|c&d|tim hortons|starbucks|jugo|tuck shop/i
const clinical=/dental|walk.in|vision|health services|optometry|switchboard|apartments|dealer/i
const shop=/pharmasave|convenience|vapour|supplements|cannabis|supermarket|food mart|university shops|marketplace|flock stop/i
const menus:[RegExp,string[]][]=[
  [/potato/i,['Baked potato','Poutine','Garlic fries','Steak wrap','Greek salad','Falafel']],
  [/lazeez|shawar|kabob|grill/i,['Shawarma','On the rocks','On the sticks','Falafel','Chicken wrap','Hummus']],
  [/pizza/i,['Margherita','Pepperoni','Garlic dip','Garden veggie','Deluxe','Wings']],
  [/burrito|quesada/i,['Burritos','Tacos','Guacamole','Burrito bowls','Quesadillas','Nachos']],
  [/chettinad|tandoori|kismet|masala|chaska|aunty/i,['Masala dosa','Biryani','Idli','Samosa','Chana masala','Butter chicken']],
  [/phở|ipho/i,['Phở tái','Phở gà','Bún bò Huế','Chả giò','Bánh mì','Cơm tấm']],
  [/seoul|sowon|nuri|onnuri|donkatsu/i,['Bibimbap','Bulgogi','Kimbap','Kimchi jjigae','Japchae','Galbi']],
  [/noodle|bun|hot pot|shinwa|wok|teriyaki|village|home garden|braised|chongqin/i,['Dumplings','Beef noodles','Fried rice','Spring rolls','Tofu','Bok choy']],
  [/diner|harvey|burger|molly|bomber|graduate/i,['Cheeseburger','Poutine','Chicken club','Onion rings','House salad','Milkshakes']],
  [/subway|marketplace/i,['Steak & cheese','Veggie','Turkey','Footlong','Toasted wrap','Cookies']],
  [/tea|machi|alley|bingsu|meet fresh/i,['Milk tea','Brown sugar','Matcha','Mango slush','Fruit tea','Taro']],
  [tea,['Espresso','Cappuccino','Flat white','Cold brew','Tea latte','Pastries']]
]
export function foodColor(name:string) {
  const index=Math.abs(Array.from(name).reduce((h,c)=>((h<<5)-h+c.charCodeAt(0))|0,0))%6
  return /starbucks|subway|evergreen|ev3rgreen/i.test(name)?0x096346:/tim hortons|pizza|masala|tuck/i.test(name)?0xae262a:/brubakers|f[lo]+ck|warriors/i.test(name)?0x24262b:[0x883539,0x19806a,0x2d3d46,0x224f62,0xb45225,0x8e5a30][index]
}
function isLight(c:number){return ((c>>16)*.21+((c>>8)&255)*.72+(c&255)*.07)>154}
function sauces(m:Batch,x:number,y:number,z:number){
  for(let j=0;j<3;j++){
    const c=[0xb52320,0x762d18,0xeab736][j]
    m.post(x+j*.083,y,z,.142,.039,c,7,.032)
    m.post(x+j*.083,y+.142,z,.048,.024,ivory,7,.009)
  }
  m.box(x+.344,y+.056,z,.153,.112,.078,0x757776,STEEL)
  m.box(x+.344,y+.132,z,.126,.059,.019,ivory)
}
export function kiosk(r:Room,name:string,x:number,z:number,a:number,width:number,depth=2.53,color=foodColor(name),original=false,employee=false){
  const {m}=r
  const coffee=tea.test(name),fg=isLight(color)?0x242321:0xfff7dc
  const counter=coffee?0xaf7344:color
  const dishes=(menus.find(([p])=>p.test(name))?.[1]||['Rice bowls','Chicken','Soup','Fries','Sandwiches','Salads'])
  const w=width,back=-depth/2,front=depth/2-.392
  if(!r.l.b.shop)serveHere(r,name,...local(x,z,a,-.349*w,front),a,.42)
  const top=Math.min(r.h-.17,3.51)
  const labelH=clamp(.142*width,.32,.63)
  const shape=coffee?'coffee':/lazeez|pizza|hortons/i.test(name)?'grill':'shop'
  r.block(x,z,w,depth,a,Math.max(1.14,original?1.32:1.17),false)
  r.block(...local(x,z,a,0,back+.11),w,.203,a,top,true)
  r.reserve(x,z,w+.12,depth+.18,a)
  m.frame(x,0,z,a,()=>{
    m.box(0,top/2,back+.06,w,top,.12,coffee?0x805334:0xe3d3b6,coffee?WOOD:TILE)
    m.box(0,top/2,back+.156,w-.22,top-.14,.06,coffee?0x6a4731:0xe9dcc6,coffee?BRICK:TILE)
    m.box(0,.463,back+.388,w-.15,.93,.465,0x7d8080,STEEL)
    m.box(0,.972,back+.401,w-.12,.077,.532,0xb5b2a9,STEEL)
    m.box(0,.376,front,w,.742,.673,counter,coffee?WOOD:PLASTER)
    m.box(0,.841,front,w,.253,.726,coffee?mahogany:tint(color,.88),coffee?WOOD:SLATS)
    m.box(0,.077,front,w,.154,.74,0x242524)
    m.box(0,.996,front,w+.042,.092,.779,coffee?0xc79356:0xe4ddce,coffee?WOOD:STONE)
    m.box(0,.941,front+.355,w,.021,.05,0xffc984,LIGHT)
    if(coffee)for(let ix=-w/2+.05;ix<w/2;ix+=.149)m.box(ix,.526,front+.353,.036,.694,.057,oak,WOOD)
    const num=Math.min(3,Math.floor(w/1.44))||1
    const mw=(w-.39)/num
    for(let j=0;j<num;j++){
      const mx=(j+.5-num/2)*mw
      m.box(mx,2.17,back+.264,mw-.035,.799,.135,ink)
      for(let k=0;k<2;k++){
        const options=[0,1,2].map(u=>dishes[(u+j*3+k*3)%dishes.length]).join('|')
        r.label(options,mx,2.35-k*.362,back+.34,mw-.13,.318,0,k?0x263137:0x242021,ivory,'menu')
      }
      m.box(mx,2.643,back+.276,mw-.003,.062,.237,silver)
    }
    if(original){
      m.box(0,top-labelH*.52,back+.224,w-.05,labelH+.05,.267,color)
      r.label(name,0,top-labelH*.52,back+.371,w-.15,labelH,0,color,fg,shape)
    }else{
      m.box(0,top-labelH*.5,front-.11,w+.051,labelH+.1,.553,color)
      r.label(name,0,top-labelH*.5,front+.183,w-.08,labelH,0,color,fg,shape)
      for(const side of [-1,1]){
        m.box(side*(w*.5-.064),top/2,back+.197,.121,top,.388,mahogany,WOOD)
        m.box(side*(w*.5-.064),(top+r.h)*.5,front-.18,.032,r.h-top,.044,ink)
      }
    }
    if(coffee){
      const span=Math.floor((w-1.44)/.24)
      for(let j=0;j<span;j++){
        const u=.62-w/2+j*.229
        m.post(u,1.015,back+.37,.356,.087,[0x925335,0xd6b688,0x332b26,0xc5ac87][j%4],8)
        m.post(u,1.37,back+.37,.067,.097,ink,8)
        m.box(u,1.165,back+.461,.12,.124,.011,ivory)
      }
    }else{
      const count=Math.max(2,Math.floor(w/.761))
      for(let i=0;i<count;i++){
        const u=(w-.48)*((i+.5)/count-.5)
        m.box(u,1.273,back+.41,(w-.56)/count-.08,.534,.406,0x797f7e,STEEL)
        m.box(u,1.275,back+.617,(w-.56)/count-.13,.273,.033,0x201d1d,GLASS)
        m.box(u,1.448,back+.647,(w-.56)/count-.146,.035,.056,silver,STEEL)
      }
    }
    if(w>3){
      const len=w*.423
      m.box(.091*w,1.13,front,len,.167,.457,silver,STEEL)
      for(let i=0;i<6;i++){
        const u=.091*w+len*((i+.5)/6-.5)
        m.box(u,1.214,front,len/6-.02,.046,.36,[0x7c9f42,0xc45e39,0xe2bd58,0xd6d39d,0x788e47,0x9b4d2a][i],PLASTER)
      }
      for(const i of [-1,1])m.box(.091*w+len*.5*i,1.343,front,.035,.662,.35,silver)
      m.box(.091*w,1.682,front,len+.034,.054,.407,ink)
      m.box(.091*w,1.645,front,len-.034,.019,.39,0xffefa8,LIGHT)
      r.glass.face(...m.world(.091*w,1.404,front+.211),len,.52,0xd5f6f6,0,a)
      sauces(m,-w*.25,1.042,front)
    }
    m.box(-w*.5+.152,1.336,front-.093,.157,.584,.293,ink)
    for(let j=0;j<3;j++)cup(m,w*.41,1.042+.093*j,front)
  })
  r.prop('register',...local(x,z,a,-.349*w,front-.105),a,1.039)
  if(coffee)r.prop('espresso',...local(x,z,a,w*.294,back+.431),a,1.011)
  if(employee)r.patron('counter',...local(x,z,a,-w*.251,-.057),a)
}
function booth(r:Room,x:number,z:number,a:number,c:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.202,0,.721,.397,1.79,mahogany,WOOD)
    m.box(.01,.46,0,.75,.153,1.768,c,UPHOLSTERY)
    m.box(-.31,.76,0,.166,.822,1.817,mahogany,WOOD)
    for(let j=0;j<6;j++)m.box(-.189,.802,-.74+j*.294,.159,.676,.28,c,UPHOLSTERY)
    m.box(-.309,1.198,0,.222,.061,1.836,oak,WOOD)
    m.box(.867,.727,0,.745,.066,1.42,oak,WOOD)
    m.post(.893,0,0,.726,.066,ink,8)
    m.box(.9,.025,0,.432,.041,.694,ink)
    sauces(m,.719,.761,-.408)
    cup(m,.901,.765,.45)
    m.post(.879,.766,-.088,.036,.137,ivory,12,.168)
    m.post(.879,.802,-.088,.008,.143,0xbf773d,12)
    for(let j=0;j<6;j++)m.post(.866+Math.cos(j)*.077,.805,-.088+Math.sin(j)*.077,.029,.036,j%2?0x8ca545:0xe6b871,6)
  })
  for(const j of [-1,1])r.prop('chair-wood',...local(x,z,a,1.369,j*.359),a-half)
  if((Math.round(x*4+z*7)+r.l.b.id)%5===1)r.patron('dining',...local(x,z,a,.116,.287),a+half)
  r.block(...local(x,z,a,.622,0),1.957,1.75,a,1.111,false)
}
function displayCase(r:Room,x:number,z:number,a:number,c:number){
  r.m.frame(x,0,z,a,()=>{
    const m=r.m
    m.box(0,1.07,0,1.29,2.149,.444,0x383337)
    m.box(0,1.207,.234,1.16,1.752,.036,ivory)
    m.face(0,1.225,.256,1.035,1.646,ivory,MARKET)
    for(let j=0;j<5;j++)m.box(0,.477+j*.32,.253,1.17,.044,.126,c)
    m.box(0,2.129,0,1.33,.111,.51,c)
  })
  r.block(x,z,1.33,.52,a,2.203)
}
function mural(r:Room,x:number,z:number,a:number,c:number,style:number){
  r.m.frame(x,0,z,a,()=>{
    const m=r.m,w=1.46
    m.box(0,1.94,0,w,1.51,.078,mahogany,WOOD)
    m.face(0,1.94,.043,1.394,1.436,ivory)
    m.face(0,1.94,.052,1.259,1.294,style===0?ink:c,PLASTER)
    m.tube([-.176,2.106,.058],[-.176,2.106,.067],.283,.283,style===0?amber:0xfcd99d,32)
    for(let i=0;i<4;i++){
      const b=-.61+i*.301
      m.tri([b-.03,1.311,.085+i*.004],[.594,1.311,.085+i*.004],[b+.198,1.74+r.rnd()*.46,.079+i*.004],tint(0x194944,.6+i*.3))
    }
    m.box(0,2.752,.06,.663,.042,.223,ink)
    m.box(0,2.727,.062,.575,.015,.178,0xffe8ba,LIGHT)
  })
}
export function shopFloor(r:Room) {
  const {m,l,h}=r,name=l.b.shop!,{back,fg}=frontFinish(l.b)
  const coffee=tea.test(name),market=shop.test(name),service=clinical.test(name)
  const pub=/molly|diner|phở|soul|sowon|shinwa/i.test(name)
  const [w,d]=l.size
  const left=-.5*w,right=.5*w,front=.5*d
  let centre=0,counterZ=-d/2+1.88
  let cw=Math.min(8.29,w*.739)
  // Keep the longest service run that fits wholly inside this retail unit.
  const offset=[0,...Array.from({length:18},(_,i)=>(i%2?1:-1)*Math.ceil((i+1)/2)*.513)]
  search: for(;cw>=2.37;cw-=.307){
    for(let z=-d/2+1.795;z<d/2-3.581;z+=.276){
      for(const u of offset)if(r.fits(u,z,cw,2.744,0,.14,false)){
        centre=u;counterZ=z;break search
      }
    }
  }
  if(coffee||pub)m.slab(r.outer,.009,coffee?0xac7e5b:0x945e41,BOARD)
  if(!market&&!service){
    kiosk(r,name,centre,counterZ,0,cw,2.68,back,true,true)
    const wall=Math.min(11,w-.091)
    if(r.fits(centre,counterZ-1.363,wall,.069,0,0,false))r.divider(centre,counterZ-1.363,wall,0,pub?mahogany:back)
    const side=centre+.5*cw+.722
    if(r.fits(side,counterZ+.6,1.151,.85,0,.03))r.bench('drinks',side,counterZ+.64)
    if(cw>3.7&&r.fits(centre,counterZ+2.306,cw,1.8,0,.03,false))r.carpet(centre,counterZ+2.307,cw,1.759,0x393833)
    for(const j of [-1,1]){
      const u=centre+j*cw*.315
      r.lamp(u,counterZ+1.284,0xffe1a6,.182,2.586)
    }
    const mix=[teal,mahogany,red,0x39454a,0x57634e,0x433447,0xa66338]
    const cushion=pub?0x792b25:coffee?teal:mix[l.b.id%mix.length]
    const row=coffee||l.b.id%4===0||w<6.46
    for(const j of [-1,1]){
      const side=j<0?0:pi
      const edge=j<0?left:right
      const wx=edge-j*.587
      for(let z=front-2.187,k=0;z>counterZ+2.751;z-=2.51,k++){
        const x=wx-j*.66
        if(r.fits(x,z,1.988,2.029,0,.11)){
          if(!row||k%2===0&&w>6.8)booth(r,wx,z,side,cushion)
          else{
            r.prop('table',x,z)
            for(const dir of [-1,1])r.prop(coffee?'chair-wood':'chair-black',x,z+dir*.587,dir===1?pi:0)
            cup(m,x,.756,z+.166)
            r.block(x,z,.921,1.62,0,.92,false)
          }
          r.prop(coffee?'bell':'lampshade',x,z,0,h-1.18,.994)
          r.reserve(x,z,1.922,1.82)
        }
        if(r.inside(edge-j*.186,z,.042)&&k%2===0)mural(r,edge-j*.172,z,j<0?half:-half,back,k%3)
      }
    }
    if(w>10.45){
      for(let x=left+3.71;x<right-1.5;x+=3.88)for(let z=front-3.1;z>counterZ+2.64;z-=3.77){
        if(!r.fits(x,z,2.43,2.44,0,.541))continue
        r.prop('round',x,z)
        for(const j of [0,1,2,3])r.prop('chair-wood',...local(x,z,j*half,0,-.687),j*half)
        r.block(x,z,1.593,1.586,0,.86,false)
        r.lamp(x,z,0xffde99,.29,h-.819)
        cup(m,x+.171,.783,z+.146);r.reserve(x,z,2.3,2.3)
      }
    }
    if(/phở/i.test(name)){
      for(let i=-2;i<4;i++)for(const z of [-5,2,8]){
        const x=i*4.58
        if(!r.inside(x,z,.76))continue
        m.post(x,2.412,z,h-2.39,.013,ink,5)
        m.post(x,2.371,z,.084,.177,ink,10)
        m.post(x,2.439,z,.231,.232,0xff7d42,14,.315,LIGHT)
        m.post(x,2.665,z,.233,.315,0xfe6635,14,.217,LIGHT)
        m.post(x,2.871,z,.09,.183,ink,12)
      }
    }
  }else{
    const z=counterZ,wid=Math.min(cw,4.75)
    m.frame(centre,0,z,0,()=>{
      m.box(0,.514,.697,wid,1.026,.743,back,SLATS)
      m.box(0,1.06,.697,wid+.048,.079,.796,ivory,STONE)
      m.box(0,1.55,-.979,cw,3.10,.22,service?0x9f7346:ivory,service?WOOD:PLASTER)
      m.box(0,2.09,-.787,cw*.864,.776,.185,back)
      r.label(name,0,2.09,-.669,cw*.841,.739,0,back,fg,'plain')
    })
    r.prop('register',centre,z+.723,0,1.099)
    r.patron('counter',centre-.197,z-.056,0)
    r.block(centre,z,wid,2.18,0,1.09,false)
    r.reserve(centre,z,wid,2.94)
    if(service){
      for(const j of [-1,1])for(let v=front-2.23;v>z+2.94;v-=2.14){
        const x=j*(right-.691)
        if(!r.fits(x,v,1.66,.871,half,.053))continue
        r.bench(j>0?'sofa-grey':'sofa-blue',x,v,-j*half)
        mural(r,x+j*.514,v,-j*half,teal,1)
      }
      r.carpet(0,.05,Math.min(3.17,w*.45),Math.min(3.12,d*.4),0x434952)
    }else{
      for(let x=left+.548;x<right;x+=2.28){
        for(let v=z+3.91;v<front-2.14;v+=3.56){
          if(!r.fits(x,v,.822,2.61,0,.129))continue
          r.shelf(x,v,2,half,'market')
          r.reserve(x,v,.84,2.45)
        }
      }
      for(let v=counterZ+3;v<front-1.61;v+=1.44){
        const x=right-.433
        if(r.fits(x,v,1.39,.57,half,.047))displayCase(r,x,v,-half,back)
      }
    }
  }
  for(const side of [-1,1]){
    const x=side*(right-.561),z=front-.634
    if(r.fits(x,z,.65,.61,0,.06))r.plant(x,z,true,.9)
  }
  const exit=r.entrances[0]
  r.carpet(exit[0],exit[1]-.832,1.9,1.463,0x393632)
}
