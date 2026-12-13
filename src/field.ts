import {icefieldEntrance,grandstand as stand,warrior as w} from './grounds.ts'
import {Batch,STEEL,LIGHT,STONE,PAINT,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import type {Graphics} from './graphics.ts'
import type {Physics} from './physics.ts'
const pi=Math.PI,half=pi*.5
const gold=0xf5bd32,steel=0x59616a,silver=0xb9c0c6,snow=0xf6f3e9,pitch=0x367246
const black=0x1a1d20,green=0x305d40,brass=0xa77f29,rail=0x969a9e
const posts=[
  [-49.6,44.7],[-15.6,44.6],[18.1,44.3],[50,45.2],
  [-49.1,-40.6],[-16.6,-52.9],[50.6,-40.9],[20.8,-57.2]
]
function football(m:Batch,gfx:Graphics){
  const {poster}=gfx
  const ink=(title:string,x:number,z:number,width:number,d:number,rotation:number,paper:number,style='art')=>{
    if(!poster.tile){poster.sign(m,title,0,0,0,width,d,0,paper,snow,style);return}
    const uv=poster.tile(title,paper,snow,style)
    m.horizontal(x,.005,z,width,d,paper,style==='art'?51:52,rotation,uv)
  }
  const end=50.292,hw=29.718
  const stripe=(x:number,z:number,dx:number,dz:number,col=snow,y=.017,a=0)=>m.horizontal(x,y,z,dx,dz,col,50,a)
  // Perimeter turf, 110-yard field and two 20-yard end zones.
  m.horizontal(0,0,0,143.012,71.41,green,50)
  m.horizontal(0,.001,0,149.429,64.705,green,50)
  for(const s of [-1,1])for(const k of [-1,1]){
    m.tri([s*71.41,0,k*32.22],[s*71.41,0,k*35.705],[s*74.71,0,k*32.22],green,50)
    m.tri([s*71.41,0,k*32.22],[s*74.71,0,k*32.22],[s*71.41,0,k*35.705],green,50)
  }
  m.horizontal(0,.003,0,100.594,59.571,pitch,50)
  ink('Warriors crest field',0,0,13.775,13.354,pi,pitch)
  for(const s of [-1,1]){
    m.horizontal(s*59.439,.003,0,18.286,59.436,black,50)
    const c=s<0?'WARRIORS':'WATERLOO'
    ink(c+' endzone',s*59.44,0,55.238,7.322,-s*half,black)
    stripe(s*69.038,0,.915,61.277)
    stripe(0,s*30.175,138.972,.914)
    stripe(s*end,0,.338,59.583)
    for(let i=0;i<=110;i++){
      const x=(i-55)*.9144
      const unit=i%5===0
      if(unit&&s>0&&i&&i<110){
        if(Math.abs(x)<6.383)for(const v of [-1,1])stripe(x,17.941*v,.134,23.524)
        else stripe(x,0,.134,59.437)
      }
      stripe(x,s*29.267,.107,.919)
      stripe(x,s*7.449,.095,.802)
      if(unit)stripe(x,7.45*s,.398,.106)
    }
    for(const dir of [-1,1]){
      for(let value=10;value<=50;value+=10){
        const x=dir*(55-value)*.9144
        ink(''+value,x,s*18.778,3.481,2.363,s<0?pi:0,pitch,'yard')
        const dx=x+dir*2.05,z=s*18.598
        stripe(dx,z,.646,.133,snow,.016,.438*s*dir)
        stripe(dx,z+s*.229,.646,.133,snow,.016,-.438*s*dir)
      }
    }
    for(const u of [-1,1]){
      const x=end*u
      m.post(x,.031,s*(hw+.245),.444,.066,0xe27526,4)
    }
  }
  // Secondary ochre lines are the other sports sharing the carpet.
  for(const s of [-1,1]){
    stripe(0,s*31.944,100.59,.074,brass,.019)
    stripe(s*50.281,0,.078,63.912,brass,.019)
    stripe(s*33.814,0,.064,40.291,brass,.019)
    stripe(s*44.785,0,.068,18.318,brass,.019)
    for(const k of [-1,1]){
      stripe(s*42.033,k*20.16,16.5,.069,brass,.019)
      stripe(s*47.543,k*9.166,5.511,.069,brass,.019)
    }
  }
  for(const s of [-1,0,1]){
    const angle=s?.931:pi
    for(let j=0;j<98;j++){
      const t=((j+.5)/49-1)*angle,r=9.15,a=t+(s===0?0:s>0?-half:half)
      stripe(39.27*s+r*Math.sin(a),r*Math.cos(a),r*angle/48.21,.065,brass,.023,a)
    }
  }
  for(const s of [-1,1])m.frame(s*end,0,0,s>0?0:pi,()=>{
    m.post(.722,-.023,0,1.896,.204,black,15)
    m.post(.722,.083,0,.065,.211,steel,15)
    m.post(.722,1.889,0,.796,.095,0xfada41,11)
    m.tube([.722,2.659,0],[0,3.046,0],.097,.091,0xfada41,12)
    m.tube([0,3.049,-2.802],[0,3.049,2.802],.076,.076,0xfada41,11)
    for(const d of [-1,1]){
      m.post(0,3.024,d*2.787,9.118,.065,0xffdf3a,10,.055)
      m.post(0,12.119,d*2.787,.102,.061,0xed903e,7)
      m.tri([0,12.194,d*2.787],[.371,12.12,d*2.781],[.012,12.087,d*2.793],0xef852d)
    }
  })
}
function lamps(m:Batch){
  m.post(0,-.64,0,1.066,.457,0xc3bcae,12,.442,STONE)
  m.post(0,.388,0,.117,.341,steel,12,.34,STEEL)
  m.post(0,.492,0,23.154,.236,0xa9b2b3,12,.144,STEEL)
  m.box(0,1.41,-.252,.366,.704,.232,rail,STEEL)
  for(const k of [-1,1]){
    m.box(k*.552,22.193,0,.041,2.807,.057,steel,STEEL)
    m.tube([0,20.162,0],[k*1.642,21.818,0],.047,.047,steel,7)
  }
  for(const h of [21.778,22.619,23.455]){
    m.box(0,h,0,3.777,.115,.112,rail,STEEL)
    for(let j=0;j<5;j++){
      const x=(j-2)*.841
      m.tube([x,h+.052,-.107],[x,h-.036,.071],.184,.181,steel,8)
      m.tube([x,h-.032,.033],[x,h-.195,.304],.191,.339,silver,10,STEEL)
      m.tube([x,h-.194,.304],[x,h-.229,.369],.317,.319,steel,10)
      m.tube([x,h-.229,.366],[x,h-.239,.381],.303,.303,0xe1e6df,10,STEEL)
    }
  }
}
export function soccer(m:Batch,wide=7.32,depth=1.795,height=2.438){
  const w=wide/2
  for(const k of [-1,1]){
    m.post(k*w,.014,0,height,.059,snow,8)
    m.tube([k*w,height,0],[k*w,height*.865,-depth*.543],.039,.038,snow)
    m.tube([k*w,height*.865,-depth*.543],[k*w,.035,-depth],.038,.036,silver)
    m.tube([k*w,.047,-depth],[k*w,.047,0],.041,.038,snow)
  }
  for(const [z,h] of [[0,height],[-depth*.543,height*.865],[-depth,.042]])m.tube([-w,h,z],[w,h,z],.055,.055,snow,9)
  const line=(a:V,b:V)=>m.tube(a,b,.005,.005,0xbebfb4,3,0,false)
  const loops=Math.ceil(wide/.19)
  for(let i=1;i<loops;i++){
    const x=wide*i/loops-w
    line([x,height,0],[x,height*.862,-depth*.543])
    line([x,height*.862,-depth*.543],[x,.058,-depth])
  }
  for(let j=1;j<13;j++){
    const y=height*j/13,t=y/height
    const z=-depth*(t<.865?1-t*.528:.543*(1-(t-.865)/.135))
    line([-w,y,z],[w,y,z])
    for(const side of [-1,1])line([w*side,y,0],[w*side,y,z])
  }
  for(const k of [-1,1])for(let j=1;j<10;j++){
    const t=j*.1,y=height*(t<.543?1-.248*t:(1-t)/.528)
    line([k*w,.034,-depth*t],[k*w,y,-depth*t])
  }
}
function stands(phy:Physics,m?:Batch){
  const {front,middle,rows,depth,rise,left,right,aisles}=stand
  const back=front-rows*depth,top=rows*rise
  const widths=[left,...aisles,right],gaps=.939
  const wall=(u:number,v:number,x:number,z:number,base:number,h:number,watch=true)=>
    phy.outdoor.line(w.world(u,v),w.world(x,z),.031,w.y+base,w.y+base+h,watch)
  if(!m){
    for(const x of [left,right])wall(x,front,x,back,-.76,top+1.927)
    for(const k of [-1,1]){
      wall(k<0?left:middle+9.713,back,k<0?middle-9.713:right,back,-.41,top+1.724)
      wall(middle+9.713*k,back,middle+9.713*k,-54.563,-.531,top+3.233)
      wall(middle+9.713*k,-54.563,middle,-54.563,-.61,top+3.277)
    }
    for(const i of [0,1,2,3,4]){
      const a=widths[i]+(i?gaps:.073),b=widths[i+1]-(i<4?gaps:.073)
      for(let j=0;j<rows-1;j++){
        const y=rise*(j+.518),z=front-(j+.746)*depth
        wall(a,z,b,z,y-.397,.929,false)
      }
    }
    for(let x=-9.117;x<=10.066;x+=4.724)phy.outdoor.circle(...w.world(x,-51.713),.087,w.y+top,2.827)
    wall(-8.736,-52.42,9.665,-52.42,top,1.21,false)
    return
  }
  const assembly=(a:number,b:number,z:number,y:number)=>{
    m.box((a+b)/2,y-.069,z,b-a,.114,depth+.015,0xbfc0bb,STEEL)
    m.box((a+b)/2,y-rise*.5,z+depth*.5,b-a,rise,.035,steel,STEEL)
    for(const c of [-1,1])m.box((a+b)/2,y,z+c*.37,b-a,.024,.019,0xe1e1dd,STEEL)
  }
  const guard=(a:number,z:number,b:number,t:number,h:number,d:number,n:number)=>{
    for(const k of [.481,1.061])m.tube([a,h+k,z],[b,d+k,t],.033,.033,steel,8,STEEL)
    for(let j=0;j<=n;j++)m.post(a+(b-a)*j/n,h+(d-h)*j/n-.18,z+(t-z)*j/n,1.248,.036,silver,7,.037,STEEL)
  }
  m.frame(w.x,w.y,w.z,w.angle,()=>{
    for(let i=0;i<rows;i++){
      const v=front-(i+.5)*depth,h=(i+1)*rise
      assembly(left,right,v,h)
      for(const x of aisles){
        m.box(x,h-.254,v+depth*.76,1.82,.162,.389,rail,STEEL)
        m.box(x,h+.008,v+depth*.47,1.83,.033,.063,0xe5b536)
      }
      if(i===rows-1)continue
      for(let j=1;j<widths.length;j++){
        const a=widths[j-1]+(j>1?gaps:.073),b=widths[j]-(j<5?gaps:.073)
        const x=(a+b)/2
        m.box(x,h+.306,v-.196,b-a,.098,.318,0xdedfdc,STEEL)
        m.box(x,h+.265,v-.041,b-a,.083,.018,0x898c88)
        m.box(x,h+.194,v-.274,b-a,.229,.051,0x878d91,STEEL)
        for(let u=a+.136;u<b;u+=1.257)m.box(u,h+.166,v-.137,.034,.317,.162,steel,STEEL)
      }
    }
    for(let j=0;j<22;j++){
      const x=left+(right-left)*j/21
      m.tube([x,-.146,front-.309],[x,top-.13,back],.13,.132,steel,5)
      for(let k=0;k<4;k++){
        const y=top-rise*.624-k*depth*1.05,z=back+.122+k*2.358
        m.post(x,-.394,z,y+.235,.069,steel,6,.062,STEEL)
        if(k<3)m.tube([x,-.031,z+2.338],[x,y-.153,z],.044,.044,steel,5)
      }
    }
    for(const s of [-1,1]){
      const x=s===1?right:left,u=middle+9.721*s
      guard(x,front,x,back,.356,top,13)
      guard(u,back,x,back,top,top,12)
      guard(u,back,u,-54.608,top,top,4)
      m.box(u+.081*s,top+1.178,-52.963,.076,2.516,3.197,0xe0e0dc,STEEL)
    }
    m.box(middle,top-.067,-52.051,19.416,.159,5.131,0xaeb3b5,STEEL)
    m.box(middle,top+1.316,-54.55,19.407,2.718,.139,0xd9dad7,STEEL)
    m.box(middle,top+2.791,-52.11,19.762,.27,5.361,0xe6e5df,STEEL)
    for(let x=-9.117;x<=10.066;x+=4.724){
      m.post(x,-.399,-51.713,top+3.188,.061,silver,8,.065,STEEL)
      m.box(x,top+2.579,-52.223,.127,.117,5.082,silver,STEEL)
    }
    m.box(middle,top+.959,-52.422,18.437,.071,.626,0x808486,STEEL)
    for(let i=0;i<8;i++)m.box(middle+(i-3.5)*2.319,top+.427,-52.531,.07,.886,.563,steel)
    guard(middle-9.613,-51.77,middle+9.628,-51.77,top,top,13)
  })
}
export function field(site:CampusProps){
  const {physics:phy,plan,gfx}=site
  for(const k of [-1,1]){
    phy.outdoor.circle(...w.world(k*51.014,0),.216,w.y-.19,3.311)
    for(const i of [-1,1]){
      const z=8.286+k*i*3.625
      phy.outdoor.line(w.world(k*69.561,k*z),w.world(k*71.243,k*z),.078,w.y-.21,w.y+2.498)
    }
    phy.outdoor.line(w.world(k*71.124,k*4.625),w.world(k*71.124,k*11.914),.066,w.y-.21,w.y+2.47)
  }
  for(const z of [-15.991,-10.94,-6.862,-2.845])
    phy.outdoor.box(...icefieldEntrance.world(19.315,z),.735,.648,icefieldEntrance.angle,16.124,4.105)
  stands(phy)
  site.add(...w.world(0,-40),m=>stands(phy,m))
  site.add(w.x,w.z,m=>m.frame(w.x,w.y,w.z,w.angle,()=>{
    football(m,gfx)
    for(const k of [-1,1])m.frame(k*69.617,0,k*8.286,-k*half,()=>soccer(m))
  }))
  for(const [x,z] of posts){
    const [u,v]=w.world(x,z),h=plan.terrain.at(u,v)
    phy.outdoor.circle(u,v,.366,h-.18,24)
    site.add(u,v,m=>m.frame(u,h,v,w.angle+(z<0?0:pi),()=>lamps(m)))
  }
  for(const [x,z] of [[-13.065,35.362],[.298,35.362],[17.781,35.292],[-18.291,-37.051],[6.112,-37.022],[28.713,-35.06]]){
    const [u,v]=w.world(x,z),a=w.angle+(z<0?0:pi)
    const y=plan.floor(u,v)
    phy.outdoor.box(u,v,4.223,.501,a,y-.143,.669,false)
    site.add(u,v,m=>m.frame(u,y,v,a,()=>{
      m.box(0,.467,0,4.233,.077,.392,0xd5d6d4,STEEL)
      for(const n of [-1,0,1])m.box(n*1.749,.213,0,.133,.459,.511,steel,STEEL)
    }))
  }
}
