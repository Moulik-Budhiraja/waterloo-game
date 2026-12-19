import {Batch,STEEL,STONE,WOOD,LIGHT,TERMINAL,POSTER,type V} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {CampusProps} from './site.ts'
import type {Station} from './rail-line.ts'
import {platforms} from './rail-line.ts'
import {letters} from './letters.ts'
import {cars} from './light-rail.ts'
import {directionBoard,payment,readers,routeBoard,validator} from './park-ion.ts'
const iron=0x333b41,smoke=0x49545c,concrete=0xb3b2ab,tactile=0xe6a91d,black=0x131b24,metal=0xa6afb3,ivory=0xf6f6ed
const half=Math.PI/2,pi=Math.PI
function seat(m:Batch,width:number,back=true,finish=0x969b9c){
  for(const s of [-1,1]){
    const x=s*(width*.5-.228)
    m.box(x,.22,0,.133,.441,.371,metal,STEEL)
    m.box(x,.026,0,.234,.05,.462,smoke,STEEL)
    if(back){
      m.tube([x,.36,-.143],[x,.927,-.268],.024,.026,smoke,7,STEEL)
      m.tube([x,.624,-.209],[x,.631,.191],.022,.023,metal,7,STEEL)
      m.post(x,.427,.19,.204,.021,metal,8,.021,STEEL)
    }
  }
  for(let j=0;j<5;j++)m.box(0,.448,-.188+j*.094,width,.066,.084,finish,STEEL)
  if(back)for(let j=0;j<4;j++)m.box(0,.569+j*.108,-.205-j*.022,width,.101,.044,finish,STEEL)
}
function anchor(m:Batch,gfx:Graphics,park:boolean){
  // A five-by-five grid of glass or timber tiles straddles the centreline.
  const pitch=.988,w=pitch*5,dim=pitch-.016,iron=0x5f696e
  const palette=[0x194553,0xe1e6d6,0x93a398,0x718281,0x122537]
  const tiles=[[1,4,3,1,4],[1,2,1,1,0],[2,0,1,3,4],[0,1,2,0,4],[1,3,3,3,0]]
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const x=(i-2)*pitch,v=.091+(j+.5)*.918
    if((i===2||i===3)&&j<2)continue
    const col=park?[0x745844,0x775645,0x775b4d,0x7b6051,0x765842][i]:palette[tiles[j][i]]
    m.box(x,v,0,dim,.905,.32,col,park?WOOD:11)
    for(const side of [-1,1])for(const up of [-1,1]){
      m.box(x+up*.446,v+.381,side*.161,.032,.034,.036,iron,STEEL)
      m.box(x+up*.446,v-.381,side*.161,.032,.034,.036,iron,STEEL)
    }
  }
  for(const k of [-1,1]){
    m.box(k*(w*.5+.029),2.36,0,.091,4.719,.432,metal,STEEL)
    m.box(pitch*.5+k*pitch,1.012,0,.061,1.872,.39,iron,STEEL)
  }
  m.box(0,4.691,0,w+.091,.061,.416,metal,STEEL)
  m.box(pitch*.5,1.932,0,pitch*2,.074,.39,iron,STEEL)
  m.box(pitch*.5,1.012,0,pitch*2,.08,.28,metal,STEEL)
  m.box(0,.006,0,w,.176,.465,0x9a958c,STONE)
  for(const side of [0,pi])m.frame(0,0,0,side,()=>{
    const first=park?'Laurier':'University of',last=park?'Waterloo Park':'Waterloo'
    for(const [str,y,w] of [[first,4.397,park?1.55:2.649],[last,4.017,park?2.825:1.858]] as [string,number,number][]){
      letters(m,str,.011,y,.181,w,.309,.08,black,0,STEEL,.121)
      letters(m,str,.011,y,.267,w,.309,.03,ivory,0,0,.121)
    }
    for(const k of [-1,1]){
      const title=k<0?'ION':'GRT'
      const bg=park?0x705744:k<0?0xdce4d5:0x102536
      gfx.poster.sign(m,title,k*1.974,4.39,.204,.836,.346,0,bg,0x126abb,'rail')
    }
    for(const s of [-1,1]){
      m.box(s*.996,2.927,.207,.241,.301,.093,iron)
      m.box(s*.996,2.92,.263,.201,.237,.041,ivory,LIGHT)
    }
  })
}
function layout(s:Station){
  const {wall}=s
  const park=s===platforms[1]
  const wing=park?1:-1
  const stem=wall-4.678,end=wall+22.327
  const placards=[park?-32.477:-31.041,park?30.091:31.473]
  const enclose=wall+8.095
  const support=[stem,wall+2.879,wall+6.038,wall+11.648,wall+(park?15.43:16.075),wall+19.098,wall+22.183]
  const offset=(index:number)=>index===2?-.591*wing:0
  const benches=[
    [wall-.391,.498*wing,wing>0?0:pi,2.245],
    [enclose,-.502*wing,wing>0?0:pi,2.71],
    [wall+39.733,0,0,2.31]
  ]
  const items:[string,number,number,number][]=[
    ['pay',wall+14.226,.069,0],['info',wall+17.411,0,0],
    ['waste',wall+4.51,0,half],['waste',wall+44.102,-.018,-half],
    ['info',wall+31.873,0,pi],['cabinet',wall+24.606,0,0],
    ['light',wall+29.956,0,0],['light',wall+38.138,0,0],['light',wall+47.143,0,0]
  ]
  for(const reader of readers(s))items.push(['tap',...reader])
  return {park,wing,stem,end,enclose,support,offset,benches,items,placards}
}
export function stationBenches(s:Station){return layout(s).benches}
export function stationSeating(site:CampusProps){
  for(const s of platforms)payment(site,s)
  for(const s of platforms)for(const [u,v,a,w] of layout(s).benches){
    for(const j of [-1,0,1]){
      const t=u+j*w*.285,[x,z]=s.world(t,v)
      site.seat(x,s.deck(u),z,s.theta+a)
    }
  }
}
function kiosk(m:Batch,gfx:Graphics){
  const c=0x7c868a,yellow=0xf8ba25
  m.box(0,1.088,0,.867,2.171,.511,iron,STEEL)
  m.box(0,1.168,.241,.831,1.976,.149,metal,STEEL)
  m.box(0,1.71,.337,.753,.578,.091,0x1c292e)
  m.face(0,1.742,.385,.661,.477,0xdadeda,TERMINAL)
  m.box(0,1.015,.351,.521,.107,.129,black)
  m.box(-.176,1.273,.366,.241,.126,.133,0x303d42)
  m.box(-.176,1.282,.436,.164,.023,.019,0x141f20)
  m.box(.221,1.251,.374,.114,.155,.124,yellow)
  m.box(.204,.82,.314,.12,.189,.041,c)
  m.box(0,2.069,.332,.808,.183,.027,ivory)
  gfx.poster.sign(m,'Fares',0,2.071,.348,.674,.142,0,ivory,0x243555)
  m.box(0,1.797,.332,.777,.202,.022,0xbec4c1,STEEL)
  for(const k of [-1,0,1]){
    m.box(k*.211,1.798,.345,.098,.119,.011,0x253b65)
    m.box(k*.211,1.804,.352,.071,.045,.005,ivory)
    m.box(k*.211,1.778,.354,.043,.005,.004,metal)
  }
}
export function station(phy:Physics,gfx:Graphics,s:Station,m?:Batch,panes?:Batch) {
  const {cx,cz,theta,y,width,deck,half:h,world,wall}=s
  const {park,wing,stem,end,enclose,support,offset,benches,items,placards}=layout(s)
  const points=s.slabs
  if(!m){
    for(const i of [1,4]){
      const u=(support[i]+support[i+1])*.5,[x,z]=world(u,0)
      gfx.air?.add(x,deck(u)+2.35,z,9.9,.858)
    }
    const solid=(u:number,v:number,w:number,d:number,height:number,a=0,camera=true)=>
      phy.outdoor.box(...world(u,v),w,d,theta+a,deck(u)-.183,height+.182,camera)
    solid(wall,0,5.025,.367,4.727)
    for(const side of [-1,1])solid(enclose,side*.807,4.92,.067,2.65)
    solid(enclose-2.46,-wing*1.004,.061,.398,2.65)
    for(const [j,u]of support.entries())solid(u,offset(j),.282,j===4?.537:.282,3.6)
    for(const [u,v,a,w] of benches)solid(u,v,w,.487,.87,a,false)
    for(const [type,u,v,a] of items){
      if(type==='cabinet')solid(u,v,3.18,1.061,2.255,a)
      else if(type==='info')solid(u,v,1.342,.188,2.317,a)
      else if(type==='pay')solid(u,v,.871,.721,2.171,a)
      else if(type==='tap'){
        solid(u,v,.259,.298,1.492,a)
        solid(u,v-.383*Math.sign(a),.401,.057,1.11,a)
      }else if(type==='light'){
        const [x,z]=world(u,v)
        gfx.air?.add(x,deck(u)+3.407,z,12.3,.797,true)
        solid(u,v,.127,.133,3.571,a)
      }
      else solid(u,v,.689,.541,1.03,a,false)
    }
    for(const u of placards)phy.headers.box(...world(u+Math.sign(u)*.251,0),.141,2.65,theta,deck(u)+2.506,.616)
    phy.headers.box(...world((stem+end)*.5,0),end-stem,.62,theta,deck(end)+2.372,.791)
    for(const side of [-1,1]){
      const [from,to]=wingSpan(s,side)
      phy.headers.box(...world((from+to)*.5,side*1.049),to-from,1.44,theta,deck(to)+2.63,.716)
    }
    for(const {u,v,h} of s.displays){
      const {depth,width,height}=s.screen
      phy.headers.box(...world(u,v),depth,width,theta,deck(u)+h-height*.5,height)
    }
    if(panes)panes.frame(cx,0,cz,theta,()=>{
      panes.face(wall+.495,deck(wall)+1.033,0,1.979,1.829,0xb8d1d4)
      windscreens(panes,s,true)
      canopyPanels(s,panes,true)
    })
    return
  }
  m.frame(cx,0,cz,theta,()=>{
    for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1]
      const strip=(side:number,start:number,finish:number,col:number,kind=0,dy=0)=>{
        const v=(u:number,w:number):V=>[u,deck(u)+dy,side*(width(u)-w)]
        const l=side>0?a:b,r=side>0?b:a
        m.quad(v(l,start),v(r,start),v(r,finish),v(l,finish),col,kind)
      }
      m.quad([a,deck(a),width(a)],[b,deck(b),width(b)],[b,deck(b),-width(b)],[a,deck(a),-width(a)],concrete,43,[a,0,b,4.592])
      for(const side of [-1,1]){
        const c=side>0?a:b,d=side>0?b:a
        m.quad([c,y(c)-.051,side*width(c)],[d,y(d)-.051,side*width(d)],[d,deck(d),side*width(d)],[c,deck(c),side*width(c)],0xc2bfb7,STONE)
        if(a>=-h&&b<=h){
          strip(side,.028,.661,tactile,45,.005)
          strip(side,.661,.68,0x85765d,STONE,.007)
        }
        strip(side,0,.028,metal,STEEL,.009)
      }
    }
    for(let u=-h;u<h;u+=1.917){
      m.horizontal(u,deck(u)+.009,0,.014,width(u)*2-.06,0x86847e)
    }
    for(const car of cars)if(car.gap){
      const u=s.stop+car.offset+car.door
      const span=car.gap*.5+.198
      for(const v of [-1,1]){
        const a=u-span*v,b=u+span*v
        const p=(t:number,d:number):V=>[t,deck(t)+.014,v*(width(t)-d)]
        m.quad(p(a,.029),p(b,.029),p(b,.661),p(a,.661),0x353b3d,45)
      }
    }
    m.frame(wall,deck(wall),0,0,()=>anchor(m,gfx,park))
    for(const [u,v,a,w] of benches)m.frame(u,deck(u),v,a,()=>seat(m,w,u<0,!park&&u<0?0x1264ae:0xa4abad))
    for(const [type,u,v,a] of items)m.frame(u,deck(u),v,a,()=>{
      if(type==='pay')kiosk(m,gfx)
      if(type==='tap')validator(m,gfx)
      if(type==='cabinet')cabinet(m)
      if(type==='light'){
        m.post(0,-.106,0,3.542,.063,smoke,9,.069,STEEL)
        m.box(0,3.461,0,.898,.081,.202,smoke)
        m.box(0,3.407,0,.827,.022,.171,ivory,LIGHT)
        m.tube([0,3.252,0],[0,3.398,.394],.018,.019,metal,6,STEEL)
        m.post(0,3.173,.387,.113,.063,ivory,8,.039)
        m.post(0,3.136,.387,.048,.038,black,8)
      }
      if(type==='waste'){
        m.box(0,.481,0,.685,.958,.496,metal,STEEL)
        m.box(0,1.017,0,.689,.156,.528,iron)
        for(const j of [0,1]){
          m.box((j-.5)*.336,.411,.25,.319,.686,.013,j?0x3c7698:0x7f8584,STEEL)
          m.box((j-.5)*.336,.86,.25,.24,.128,.02,black)
        }
      }
      if(type==='info'){
        m.box(0,1.382,0,1.332,1.848,.163,smoke,STEEL)
        for(const j of [-1,1])m.box(j*.624,.335,0,.075,.695,.081,smoke,STEEL)
        for(const face of [0,pi])m.frame(0,0,0,face,()=>routeBoard(m,gfx,park))
      }
    })
    for(const u of placards){
      const t=u+Math.sign(u)*.251
      m.frame(t,deck(u),0,0,()=>{
        for(const a of [-half,half])m.frame(0,0,0,a,()=>directionBoard(m,gfx,a<0))
        for(const h of [2.648,2.965])m.box((u-t)*.5,h,0,.23,.052,.151,metal,STEEL)
      })
      m.frame(u,deck(u),0,u<0?-half:half,()=>{
        m.box(0,2.27,.188,.255,.207,.031,ivory)
        m.box(0,2.331,.207,.229,.059,.009,0x941f25)
        gfx.poster.sign(m,'KEEP OFF TRACKS',0,2.235,.208,.232,.067,0,ivory,black)
        m.box(0,1.881,.182,.169,.47,.019,0x222b31)
        for(let j=-1;j<=1;j++){
          m.box(0,1.907+j*.129,.194,.071,.065,.007,metal)
          m.box(0,1.865+j*.129,.194,.116,.007,.006,ivory)
        }
        m.box(0,1.628,.183,.169,.057,.02,0x1f4c9a)
        m.box(0,3.528,.258,.15,.119,.219,iron,STEEL)
        m.box(0,3.476,.364,.112,.043,.118,black)
        m.box(0,3.34,.149,.047,.157,.078,0xa66120)
      })
    }
    windscreens(m,s,false)
    supports(m,s,gfx)
    canopyPanels(s,m,false)
  })
}
function windscreens(m:Batch,s:Station,glass:boolean){
  const {park,wing,enclose:u}=layout(s)
  const n=4,span=4.92
  const tint=park?0x9cbec2:0xabc7d5
  m.frame(u,s.deck(u),0,0,()=>{
    for(const v of [-.807,.807]){
      if(glass){
        m.face(0,1.368,v,span,2.537,tint)
        if(Math.sign(v)===-wing)m.face(-span/2,1.372,v*1.246,.398,2.528,tint,0,half)
        continue
      }
      const sign=Math.sign(v)
      for(let j=0;j<=n;j++){
        const x=span*(j/n-.5)
        m.box(x,1.353,v,.043,2.686,.051,metal,STEEL)
        m.box(x,.087,v,.088,.128,.084,iron,STEEL)
        m.box(x,2.438,v,.097,.074,.083,iron,STEEL)
      }
      m.box(0,2.62,v,span,.096,.092,smoke,STEEL)
      m.box(0,.781,v,span,.061,.029,park?0x379fb1:0x136dba)
      m.box(0,.823,v,span,.012,.029,park?0x6bbfbd:0xabc1d3)
      for(let i=0;i<64;i++){
        const x=-span*.5+.04+i*.077
        for(const h of [1.348,1.405,2.156]){
          m.face(x,h,v+.013*sign,.026,.026,ivory,0,sign>0?0:pi)
        }
      }
      m.frame(v>0?.593:-.593,1.22,v+.022*sign,sign>0?0:pi,()=>{
        m.box(0,0,0,.282,.282,.025,0x2363ab)
        m.post(-.038,.045,.021,.047,.023,ivory,8)
        m.tube([-.039,.035,.021],[-.012,-.04,.021],.011,.011,ivory,6)
        m.tube([-.013,-.034,.021],[.044,-.034,.021],.011,.011,ivory,6)
        for(let j=0;j<9;j++){
          const p=(a:number):V=>[-.021+.052*Math.cos(a),-.047+.052*Math.sin(a),.021]
          m.tube(p(1.7+j*.52),p(2.22+j*.52),.007,.007,ivory,4)
        }
      })
      if(sign===-wing){
        m.box(-span/2,1.343,v*1.493,.059,2.668,.043,metal,STEEL)
        m.box(-span/2,.781,v*1.246,.024,.059,.397,0x307dc2)
      }
    }
  })
}

function intercom(m:Batch,gfx:Graphics){
  const signal=0x1357ac
  m.box(0,1.255,.166,.242,.682,.159,signal)
  m.box(0,1.613,.162,.253,.046,.179,0x123769)
  m.box(0,1.522,.246,.226,.093,.027,0x44c5ff,LIGHT)
  for(let j=-1;j<=1;j++)m.box(.073*j,1.525,.262,.037,.073,.011,0xa1ebff,LIGHT)
  m.box(.017,1.099,.248,.156,.193,.012,metal,STEEL)
  m.box(.017,1.133,.256,.129,.094,.009,iron)
  for(let j=-2;j<=2;j++)m.box(.017,1.133+.015*j,.261,.114,.005,.004,black)
  m.tube([.038,1.035,.251],[.038,1.035,.268],.027,.022,0xcb3226,10)
  // Vertical white legend on the side facing the approaching rider.
  for(const k of [-1,1])m.frame(k*.122,1.195,.17,k*half,()=>{
    const p=gfx.poster,w=.033,h=.204
    if(!p.tile)p.sign(m,'Emergency',0,0,0,h*2,w*2,0,signal,ivory)
    else m.quad([-w,h,.002],[-w,-h,.002],[w,-h,.002],[w,h,.002],0xffffff,POSTER,p.tile('Emergency',signal,ivory))
  })
}

function supports(m:Batch,s:Station,gfx:Graphics){
  const {stem,support,offset}=layout(s),{deck}=s
  for(const [j,t]of support.entries()){
    const y=deck(t),h=stationCrown(s,t)-.133-y,v=offset(j)
    m.post(t,y-.057,v,h+.064,.136,0x8a9196,16,.139,STEEL)
    m.post(t,y-.022,v,.164,.151,metal,12,.151,STEEL)
    m.post(t,y+.163,v,.009,.147,smoke,12,.147,STEEL)
    m.box(t,y+h-.034,v/2,.137,.117,.519+Math.abs(v),iron,STEEL)
    if(j===2||j===3||j===6){
      m.box(t,y+.324,v,.083,.145,.283,metal,STEEL)
      m.box(t+.012,y+.314,v,.042,.061,.287,black)
    }
    if(j===4)m.frame(t,y,0,0,()=>{
      for(const a of [0,pi])m.frame(0,0,0,a,()=>intercom(m,gfx))
    })
  }
  // Overhead wayfinding faces a passenger walking through the shelter.
  const park=s===platforms[1]
  for(const [u,d,title] of [[s.wall+19.29,-1,'University Avenue'],[s.wall+2.855,1,park?'Seagram Drive':'Bus terminal']] as [number,number,string][]){
    if(park&&d===-1)continue
    m.frame(u,deck(u)+2.624,d*1.035,d*half,()=>{
      m.box(0,0,0,1.441,.211,.067,black)
      gfx.poster.sign(m,title,.058,0,.037,1.077,.124,0,black,ivory)
      m.box(-.586,0,.038,.011,.106,.009,ivory)
      for(const k of [-1,1])m.box(-.586+k*.023,.029,.038,.019,.019,.009,ivory)
      m.box(-.586,.05,.038,.035,.014,.009,ivory)
    })
  }
  // The two housings use exactly the same centres as the live boards.
  for(const {u,v,h} of s.displays){
    const base=deck(u)+h
    m.box(u,base,v,s.screen.depth,s.screen.height,s.screen.width,black,STEEL)
    for(const sign of [-1,1]){
      const z=v+sign*.43
      m.box(u,base+.201,z,.086,.186,.095,iron,STEEL)
    }
  }
  for(const side of [-1,1]){
    for(const i of [1,4]){
      const x=(support[i]+support[i+1])*.5
      const width=support[i+1]-support[i]-.258,y=deck(x)
      if(side===1){
        m.box(x,y+2.535,0,width,.341,.297,iron,STEEL)
        m.box(x,y+2.35,0,width-.11,.019,.092,0xfffbe2,LIGHT)
      }
      gfx.poster.sign(m,s.name,x,y+2.544,side*.157,width-.321,.242,side===1?0:pi,0x202930,ivory)
      const h=stationCrown(s,x)
      m.post(x,h-.234,side*1.383,.216,.035,smoke,6)
      m.post(x,h-.347,side*1.383,.136,.121,ivory,10,.046)
      m.post(x,h-.417,side*1.383,.077,.059,iron,10,.108)
    }
    const middle=(stem+s.wall-2.505)*.5
    if(side===1)m.box(middle,deck(middle)+2.551,0,2.341,.324,.236,smoke,STEEL)
    gfx.poster.sign(m,side===1?'ION   301   Fairway   →':'ION   301   Conestoga   →',middle,deck(middle)+2.558,side*.126,2.227,.213,side===1?0:pi,0x293538,ivory)
  }
}

// The glass falls inward to the box gutter. The narrow metal strip in
// the centre continues above the two accessible benches and the anchor.
function stationCrown(s:Station,u:number){
  // The glass is set on one continuous, slightly pitched steel beam.
  // The approach ramp starts below the end of that beam.
  const delta=u-s.wall
  return s.deck(s.wall)+(s===platforms[1]?2.944-.0024*delta:2.975-.0015*delta)
}
function wingSpan(s:Station,side:number){
  const {wing,end}=layout(s)
  return side===wing?[s.wall-4.777,s.wall+19.564]:[s.canopy,end]
}
function canopyPanels(s:Station,m:Batch,glass:boolean){
  const {wing,stem}=layout(s),color=glass?0x849ea3:0x828d94
  const crown=(u:number)=>stationCrown(s,u)
  for(const side of [-1,1]){
    const [x0,end]=wingSpan(s,side),count=wing===side?20:16
    const tip=(u:number,v:number,y=0):V=>[u,crown(u)+.133*(v-.36)+y,side*v]
    if(glass){
      for(let j=0;j<count;j++){
        const left=x0+j*(end-x0)/count,right=left+(end-x0)/count
        const a=side>0?left:right,b=side>0?right:left
        m.quad(tip(a,1.769),tip(b,1.769),tip(b,.33),tip(a,.33),color)
      }
    }else{
      // Each pane has a pair of clamping points along the eave.
      for(let j=0;j<=count;j++){
        const u=x0+j*(end-x0)/count
        m.tube(tip(u,.296,-.045),tip(u,1.772,-.045),.062,.046,smoke,4,STEEL)
        m.box(u,tip(u,1.73,.003)[1],side*1.731,.066,.069,.11,metal,STEEL)
        if(j===0||j===count||j%4===0){
          m.tube(tip(u,.28,-.167),tip(u,1.747,-.124),.093,.076,iron,4,STEEL)
        }
      }
      for(const v of [.41,1.696]){
        m.tube(tip(x0,v,-.101),tip(end,v,-.101),.043,.042,metal,6,STEEL)
      }
      for(const u of [x0,end])m.tube(tip(u,.256,.033),tip(u,1.804,.018),.068,.072,smoke,4,STEEL)
    }
  }
  if(glass)return
  const finish=s.wall+23.155
  for(const [off,w,y,h,col]of [[0,.691,-.027,.149,metal],[0,.446,-.174,.157,iron],[.296,.064,-.117,.108,smoke],[-.296,.064,-.117,.108,smoke]]){
    // Short spans keep the underside flush on the sloped park platform.
    for(let i=0;i<12;i++){
      const len=(finish-stem+.146)/12,u=stem-.146+len*(i+.5)
      m.box(u,crown(u)+y,off,len+.006,h,w,col,STEEL)
    }
  }
}

function cabinet(m:Batch){
  m.box(0,.125,0,3.23,.238,1.081,0x676967,STONE)
  m.box(0,1.18,0,3.144,2.104,1.014,smoke,STEEL)
  m.box(0,2.243,0,3.213,.071,1.079,metal,STEEL)
  for(const a of [0,pi])m.frame(0,0,0,a,()=>{
    for(let j=0;j<5;j++){
      const u=(j-2)*.622
      m.box(u,1.206,.518,.607,1.961,.03,0xa4a7a4,STEEL)
      for(const y of [.377,2.076])m.box(u-.282,y,.54,.021,.113,.016,iron)
      m.box(u+.233,1.057,.545,.049,.142,.026,iron)
      m.box(u+.224,1.076,.565,.052,.023,.029,metal,STEEL)
    }
    m.box(1.585,1.211,0,.062,1.936,.966,0x949697,STEEL)
    for(let j=0;j<33;j++)for(let k=-6;k<=6;k++){
      m.face(1.619,.32+j*.055,(k+(j%2)*.49)*.067,.022,.036,iron,0,half)
    }
    m.box(1.616,2.106,0,.047,.043,1.004,metal,STEEL)
  })
}
