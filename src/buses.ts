import {Batch,PAINT,STEEL,LIGHT,type V} from './mesh.ts'
import {busway} from './rail-line.ts'
import type {Graphics} from './graphics.ts'
import type {CampusProps} from './site.ts'
const black=0x14181d,ink=0x090d10,rubber=0x242529,steel=0x899196,chrome=0xd1d1ce
const white=0xf4f4ee,blue=0x145293,slate=0x455461,grass=0x83be46,leaf=0x376344
const pi=Math.PI,half=pi/2
const routes=[
  {u:-10,v:4.666,head:'201  Conestoga College',code:'21002',express:true},
  {u:31.81,v:4.674,head:'13   The Boardwalk',code:'2706'},
  {u:140.26,v:16.098,head:'9   Conestoga Station',code:'2207'},
  {u:172.072,v:16.065,head:'25   SQUARE ONE',code:'8373',go:true}
]
type Trip=typeof routes[number]
function tyre(m:Batch,x:number,sign:number,go:boolean){
  const wheel=(a:number,b:number,r:number,s:number,col:number,style=0)=>m.tube([x,.502,a*sign],[x,.502,b*sign],r,s,col,24,style)
  wheel(.938,1.276,.501,.509,rubber)
  wheel(1.274,1.32,.501,.452,rubber)
  wheel(1.32,1.333,.451,.399,0x232323)
  wheel(1.301,1.337,.346,.335,chrome,STEEL)
  wheel(1.337,1.341,.294,.279,go?steel:0x9a9a98,STEEL)
  wheel(1.341,1.363,.189,.154,chrome,STEEL)
  wheel(1.363,1.39,.112,.113,steel,STEEL)
  for(let n=0;n<10;n++){
    const phi=n*pi*.2,c=Math.cos(phi),s=Math.sin(phi)
    for(const r of [.234,.131]){
      m.tube([x+r*c,.502+s*r,1.341*sign],[x+r*c,.502+s*r,(r>.21?1.349:1.37)*sign],r>.21?.031:.021,r>.21?.034:.021,r>.21?black:chrome,7)
    }
  }
  for(let n=0;n<12;n++){
    const t=pi*n/12,s=t+pi/12
    const p=(a:number):V=>[x+.539*Math.cos(a),.499+.539*Math.sin(a),sign*1.308]
    m.tube(p(t),p(s),.025,.027,go?leaf:white,6,PAINT)
  }
}
function side(m:Batch,gfx:Graphics,w:number,trip:Trip,right:boolean){
  const {go,express}=trip
  const v=1.291
  const flip=right?1:-1,angle=right?0:pi
  const label=(title:string,x:number,y:number,width:number,h:number,bg:number,fg:number)=>
    gfx.poster.sign(m,title,x,y,(v+.047)*flip,width,h,angle,bg,fg,'rail')
  const pane=(x:number,y:number,l:number,h:number,c:number,style=PAINT,d=.029,z=v)=>
    m.box(x,y,z*flip,l,h,d,c,style)
  const edge=w-.197,low=go?.955:1.278,top=go?1.989:2.531
  const start=-w+(go?1.22:1.402)
  const n=Math.round((edge-start)/1.25)
  pane((edge+start)*.5,(low+top)*.5,edge-start,top-low,black)
  for(let i=0;i<n;i++){
    const span=(edge-start)/n
    const x=start+(i+.5)*span
    pane(x,(top+low)*.5,span-.087,top-low-.11,slate,47,.014,1.313)
    if(i%3!==1)pane(x,top-.282,span-.036,.033,black,0,.022,1.321)
  }
  if(go){
    const len=2*w-.611
    pane(-.05,3.269,len,1.009,black)
    for(let j=0;j<11;j++){
      const x=-.05+len*((j+.5)/11-.5)
      pane(x,3.263,len/11-.049,.913,slate,47,.011,1.316)
      pane(x,3.751,.04,.039,chrome,STEEL,.021,1.322)
    }
    pane(-1.602,2.527,w*2-3.831,.38,grass)
    pane(-1.602,2.182,w*2-3.831,.295,leaf)
    pane(-1.51,.657,w*2-3.16,.63,leaf)
    const outside=1.318*flip
    for(let j=0;j<12;j++){
      const x=(j-6)*.778+.1
      const y1=2.522-.11*Math.max(0,x+1.9),y2=2.52-.11*Math.max(0,x+2.67)
      if(x>2.974)continue
      m.tube([x,y1,outside],[x+.784,y2,outside],.052,.047,white,5,PAINT)
    }
    const x=w-3.491
    m.frame(x,2.393,(v+.024)*flip,angle,()=>{
      for(const k of [-1,1]){
        m.tube([k*.321,0,.006],[k*.321,0,.024],.305,.305,leaf,26,PAINT)
        m.box(k*.321,0,.028,.608,.036,.019,white)
      }
      m.box(-.176,-.153,.023,.287,.282,.029,leaf)
      m.box(-.299,-.162,.04,.027,.288,.016,white)
    })
    for(let j=0;j<5;j++)pane(-w+.255+2.01*j,.669,.016,.528,black,0,.009,1.315)
    label('GO Transit',-w+2.591,2.181,1.034,.156,leaf,white)
  }else{
    if(express){
      pane(-w+.442,1.43,.8,2.218,blue)
      label('iXpress',-.318,.931,3.334,.562,white,blue)
      for(const k of [-1,1]){
        const x=.011+k*.371
        m.tube([x-.284,1.347,1.327*flip],[x+.274,2.516,1.327*flip],.091,.114,blue,7,PAINT)
      }
    }else{
      pane(-.126,1.188,2*w-.631,.168,blue)
      pane(-.125,.896,2*w-.631,.043,0xc99147)
      pane(-.125,.863,2*w-.631,.027,blue)
      label('Grand River Transit',-w+2.188,1.177,2.062,.154,blue,white)
      label('GRT',.47,1.112,1.089,.356,white,blue)
    }
    label(trip.code,w-1.444,2.709,.554,.176,white,black)
    label('Region of Waterloo',w-3.213,2.708,1.499,.269,white,black)
  }
  if(right){
    for(const x of [w-.817,go?-.723:-1.551]){
      const span=go?1.094:1.148
      const height=go?2.023:2.241
      pane(x,height*.5+.201,span+.047,height+.072,black,PAINT,.063,1.32)
      for(const k of [-1,1]){
        const u=x+k*span*.25
        pane(u,height*.5+.24,span*.5-.065,height-.146,slate,47,.032,1.354)
        pane(u,1.176,span*.477,.055,black,0,.038,1.37)
      }
      pane(x,.195,span+.069,.061,steel,STEEL,.082,1.332)
      pane(x,.205,span+.058,.016,0xf9ce33,0,.035,1.371)
    }
    if(!go)label(trip.head,w-2.282,2.254,1.536,.253,ink,0xf3a643)
  }
  for(let i=0;i<6;i++)pane(-w+.257+(w*2-.628)*i/5,go?3.83:2.743,.118,.063,0xe99827,LIGHT,.036,1.29)
  for(let i=0;i<11;i++)pane(-w+.638,1.512+.066*i,.91,.027,steel,STEEL,.019,1.301)
  for(const x of [w-2.633,-w+3.341,...(go?[-w+1.964]:[])])tyre(m,x,flip,!!go)
}

function bus(m:Batch,gfx:Graphics,trip:Trip){
  const {go}=trip,w=go?6.433:6.095,h=go?3.911:3.05
  const bump=go?.53:.882
  m.box(-.097,.621,0,w*2-.218,.788,2.516,go?leaf:white,PAINT)
  m.box(-.141,.195,0,w*2-.767,.116,2.189,rubber)
  m.box(-.188,(h+bump)/2,0,w*2-.388,h-bump,2.575,white,PAINT)
  m.box(-w*.326,h+.069,0,go?1.896:4.811,go?.093:.218,2.037,0xc1c8c8,STEEL)
  for(const k of [-1,1])m.box(-.173,h-.044,k*1.25,w*2-.373,.092,.079,white,PAINT)
  for(const right of [true,false])side(m,gfx,w,trip,right)
  m.frame(w,0,0,half,()=>{
    m.box(0,.697,-.194,2.558,.891,.334,white,PAINT)
    m.box(0,.299,.018,2.642,.238,.212,go?steel:rubber)
    m.box(0,.692,.001,.653,.348,.034,white)
    const contours=go?[[.954,1.239,-.019],[1.279,1.234,.022],[2.013,1.222,.031],[2.197,1.222,.022],[2.657,1.207,.079],[3.39,1.203,.034],[3.742,1.17,-.107],[3.909,1.089,-.36]]:
      [[.932,1.184,.024],[1.065,1.182,.031],[2.411,1.163,-.139],[2.992,1.067,-.332]]
    for(let j=1;j<contours.length;j++){
      const [yl,l,a]=contours[j-1],[yr,r,b]=contours[j]
      const bottom:V=[-l,yl,a],top:V=[-r,yr,b]
      const dark=j===1||(go?j===4:j===3)
      m.quad(bottom,[l,yl,a],[r,yr,b],top,dark?black:slate,dark?PAINT:47)
      for(const k of [-1,1]){
        m.tube([k*l,yl,a],[k*r,yr,b],.051,.051,black,6)
        const u:V=[k*l,yl,a],v:V=[k*r,yr,b]
        const x:V=[k*1.284,yl,-.412],z:V=[k*1.284,yr,-.412]
        m.quad(k>0?u:x,k>0?x:u,k>0?z:v,k>0?v:z,white,PAINT)
      }
    }
    const d=go?.089:-.115
    m.box(0,go?2.432:2.664,d,2.22,.374,.079,ink)
    gfx.poster.sign(m,trip.head,0,go?2.432:2.664,d+.043,2.136,.286,0,ink,0xffac44,'rail')
    gfx.poster.sign(m,trip.code,go?.807:-.857,.874,.019,.479,.107,0,white,black)
    gfx.poster.sign(m,go?'GO':'GRT',0,.789,.041,.464,.18,0,white,go?leaf:blue,'rail')
    for(const k of [-1,1]){
      const a=k*1.086
      m.box(a,.623,.011,.302,.302,.061,0xbcc1c1,STEEL)
      m.tube([a,.589,.024],[a,.589,.083],.116,.107,steel,15,STEEL)
      m.tube([a,.589,.081],[a,.589,.101],.083,.088,0xffedc8,14,LIGHT)
      m.tube([a,.796,.02],[a,.796,.076],.062,.06,0xd67c17,12)
      m.tube([k*1.149,2.069,-.233],[k*1.53,2.119,.184],.031,.033,black,7)
      m.box(k*1.532,1.936,.153,.207,.397,.128,black)
      m.box(k*1.532,1.936,.086,.174,.346,.027,steel,STEEL)
      m.tube([k*.329,1.053,.061],[k*1.116,1.284,.056],.015,.015,black,7)
      m.tube([k*.489,1.129,.073],[k*.925,1.243,.056],.019,.019,ink,6)
      m.tube([k*.479,.22,.069],[k*.538,.909,.226],.027,.025,black,8)
      m.box(k*.855,.691,.27,.041,.409,.043,steel)
      m.box(k*.618,.826,.255,.566,.048,.048,steel)
    }
    for(const y of [.257,.491,.603])m.box(0,y,.217,1.447,.046,.051,black,STEEL)
    m.box(0,.383,.235,.389,.198,.02,0xd9e5eb)
    m.box(0,.367,.257,.292,.043,.017,blue)
  })
  m.frame(-w,0,0,-half,()=>{
    m.box(0,h*.5+.113,0,2.552,h-.249,.106,go?leaf:white,PAINT)
    m.box(0,h-.884,.067,2.258,.977,.097,black)
    m.face(0,h-.91,.124,2.117,.845,slate,47)
    gfx.poster.sign(m,go?'GO Transit':'Grand River Transit',0,h-1.633,.071,2.197,.263,0,go?leaf:blue,white)
    for(const k of [-1,1])for(let i=0;i<3;i++)m.tube([k*1.094,.491+.216*i,.057],[k*1.094,.491+.216*i,.115],.091,.091,i===2?0xc47a22:0xad2126,10,PAINT)
    for(let i=0;i<6;i++)m.box(0,.511+.063*i,.082,1.614,.031,.031,steel,STEEL)
    m.box(0,.313,.051,2.612,.189,.151,black)
  })
}
export function buses(site:CampusProps){
  for(const trip of routes){
    const {u,v,go}=trip,angle=busway.a+(v<10?pi:0)
    const [x,z]=busway.world(u,v),y=busway.y(u,v)+.042
    site.physics.outdoor.box(x,z,go?12.986:12.311,2.721,angle,y-.233,go?4.181:3.518)
    site.add(x,z,m=>m.frame(x,y,z,angle,()=>{
      bus(m,site.gfx,trip)
      const d=go?6.855:6.548,k=v<10?-1:1
      const p=(a:number,b:number):V=>[a,.0013+k*(.00205*a-.01217*b),b]
      m.quad(p(-d,1.487),p(d,1.487),p(d,-1.487),p(-d,-1.487),0x95918a,49,[0,0,1,1])
    }))
  }
}
