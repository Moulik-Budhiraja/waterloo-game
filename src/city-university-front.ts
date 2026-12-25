import {patioSeat} from './things/restaurant-seating/groups.ts'
import {courtUnits,courtPoint,courtYaw,courtGlass,pizzaNova,brown,bingsu,campusShop,burger,ye,kabob,gols,mizu,asakusa,ipho,printShop} from './city-court-plan.ts'
import {BOARD,BRICK,LIGHT,PANEL,STEEL,STONE,type Batch} from './mesh.ts'
import {arch} from './city-university-roof.ts'
import {strips,type Plan,type Layout,type Edge} from './layout.ts'
import {local} from './geo.ts'
import type {Activity} from './actions.ts'
import type {Physics} from './physics.ts'
import type {Signs} from './graphics.ts'
import {market,marketUnits,marketYaw,marketPoint,diner,pub,momoya,machi,arcade,chicken} from './city-university-plan.ts'
import type {Tenant} from './shops-plan.ts'

const trim=0xe0d7c4,white=0xfff3dc,brick=0xbe956d,base=0x877361,ink=0x282629
const claret=0x8d2124,moss=0x154634

// Stand the canopy on the same posts that constrain movement. The corner
// piers straddle a real opening. They cannot be a single solid collider.
export function marketPosts(id:number,plan:Plan,m?:Batch,phys?:Physics,site?:Activity){
  if(courtUnits.has(id))return westPosts(id,m,phys)
  const post=(u:number,v:number,w=.367,d=w,a=0,h=13.186,draw=true)=>{
    const [x,z]=marketPoint(u,v)
    if(m&&draw){
      const bottom=8.561
      m.box(x,(bottom+h)/2,z,w,h-bottom,d,brick,BRICK,a+marketYaw)
      m.box(x,h-.382,z,w+.026,.06,d+.02,trim,STONE,a+marketYaw)
    }
    if(phys)phys.outdoor.box(x,z,w,d,a+marketYaw,8.561,h-8.561,true)
  }
  if(id===chicken)patio(plan,m,phys,site)
  if(id===market){
    for(const x of [-14.067,-5.324,6.283,12.794])post(x,-15.266)
    for(const z of [-21.662,-28.79,-35.821])post(-14.185,z)
    for(const z of [-6.954,-11.967])post(16.058,z)
    post(25.809,6.561)
    for(const s of [-1,1]){
      const p=local(18.531,4.595,-Math.PI/4,s*1.528,-.333)
      post(...p,.803,.661,-Math.PI/4,15.89,false)
    }
  }else if(id===arcade){
    post(29.385,20.167,.391,.394,0,12.779)
    post(29.385,7.618,.401,.396,0,12.779)
    for(const x of [35.421,41.298,48.591,54.689,61.474,69.469,78.036,85.79]){
      post(x,20.071,.342,.361,0,12.773)
    }
    // The arches project beyond the chicken restaurant's recessed
    // frontage. Both open entirely onto the sheltered walk.
    for(const x of [55.058,58.133,61.193])post(x,19.802,.503,.326,0,12.777,false)
  }
}

function storefront(m:Batch,windows:Batch,e:Edge,t:Tenant,h:number,solid=false){
  const w=e.length,start=-w*.5
  const frame=t.id===burger||t.id===bingsu||t.id===brown?ink:t.id===market?trim:t.id===arcade?ink:t.id===chicken?moss:claret
  const size=t.id===diner||t.id===pub?1.289:1.558
  const band=t.id===diner?.41:t.id===pub?.24:t.id===market?.53:t.id===ipho?.59:t.id===bingsu?.16:.481
  const doorway=!!e.door
  const pier=doorway&&t.id===burger?.729:t.id===ipho?1.187:.382
  const farPier=t.id===ipho?.728:t.id===bingsu?.592:.373
  if(solid){
    m.face(0,h*.5,0,w,h,brick,BRICK)
    return
  }
  m.box(0,(h+2.417)*.5,-.046,w,h-2.417,.157,brick,BRICK)
  m.box(0,2.441,.022,w,.111,.127,frame,STEEL)
  const wall=(u:number,x:number)=>{
    const width=x-u
    if(width<.016)return
    m.box(start+(u+x)/2,1.2,-.029,width,2.453,.162,brick,BRICK)
  }
  for(const [a,b] of strips(e)){
    const left=a===0?Math.min(b,pier):a,right=b===w?Math.max(left,w-farPier):b
    wall(a,left);wall(right,b)
    if(right-left<.016)continue
    const n=Math.max(1,Math.round((right-left)/size)),x=start+(right+left)/2
    m.box(x,(band-.18)/2,.008,right-left,band+.18,.174,brick,BRICK)
    m.box(x,band,.052,right-left+.016,.066,.209,base,STONE)
    m.box(x,band+.047,.048,right-left,.051,.091,frame,STEEL)
    for(let j=0;j<=n;j++)m.box(start+left+(right-left)*j/n,(band+2.42)/2,.057,.058,2.42-band,.107,frame,STEEL)
    windows.face(x,(band+2.413)/2,.031,right-left,2.423-band,0x8d9b9f)
    if(t.id===market){
      m.box(x,1.023,.081,right-left,.167,.021,0x9ec236)
      for(const s of [-1,1])m.box(x+s*(right-left)*.36,1.025,.094,.261,.053,.015,white)
    }
  }
}

function soffit(m:Batch,w:number,h:number,d:number,col:number){
  m.box(0,h-.411,d*.5,w,.146,d+.022,trim,PANEL)
  m.box(0,h-.352,d,w,.697,.159,col,STEEL)
  for(const y of [h-.711,h-.012])m.box(0,y,d,w,.052,.201,trim,STEEL)
  const count=Math.round(w/1.694)
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    m.box(x,h-.483,d*.44,.163,.034,.163,0xffe5b7,LIGHT)
    if(j)m.box(x-w*.5/count,h-.474,d*.47,.009,.019,d*.934,0xad9d84,STEEL)
  }
}

function marquee(m:Batch,signs:Signs,e:Edge,t:Tenant,i:number){
  const w=e.length,western=t.id===market||t.id===diner||t.id===pub||t.id===momoya
  const westernSide=i!==0&&t.id===diner
  const h=t.id===market?3.514:western?3.373:t.id===machi?3.126:t.id===arcade?3.377:3.565
  const d=t.id===market?(i===1?2.604:i===3?2.164:1.903):westernSide?2.361:t.id===machi?2.187:western?2.962:2.601
  const title=(name:string,x:number,width:number,bg=t.back,fg=t.ink,style='shop',height=.554)=>{
    signs.sign(m,name,x,h-.343,d+.091,width,height,0,bg,fg,style)
  }
  soffit(m,w,h,d,t.back)
  if(t.id===market){
    if(i===1){
      title('WATERLOO CENTRAL SUPERMARKET & FOOD COURT',0,10.57,t.back,white,'plain',.477)
      for(const s of [-1,1])title('大百汇超级市场',s*7.835,4.291,t.back,white,'plain',.471)
    }else if(i===3)title('大百汇超级市场',0,6.693,t.back,white,'plain')
    else title(t.sign,0,4.737)
  }else if(t.id===diner){
    if(westernSide){
      for(let j=0;j<3;j++)m.box(0,h-.163-j*.174,d+.092,w,.061,.019,claret)
      title('Mel’s Diner',2.777,3.756)
    }else title('Mel’s Diner',0,w-.457)
  }else if(t.id===chicken){
    if(i===0)title('bb.q VILLAGE',.015,5.204)
    else{
      title('KOREAN FRIED CHICKEN',-7.348,6.916,t.back,t.ink,'plain',.391)
      title(t.sign,2.223,4.375)
      title('bb.q',9.348,2.419)
    }
  }else if(t.id===pub){
    title(t.sign,-1.632,4.207)
    title('Korean Fusion',3.035,3.698,t.back,t.ink,'plain',.467)
  }else if(t.id===machi)title(t.sign,2.541,3.952)
  else title(t.sign,0,Math.min(w-.425,5.756))
}

export function universityFront(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  const t=marketUnits.get(l.b.id)
  if(!t||!l.b.entries)return false
  const i=l.edges.indexOf(e),h=l.b.h,w=e.length
  const side=courtGlass(t.id,i)||t.id===diner&&i===3||t.id===market&&(i===1||i===3)||t.id===chicken&&i===2
  const shown=!!e.door||side
  storefront(m,windows,e,t,h,!shown)
  if(courtUnits.has(t.id)){
    if(shown)westFront(m,signs,e,t,i,l.b.base)
    return true
  }
  if(shown&&!(t.id===market&&i===2)&&!(t.id===chicken&&i===2))marquee(m,signs,e,t,i)
  if(t.id===chicken&&i===0){
    for(const s of [-1,1])arch(m,1.51*s,-.149,1.952,3.021,3.034,.311,1.238,1.663)
  }
  if(t.id===diner&&i===3)signs.sign(m,'Mel’s Diner',-4.936,1.392,.116,1.822,.513,0,0xfdf1db,claret,'shop')
  if(t.id===pub&&i===0)signs.sign(m,'OPEN',-3.659,1.731,.077,.781,.302,0,ink,0xfc6986)
  if(t.id===machi&&i===0){
    signs.sign(m,'machi machi',-4.916,1.492,.074,.966,1.209,0,white,ink,'shop')
    signs.sign(m,'OPEN',w*.246,1.411,.087,.714,.278,0,ink,0xff7149)
  }
  return true
}

function patio(plan:Plan,m?:Batch,phys?:Physics,site?:Activity){
  const floor=(u:number,v:number)=>plan.terrain.at(...marketPoint(u,v))
  const edge=(u:number,v:number,s:number,t:number)=>{
    const a=marketPoint(u,v),b=marketPoint(s,t),w=Math.hypot(u-s,v-t),yaw=Math.atan2(v-t,s-u)+marketYaw
    const h=floor(u,v),k=floor(s,t)
    phys?.outdoor.line(a,b,.046,Math.min(h,k)-.065,Math.max(h,k)+1.04,true)
    if(!m)return
    const steps=Math.max(2,Math.round(w/.142))
    for(let i=0;i<=steps;i++){
      const radius=i===0||i===steps?.049:.022
      const [x,z]=marketPoint(u+(s-u)*i/steps,v+(t-v)*i/steps)
      m.box(x,h+(k-h)*i/steps+.483,z,radius,.998,radius,ink,STEEL,yaw)
    }
    for(const y of [.171,.929,1.021]){
      m.tube([a[0],h+y,a[1]],[b[0],k+y,b[1]],.027,.027,ink,6,STEEL)
    }
  }
  edge(62.623,19.094,62.623,23.597)
  edge(62.623,23.597,80.021,23.597)
  edge(80.021,23.597,80.021,19.081)
  for(const u of [64.279,69.451,71.818,74.179,76.543,78.82]){
    const v=22.147,y=floor(u,v)
    const [x,z]=marketPoint(u,v)
    phys?.outdoor.box(x,z,1.658,1.379,marketYaw,y-.13,1.102,false)
    m?.frame(x,y,z,marketYaw,()=>{
      for(const s of [-1,1]){
        m.box(0,.247,s*.492,.142,.532,.136,ink,STEEL)
        m.box(0,.122,s*.492,1.43,.103,.09,ink,STEEL)
      }
      for(let i=-2;i<=2;i++)m.box(.163*i,.764,0,.151,.066,1.411,0xa6875e,BOARD)
      for(const s of [-1,1])for(let i=-1;i<=1;i++)m.box(.62*s+.132*i,.421,0,.128,.068,1.394,0xaa805d,BOARD)
      for(const s of [-1,1])for(const i of [-1,1])m.box(s*.659,.23,
        i*.505,.072,.431,.074,ink,STEEL)
    })
    for(const s of [-1,1])for(const dir of [-1,1]){
      const p=marketPoint(u+.621*s,v+dir*.329)
      if(site)patioSeat(site,'chicken',x,z,marketYaw,site.seat(p[0],y,p[1],marketYaw-s*Math.PI*.5))
    }
  }
  if(!m)return
  for(let j=0;j<11;j++){
    const u=63.144+1.57*j,v=24.223,[x,z]=marketPoint(u,v),y=floor(u,v)
    m.post(x,y-.091,z,.464,.44,j%2?0x69733e:0x555d33,7,.381)
    m.post(x,y+.281,z,.267,.39,j%2?0x87934d:0x748039,7,.137)
  }
}

function westFront(m:Batch,signs:Signs,e:Edge,t:Tenant,i:number,level:number){
  const {id,back,ink:fg}=t,w=e.length
  if(id===pizzaNova&&i===0)return
  const h=(id===pizzaNova||id===ye?13.936:id===burger?13.847:13.963)-level
  const d=id===pizzaNova?(i===4?2.123:2.382):id===ye?(i===2?1.323:2.123)
    :id===burger?(i===0?2.669:i===1?1.578:1.396):id===campusShop?1.396
    :id===kabob||id===mizu||id===gols&&i===3||id===ipho&&i===3?2.449
    :id===asakusa||id===ipho||id===printShop||id===gols?1.459:2.422
  const title=(name:string,x:number,width:number,bg=back,colour=fg,style='shop',height=.546)=>{
    signs.sign(m,name,x,h-.346,d+.09,width,height,0,bg,colour,style)
  }
  const rear=id===ipho&&i===3
  const colour=rear?0xd92019:back
  soffit(m,w,h,d,colour)
  if(id===pizzaNova){
    title(t.sign,0,4.301)
    title('SINCE 1963',-3.657,1.807,back,white,'plain',.296)
    title('310-33-00',3.883,2.168,back,white,'plain',.35)
    signs.sign(m,'OPEN',0,2.078,.113,.927,.263,0,ink,0xff756a)
  }else if(id===burger){
    const x=i===1?-6.514:i===2?-2.03:0
    const width=4.842
    title(t.sign,x,width,back,white,'shop',.604)
    for(const s of [-1,1]){
      const b=x+s*width*.5,u=(b+s*w*.5)/2
      const span=Math.abs(b-s*w*.5)
      if(span>.083)title(' ',u,span,back,white,'plain',.604)
    }
    if(i===1){
      m.box(-5.352,1.214,.131,1.176,2.429,.079,brick,BRICK)
      signs.sign(m,'150',-5.388,1.719,.189,.412,.198,0,trim,ink)
    }
  }
  else if(id===gols){
    title(t.sign,.134,5.873)
    title('蘭州',-3.197,.799,back,white,'plain',.462)
  }else if(rear)title('蘭州',.017,1.447,colour,white,'plain',.483)
  else if(id===ipho){
    title(t.sign,-1.037,1.332)
    title('VIETNAMESE CUISINE',.558,1.761,back,fg,'plain',.184)
  }else if(id===mizu){
    title('遇见美食',-1.551,3.764,back,white,'plain',.466)
    title(t.sign,2.054,2.518)
  }else if(id===asakusa){
    title(t.sign,2.682,2.174)
    title('浅 草',-2.422,1.892,back,fg,'plain',.424)
    title('Ramen • Donburi',.421,1.218,back,fg,'plain',.203)
    m.box(.521,1.192,.124,.816,2.426,.083,brick,BRICK)
    m.box(4.325,1.193,.124,.81,2.431,.082,brick,BRICK)
  }else if(id===ye){
    title(t.sign,-.969,3.181)
    title('小叶家',1.652,1.611,back,fg,'plain',.394)
  }else if(id===printShop){
    title(t.sign,-1.475,4.659)
    title('SHIPPING • PRINTING',2.844,3.269,back,white,'plain',.284)
    signs.sign(m,'PRINT • PACK • SHIP',1.887,1.303,.108,2.598,.291,0,white,back)
  }else if(id===bingsu){
    m.box(-.046,h-.352,d+.052,4.757,1.154,.173,base,STEEL)
    signs.sign(m,t.sign,-.046,h-.352,d+.149,4.693,1.094,0,back,fg,'shop')
    signs.sign(m,'OPEN',-.539,1.761,.134,.774,.312,0,ink,0xf94b46)
    m.box(-.515,1.314,.126,.533,.364,.019,ink)
    for(let j=0;j<6;j++)m.box(-.515,1.456-.054*j,.137,.397,.016,.016,0xe0574c,LIGHT)
  }else title(t.sign,0,Math.min(w-.362,id===kabob?3.428:5.812))
}

function westPosts(id:number,m?:Batch,phys?:Physics){
  const post=(u:number,v:number,a=0,w=.384,d=w,draw=true)=>{
    const [x,z]=courtPoint(u,v),yaw=a+courtYaw
    const ground=9.927,top=13.674
    if(m&&draw){
      m.box(x,(top+ground)/2,z,w,top-ground,d,brick,BRICK,yaw)
      for(let j=0;j<3;j++)m.box(x,13.074+.087*j,z,w+.035*(j+1),.088,d+.035*(j+1),brick,BRICK,yaw)
    }
    phys?.outdoor.box(x,z,w,d,yaw,ground,top-ground,true)
  }
  if(id===gols){
    for(const z of [-34.141,-24.586,-17.103,-10.582])post(-73.392,z)
    for(const z of [-34.042,-24.676,-17.003,-10.522,-.781])post(-49.004,z)
  }
  if(id===brown){
    for(const x of [-71.349,-65.788,-55.378,-50.029,-45.421,-36.942,-26.103])post(x,21.747)
    for(const z of [.817,7.321,17.914])post(-26.124,z)
    for(const x of [-35.673,-42.797])post(x,.736)
    for(const z of [-5.624,1.662,6.544,13.518])post(-85.916,z)
    for(const x of [-79.218,-73.333])post(x,-5.647)
    for(const s of [-1,1]){
      post(...local(-83.369,19.191,-Math.PI/4,s*1.7,1.808),-Math.PI/4,.667,.458,false)
      post(...local(-83.369,19.191,-Math.PI/4,s*1.909,.751),-Math.PI/4,.251,2.552,false)
    }
    if(!m)return
    const corner=(u:number,v:number,w:number,d:number,s:number,y:number,c:number)=>{
      const [x,z]=courtPoint(u,v)
      m.frame(x,y,z,courtYaw,()=>{
        m.box(0,-.411,0,w,.146,d,trim,PANEL)
        m.box(0,-.356,s*(d-.077)/2,w,.702,.164,c,STEEL)
        m.box(u<-70?(.077-w)/2:(w-.077)/2,-.356,0,.164,.702,d,c,STEEL)
      })
    }
    corner(-85.162,-5.342,2.139,1.327,-1,13.936,0x302b26)
    corner(-26.421,21.041,1.592,2.672,1,13.847,0xd61e24)
    corner(-26.421,1.015,1.592,1.406,-1,13.847,0xd61e24)
  }
}
