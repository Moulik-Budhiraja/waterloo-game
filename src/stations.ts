import {Batch,STEEL,STONE,WOOD,LIGHT,TERMINAL,type V} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {CampusProps} from './site.ts'
import type {Station} from './rail-line.ts'
import {platforms} from './rail-line.ts'
import {letters} from './letters.ts'
import {cars} from './light-rail.ts'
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
  const pitch=1.068,w=pitch*5,dim=pitch-.016,iron=0x5f696e
  const palette=[0x194553,0xe1e6d6,0x93a398,0x718281,0x122537]
  const tiles=[[1,4,3,1,4],[1,2,1,1,0],[2,0,1,3,4],[0,1,2,0,4],[1,3,3,3,0]]
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const x=(i-2)*pitch,v=(j+.5)*pitch
    if((i===2||i===3)&&j<2)continue
    const col=park?[0x745844,0x775645,0x775b4d,0x7b6051,0x765842][i]:palette[tiles[j][i]]
    m.box(x,v,0,dim,dim,.32,col,park?WOOD:11)
    for(const side of [-1,1])for(const up of [-1,1]){
      m.box(x+up*.446,v+.451,side*.161,.032,.034,.036,iron,STEEL)
      m.box(x+up*.446,v-.451,side*.161,.032,.034,.036,iron,STEEL)
    }
  }
  for(const k of [-1,1]){
    m.box(k*(w*.5+.029),w/2,0,.091,w,.432,metal,STEEL)
    m.box(pitch*.5+k*pitch,pitch,0,.061,pitch*2,.39,iron,STEEL)
  }
  m.box(0,w,0,w+.091,.061,.416,metal,STEEL)
  m.box(pitch*.5,2*pitch,0,pitch*2,.074,.39,iron,STEEL)
  m.box(pitch*.5,pitch,0,pitch*2,.08,.28,metal,STEEL)
  m.box(0,.006,0,w,.176,.465,0x9a958c,STONE)
  for(const side of [0,pi])m.frame(0,0,0,side,()=>{
    const first=park?'Laurier':'University of',last=park?'Waterloo Park':'Waterloo'
    for(const [str,y,w] of [[first,5.016,park?1.779:3.008],[last,4.587,park?3.183:2.212]] as [string,number,number][]){
      letters(m,str,.011,y,.181,w,.36,.08,black,0,STEEL,.121)
      letters(m,str,.011,y,.267,w,.36,.03,ivory,0,0,.121)
    }
    for(const k of [-1,1]){
      const title=k<0?'ION':'GRT'
      const bg=park?0x705744:k<0?0xdce4d5:0x102536
      gfx.poster.sign(m,title,k*2.116,4.958,.204,.836,.346,0,bg,0x126abb,'rail')
    }
    for(const s of [-1,1]){
      m.box(s*.996,2.927,.207,.241,.301,.093,iron)
      m.box(s*.996,2.92,.263,.201,.237,.041,ivory,LIGHT)
    }
  })
}
const benches=(s:Station)=>[[s.wall-.391,.498,0,2.245],[s.canopy+4.817,-.613,pi,2.71],[s.half-14.88,0,0,2.31]]
export function stationSeating(site:CampusProps){
  for(const s of platforms)for(const [u,v,a,w] of benches(s)){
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
  gfx.poster.sign(m,'Tickets',0,2.096,.334,.702,.146,0,0x19222c,ivory)
}
function validator(m:Batch){
  m.post(0,0,0,1.072,.065,iron,9,.066,STEEL)
  m.box(0,1.217,0,.235,.369,.172,iron)
  m.box(0,1.304,.092,.185,.144,.046,0x2b6b96)
  m.box(0,1.145,.093,.185,.138,.046,0xeeae1e)
  m.box(0,1.384,.09,.137,.018,.025,0x52d3ac,LIGHT)
}
export function station(phy:Physics,gfx:Graphics,s:Station,m?:Batch,panes?:Batch) {
  const {cx,cz,theta,y,width,deck,half:h,world,wall,canopy}=s
  const park=s===platforms[1]
  const stem=wall-6.927,end=canopy+23.718
  const enclose=canopy+4.817
  const points=[-h-6.395,-h,-h+5.443,h-5.443,h,h+6.395]
  const items:[string,number,number,number][]=[
    ['pay',canopy+12.227,.137,0],['info',canopy+15.945,0,0],
    ['tap',-h+2.772,.191,-half],['tap',h-2.442,.214,half],
    ['waste',canopy+20.338,0,half],['waste',wall-4.453,-.018,-half],
    ['info',h-20.278,.088,pi],['light',h-11.481,0,0],['light',-h+3.721,0,0]]
  const support=Array.from({length:6},(_,i)=>canopy+1.047+4.275*i)
  if(!m){
    const solid=(u:number,v:number,w:number,d:number,height:number,a=0,camera=true)=>
      phy.outdoor.box(...world(u,v),w,d,theta+a,deck(u)-.183,height+.182,camera)
    solid(wall,0,5.373,.367,5.379)
    solid(enclose,0,6.546,.108,2.619)
    for(const k of [-1,1])solid(enclose+k*3.277,-.594,.139,1.206,2.59)
    for(const u of [stem,...support])solid(u,0,.221,.23,3.6)
    for(const [u,v,a,w] of benches(s))solid(u,v,w,.487,.87,a,false)
    for(const [type,u,v,a] of items){
      if(type==='info')solid(u,v,1.342,.188,2.317,a)
      else if(type==='pay')solid(u,v,.871,.721,2.171,a)
      else if(type==='tap')solid(u,v,.235,.18,1.418,a)
      else if(type==='light')solid(u,v,.127,.133,4.128,a)
      else solid(u,v,.689,.541,1.03,a,false)
    }
    phy.headers.box(...world((canopy+end)*.5,0),end-canopy,3.917,theta,deck(end)+2.737,.803)
    if(panes)panes.frame(cx,0,cz,theta,()=>{
      const glass=0xb8d1d4
      panes.face(wall+.534,deck(wall)+1.068,0,2.1,2.106,glass)
      panes.face(enclose,deck(enclose)+1.437,0,6.59,2.52,glass)
      for(const side of [-1,1])panes.face(enclose+side*3.275,deck(enclose)+1.438,-.548,1.162,2.513,glass,0,half)
      panes.quad([canopy,deck(canopy)+3.174,1.985],[end,deck(end)+3.174,1.985],[end,deck(end)+3.174,-1.985],[canopy,deck(canopy)+3.174,-1.985],glass)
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
        if(i>0&&i<4){
          strip(side,.028,.466,tactile,45,.005)
          strip(side,.466,.486,0x85765d,STONE,.007)
        }
        strip(side,0,.028,metal,STEEL,.009)
      }
    }
    for(let u=-h;u<h;u+=1.917){
      m.horizontal(u,deck(u)+.009,0,.014,width(u)*2-.06,0x86847e)
    }
    for(const car of cars)if(car.gap){
      const u=canopy+6.43+car.offset+car.door
      const span=car.gap*.5+.198
      for(const v of [-1,1]){
        const a=u-span*v,b=u+span*v
        const p=(t:number,d:number):V=>[t,deck(t)+.014,v*(width(t)-d)]
        m.quad(p(a,.029),p(b,.029),p(b,.466),p(a,.466),0x353b3d,45)
      }
    }
    m.frame(wall,deck(wall),0,0,()=>anchor(m,gfx,park))
    for(const [u,v,a,w] of benches(s))m.frame(u,deck(u),v,a,()=>seat(m,w,u<h-15.15))
    for(const [type,u,v,a] of items)m.frame(u,deck(u),v,a,()=>{
      if(type==='pay')kiosk(m,gfx)
      if(type==='tap')validator(m)
      if(type==='light'){
        m.post(0,-.106,0,4.245,.078,smoke,9,.069,STEEL)
        m.box(0,4.161,0,.779,.081,.169,smoke)
        m.box(0,4.112,0,.731,.022,.141,ivory,LIGHT)
      }
      if(type==='waste'){
        m.box(0,.481,0,.685,.958,.496,smoke,STEEL)
        m.box(0,1.017,0,.689,.156,.528,iron)
        for(const j of [0,1]){
          m.box((j-.5)*.336,.411,.25,.319,.686,.013,j?0x3c7698:0x7f8584,STEEL)
          m.box((j-.5)*.336,.86,.25,.24,.128,.02,black)
        }
      }
      if(type==='info'){
        m.box(0,1.382,0,1.332,1.848,.163,smoke,STEEL)
        for(const j of [-1,1])m.box(j*.624,.335,0,.075,.695,.081,smoke,STEEL)
        for(const face of [0,pi])m.frame(0,0,0,face,()=>{
          m.box(0,1.393,.088,1.218,1.716,.019,0xeee8dc)
          gfx.poster.sign(m,'ION light rail',0,2.108,.111,1.195,.216,0,0x274f85,ivory)
          m.box(-.436,1.275,.114,.027,1.18,.009,0x225391)
          for(let n=0;n<14;n++){
            const z=1.854-n*.088
            m.box(-.436,z,.129,.052,.051,.008,0x1d4373)
            m.box(-.055,z,.116,n%4===1?.47:.61,.017,.011,0x707b82)
          }
        })
      }
    })
    // Mullions and the frosted stripe of the weather enclosure.
    for(let i=0;i<=4;i++){
      const u=enclose+(i-2)*1.637
      m.box(u,deck(u)+1.389,0,.046,2.769,.055,metal,STEEL)
      m.box(u,deck(u)+.134,0,.098,.242,.078,iron,STEEL)
    }
    m.box(enclose,deck(enclose)+1.342,0,6.533,.076,.029,0xbaccce)
    for(let i=-39;i<=39;i++){
      const u=enclose+i*.081
      for(const y of [1.445,2.215])m.box(u,deck(enclose)+y,0,.032,.03,.022,0xe7edeb)
    }
    for(const end of [-1,1])for(const face of [0,pi])m.frame(enclose+end*2.5,deck(enclose),0,face,()=>{
      m.box(0,1.184,.025,.218,.218,.016,0x2363ab)
      m.post(-.038,1.229,.042,.047,.023,ivory,8)
      m.tube([-.039,1.219,.041],[-.012,1.144,.041],.011,.011,ivory,6)
      m.tube([-.013,1.15,.041],[.044,1.15,.041],.011,.011,ivory,6)
      for(let j=0;j<9;j++){
        const p=(a:number):V=>[-.021+.052*Math.cos(a),1.137+.052*Math.sin(a),.042]
        m.tube(p(1.7+j*.52),p(2.22+j*.52),.007,.007,ivory,4)
      }
    })
    m.box(enclose,deck(enclose)+2.711,0,6.571,.114,.089,iron,STEEL)
    for(const j of [-1,1]){
      const u=enclose+j*3.275
      m.box(u,deck(u)+1.398,-1.138,.046,2.762,.047,metal,STEEL)
      m.box(u,deck(u)+1.342,-.563,.029,.076,1.147,0xbaccce)
    }
    for(const u of [stem,...support]){
      const base=deck(u)
      m.post(u,base,0,3.137,.127,0x747f86,12,.126,STEEL)
      m.post(u,base,0,.083,.211,metal,12,.197,STEEL)
      m.box(u,base+3.046,0,.174,.18,u===stem?.518:3.975,smoke,STEEL)
    }
    // Crosswise electronic boards and their roof bracket. Transit updates
    // the two faces of this enclosure from the running timetable.
    const u=canopy+11.548
    m.box(u,deck(u)+2.64,0,.167,.389,1.623,black,STEEL)
    m.box(u,deck(u)+2.956,0,.074,.261,.628,iron,STEEL)
    for(const s of [-1,1]) {
      const v=s*1.927
      m.tube([canopy,deck(canopy)+3.182,v],[end,deck(end)+3.182,v],.076,.076,metal,5,STEEL)
      m.tube([canopy,deck(canopy)+3.098,s*.328],[end,deck(end)+3.098,s*.328],.104,.104,smoke,4,STEEL)
      const title=park?'Laurier – Waterloo Park':'University of Waterloo'
      for(const i of [0,4]) {
        const x=(support[i]+support[i+1])*.5
        if(s===1){
          m.box(x,deck(x)+2.78,0,3.774,.419,.291,iron,STEEL)
          m.box(x,deck(x)+2.544,0,3.013,.018,.092,0xfffbe2,LIGHT)
        }
        gfx.poster.sign(m,title,x,deck(x)+2.78,s*.162,3.255,.286,s===1?0:pi,0x202930,ivory)
        m.post(x,deck(x)+2.826,s*1.533,.24,.035,smoke,6)
        m.post(x,deck(x)+2.761,s*1.533,.098,.132,ivory,10,.046)
        m.post(x,deck(x)+2.686,s*1.533,.077,.059,iron,10,.108)
      }
      const middle=stem+2.124
      if(s===1){
        m.box(middle,deck(middle)+3.193,0,4.4,.179,.737,metal,STEEL)
        m.box(middle,deck(middle)+2.827,0,4.196,.512,.235,smoke,STEEL)
      }
      gfx.poster.sign(m,s===1?'ION   301   Fairway   →':'ION   301   Conestoga   →',middle,deck(middle)+2.834,s*.132,4.02,.381,s===1?0:pi,0x293538,ivory)
    }
    for(let i=0;i<=17;i++){
      const u=canopy+(end-canopy)*i/17
      m.box(u,deck(u)+3.144,0,.063,.103,3.965,metal,STEEL)
    }
  })
}
