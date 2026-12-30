import {patioSeat} from './things/restaurant-seating/groups.ts'
import {Batch,BOARD,BRICK,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,WOOD,type V} from './mesh.ts'
import {local,type Pt} from './geo.ts'
import {strips,type Layout,type Edge} from './layout.ts'
import type {Signs} from './graphics.ts'
import type {Activity} from './actions.ts'
import type {Physics} from './physics.ts'
import type {Tenant} from './shops-plan.ts'
import {XIANG,KISMET,QING,SOUPER,AUNTY,SHAW,ROOSTER,ZAIKA,VISION,POPEYE,MOLLY} from './shops-east-plan.ts'

const white=0xfff7eb,ink=0x232123,taupe=0xbaaa93,brown=0x715445,cork=0x906042,walnut=0x573d2f
const fair=0xbdb09e,dark=0x29282a,green=0x145036

// Register the boundary, furniture and seat anchors from the same floor
// drawing used to build the sidewalk. Coordinates face out from the glass.
export function diningWalk(l:Layout,e:Edge,t:Tenant,m?:Batch,signs?:Signs,phy?:Physics,site?:Activity,windows?:Batch){
  const {id}=t,w=e.length,h=l.b.base
  const at=(x:number,z:number)=>local(e.x,e.z,e.yaw,x,z)
  function solid(x:number,z:number,a:number,b:number,height:number,opaque=false){
    phy?.outdoor.box(...at(x,z),a,b,e.yaw,h-.114,height+.114,opaque)
  }
  function seat(x:number,z:number,a:number,center:number){
    const [u,v]=at(x,z)
    if(site)patioSeat(site,'molly',...at(center,z),e.yaw,site.seat(u,h,v,e.yaw+a))
  }
  const depth=walkDepth(id)
  const posts:Pt[]=[]
  if(id===XIANG)posts.push([-w/2+3.105,2.964],[w/2+.352,2.964])
  if(id===KISMET)posts.push([-.212*w,1.711],[w/2-.146,1.711])
  if(id===QING)posts.push([.327*w,1.711])
  if(id===SOUPER)posts.push([-w/2+.125,1.711],[w/2-.166,1.711])
  if(id===AUNTY||id===SHAW||id===ROOSTER){
    const v=id===SHAW?31.203:id===ROOSTER?40.926:l.doors[0]===e.door?19.043:26.083
    const line=id===SHAW?[32.42,36.93]:id===ROOSTER?[41.439,49.144,55.067]:
      v===19.043?[19.246,23.478]:[27.949]
    for(const p of line)posts.push([p-v-w/2,depth-.16])
  }
  if([VISION,POPEYE,ZAIKA].includes(id))posts.push([-w/2+.078,depth-.18])
  if(id===POPEYE)posts.push([w/2-.136,depth-.18])
  for(const [x,z] of posts){
    const lower=id===AUNTY||id===SHAW||id===ROOSTER
    solid(x,z,.282,.291,lower?2.221:2.807,true)
    if(!m)continue
    if(lower){
      const c=id===ROOSTER?taupe:0x343134
      m.box(x,1.087,z,.269,2.253,.244,c,SLATS)
      for(const s of [-1,1])m.box(x+s*.122,1.087,z,.039,2.254,.322,c)
      m.box(x,.051,z,.321,.144,.334,0x665f5a,STONE)
      if(id===AUNTY&&e.door===l.doors[0]){
        m.box(x,.579,z,.281,1.004,.344,0xb7a28e,SLATS)
        for(let j=1;j<9;j++)m.box(x,.091+j*.11,z+.171,.264,.011,.019,0x6c5d52)
        for(const s of [-1,1])m.box(x+s*.12,.584,z,.049,1.029,.361,0xd4c6b0)
      }
      continue
    }
    m.box(x,1.293,z,.276,2.862,.265,taupe,SLATS)
    for(const side of [-1,1])m.box(x+side*.122,1.284,z,.053,2.866,.319,0xc5b7a4)
    m.box(x,.067,z,.319,.138,.332,0x675944,STONE)
  }
  if(id===KISMET){
    for(const [x,len] of [[-1.856,4.341],[3.263,1.412]]){
      solid(x,1.532,len,.31,1.039)
      m?.box(x,.859,1.532,len,.292,.054,0x97694e,BOARD)
      for(const s of [-1,1])m?.box(x+s*(len/2-.054),.549,1.536,.061,1.102,.063,dark,STEEL)
      for(const y of [.237,.706,1.012])m?.box(x,y,1.534,len,.077,.079,dark,STEEL)
    }
  }
  if(id!==MOLLY)return
  const xmin=-3.962,xmax=5.899,zmax=4.502
  m?.box(.964,-.131,zmax*.5,9.994,.295,zmax,0x896044,BOARD)
  for(const x of [xmin+.583,xmax-.697]){
    m?.post(x,1.724,zmax,.285,.196,cork,8,.27,WOOD)
    for(let i=-2;i<=2;i++)m?.post(x+.089*i,1.944,zmax+.033*Math.cos(i),.211,.086,i%2?0xac1847:green,7,.058)
  }
  for(const s of [-1,1]){
    const x=s<0?xmin:xmax
    solid(x,2.279,.126,4.562,2.07,true)
    for(let k=0;k<6;k++)m?.box(x,.091+.158*k,zmax/2,.094,.131,zmax,cork,WOOD)
    windows?.face(x,1.459,zmax/2,zmax,1.025,0x9baba6,0,s*Math.PI/2)
  }
  for(const [a,b] of [[xmin,-.362],[1.071,xmax]]){
    solid((a+b)/2,zmax,b-a,.122,2.073,true)
    for(let j=0;j<6;j++)m?.box((a+b)/2,.091+.158*j,zmax,b-a,.131,.096,cork,WOOD)
    windows?.face((a+b)/2,1.444,zmax,b-a,1.039,0x9baba6)
    for(let i=1;i<3;i++)m?.box(a+(b-a)*i/3,1.447,zmax,.055,1.033,.059,cork)
    m?.box((a+b)/2,1.996,zmax,b-a,.092,.114,walnut)
    m?.box((a+b)/2,2.424,zmax,b-a,.142,.125,cork,WOOD)
  }
  for(const x of [xmin,-2.322,-.362,1.071,3.396,xmax]){
    m?.box(x,1.208,zmax,.088,2.491,.12,cork,WOOD)
    if(x===xmin||x===xmax)m?.box(x,2.383,zmax/2,.176,.137,zmax,cork,WOOD)
  }
  if(m&&signs){
    signs.sign(m,'Molly’s patio',3.413,.609,zmax+.068,3.046,.938,0,0x1c1b18,white,'shop')
    m.post(xmin,2.025,zmax,1.728,.012,white,6)
    signs.sign(m,'Canada',xmin+.563,3.393,zmax,1.125,.622,0,0xfbfbf4,0xd61523,'shop')
  }
  for(const x of [-2.486,2.214,4.601])for(const z of [1.216,3.127]){
    solid(x,z,1.747,.79,.952)
    m?.post(x,.023,z,.066,.278,ink,12)
    m?.post(x,.053,z,.653,.042,green,7)
    for(let k=0;k<5;k++)m?.box(x,.727,z+(k-2)*.158,.976,.054,.148,cork,BOARD)
    for(const s of [-1,1]){
      const a=-s*Math.PI/2,u=x+s*.689
      seat(u,z,a,x)
      if(m)m.frame(u,.022,z,a,()=>{
        for(const f of [-1,1])for(const g of [-1,1])m.box(f*.187,.223,g*.176,.048,.444,.058,walnut,WOOD)
        for(let j=0;j<4;j++)m.box(0,.418,(j-1.5)*.117,.416,.05,.105,cork,BOARD)
        m.box(0,.74,-.18,.397,.372,.048,walnut,WOOD)
      })
    }
    if(z>2&&m){
      m.post(x,.72,z,1.647,.029,white,9)
      m.post(x,2.307,z,.413,1.065,0x21365c,8,.075,PAINT)
    }
  }
}

function walkDepth(id:number){
  if(id===XIANG)return 3.097
  if(id===KISMET||id===QING||id===SOUPER)return 1.947
  if(id===AUNTY||id===SHAW||id===ROOSTER)return 1.837
  if(id===MOLLY)return 1.066
  return 2.322
}
export function fascia(m:Batch,signs:Signs,t:Tenant,name:string,x:number,y:number,z:number,w:number,h:number){
  m.box(x,y,z-.114,w+.076,h+.085,.221,0x312c2a)
  m.box(x,y,z-.017,w+.031,h+.041,.056,t.back)
  signs.sign(m,name,x,y,z+.023,w,h,0,t.back,t.ink,'shop',t.sub)
}
function gable(m:Batch,x:number,depth:number,half:number,y:number,rise:number,d:number,c:number){
  const a:V=[x-half,y,depth],b:V=[x+half,y,depth],peak:V=[x,y+rise,depth]
  const back:V=[x,y+rise,-d]
  m.tri(a,b,peak,c,SLATS)
  m.quad(a,peak,back,[a[0],y,-d],0x634e41,28)
  m.quad(peak,b,[b[0],y,-d],back,0x634e41,28)
  for(const p of [a,b]){
    m.tube(p,peak,.113,.092,brown,6)
    m.tube([p[0],p[1]-.08,p[2]-.04],[x,peak[1]-.153,peak[2]-.04],.08,.08,c,6)
  }
}
function arcadeEnd(id:number){
  return id===XIANG||id===KISMET||id===QING||id===SOUPER
}
function endCover(m:Batch,id:number,w:number,h:number,z:number){
  const corner=id===XIANG,low=corner?2.268:2.452,high=corner?3.681:3.847
  const a=corner?3.083:0,b=corner?1.433:0,x=(a+b)/2,width=w+b-a
  m.box(0,(h+low)/2,-.04,w,h-low+.092,.143,taupe,SLATS)
  m.box(x,low+.067,z/2-.041,width,.145,z+.166,0xcebda7,BOARD)
  m.box(x,(low+high)/2,z-.08,width,high-low,.219,taupe,SLATS)
  for(let j=0;j<12;j++){
    m.box(x,low+(j+.5)*(high-low)/12,z+.039,width,(high-low)/12-.007,.044,0xc3b29d,BOARD)
  }
  m.box(x,high+.021,z+.032,width,.115,.186,0x5a493b)
  m.box(x,low+.043,z+.032,width,.089,.129,0xb19f8e)
  m.box(x,-.128,z*.543,width,.273,z*1.116,fair,STONE)
  for(let i=0;i<3;i++){
    const u=x+width*(i-1)/3
    m.post(u,low-.013,z*.545,.036,.107,0x634f3e,10)
    m.post(u,low-.018,z*.545,.012,.079,0xffe7c4,10,.083,LIGHT)
  }
}
function lowerCover(m:Batch,id:number,w:number,h:number,z:number,first:boolean){
  const low=2.204,high=3.696,tone=id===ROOSTER?taupe:0x413d3f
  m.box(0,(h+low)/2,-.044,w,h-low+.089,.151,0x8d6956,BRICK)
  m.box(0,low+.063,z/2-.039,w,.126,z+.136,0x9f8d77,BOARD)
  m.box(0,(low+high)/2,z-.118,w,high-low,.216,0x2b2929,SLATS)
  for(let j=0;j<13;j++){
    const y=low+(j+.5)*(high-low)/13
    m.box(0,y,z+.003,w,(high-low)/13-.008,.039,tone,BOARD)
    m.box(0,y-.047,z+.029,w,.011,.018,0x201f21)
  }
  for(const y of [high,low])m.box(0,y,z+.026,w,.059,.134,0x282527)
  if(first||id===ROOSTER){
    const x=(first?-1:1)*(w-.088)/2
    m.box(x,(high+low)/2,z/2,.095,high-low,z+.052,tone,SLATS)
    m.box(x,high,z/2,.121,.067,z+.108,0x292728)
  }
  const n=Math.max(2,Math.round(w/2.253)),span=z+.587
  m.box(0,-.141,span/2,w,.291,span,0xb8afa2,STONE)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    m.post(x,low-.018,z*.51,.036,.121,0x56473f,12)
    m.post(x,low-.023,z*.51,.012,.087,0xffe3b8,12,.087,LIGHT)
    m.box(x,.005,span/2,.011,.005,span,0x877564)
  }
}
function cover(m:Batch,l:Layout,e:Edge,t:Tenant){
  const {id}=t,h=l.b.h,w=e.length,z=walkDepth(id)
  if(arcadeEnd(id))return endCover(m,id,w,h,z)
  if(id===AUNTY||id===SHAW||id===ROOSTER)return lowerCover(m,id,w,h,z,id===AUNTY&&l.doors[0]===e.door)
  const panel=t.style==='flat'?0x39393c:t.style==='brick'?0x90705b:taupe
  const bottom=2.687,lip=4.238
  m.box(0,(h+2.492)/2,-.031,w,h-2.492,.127,panel,SLATS)
  m.box(0,2.695,z/2-.044,w,.181,z+.238,0xc5bba8,BOARD)
  m.box(0,(lip+bottom)/2,z-.097,w,lip-bottom,.227,panel,SLATS)
  for(let i=0;i<12;i++)m.box(0,bottom+i*.132,z+.042,w,.123,.056,panel,BOARD)
  for(const y of [lip,bottom])m.box(0,y,z+.046,w,.091,.131,id===MOLLY?walnut:dark)
  const ridge=t.style==='brick'?6.785:t.style==='flat'?6.344:5.922
  const run=t.style==='brick'?6.739:t.style==='flat'?8.433:6.338
  const a:V=[-w/2,lip+.063,z+.106],b:V=[w/2,lip+.063,z+.106]
  const c:V=[-w/2,ridge,-run],d:V=[w/2,ridge,-run]
  const depth=id===MOLLY?14.421:l.size[1]
  const u:V=[-w/2,h,-depth],v:V=[w/2,h,-depth]
  m.quad(a,b,d,c,0x624a41,28)
  m.quad(c,d,v,u,0x634b42,28)
  for(const [p,q,r] of [[a,c,u],[b,d,v]]){
    m.tri(p,q,r,panel,SLATS);m.tri(r,q,p,panel,SLATS)
  }
  if(id===POPEYE)gable(m,.52,z+.165,3.198,4.252,1.622,5.182,panel)
  if(id===MOLLY)gable(m,.999,z+.27,5.327,4.244,1.645,8.919,panel)
  const n=Math.max(2,Math.round(w/2.362))
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    m.post(x,2.582,z*.652,.038,.131,0x3b3832,12)
    m.post(x,2.569,z*.652,.029,.112,0xffe6bc,12,.112,LIGHT)
  }
  m.box(0,-.161,z*.547,w,.344,z*1.093,fair,STONE)
}

export function streetGlass(m:Batch,windows:Batch,e:Edge,t:Tenant,framing=0x211f1f,left=.029,right=.029){
  const w=e.length,d=e.door!,x=d.t-w/2
  for(const [u,n] of [[left,-1],[right,1]]){
    const a=n*(w-u)/2
    if(u>.08)m.box(a,1.339,.008,u,2.678,.181,0x916b52,BRICK)
  }
  for(const [start,end] of strips(e)){
    const a=Math.max(start,left),b=Math.min(end,w-right)
    if(b-a<.048)continue
    const span=b-a,u=(a+b-w)/2
    const count=Math.max(1,Math.round(span/(t.id===XIANG?.815:t.id===AUNTY?1.433:1.371)))
    const sill=t.id===XIANG||t.id===AUNTY?.366:.136
    m.box(u,sill*.5,.032,span,sill,.168,framing)
    m.box(u,2.584,.021,span,.141,.159,framing)
    m.box(u,2.267,.032,span,.071,.112,framing)
    for(let i=0;i<=count;i++)m.box(a-w/2+span*i/count,1.278,.044,.061,2.606,.154,framing)
    windows.face(u,(sill+2.532)/2,.053,span,2.532-sill,0x92aaa7)
  }
  m.box(x,2.455,.017,d.w+.043,.275,.124,framing)
  windows.face(x,2.407,.088,d.w-.084,.156,0x97aaa6)
}

function paperFront(m:Batch,e:Edge,t:Tenant,signs:Signs,name:string){
  const w=e.length,d=e.door!,x=d.t-w/2,id=t.id
  const side=x<0?1:-1
  function poster(i:number,u:number,v:number,width:number,height:number,title=name+' window '+i){
    signs.sign(m,title,u,v,.148,width,height,0,white,ink,'art')
    m.face(u,v,.139,width,height,0xd9d8cd,0,Math.PI)
  }
  if(id===XIANG){
    const a=x+d.w/2+.05,span=w/2-a-.04
    for(let i=0;i<7;i++)poster(i,a+(i+.5)*span/7,1.464,span/7-.071,2.093)
    for(let j=0;j<2;j++)poster(j+1,-w/2+.956+j*.741,1.442,.507,1.318)
  }else if(id===AUNTY&&name===t.sign){
    // A sliding pickup pane, with the bell to its left, occupies only
    // the first panel. The remaining two are covered right up to the lintel.
    const a=x+d.w/2,b=w/2-.044,span=(b-a)/3,order=a+span/2
    m.box(order,1.284,.126,span,.043,.064,dark)
    m.box(order,1.949,.126,span,.056,.064,dark)
    poster(0,order,.79,span-.059,.841,'Aunty pickup')
    poster(0,order-.247,1.622,.583,.39,'Aunty bell')
    poster(0,x-1.228,1.397,.739,.448,'Aunty lunch')
    poster(1,x-.979,.782,.721,.498,'Aunty lunch')
    poster(0,b-span,1.294,span*2-.045,1.864,'Aunty catering')
    for(const u of [a+.146,b-.126])poster(0,u,1.295,.198,1.883,'Aunty trim')
  }else if(id===QING){
    poster(0,x-.988,1.907,.635,.824)
    poster(1,x+1.113,.767,.679,.771)
    m.box(x-1.486,.877,.123,1.774,.628,.016,0xd6d3cb)
  }else if(id===SHAW||id===SOUPER||id===ROOSTER||id===ZAIKA){
    for(let i=0;i<2;i++)poster(i,x+side*(1.561+i*.852),1.242,.757,1.198)
  }else if(id===VISION||id===POPEYE){
    signs.sign(m,t.sign,x+side*1.647,1.445,.132,1.971,.451,0,t.back,t.ink,'shop',t.sub)
  }
  if(id!==VISION&&id!==POPEYE&&name!=='Cluck Clucks'){
    const offset=id===QING?-1.772:id===XIANG?-.969:id===AUNTY?-.936:side*(.564+d.w/2)
    signs.sign(m,'OPEN',x+offset,id===AUNTY?1.821:1.991,.159,id===AUNTY?.478:.66,id===AUNTY?.214:.276,0,0x241c28,0xfb4649)
  }
}

export function universityFront(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs,t:Tenant){
  const {id}=t,w=e.length,z=walkDepth(id),d=e.door!
  const left=id===KISMET?w*.243:id===QING?w*.184:id===ROOSTER?w*.163:id===SHAW?w*.271:.096
  const right=id===KISMET?w*.189:id===QING?w*.191:id===ROOSTER?w*.34:id===SHAW?w*.127:.091
  cover(m,l,e,t)
  if(id===AUNTY)streetGlass(m,windows,e,t,ink,.169,l.doors[0]===d?.044:w-1.287)
  else streetGlass(m,windows,e,t,id===MOLLY?green:ink,left,right)
  diningWalk(l,e,t,m,signs,undefined,undefined,windows)
  const name=id===AUNTY&&l.doors[1]===d?'Cluck Clucks':t.sign
  if(id===MOLLY){
    signs.sign(m,name,.995,3.734,z+.157,5.827,1.139,0,t.back,t.ink,'shop',t.sub)
    for(const x of [-1.971,1.027,3.984]){
      m.box(x,4.171,z+.406,.054,.057,.842,dark,STEEL)
      m.post(x,4.004,z+.772,.186,.153,ink,10,.062)
      m.post(x,3.994,z+.772,.014,.139,0xffedab,10,.139,LIGHT)
    }
    m.box(-4.214,.989,.078,.746,1.978,.066,green,WOOD)
    // Keep the west threshold clear, with the logo beside it.
    signs.sign(m,'Molly’s shield',-4.211,1.628,.158,.698,.683,0,green,white,'shop')
  }else if(id===AUNTY){
    const first=d===l.doors[0]
    const u=first?23.6-19.043-w*.5:30.414-26.083-w*.5
    signs.sign(m,name,u,2.912,z+.119,first?7.012:4.75,first?1.37:1.289,0,t.back,t.ink,'art')
  }else if(id===SHAW){
    signs.sign(m,name,.776,2.929,z+.115,6.623,1.146,0,t.back,t.ink,'art')
  }else if(id===ROOSTER){
    fascia(m,signs,t,name,0,2.948,z+.193,w*(t.span??.89),t.height??1.1)
  }else{
    const size=id===XIANG?4.852:w*(t.span??.943)
    const x=id===XIANG?.039*w:id===QING?-.034*w:id===KISMET?.014*w:0
    const y=id===XIANG?2.958:arcadeEnd(id)?3.106:3.431
    fascia(m,signs,t,name,id===XIANG?2.57:x,y,z+.221,size,t.height??1.1)
    if(id===KISMET){
      m.box(w/2+.315,3.138,.031,.081,1.452,3.196,taupe,SLATS)
      signs.sign(m,'Kismet gable',w/2+.372,3.136,.031,2.636,1.322,Math.PI/2,t.back,t.ink,'shop')
    }
    if(id===XIANG){
      m.box(5.979,2.791,-.857,.112,.913,3.836,0x6a3027)
      signs.sign(m,t.sign,6.043,2.791,-.857,3.826,.9,Math.PI/2,t.back,t.ink,'shop',t.sub)
    }
  }
  paperFront(m,e,t,signs,name)
}
