import {GLASS,PANEL,SLATS,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {DARK_BAY,GLAZED_BAY,OFFICE_BAY} from './city-windows.ts'
import {balconies,type Wall} from './city-facades.ts'
import {ALBERT_203,ALBERT_222,ALBERT_228,ALBERT_239,UNIVERSITY_131,albertLobbies} from './city-albert-plan.ts'
import type {StoreFloor,StoreRow} from './city-data.ts'
import type {Layout,Plan} from './layout.ts'
import type {Graphics} from './graphics.ts'
import type {Physics} from './physics.ts'
import {local} from './geo.ts'
import {addressPlate} from './city-entries.ts'

const light=0xe4dfd4,rail=0xa7a9a6,slate=0x303539,ochre=0x9c5932
const silver=0xc5c8c8,blue=0x627c90,red=0xb52c35,orange=0xc54c2c

// Flat rectangular sections with actual side faces on the inclined
// members. In the distant batch only the coloured elevation is needed.
function diagonal(m:Batch,x:number,y:number,u:number,v:number,z:number,d:number,b:number,col:number,solid=true){
  const t=b*.5/Math.hypot(u-x,v-y),dx=(y-v)*t,dy=(u-x)*t
  const a:V[]=[[x-dx,y-dy,z],[u-dx,v-dy,z],[u+dx,v+dy,z],[x+dx,y+dy,z]]
  m.quad(a[0],a[1],a[2],a[3],col,PANEL)
  if(!solid)return
  const back=a.map(([x,y])=>[x,y,z-d] as V)
  m.quad(back[3],back[2],back[1],back[0],col,PANEL)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    m.quad(back[i],back[j],a[j],a[i],col,PANEL)
  }
}

// The bases and towers do not share bay counts. E.g. at 222 the
// recessed upper footprint has two extra corners on the parking side.
export function albertElevation(f:Wall,i:number,store:StoreFloor){
  const {m,id,w,levels,detail,main,hi}=f
  const lo=main?store.h:f.lo,n=levels-Number(main),h=hi-lo
  const x=(u:number)=>w*(u-.5)
  const field=(a:number,b:number,rows:number,col:number,pitch:number,kind=GLAZED_BAY,bottom=lo,top=hi)=>{
    const width=w*(b-a),height=top-bottom
    if(width<.01||height<.01)return
    const bays=Math.max(1,Math.round(width/pitch))
    m.face(x((a+b)/2),(bottom+top)*.5,0,width,height,col,kind,0,[0,0,bays,rows],.854,.986)
  }
  const flange=(u:number,y:number,width:number,height:number,depth:number,col:number)=>{
    if(width<.01||height<.01)return
    if(!detail)m.face(u,y,depth,width,height,col)
    else m.box(u,y,depth*.477,width,height,depth*1.046,col,PANEL)
  }
  const belt=(y:number,height:number,d:number,c:number)=>flange(0,y,w+.012,height,d,c)
  const rib=(u:number,d:number,width:number,c:number,from=lo,to=hi)=>flange(x(u),(from+to)/2,width,to-from,d,c)
  const band=(step:number,col:number)=>{
    if(!detail)return
    for(let j=1;j<n;j++)belt(lo+h*j/n,step,.102,col)
  }
  const inset=(a:number,b:number,depth:number,c:number,start=0,stop=n)=>{
    balconies(f,x((a+b)/2),w*(b-a),lo+h*start/n,h*(stop-start)/n,stop-start,c,depth)
  }
  // Non-retail returns extend down to the terrain. Shop and lobby
  // edges instead meet their own glazing at a common soffit.
  if(main&&!store.rows.some(r=>i===r.from||r.from<r.to&&i>r.from&&i<r.to||r.from>r.to&&(i>r.from||i<r.to))){
    m.face(0,(lo-5.09)*.5,0,w,lo+5.09,id===ALBERT_222?0x453a37:0xb9b6ae,STONE)
    if(w>=5.21){
      const q=Math.round(w/3.21)
      for(let j=0;j<q;j++)m.face(x((j+.5)/q),1.937,.022,w/q*.783,2.142,j%3?0x435966:slate,j%3?GLASS:SLATS)
    }
  }
  if(id===UNIVERSITY_131){
    const end=i===5||i<4||i===7,west=i===4
    const podium=lo+h*4/n
    field(0,1,n,0x8796a0,end?1.863:2.167)
    if(w>6.22&&end){
      const a=i===5?.28:.043,b=i===5?.933:.814
      inset(a,b,1.41,0xbebdb5,0,4)
      inset(a,b,1.461,light,4,n)
      rib(a,.18,.319,light,podium)
      rib(b,.18,.319,light,podium)
    }
    if(!end){
      const edge=west?.526:.474
      const u=west?0:edge,v=west?edge:1
      flange(x((u+v)/2),podium,w*(v-u),.857,.419,orange)
      rib(edge,.244,.93,orange,lo,podium)
      rib(west?.975:.025,.413,1.349,orange,podium,hi+.492)
      if(detail)for(let j=0;j<16;j++)rib((j+.5)/16,.115,.088,silver)
      inset(west?.511:.04,west?.95:.489,1.182,light,1,n)
      inset(west?.035:.615,west?.31:.94,1.222,light,4,n)
    }
    if(i<4||i===7){
      belt(podium,.856,.459,orange)
      if(i===3||i===7)rib(i===3?.929:.077,.443,.882,orange,lo,podium)
    }
    belt(lo+.259,.875,.372,orange)
    belt(hi-.167,.354,.341,light)
    return
  }
  if(id===ALBERT_203){
    if(main){
      const returnSide=i===3||i===7
      field(0,1,n,i===4?0x805a4e:0x92918b,i===4?1.473:2.058)
      if(returnSide){
        inset(.081,.919,1.36,rail,1)
        for(const u of [.043,.505,.957])rib(u,1.452,.527,0x9a958c)
        if(i===3){
          // The red portal wraps an open terrace under the tower.
          for(const u of [.022,.978])rib(u,1.614,1.003,red)
          belt(hi-.387,.817,1.621,red)
        }
      }else if(i===4){
        for(const u of [.049,.951])rib(u,.322,.548,0x72554b)
      }else if(w>11)inset(.167,.83,1.051,rail)
      belt(lo+.153,1.015,.673,red)
      if(i!==3)belt(hi-.376,.772,.423,i===4?0x745747:red)
      if(detail&&w>3)m.face(0,hi+.664,.024,w-.1,1.026,0x73858a,GLASS)
      if(w>2.5)belt(hi+1.195,.063,.089,rail)
    }else{
      const side=i===0||i===2
      if(side){
        field(0,1,n,0x868985,2.66,DARK_BAY)
        inset(.052,.945,1.337,light)
        rib(.044,1.443,1.365,i===2?red:light)
        rib(.955,1.443,1.365,i===2?red:light)
        belt(hi-.353,.972,1.498,i===2?red:light)
      }else{
        field(0,.331,n,0x839ab0,1.757)
        field(.331,.637,n,0x9fa6a8,2.507,DARK_BAY)
        field(.637,1,n,0x839ab0,1.757)
        inset(.334,.633,1.122,silver)
        if(detail)for(let j=0;j<=12;j++)if(j<=4||j>=8)rib(j/12,.126,.102,light)
        for(const u of [.328,.641])rib(u,.224,.271,light)
        rib(i===3?.969:.031,.326,1.001,red)
        belt(hi-.118,.263,.329,light)
        band(.103,light)
      }
    }
    return
  }
  if(id===ALBERT_222){
    if(main){
      field(0,1,n,0x364349,1.746,DARK_BAY)
      if(w>8){
        const count=Math.floor(w/1.366)
        for(let j=0;j<=count;j++)rib(j/count,.346,.148,slate)
        rib(.052,.349,.776,ochre)
      }
      belt(lo+.039,.63,.481,0x4a3024)
      belt(hi-.121,.344,.413,light)
    }else{
      field(0,1,n,0x56666d,1.872,DARK_BAY)
      if(w>7&&i===0){
        for(let k=0;k<5;k++){
          const left=k/5+.013,right=left+.174
          inset(left,right,1.371,light,k%3)
          rib(left,.182,.288,light)
        }
      }else if(w>8){
        const bays=Math.max(2,Math.round(w/1.994))
        for(let j=0;j<=bays;j++)rib(j/bays,.133,.104,slate)
        if(i===5)inset(.115,.897,.827,slate)
      }
      belt(hi+.077,.566,1.194,light)
      if(w>6)rib(.018,.451,.647,light)
      band(.129,slate)
    }
    return
  }
  if(id===ALBERT_228){
    if(main){
      field(0,1,n,0x858580,2.667)
      if(i===0){
        inset(.445,.96,1.268,rail)
        for(const u of [.031,.398,.979])rib(u,.371,.833,0x989994)
      }
      if(i===1)for(const u of [.079,.87])rib(u,.307,.942,light)
      belt(lo+.119,.692,.399,slate)
      belt(hi-.159,.329,.456,0xcacac3)
    }else{
      const west=i===0,end=i===1||i===3,rust=0xbd4733
      const start=end&&i===1?0:west?.781:.312
      field(0,1,n,0xd3d5d0,1.866,OFFICE_BAY)
      if(start<.421)for(let j=0;j<n;j++){
        const w1=.467*w
        flange(x(.747),lo+(j+.223)*h/n,w1,.706,.127,light)
      }
      if(west||end){
        const from=west?.094:.58,to=west?.903:.976,count=west?8:3
        for(let k=0;k<=count;k++)rib(from+(to-from)*k/count,.331,.493,rust,lo,hi-1.561)
        for(let j=0;j<n;j++)flange(x((from+to)/2),lo+(j+.166)*h/n,w*(to-from)+.286,.908,.287,rust)
        for(let j=0;j<count;j++){
          const a=from+(to-from)*j/count,b=from+(to-from)*(j+1)/count
          for(const u of [a,b])diagonal(m,x((a+b)/2),hi-1.835,x(u),hi+.251,.446,.363,.429,rust,detail!==0)
        }
      }
      if(i===1)inset(.057,.528,1.237,light,n-1)
      belt(hi-.087,.162,.182,light)
      if(west)for(const u of [.036,.965])rib(u,.219,.354,light)
    }
    return
  }
  // 239 Albert. Two separate red-ended towers rise above one shared
  // balcony deck with the double-height vehicle entrance in the middle.
  if(id===ALBERT_239){
    if(main){
      field(0,1,n,0x919aa0,2.179)
      if(w>7.85)inset(.046,.954,i===11?1.414:1.027,rail)
      if(w>14)for(const u of [.065,.929])rib(u,.272,.326,light)
      belt(lo+.213,.987,.484,ochre)
      belt(hi-.427,.893,1.464,ochre)
    }else{
      field(0,1,n,0x949faa,1.827)
      const s=i===0||i===3
      for(const u of s?[.063,.178,.329,.65,.863,.939]:[.041,.236,.389,.588,.773,.957])rib(u,.132,.133,light)
      if(i===0||i===2){
        rib(i===0?.159:.818,.147,w*.183,red)
        rib(i===0?.841:.149,.194,w*.076,0x484f57)
      }else if(w>14)rib(.133,.287,w*.068,red)
      if(detail)band(.066,silver)
      belt(hi-.281,.487,.229,s?red:light)
    }
  }
}

// Reuse the exact positions on the ground plan, the render pass and
// the collision pass. The courtyard at 131 remains open between columns.
function undercroft(l:Layout,floor:StoreFloor,m?:Batch,phys?:Physics,plan=phys?.plan){
  const [,lobby,west]=floor.rows,base=l.b.base,soffit=base+floor.h
  for(const u of [-15.923,-8.048,-.119,7.791,15.752]){
    const [x,z]=local(west.x,west.z,west.yaw,u,3.24)
    const y=(plan?.terrain.at(x,z)??base)-.271
    m?.post(x,y,z,soffit-y,.324,0xc6bcb2,13,.324,STONE)
    phys?.outdoor.circle(x,z,.335,y,soffit-y)
    if(m)m.box(x,soffit-.123,z,1.343,.264,1.234,0xafa99f,STONE,west.yaw)
  }
  const [x,z]=local(lobby.x,lobby.z,lobby.yaw,-3.262,2.717)
  const y=(plan?.terrain.at(x,z)??base)
  phys?.outdoor.circle(x,z,.721,y-.061,2.573)
  m?.frame(x,y,z,lobby.yaw-.141,()=>{
    diagonal(m,-.721,-.091,.132,2.591,.096,.193,.184,0x9fa4a5)
    diagonal(m,.383,-.072,-.434,2.218,.184,.173,.195,silver)
    diagonal(m,-1.072,.811,1.168,1.765,.031,.213,.211,0x858988)
    diagonal(m,-.817,.476,.764,2.157,.268,.166,.152,silver)
    m.box(.022,.131,.089,.171,.452,.243,0x7a7d7b,STEEL)
  })
  for(const u of [1.958,3.197]){
    const [x,z]=local(lobby.x,lobby.z,lobby.yaw,u,1.964)
    const y=(plan?.terrain.at(x,z)??base)-.111
    phys?.outdoor.box(x,z,.183,.833,lobby.yaw,y,.996)
    if(m)m.frame(x,y,z,lobby.yaw,()=>{
      for(const a of [-.318,.318])m.post(0,0,a,.749,.032,silver,9,.032,STEEL)
      for(let j=0;j<7;j++){
        const end=(i:number):V=>[0,.749+.224*Math.sin(Math.PI*i/7),.318*Math.cos(Math.PI*i/7)]
        m.tube(end(j),end(j+1),.032,.032,silver,7,STEEL,false)
      }
    })
  }
}
export function depotColumns(phys:Physics){
  const l=phys.plan.layouts.find(l=>l.b.id===UNIVERSITY_131)
  const floor=l?.b.city?.stores
  if(l&&floor)undercroft(l,floor,undefined,phys)
}
function doorway(m:Batch,row:StoreRow,l:Layout,detail:number,u:number,plan?:Plan,gfx?:Graphics){
  if(!detail)return
  const y=plan?plan.terrain.at(...local(row.x,row.z,row.yaw,u,.194))-l.b.base:0
  const tone=l.b.id===ALBERT_222?slate:silver
  m.frame(u,y,0,0,()=>{
    m.box(0,1.342,.106,2.719,2.682,.143,tone,STEEL)
    for(const s of [-1,1]){
      m.face(s*.619,1.172,.188,1.161,2.112,0x344b59,GLASS)
      m.box(s*.147,1.041,.289,.038,.691,.051,silver,STEEL)
      for(const h of [.697,1.371])m.box(s*.147,h,.241,.039,.045,.107,slate)
      m.box(s*.642,1.043,.213,1.237,.089,.054,tone,STEEL)
    }
    m.box(1.516,1.339,.091,.214,.401,.165,slate)
    if(detail===2&&gfx){
      const number=l.b.city?.number
      if(number)addressPlate(m,gfx,number,true)
      else if(l.b.id===ALBERT_239)gfx.poster.sign(m,'239',0,2.517,.211,1.016,.316,0,tone,slate)
    }
  })
}
export function albertLevel(m:Batch,l:Layout,floor:StoreFloor,detail:number,plan?:Plan,gfx?:Graphics){
  const {id,p,base}=l.b,h=floor.h
  const [entry,offset]=albertLobbies.get(id)!
  const colour=id===UNIVERSITY_131?orange:id===ALBERT_203?red:id===ALBERT_239?ochre:slate
  const trim=id===ALBERT_222||id===ALBERT_239?slate:silver
  if(id===UNIVERSITY_131){
    if(detail)undercroft(l,floor,m,undefined,plan)
    m.slab(p,base+h,0x89867e,STONE,[],true)
  }
  for(const row of floor.rows)m.frame(row.x,base,row.z,row.yaw,()=>{
    const {from,w,inset}=row
    const under=id===UNIVERSITY_131&&from===4
    for(const [a,b] of row.gaps){
      const span=b-a,u=(a+b)*.5
      m.face(u,(h-4.1)*.5,0,span,h+4.1,under?0x777370:0x6f7476,STONE)
      if(span<.49)continue
      if(under){
        if(detail)for(let i=0;i<7;i++){
          const t=u+((i+.5)/7-.5)*span
          m.box(t,(h-3.47)*.5,.057,.127,h+3.47,.163,0xbbb4a9,STONE)
          if(i>4)m.face(t-1.179,1.753,.052,1.833,1.268,slate,SLATS)
        }
        continue
      }
      const low=id===ALBERT_239&&from===9?-1.456:-.529
      m.face(u,(h+low)*.5-.168,.029,span-.069,h-low-.336,0x3d5867,GLASS)
      if(!detail)continue
      const count=Math.max(1,Math.round(span/1.453))
      for(let j=0;j<=count;j++)m.box(a+span*j/count,(h+low)*.5,.031,.078,h-low,.12,trim,STEEL)
      for(const v of [2.191,2.608,h-.446])m.box(u,v,.031,span,.081,.119,trim,STEEL)
      if(id===ALBERT_203&&from===7){
        for(let k=1;k<=3;k++)m.box(a+span*k/4,(h-.761)*.5,.008,.491,h+.761,.419,0xa19b92,STONE)
      }
    }
    if(from===entry)doorway(m,row,l,detail,offset,plan,gfx)
    if(inset>0){
      m.box(0,h-.069,inset*.5,w,.139,inset+.023,light,STONE)
      for(const s of [-1,1])m.face(s*w*.5,(h-4.13)*.5,inset*.5,inset,h+4.13,0xc2beb8,STONE,-s*Math.PI/2)
    }
    if(!under){
      m.box(0,h-.228,.114,w+.028,.447,.362,colour,PANEL)
      if(detail&&from===entry&&gfx&&id!==UNIVERSITY_131){
        const label=id===ALBERT_203?'203 ALBERT':id===ALBERT_239?'239 ALBERT':id===ALBERT_228?'228':'222'
        gfx.poster.sign(m,label,offset,h-.211,.307,label.length>3?2.643:1.097,.363,0,colour,0xf2f1e9)
      }
    }
  })
}
