import {BRICK,GLASS,PANEL,SLATS,STEEL,STONE,type Batch,type Color} from './mesh.ts'
import {clamp} from './geo.ts'
import {BRICK_BAY,PRECAST_BAY,DARK_BAY,GLAZED_BAY,RIBBON_BAY,OFFICE_BAY,SMALL_BAY,PARKING_BAY} from './city-windows.ts'

export type Wall={
  m:Batch,style:string,id:number,wall:number,detail:number,w:number,lo:number,hi:number,
  levels:number,yaw:number,main:boolean,ground:boolean,seed:number,
  opening?:{left:number,right:number,top:number}
}
type Strip=[share:number,kind:number,paint:Color,bay?:number]
const ivory=0xd9d6ca,aluminum=0xb9bbba,charcoal=0x42454a,concrete=0xbcb5a5,glass=0x516674
const frameRed=0xb83332,spice=0xa45025

function panel(f:Wall,x:number,w:number,y:number,h:number,n:number,kind:number,paint:Color,bay=3.08){
  if(w<.01||h<=0)return
  const u=f.seed+Math.round(x*1.72),v=f.seed+Math.round(y/3)
  const count=Math.max(1,Math.round(w/bay))
  f.m.face(x,y+h*.5,0,w,h,paint,kind,0,kind>=BRICK_BAY?[u,v,u+count,v+n]:undefined,.84,.985)
}
function row(f:Wall,y:number,h:number,n:number,parts:Strip[]){
  let u=-f.w*.5
  for(const [share,kind,paint,bay] of parts){
    const w=share*f.w
    panel(f,u+w*.5,w,y,h,n,kind,paint,bay)
    u+=w
  }
}
function plain(f:Wall,y:number,h:number,n:number,kind:number,paint:Color,bay?:number){
  panel(f,0,f.w,y,h,n,kind,paint,bay)
}
function mirrored(f:Wall,y:number,h:number,n:number,end:Strip,centre:Strip){
  row(f,y,h,n,[end,centre,end])
}
function fascia(f:Wall,y:number,h:number,depth:number,paint:Color,kind=STONE){
  if(!f.detail){
    if(h>.35)f.m.face(0,y,depth*.9,f.w,h,paint)
    return
  }
  const q=f.opening
  if(q&&y-h*.5<q.top){
    const edge=f.w*.5+.019
    for(const [a,b] of [[-edge,q.left],[q.right,edge]])
      if(b>a)f.m.box((a+b)*.5,y,depth*.4,b-a,h,depth,paint,kind)
  }else f.m.box(0,y,depth*.4,f.w+.038,h,depth,paint,kind)
}
function fin(f:Wall,x:number,y:number,h:number,w:number,d:number,color:Color){
  const q=f.opening
  if(q&&x+w*.5>q.left&&x-w*.5<q.right&&y<q.top){
    h-=q.top-y
    y=q.top
  }
  if(f.detail&&h>.02)f.m.box(x,y+h*.5,d*.44,w,h,d,color,STONE)
}
function fins(f:Wall,y:number,h:number,bays:number,size:number,depth:number,col:Color,ends=true){
  if(!f.detail)return
  for(let i=ends?0:1;i<=(ends?bays:bays-1);i++){
    const u=(i/bays-.5)*(f.w-size)
    fin(f,u,y,h,size,depth,col)
  }
}

// A vertical stack of actual projecting balconies. Keep the side returns
// and recessed underside up close, and a much cheaper rail in the distance.
export function balconies(f:Wall,x:number,w:number,y:number,h:number,n:number,finish:number,depth=1.23){
  if(n<1||w<1.8||h/n<2.4)return
  const {m,detail}=f
  const rail=finish===charcoal?0x515f68:0x788995
  for(let i=0;i<n;i++){
    const v=y+h*i/n
    if(v<2.82)continue
    const q=f.opening
    if(q&&x+w*.5>q.left&&x-w*.5<q.right&&v-.091<q.top)continue
    if(detail<2){
      m.face(x,v+.47,depth-.07,w,1.09,rail,0,0,undefined,.54,.88)
      if(detail===1){
        m.face(x,v+.014,depth,w+.01,.186,finish)
        m.horizontal(x,v+.088,depth*.5,w,depth,0x777678)
        m.quad([x-w*.5,v-.08,0],[x+w*.5,v-.08,0],[x+w*.5,v-.08,depth],[x-w*.5,v-.08,depth],0x615f5b)
      }
      continue
    }
    m.box(x,v,depth*.483,w,.181,depth*1.034,finish,STONE)
    m.face(x,v+.587,depth-.087,w-.083,.822,rail,GLASS)
    m.box(x,v+1.108,depth-.068,w,.053,.059,finish,STEEL)
    m.box(x,v+.144,depth-.085,w,.065,.046,charcoal)
    const uprights=Math.ceil(w/1.63)
    for(let j=0;j<=uprights;j++){
      const u=x+(j/uprights-.5)*(w-.105)
      m.box(u,v+.589,depth-.082,.046,1.024,.046,charcoal)
      if(j===0||j===uprights){
        m.face(u,v+.587,depth*.462,depth-.088,.837,rail,GLASS,j===0?-Math.PI/2:Math.PI/2)
        m.box(u,v+1.108,depth*.46,.048,.057,depth-.082,finish,STEEL)
      }
    }
  }
}
function apartments(f:Wall,y:number,h:number,n:number){
  const {id,style,wall,w}=f
  const span=(share:number,bay=3.24,balcony=0,accent:Color=concrete)=>{
    mirrored(f,y,h,n,[share,PRECAST_BAY,wall,bay],[1-share*2,DARK_BAY,accent,bay*.8])
    if(balcony)balconies(f,0,w*balcony,y,h,n,concrete)
  }
  switch(style){
    case 'old':
      if(w>10){
        span(.215,3.47,.55,charcoal)
        if(id===43352674&&w>16){
          const bw=w*.174
          for(const s of [-1,1])balconies(f,s*(w*.5-bw*.52),bw,y,h,n,concrete)
        }
      }else plain(f,y,h,n,BRICK,wall)
      break
    case 'keats':
      if(w>4.7){
        plain(f,y,h,n,PRECAST_BAY,wall,2.67)
        if(w<16.4)balconies(f,0,w*.884,y,h,n,ivory,1.49)
        else spanEnds(f,y,h,n,.198,ivory)
      }else plain(f,y,h,n,STONE,wall)
      break
    case 'beechmount':
      if(w>9){
        plain(f,y,h,n,GLAZED_BAY,0x87939b,2.42)
        fins(f,y,h,Math.max(1,Math.round(w/10)),1.83,.59,wall)
        if(w<24)balconies(f,0,w*.773,y,h,n,0xac775c)
      }else plain(f,y,h,n,BRICK,wall)
      break
    case 'onyx':
    case 'cooperage':
    case 'hub':{
      const light=style==='cooperage'
      const line=style==='hub'?(id%2?0x8baf52:0xb66138):light?ivory:0x9ba3a5
      if(w>8){
        mirrored(f,y,h,n,[.22,GLAZED_BAY,line,2.28],[.56,DARK_BAY,wall,2.16])
        if(w<20)balconies(f,0,w*.56,y,h,n,light?ivory:charcoal)
        else spanEnds(f,y,h,n,.275,light?ivory:charcoal)
        fins(f,y,h,1,.43,.275,line)
      }else plain(f,y,h,n,GLAZED_BAY,wall,2.28)
      break
    }
    case 'suites':
      if(w>20){
        const upper=!f.main
        row(f,y,h,n,[[.27,PRECAST_BAY,wall,3.15],[.46,DARK_BAY,wall,2.85],[.27,PRECAST_BAY,upper?0x708297:wall,3.15]])
        balconies(f,0,w*.466,y,h,n,charcoal,1.47)
        for(const s of [-1,1])fin(f,s*w*.241,y,h,.883,.174,upper?ivory:frameRed)
        if(f.main)fascia(f,y+h-.457,.91,.211,frameRed,PANEL)
      }else{
        plain(f,y,h,n,PRECAST_BAY,wall,3.1)
        fins(f,y,h,1,.724,.181,f.main?frameRed:ivory)
      }
      break
    case 'albert':
      if(f.main){
        plain(f,y,h,n,GLAZED_BAY,0x8b8e91,2.61)
        if(w>15)balconies(f,0,w*.762,y,h,n,charcoal)
        fascia(f,y+h-.575,1.157,.42,spice,PANEL)
      }else{
        row(f,y,h,n,[[.247,GLAZED_BAY,frameRed,2.34],[.531,GLAZED_BAY,ivory,2.34],[.222,GLAZED_BAY,0x758798,2.34]])
        fins(f,y,h,Math.max(1,Math.round(w/2.34)),.118,.107,ivory)
        if(f.detail)for(let i=1;i<n;i++)fascia(f,y+i*h/n,.125,.115,aluminum)
      }
      break
    case 'corner':
      if(f.main){
        plain(f,y,h,n,GLAZED_BAY,0x827f79,2.53)
        if(w>12)balconies(f,0,w*.735,y,h,n,concrete)
        fascia(f,y+h-.45,.88,.39,frameRed,PANEL)
      }else{
        mirrored(f,y,h,n,[.197,GLAZED_BAY,0x8296a4,2.29],[.606,DARK_BAY,wall,2.45])
        if(w>14)balconies(f,0,w*.52,y,h,n,0xbfbab3,1.26)
        fin(f,-w*.389,y,h,1.18,.31,frameRed)
      }
      break
    case 'red':
    case 'yellow':
      if(w>10)mirrored(f,y,h,n,[.19,GLAZED_BAY,ivory,2.7],[.62,PRECAST_BAY,wall,2.78])
      else plain(f,y,h,n,GLAZED_BAY,wall,2.69)
      if(style==='yellow'&&w>15)spanEnds(f,y,h,n,.188,ivory)
      if(f.detail)fins(f,y,h,Math.max(1,Math.round(w/4.15)),.195,.245,ivory)
      break
    case 'myrez':
      if(w>14){
        row(f,y,h,n,[[.19,PRECAST_BAY,ivory],[.18,GLAZED_BAY,0x505765,2.24],[.12,PRECAST_BAY,wall],[.08,BRICK_BAY,0x984e3a],[.21,DARK_BAY,0x505765],[.22,PRECAST_BAY,ivory]])
        fins(f,y,h,1,.625,.273,ivory)
      }else plain(f,y,h,n,PRECAST_BAY,wall,3.1)
      break
    case 'sage':
    case 'sage6':
      if(w>11){
        mirrored(f,y,h,n,[.214,BRICK_BAY,wall,3.61],[.572,GLAZED_BAY,0xa1a4a0,2.32])
        if(style==='sage'){
          balconies(f,0,w*.567,y,h,n,ivory)
          fins(f,y,h,Math.ceil(w/7.6),.53,.36,wall)
          if(w>24)for(const s of [-1,1])fin(f,s*w*.119,y,Math.min(h,8.2),1.27,1.39,spice)
        }else{
          spanEnds(f,y,h,n,.308,0x90908a)
          for(const s of [-1,1])fin(f,s*w*.207,y,h,.94,.56,0x884841)
        }
      }else plain(f,y,h,n,BRICK_BAY,wall,2.81)
      break
    case 'lester':
      if(id===204014208&&w>28){
        mirrored(f,y,h,n,[.36,PRECAST_BAY,0xc49c87,3.74],[.28,DARK_BAY,0x90857a,3.1])
        balconies(f,0,w*.243,y,h,n,concrete)
        for(const s of [-1,1])fin(f,s*w*.414,y,h,.882,.169,ivory)
      }else if(w>18)mirrored(f,y,h,n,[.18,PRECAST_BAY,0xd3c8b9,3.39],[.64,SMALL_BAY,wall,3.27])
      else plain(f,y,h,n,SMALL_BAY,wall,3.92)
      break
    case 'fenwick':
      if(w>13){
        span(.245,3.35,0,0x5f676a)
        fins(f,y,h,Math.max(1,Math.round(w/10.7)),.338,.341,0xb0a99e)
      }else plain(f,y,h,n,SMALL_BAY,wall,3.28)
      break
    default:
      plain(f,y,h,n,style==='midrise'?PRECAST_BAY:BRICK_BAY,wall,w>12?3.48:3.17)
      if(style==='midrise'&&w>24)spanEnds(f,y,h,n,.143,concrete)
  }
}
function spanEnds(f:Wall,y:number,h:number,n:number,share:number,color:number){
  for(const sign of [-1,1])balconies(f,sign*f.w*(.492-share*.5),f.w*share,y,h,n,color)
}

function highrise(f:Wall,y:number,h:number,n:number){
  const {style,w,wall,yaw}=f
  const columbia=style==='society'
  const street=Math.sin(yaw-.498)<-.82
  if(f.main&&!columbia&&!street){
    plain(f,y,h,n,PARKING_BAY,0xa09d96,5.12)
    if(f.detail){
      for(let i=1;i<=n;i++)fascia(f,y+h*i/n-.067,.255,.284,0xbebcb3)
      fins(f,y,h,Math.max(1,Math.round(w/5.13)),.327,.307,0xc9c5b9)
    }
    return
  }
  const bays=Math.max(1,Math.round(w/(columbia?3.24:3.75)))
  const end=clamp((columbia?1.75:street?.99:2.62)/w,.022,.214)
  const paint=columbia?0xab9d8e:ivory
  mirrored(f,y,h,n,[end,columbia?BRICK:STONE,paint],[1-end*2,DARK_BAY,wall,(w*(1-end*2))/bays])
  if(f.detail){
    for(let j=0;j<=bays;j++){
      const x=(j/bays-.5)*(w*(1-end*2))
      const frame=j===0||j===bays
      const emphasis=frame||f.main&&j%4===0
      fin(f,x,y,h,emphasis?.462:columbia?.224:.18,emphasis?.388:.193,emphasis?paint:columbia?0x8a8178:0x727c84)
    }
    if(f.main&&street&&!columbia){
      const gap=Math.max(1,Math.floor(w/8.76))
      for(let i=1;i<gap;i++)fin(f,(i/gap-.5)*w,y,Math.min(h,7.8),1.029,.284,ivory)
    }
  }
  fascia(f,y+h-.164,.328,.332,paint)
}
function phillip(f:Wall,y:number,h:number,n:number){
  const {w,wall}=f
  const floor=h/n
  if(w<3.3){plain(f,y,h,n,PANEL,0xb8ac9d);return}
  // Wood-brown level two, a two-storey charcoal band, pale stacked
  // precast frames, then a recessed cool-grey cap on the four towers.
  const band=Math.min(n,3),cap=w>10?3:1
  plain(f,y,floor,1,OFFICE_BAY,spice,2.26)
  plain(f,y+floor,floor*(band-1),band-1,GLAZED_BAY,0x56595e,2.67)
  const start=y+band*floor,body=h-(band+cap)*floor
  if(w>9){
    row(f,start,body,n-band-cap,[
      [.272,PRECAST_BAY,0xbfb7aa,3.255],[.456,PRECAST_BAY,wall,2.46],[.272,PRECAST_BAY,0xb4ad9f,3.255]
    ])
    if(f.detail)for(const s of [-1,1])fin(f,s*w*.23,start,body,.336,.179,0xd8d2c3)
  }else plain(f,start,body,n-band-cap,SMALL_BAY,wall,3.65)
  plain(f,y+h-floor*cap,floor*cap,cap,PRECAST_BAY,0x989fa3,2.84)
  fascia(f,y+.095,.19,.294,spice,PANEL)
  fascia(f,y+floor-.072,.35,.296,spice,PANEL)
  fascia(f,start,.152,.274,0xc6bcae)
  fascia(f,y+h-.105,.224,.533,ivory)
}
function residence(f:Wall,y:number,h:number,n:number){
  const {w,style,wall}=f
  if(style==='uwp'){
    if(w>2.62){
      const margin=Math.min(.115,.682/w)
      mirrored(f,y,h,n,[margin,BRICK,wall],[1-2*margin,RIBBON_BAY,0x946843,1.441])
      fins(f,y,h,1,.337,.21,0xb29b7b)
      if(f.detail===2)for(let i=0;i<n;i++)fascia(f,y+(i+.349)*h/n,.077,.082,0x4a4540)
    }else plain(f,y,h,n,STONE,0xad9575)
  }else if(style==='king'){
    if(w<3.4)plain(f,y,h,n,BRICK,wall)
    else{
      plain(f,y,h,n,PRECAST_BAY,0xb4afa2,3.49)
      fins(f,y,h,Math.max(1,Math.round(w/6.4)),Math.min(1.31,w*.23),.59,wall)
    }
  }else if(style==='jerome'){
    if(w<6.2)plain(f,y,h,n,BRICK,wall)
    else{
      plain(f,y,h,n,RIBBON_BAY,wall,2.57)
      fins(f,y,h,Math.max(2,Math.round(w/4.8)),.467,.111,0x984b3b)
    }
  }else if(style==='minota'){
    if(w>6.32){
      plain(f,y,h,n,SMALL_BAY,wall,3.87)
      fins(f,y,h,Math.max(1,Math.round(w/7.3)),.687,.548,wall)
    }else plain(f,y,h,n,BRICK,wall)
  }else if(style==='link'||w<3.17){
    plain(f,y,h,n,w>2.11?GLAZED_BAY:BRICK,w>2.11?0x6e6f6a:wall,1.921)
  }else if(style==='court'||style==='campus'||style==='co-op'){
    plain(f,y,h,n,BRICK_BAY,wall,style==='court'?3.19:3.72)
    if(w>6.3)fins(f,y,h,Math.max(1,Math.round(w/6.4)),.318,.219,0x87503a)
  }else{
    if(w<4.29||w>8.53&&w<10.32&&f.seed%2===0)plain(f,y,h,n,BRICK,wall)
    else{
      plain(f,y,h,n,style==='rev'?RIBBON_BAY:BRICK_BAY,wall,2.71)
      if(w>8.72)fins(f,y,h,Math.max(1,Math.round(w/9.2)),.458,.313,0x926043)
    }
  }
}

// Long cladding elevation across the 419 Phillip car park. The
// calibrated visitor film picks out a concrete skirt, a single service
// opening and the exposed flue well to the west of the middle.
function phillipWarehouse(f:Wall){
  const {m,w,hi,detail}=f
  const h=2.047
  m.face(0,(h-.605)*.5,.017,w,h+.605,0xc1b49e,STONE)
  m.face(0,(hi+h)*.5,.056,w,hi-h,0xbec0ba,STEEL)
  m.face(0,h,.074,w,.109,0x62534b,STEEL)
  if(w<130)return
  const stack=-41.811
  m.box(stack,hi*.634,.437,.35,hi*.718,.456,0x726e68,STEEL)
  m.post(stack,2.628,.705,hi-.445,.266,0xb8b3a9,12,.246,STEEL)
  m.box(stack,2.272,.468,1.139,.729,.872,0x726e63,STEEL)
  m.box(-7.661,.972,.048,.936,2.191,.089,0x694e3e,STEEL)
  if(!detail)return
  for(let x=-w/2+1.19;x<w/2;x+=1.19)m.face(x,h*.5,.031,.023,h,0x887e72,STONE)
  for(let x=-w/2+.095;x<w/2;x+=.153)
    m.face(x,(h+hi)*.5,.059,.028,hi-h-.093,0xa2a8a7,STEEL)
  for(let i=0;i<6;i++)m.post(stack,3.251+i*1.614,.705,.048,.289,0x5b5956,8)
  for(let x=stack+2.974;x<w/2;x+=8.613)m.box(x,hi-.205,.13,.217,.311,.206,0x62655f,STEEL)
}

// The central entrance divides two wings. Bay widths and projection are
// estimated from the five balcony rows in the December 2026 Lester listing.
function lesterFront(f:Wall){
  const {m,w,hi,detail}=f
  const base=3.65,top=hi-.54,h=top-base,white=0xe6e1d7,red=0x934337
  plain(f,.1,base-.1,1,STONE,white)
  plain(f,base,h,5,GLAZED_BAY,0x60717b,3.05)
  fascia(f,hi-.27,.54,.48,0x434348)
  const wing=w/2-3.02
  for(const side of [-1,1]){
    const span=wing-3.35,step=span/4
    for(let i=0;i<4;i++){
      const x=side*(3.02+(i+.5)*step)
      balconies(f,x,step-.33,base,h,5,ivory,1.34)
      if(detail){
        const panes=4
        m.face(x,1.46,.033,step-.42,2.86,0x51646c,GLASS)
        for(let j=0;j<=panes;j++)m.box(x+(j/panes-.5)*(step-.42),1.46,.068,.068,2.86,.086,ivory)
        m.box(x,2.35,.083,step-.4,.069,.094,ivory)
        m.box(x,1.12,.081,.062,2.24,.093,ivory)
        m.box(x+.114,1.12,.156,.034,.42,.045,aluminum,STEEL)
      }
    }
    for(let i=0;i<=4;i++)fin(f,side*(3.02+i*step),base,h,.33,1.42,red)
    if(detail)m.box(side*(w/2-1.71),1.59,.05,3.32,3.18,.15,white,STONE)
  }
  fascia(f,3.24,.68,.31,white)
}

// 392 Albert, street elevation. The sidewalk at the doors is 1.08 m
// above the block datum. City accessibility guide p.59, south approach.
function albertEntrance(f:Wall){
  const {m,w,hi}=f
  const grade=1.08,door=5.65,soffit=grade+2.87
  plain(f,.1,soffit-.1,1,PANEL,0xd1cfc4)
  row(f,soffit,hi-soffit,3,[
    [.18,PRECAST_BAY,ivory],[.25,DARK_BAY,charcoal],[.26,PRECAST_BAY,ivory],
    [.17,DARK_BAY,charcoal],[.14,PRECAST_BAY,ivory]
  ])
  for(const x of [-10,-7,-4,-1,2,9.6]){
    m.face(x,grade+1.59,.027,2.36,1.62,charcoal)
    for(const side of [-1,1])m.face(x+side*.58,grade+1.59,.05,1.09,1.48,glass,GLASS)
  }
  m.box(1.2,soffit+.09,.89,w-2.4,.18,1.82,ivory,PANEL)
  m.box(1.2,soffit+.12,1.81,w-2.4,.26,.07,charcoal,STEEL)
  m.face(door,grade+1.43,.04,2.36,2.88,aluminum,STEEL)
  for(const side of [-1,1]){
    const x=door+side*.55
    m.face(x,grade+1.15,.065,.99,1.94,0x364b54,GLASS)
    m.face(x,grade+2.54,.065,.99,.5,glass,GLASS)
    if(f.detail===2){
      m.box(x,grade+1.02,.089,1.01,.08,.052,aluminum,STEEL)
      m.box(door+side*.16,grade+1.09,.13,.042,.51,.074,charcoal,STEEL)
    }
  }
}

export function facade(f:Wall){
  const {m,style,wall,w,lo,hi,levels,ground}=f
  const brick=residences.has(style)
  const baseKind=brick?BRICK:STONE
  if(ground){
    const foot=.1
    m.face(0,(foot-5.6)*.5,0,w,foot+5.6,0x8d8880,STONE,0,undefined,.55,.921)
  }
  if(f.id===309809145&&ground&&Math.sin(f.yaw)<-.85)return albertEntrance(f)
  if(f.id===565144326&&ground&&w>60&&Math.sin(f.yaw)<-.85)return lesterFront(f)
  const bottom=ground?.1:lo
  const h=hi-bottom
  if(h<.052)return
  if(f.id===133938875&&ground&&!f.opening)return phillipWarehouse(f)
  if(w<1.73||style==='plant'){
    plain(f,bottom,h,levels,style==='plant'?SLATS:baseKind,wall)
    return
  }
  const split=ground&&levels>1&&!lowRise.has(style)
  const lobby=split?Math.min(h/levels*1.33,4.54):0
  if(split){
    const glassBand=style==='uwp'||style==='old'?BRICK_BAY:GLAZED_BAY
    plain(f,bottom,lobby,1,glassBand,glassBand===GLAZED_BAY?glass:wall,2.812)
    fascia(f,bottom+lobby-.147,.273,.394,style==='corner'||style==='albert'?frameRed:style==='phillip'?spice:charcoal)
  }
  const y=bottom+lobby,n=levels-Number(split),body=hi-y
  if(n<1||body<.029)return
  if(style==='icon'||style==='society')highrise(f,y,body,n)
  else if(style==='phillip')phillip(f,y,body,n)
  else if(residences.has(style))residence(f,y,body,n)
  else if(style==='office'){
    if(w<5)plain(f,y,body,n,PANEL,wall)
    else{
      plain(f,y,body,n,OFFICE_BAY,wall,1.97)
      const module=f.id===133938872?8.13:12.18
      fins(f,y,body,Math.max(1,Math.round(w/module)),Math.min(w*.155,f.id===133938872?2.51:.594),.395,wall)
    }
  }else if(style==='parking')plain(f,y,body,n,PARKING_BAY,0xb8b4ae,5.26)
  else if(style==='civic'){
    if(w<8.5||f.seed%3===1)plain(f,y,body,n,BRICK,wall)
    else plain(f,y,body,n,SMALL_BAY,wall,5.8)
  }else apartments(f,y,body,n)
}
const residences=new Set(['uwp','rev','king','jerome','minota','court','campus','co-op','link','village'])
const lowRise=new Set(['civic','rev','court','village','king','campus','co-op','minota','link','apartments'])
