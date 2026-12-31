import {patioSeat} from './things/restaurant-seating/groups.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver} from './furniture.ts'
import {boxRing,inRing,clamp,local,random,type Pt,type Ring} from './geo.ts'
import {PHO,BANH,corner,cornerYaw} from './plaza.ts'
import {gateColumns,postRadius} from './patio-posts.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import {beverage,clamshells,down,illustration,pans,vent,GRANITE,LINO} from './takeout.ts'
import {dining,banquette,service,pastryCase} from './foodrow.ts'
import type {Room} from './room.ts'
import type {Signs} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {Activity} from './actions.ts'

const dark=0x1c1c1e,wall=0x30292a,wood=0x533025,fir=0x4c2e24,white=0xf6f0db,gold=0xbc7543
const perf=39,cedar=0x945132
const f=-1.69

function blossom(m:Batch,x:number,y:number,z:number,radius:number,n:number,rng:()=>number,leaf=false,darkPink=false){
  const col=leaf?[0x264922,0x457537,0x689144,0x89ac44]:darkPink?[0x912449,0xc2446c,0xef6698,0xffbdd5]:[0xffccbb,0xffefdf,0xe79583,0xffe9e4]
  for(let i=0;i<n;i++){
    const a=rng()*pi*2,f=rng()*radius,u=x+Math.cos(a)*f,v=z+Math.sin(a)*f
    const h=y+radius*(rng()-.42)*1.32
    const s=radius*(leaf?.31:.28)*(.56+rng()*.61)
    const c=col[Math.floor(rng()*4)]
    const t=Math.cos(i)*s,w=Math.sin(i)*s
    m.quad([u-t,h-.57*s,v-w],[u+.71*w,h-s*.83,v-.7*t],[u+t,h+.497*s,v+w],[u-.71*w,h+s*.89,v+.7*t],c)
    if(!leaf)m.tri([u-w,h-.52*s,v+t],[u+w,h-.56*s,v-t],[u+t*s,h+.971*s,v+w*s],c)
  }
}
function trellis(m:Batch,x:number,z:number) {
  const rng=random(26562+Math.floor(x*100))
  for(let i=0;i<8;i++){
    const a=i*.78539
    m.tube([x,3.16,z],[x+.235*Math.cos(a),2.242,z+.23*Math.sin(a)],.005,.005,dark,4)
    const u=x+Math.cos(a)*.252,v=z+Math.sin(a)*.251
    blossom(m,u,2.27,v,.178,51,rng,true)
    blossom(m,u,2.336,v,.14,43,rng,false,true)
    const n=4+Math.floor(5*rng())
    for(let j=0;j<n;j++){
      const f=1+j*.039
      blossom(m,x+(u-x)*f,2.159-.124*j,z+(v-z)*f,.161-j*.011,38,rng,false,true)
    }
  }
  m.post(x,1.946,z,.262,.137,0x37231e,12,.244)
}
function festoon(m:Batch,a:Pt,b:Pt,y:number,dip=.35){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.513)
  const pt=(t:number):V=>[a[0]+(b[0]-a[0])*t,y-4*dip*t*(1-t),a[1]+(b[1]-a[1])*t]
  for(let j=0;j<n;j++){
    const p=pt(j/n)
    m.tube(p,pt((j+1)/n),.008,.008,dark,4)
    m.post(p[0],p[1]-.113,p[2],.115,.012,dark,5,.009)
    m.post(p[0],p[1]-.182,p[2],.067,.028,0xffdb88,7,.021,LIGHT)
    m.post(p[0],p[1]-.189,p[2],.013,.015,0xffebb9,6,.03,LIGHT)
  }
}
function canopy(m:Batch,signs:Signs){
  const u=7.275,x1=3.873,x2=10.677,w=x2-x1
  const y=3.051,d=1.584
  m.box(u,3.19,-.054,w,.28,3.38,0xcbad7b,BOARD)
  for(let i=0;i<=44;i++)m.box(x1+w*i/44,3.043,-.104,.009,.021,3.397,0x927e60)
  m.box(u,4.345,d-.162,w,2.557,.348,0x18181c,perf)
  for(const side of [x1,x2]){
    m.box(side,4.226,-.118,.086,2.363,3.383,0x232323,perf)
    m.box(side,5.558,-.118,.1,.118,3.383,dark)
  }
  m.box(u,5.689,-.083,w+.071,.102,3.53,0x302e2b)
  m.box(u,5.622,d+.036,w+.071,.051,.073,0x806348)
  m.box(u,4.383,d+.04,5.104,1.108,.111,0xd4d1cb)
  signs.sign(m,'Phở Anh Vũ',u,4.389,d+.113,5.053,1.059,0,0xc4c5c3,0xfbb82c,'shop')
  for(const [i,t] of ['Authentic','Vietnamese','Cuisine'].entries())signs.sign(m,t,x2-.639,3.72-.224*i,d+.026,1.077,.223,0,0x1a181a,0xf3f3ef)
  for(const [x,dir] of [[x1+.323,1],[x2-.323,-1]]) {
    m.post(x,-.144,1.214,3.227,.217,0x292729,16,.223,PLASTER)
    m.post(x,2.941,1.214,.084,.243,dark,14)
    m.post(x,.039,1.214,.137,.245,0x292729,16)
    trellis(m,x+dir*.638,1.138)
    for(const v of [-1.012,.652])down(m,x+dir*1.256,v,y,.074)
  }
  festoon(m,[4.162,1.416],[10.382,1.416],3.081,.326)
  festoon(m,[4.279,-1.43],[4.279,1.279],3,.203)
}
function diningWindows(m:Batch,windows:Batch,e:Edge,photo:boolean) {
  const w=e.length
  m.box(0,3.665,-.013,w,.971,.274,0x3b3028,SLATS)
  m.box(0,3.296,.04,w,.206,.266,dark)
  m.box(0,2.973,.019,w,.064,.174,dark)
  if(e.door)m.box(-w*.5+e.door.t,2.727,.016,e.door.w,.708,.092,0x263333,GLASS)
  for(const [a,b] of strips(e)){
    const d=b-a,x=(a+b-w)/2
    if(d<.01)continue
    m.box(x,.277,0,d,.558,.328,0x9b5442,BRICK)
    m.box(x,.554,0,d,.051,.357,0x603d35,BRICK)
    m.box(x,2.353,.023,d,.062,.123,dark)
    const n=Math.max(1,Math.round(d/(photo?1.861:1.671)))
    for(let j=0;j<=n;j++){
      const u=-w/2+a+j*d/n
      m.box(u,1.847,.021,.061,2.681,.137,0x20201e)
      if(j>0&&j%3===0&&j<n)m.box(u,1.656,0,.134,3.321,.27,0x292829)
    }
    windows.face(x,1.873,.016,d,2.633,0xb8cad0)
    if(photo&&d>2.1){
      m.box(x,2.844,-.141,d,.675,.065,0x4a4140,UPHOLSTERY)
      m.box(x,2.514,-.175,d,.047,.077,0x201d1c)
    }
  }
  m.box(0,3.453,.3,w,.262,.782,0x242226)
  m.box(0,3.301,.476,w,.053,.441,0x756354,WOOD)
  m.box(0,3.611,.623,w,.079,.131,dark)
}
export function cornerFacade(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  const pho=l.b.id===PHO,w=e.length
  diningWindows(m,windows,e,pho)
  if(e.door){
    const x=-w/2+e.door.t
    signs.sign(m,'OPEN',x,2.638,.093,.82,.238,0,0x1c2428,0x85def9)
    if(pho){
      for(let i=0;i<4;i++)signs.sign(m,'Phở window '+i,-w*.5+1.273+i*2.561,.964,.138,2.529,.655,0,0xffffff,0x222222,'art')
      m.box(x+3.697,.593,.323,.57,1.186,.499,dark)
      m.box(x+3.7,1.192,.323,.604,.054,.541,wood,WOOD)
    }else{
      m.box(0,3.621,.615,w,.69,.181,0x341f22)
      signs.sign(m,'Banh Mi Saigon',0,3.626,.716,w-.122,.554,0,0xf0e8dd,0xae201b,'shop')
      signs.sign(m,'Saigon film',1.048,1.503,.121,4.599,1.806,0,0xffffff,0x222222,'art')
      signs.sign(m,'Saigon chalkboard',-2.843,1.473,.184,.663,1.814,0,0xffffff,0x222222,'art')
    }
  }
}
export function isCornerWindow(l:Layout,e:Edge) {
  return !!e.door||l.b.id===PHO&&e===l.edges.at(-1)||l.b.id===BANH&&e===l.edges[1]
}
export function cornerRoof(m:Batch,l:Layout,signs:Signs,near:boolean){
  if(l.b.id!==PHO)return
  m.frame(230,l.b.base,-232,cornerYaw,()=>{
    // Hipped brown roof with a cross gable projecting above the dining entrance.
    const a:V=[-7.126,3.639,-1.019],b:V=[16.882,3.639,-1.019],
      c:V=[23.182,3.639,-9.573],d:V=[23.18,4.294,-13.484],
      e:V=[13.113,4.336,-21.539],g:V=[-6.492,4.349,-20.848],
      h:V=[-14.795,4.294,-10.125],i:V=[-14.802,3.641,-7.591]
    const u:V=[-4.212,6.169,-10.237],v:V=[13.994,6.223,-11.343]
    const tile=0x66483b
    m.quad(a,b,v,u,tile,28);m.tri(b,c,v,tile,28);m.tri(c,d,v,tile,28)
    m.tri(d,e,v,tile,28);m.quad(e,g,u,v,tile,28);m.tri(g,h,u,tile,28)
    m.tri(h,i,u,tile,28);m.tri(i,a,u,tile,28)
    for(const p of [a,i,h,g])m.tube(u,p,.079,.079,0x544037,6)
    for(const p of [b,c,d,e])m.tube(v,p,.079,.079,0x544037,6)
    for(const p of [3.857,10.689])m.quad([p,5.58,1.589],[p,5.58,-10.86],[7.272,6.516,-10.86],[7.272,6.516,1.589],tile,28)
    m.tri([3.857,5.666,1.589],[10.681,5.666,1.589],[7.272,6.531,1.589],0x342923,SLATS)
    for(const p of [3.857,10.689])m.tube([p,5.661,1.637],[7.272,6.538,1.637],.069,.069,0x251d1d,6)
    for(const x of [-3.18,1.31,11.29])m.post(x,5.01,-12.992,1.879,.203,silver,11,.215,STEEL)
    if(near)canopy(m,signs)
  })
}
function folded(m:Batch,x:number,z:number) {
  m.post(x,0,z,.09,.247,0x262324,14)
  m.post(x,0,z,2.347,.024,0x252328,9)
  m.post(x,1.18,z,1.073,.143,0x1d1d26,10,.046,UPHOLSTERY)
  for(let j=0;j<10;j++) {
    const a=pi*j*.2
    m.tube([x+.159*Math.cos(a),1.088,z+.159*Math.sin(a)],[x+.041*Math.cos(a),2.33,z+.041*Math.sin(a)],.034,.021,j%2?0x34323a:0x292632,5,UPHOLSTERY)
  }
  m.post(x,1.489,z,.066,.153,0x15141b,12,.146)
  m.post(x,2.278,z,.114,.063,0x22212a,11,.026)
}
export function patio(phy:Physics,m?:Batch,site?:Activity) {
  const y=phy.plan.layouts.find(l=>l.b.id===PHO)!.b.base-.047
  const table=(u:number,v:number,a:number)=>{
    if(!m){
      phy.outdoor.box(...corner(u,v),1.378,1.489,cornerYaw+a,y-.13,1.08,false)
      phy.outdoor.circle(...corner(u,v),.139,y,2.295)
      for(const side of [-1,1])for(const row of [-1,1]){
        const [x,z]=local(...corner(u,v),cornerYaw+a,side*.346,row*.58)
        if(site)patioSeat(site,'pho',...corner(u,v),cornerYaw+a,site.seat(x,y+.023,z,cornerYaw+a+(row>0?pi:0)))
      }
    }else m.frame(u,0,v,a,()=>{
      for(let i=0;i<7;i++)m.box(0,.813,.113*(i-3),1.33,.062,.104,0x5d4539,WOOD)
      for(const s of [-1,1]){
        for(const t of [-1,1])m.box(s*.565,.393,t*.309,.034,.786,.033,dark)
        m.box(s*.567,.761,0,.041,.068,.739,dark)
        for(const q of [-1,1])m.frame(s*.346,0,q*.58,q>0?pi:0,()=>{
          for(const i of [-1,1]){
            m.box(.201*i,.452,-.183,.025,.89,.031,dark)
            m.box(.201*i,.228,.179,.025,.455,.026,dark)
            m.box(.203*i,.426,0,.029,.03,.406,ink)
          }
          m.box(0,.458,.012,.41,.052,.401,0x42332f,WOOD)
          for(let i=0;i<4;i++)m.box(0,.853-.082*i,-.192,.387,.071,.044,0x593a2d,BOARD)
        })
      }
      folded(m,0,0)
    })
  }
  // A run marked as ending at a column has no upright there. Its rails are
  // plated to the face of the concrete.
  const fence=(a:Pt,b:Pt,column=false)=>{
    const length=-(column?postRadius:0)+Math.hypot(a[0]-b[0],a[1]-b[1]),ang=Math.atan2(a[1]-b[1],b[0]-a[0])
    if(!m){phy.outdoor.line(corner(...a),corner(...b),.047,y-.12,y+1.039,false);return}
    m.frame(...[a[0],0,a[1],ang] as [number,number,number,number],()=>{
      for(const h of [.153,.925])m.box(length/2,h,0,length,.055,.05,0x262932)
      const n=Math.ceil(length/1.387),d=length/n
      for(let j=0;j<=n;j++){
        const x=d*j
        if(j<n||!column){
          m.box(x,.487,0,.056,.973,.058,dark)
          m.box(x,.981,0,.078,.047,.077,0x34343a)
        }else for(const h of [.153,.925])m.box(x-.001,h,0,.014,.118,.088,dark)
        if(j<n)for(const h of [.155,.922])m.tube([x,h,0],[x+d,1.077-h,0],.018,.019,dark,5)
      }
    })
  }
  const build=()=>{
    const [left,right]=gateColumns
    // The rails draw in to a concrete column on each side of the walk. The
    // slab runs on under both bases to the kerb facing the lot.
    const kerb:Ring=[[.861,5.976],[4.824,6.464],[7.824,6.296],[8.247,5.744]]
    const mouth:Ring=[[5.074,6.45],[7.574,6.31]]
    const bend=3.5
    const west:Ring=[[-6.781,-1.665],[3.945,-1.665],[3.945,bend],left,mouth[0],kerb[1],kerb[0],[-5.644,1.031]]
    const east:Ring=[[7.226,-1.662],[10.257,-1.661],[10.265,3.885],kerb[3],kerb[2],mouth[1],right,[7.226,bend]]
    const walk:Ring=[[3.945,-1.7],[7.226,-1.7],[7.226,bend],right,mouth[1],mouth[0],left,[3.945,bend]]
    const apron={x:13.475,z:-.594,w:6.441,d:2.175}
    const paving=.018,lip={width:.14,height:.129,y:-.04}
    if(!m){
      const slabs=[west,east,walk,boxRing(apron.x,apron.z,apron.w,apron.d,0)]
      const edges:Ring[]=[]
      for(let j=1;j<kerb.length;j++){
        const [a,b]=[kerb[j-1],kerb[j]],dx=b[0]-a[0],dz=b[1]-a[1],scale=lip.width/Math.hypot(dx,dz)
        edges.push([a,b,[b[0]+dz*scale,b[1]-dx*scale],[a[0]+dz*scale,a[1]-dx*scale]])
      }
      phy.patioHeight=(x,z)=>{
        if(Math.abs(x-230)>18||Math.abs(z+232)>18)return
        const [u,v]=local(0,0,-cornerYaw,x-230,z+232)
        if(edges.some(r=>inRing(u,v,r)))return y+lip.y+lip.height/2
        if(slabs.some(r=>inRing(u,v,r))){
          // Blend the final 29 cm of the entrance walk onto the metal sill.
          // Keep the side patios and the neighbouring shop on their own slabs.
          if(v< -1.4&&inRing(u,v,walk)){
            const rise=Math.max(0,phy.plan.floor(x,z)-(y+paving))
            return y+paving+rise*clamp((-1.4-v)/(-1.4-f),0,1)
          }
          return y+paving
        }
      }
    }
    for(const run of [
      [[-5.644,1.031],[-6.781,-1.665],[3.945,-1.665],[3.945,-1.448]],
      [[3.945,-.204],[3.945,bend],left],[[-5.644,1.031],kerb[0],left],
      [[7.226,-1.448],[7.226,-1.662],[10.257,-1.661],[10.265,3.885],kerb[3],right],
      [[7.226,-.204],[7.226,bend],right]
    ] as Ring[])for(let j=1;j<run.length;j++)fence(run[j-1],run[j],run[j]===left||run[j]===right)
    if(m){
      m.slab(west,paving,0xc6b6a0,STONE)
      m.slab(east,paving,0xc6b6a0,STONE)
      for(const lights of [[[3.945,-1.665],[3.945,5.976],[.861,5.976]],[[10.257,-1.661],[10.265,3.885],[8.247,5.744]]] as Ring[]){
        for(const [x,z] of lights)m.post(x,.016,z,2.716,.029,0x29272a,7)
        festoon(m,lights[0],lights[1],2.744,.317)
        festoon(m,lights[1],lights[2],2.744,.178)
        festoon(m,lights[2],[lights[2][0],-1.601],2.744,.311)
      }
    }
    for(const [u,v,a] of [[-4.491,-.148,0],[-2.081,-.081,.013],[-2.066,2.061,.03],[.075,.012,-.022],[2.36,.043,0],[2.288,2.42,.031],[2.284,4.652,0],[8.834,.329,0],[8.788,2.948,.012]])table(u,v,a)
    if(m){
      m.slab(walk,paving,0xbdb09f,STONE)
      m.horizontal(apron.x,paving,apron.z,apron.w,apron.d,0xbcae9e,STONE)
      for(let j=1;j<kerb.length;j++){
        const [a,b]=[kerb[j-1],kerb[j]],length=Math.hypot(b[0]-a[0],b[1]-a[1])
        m.frame(a[0],0,a[1],Math.atan2(a[1]-b[1],b[0]-a[0]),()=>m.box(length/2,lip.y,-lip.width/2,length,lip.height,lip.width,0x9a8c77,STONE))
      }
    }else {
      for(const x of [4.196,10.354])phy.outdoor.circle(...corner(x,1.214),.222,y-.14,3.215,true)
    }
  }
  if(m)m.frame(230,y,-232,cornerYaw,build)
  else build()
}

function shade(m:Batch,x:number,z:number,h:number,y=2.078) {
  m.post(x,y+.283,z,h-y-.283,.008,0x5a432d,5)
  m.post(x,h-.043,z,.046,.073,gold,9,.084,STEEL)
  m.post(x,y+.249,z,.104,.043,0x754923,8,.031)
  m.post(x,y-.032,z,.268,.14,0xffca77,12,.052,LIGHT)
  m.post(x,y-.039,z,.017,.142,0xfff3bf,12,.138,LIGHT)
  const point=(a:number,r:number,k:number):V=>[x+Math.sin(a)*r,y+k,z+Math.cos(a)*r]
  for(let i=0;i<20;i++){
    const a=i*pi/10
    const col=i%2?0x96603b:0xbf8344
    m.tube(point(a,.036,.308),point(a+.363,.159,.174),.011,.012,col,5,WOOD)
    m.tube(point(a+.363,.159,.174),point(a+.065,.202,-.05),.009,.012,col,5,WOOD)
    for(const [r,v] of [[.088,.251],[.157,.181],[.176,.123],[.201,-.038]]){
      m.tube(point(a,r,v),point(a+pi/10,r,v),.008,.009,0x714321,4)
    }
  }
}
function* flowers(m:Batch,x:number,z:number) {
  const rng=random(698)
  m.post(x,0,z,.78,.376,0x523934,12,.429,WOOD)
  m.post(x,.781,z,.031,.399,0x312320,12)
  m.tube([x,.52,z],[x+.107,1.314,z+.089],.072,.055,wood,10,WOOD)
  m.tube([x+.106,1.308,z+.088],[x-.043,2.438,z+.119],.055,.027,wood,9,WOOD)
  for(let i=0;i<27;i++){
    if(i%3===0)yield
    const a=i*2.399,b=.215+.796*Math.sqrt(rng())
    const pt:V=[x+b*Math.cos(a),2.111+(1-b)*.863+rng()*.32,z+b*Math.sin(a)]
    const u:V=[x+b*.574*Math.cos(a+.18),1.993+rng()*.289,z+b*.615*Math.sin(a+.18)]
    m.tube([x+.059,1.493+rng()*.501,z+.091],u,.026,.017,fir,7,WOOD)
    m.tube(u,pt,.018,.008,wood,5,WOOD)
    blossom(m,...pt,.229+rng()*.127,163,rng)
    if(i%3===0)blossom(m,u[0],u[1]-.024,u[2],.239,101,rng)
  }
}
function cruet(m:Batch,x:number,z:number){
  m.box(x,.785,z,.321,.043,.202,0x241c1d)
  for(let j=0;j<3;j++){
    const u=x+(j-1)*.093
    m.post(u,.803,z,.121,.042,[0xb3321f,0x9d5628,0xdfb466][j],7,.046)
    m.post(u,.923,z,.028,.046,0x322620,9,.039)
    m.post(u,.95,z,.015,.012,white,7)
  }
  m.post(x+.116,.809,z+.111,.212,.067,0x3a2819,9,.066,WOOD)
  for(let i=0;i<15;i++){
    const u=x+.116+.041*Math.sin(i*19),v=z+.11+.038*Math.cos(i*13)
    m.tube([u,.999,v],[u+(u-x-.115)*.39,1.146+.036*Math.cos(i*.53),v],.005,.006,0xe5b150,4)
  }
  for(let i=0;i<2;i++){
    const u=x-.134+i*.116
    m.post(u,.812,z-.083,.177,.041,i?0xa22c1a:0x312121,8,.052)
    m.post(u,.989,z-.083,.068,.052,i?0x922413:0x42201a,8,.023)
    m.post(u,1.056,z-.083,.048,.024,i?0x3d782e:0xe4a22c,8,.009)
    m.post(u,.876,z-.083,.046,.053,i?0xefd395:0x721916,8)
  }
}
function shopShell(r:Room,h:number,wall:number,floor:number,panels=false) {
  r.h=h
  const {m,l}=r
  m.slab(r.outer,0,floor,l.b.id===PHO?LINO:BOARD)
  m.slab(r.outer,h,0xe6dfd1,panels?PANEL:PLASTER,[],true)
  for(const e of l.edges){
    const w=e.length
    const a=e.yaw-r.yaw
    const [x,z]=r.toRoom([e.x,e.z])
    m.frame(x,0,z,a,()=>{
      if(isCornerWindow(l,e)){
        m.box(0,(h+2.91)*.5,-.024,w,h-2.91,.122,dark,WOOD)
        m.box(0,h-.069,-.224,w,.143,.465,fir,WOOD)
        for(const [start,end] of strips(e)){
          const d=end-start,p=(start+end-w)/2
          if(d<=0)continue
          m.box(p,.282,-.133,d,.558,.142,0x5d4433,BOARD)
          m.box(p,.548,-.197,d,.082,.174,fir,WOOD)
        }
      }else{
        m.box(0,h*.5,-.048,w,h,.113,wall,PLASTER)
        m.box(0,.085,-.109,w,.171,.074,wood,WOOD)
        m.box(0,h-.112,-.101,w,.222,.122,wood,BOARD)
      }
    })
  }
  const [x,z]=r.entrances[0]
  r.carpet(x,z-.839,1.481,1.674,0x322c2d)
  m.box(x,2.726,z-.113,.482,.219,.26,0x322e28)
  r.label('EXIT',x,2.733,z-.251,.459,.2,pi,0x8b2122,0xffeddb)
}
export function* pho(r:Room) {
  const {m}=r,h=3.31
  shopShell(r,h,0x514034,0x785942)
  const back=-1.628
  m.box(1.945,h/2,back,20.201,h,.176,0x44362d,BOARD)
  r.wall([-10.22,back],[12,back])
  m.box(-8.832,h/2,-.404,3.18,h,.152,0x4b3931,BOARD)
  m.box(-4.59,h-.034,6.479,6.957,.121,.143,0x3b271e,WOOD)
  m.box(6.138,h-.034,6.479,10.051,.121,.143,0x3b271e,WOOD)
  m.box(-.071,h-.053,6.483,2.361,.134,.148,wood,WOOD)
  m.box(1.996,h-.21,.012,19.91,.421,3.302,0x343039,BOARD)
  m.box(1.996,h-.382,1.572,19.908,.108,.229,0x274059)
  m.box(1.996,h-.431,1.583,19.929,.022,.226,0xb7854d)
  for(let j=0;j<11;j++){
    const x=-6.526+j*1.748
    m.box(x,1.894,back+.152,1.57,1.782,.087,0x2a1e1a)
    m.face(x,1.875,back+.201,1.498,1.654,0x654931,39)
    m.box(x,1.297,back+.227,1.651,.046,.084,0xe4ad78,STEEL)
    if(j%2===0){
      m.tube([x,2.21,back+.243],[x,2.21,back+.356],.312,.343,0xb88046,20,WOOD)
      m.tube([x,2.21,back+.355],[x,2.21,back+.368],.299,.286,0x866044,20,BOARD)
    }
  }
  m.box(-10.197,h/2,1.864,3.358,h,.211,0x553d32,BOARD)
  r.wall([-11.98,1.886],[-8.47,1.886])
  for(let j=0;j<30;j++)m.post(-11.784+j*.108,.089,1.926,3.18,.034,0x88502a,6,.034,WOOD)
  // Window booths. The left bank follows the angled west glazing.
  for(let j=0;j<5;j++){
    yield
    const x=-3.377+2.097*j
    dining(r,x,8.462,half,'pho',4,[6,0,5,9,0][j],2)
    for(const s of [-1,1])banquette(r,x+s*.674,8.462,1.606,-half*s,0x915536,0x4a3125)
    m.frame(x,0,8.462,half,()=>cruet(m,-.439,.046))
    shade(m,x,8.447,h)
  }
  const angle=-.695
  for(let i=0;i<3;i++){
    yield
    const [x,z]=local(-7.059,5.967,angle,(i-1)*2.171,0)
    dining(r,x,z,angle+half,'pho',4,i===0?0:6)
    shade(m,x,z,h)
  }
  // Centre booths are joined by a low divider and a pink blossom tree.
  for(let j=0;j<4;j++) {
    yield
    const x=-3.873+j*2.603
    dining(r,x,4.736,0,'pho',6,[0,37,0,16][j],2)
    for(const s of [-1,1]){
      banquette(r,x,4.736+s*.663,2.158,s>0?pi:0,0x603527,0x512d23,0x593525)
      m.box(x,.972,4.736+s*.841,2.161,.653,.16,0x6a3f29,BOARD)
    }
    cruet(m,x+.523,4.675)
    if(j!==1)shade(m,x,4.721,h,2.197)
  }
  yield* flowers(m,.053,4.693)
  r.block(.053,4.693,.679,.685,0,2.739)
  for(const x of [-6.066,-4.012,-1.948,.106,2.241,4.305,6.369]){
    yield
    dining(r,x,.419,half,'pho',4,Math.floor((x+7)*3)%3===0?6:0)
    shade(m,x,.476,h-.426,2.027)
  }
  yield
  for(let j=0;j<2;j++)dining(r,10.667,2.207+j*2.353,0,'pho',4,j===1?6:0)
  service(r,10.497,6.689,2.096,0,0x3a2e29,0x482928)
  r.prop('register',10.847,6.716,.148,.991,.885)
  m.box(9.606,.99,6.713,.211,.056,.332,0x866045,BOARD)
  r.patron('counter',10.717,5.681,.168)
  r.patron('browse',9.826,7.532,pi-.15)
  for(let j=0;j<19;j++){
    const z=1.574+j*.353
    m.post(11.74,.025,z,h-.057,.051,0x5c3926,8,.053,WOOD)
  }
  for(let j=0;j<6;j++)for(const z of [2.815,6.918]){
    const x=-5.676+j*3.162
    down(m,x,z,h,.059,0xffe0a1)
  }
  r.plant(-7.722,2.536,true,1.06);r.plant(9.467,5.918,true,.981)
  for(const x of [-4.641,7.357])vent(m,x,3.146,h)
}
export function saigon(r:Room) {
  const h=3.052,{m}=r,back=1.13
  shopShell(r,h,0xefe6d7,0xb18454,false)
  r.wall([-6.5,back],[6.485,back])
  m.box(0,h/2,back,12.96,h,.173,0xddd6ca,33)
  m.box(-.486,2.831,1.967,11.948,.459,1.768,0xf2dfcf,PLASTER)
  service(r,-4.585,4.258,3.607,0,0xd7b995,0xd6cac1)
  service(r,.574,4.258,6.716,0,0xbcb6a0,0xd1c2b3)
  r.prop('register',-4.238,4.247,0,1.025)
  m.frame(1.943,0,4.257,0,()=>pans(m,0,.987,0,3.886,11))
  r.glass.face(1.935,1.334,4.573,3.92,.564,0xbdd1d2)
  for(let j=0;j<4;j++)m.box(-.001+j*1.302,1.331,4.599,.032,.59,.061,silver,STEEL)
  m.box(1.932,1.607,4.319,3.924,.045,.593,silver,STEEL)
  r.wall([-6.49,4.497],[4.192,4.497],.044,1.645,false)
  service(r,3.856,3.048,2.939,half,0x592621,0x524337)
  for(let i=0;i<2;i++){
    const x=-3.836+i*3.006
    m.box(x,2.226,2.376,2.957,1.106,.107,dark)
    illustration(r,'Saigon menu',x,2.227,2.448,2.896,1.051)
  }
  m.box(-2.101,.482,1.695,7.977,.956,.866,0x8f9094,STEEL)
  for(let i=0;i<3;i++) {
    const y=.987+i*.49
    m.box(2.866,y,1.886,2.372,.076,1.152,wood,BOARD)
    for(let j=0;j<9;j++){
      const x=1.851+.253*j
      for(let k=0;k<2;k++){
        m.tube([x,y+.116+.139*k,1.493],[x+.041,y+.164+.139*k,2.42],.114,.098,0xb77835,8,BOARD)
        m.tube([x+.04,y+.164+.139*k,2.42],[x+.044,y+.164+.139*k,2.485],.104,.044,0xe3a252,8)
      }
    }
  }
  for(let j=0;j<5;j++)clamshells(m,.308+j*.216,1.64,4.317,10+j)
  for(let j=0;j<8;j++){
    const x=1.833+.166*j
    m.post(x,1.641,4.297,.226,.064,[0xe7cf9d,0xa91921,0xeeebbf,0x5c2319][j%4],8)
    m.post(x,1.867,4.297,.119,.053,0xd5201c,8,.013)
  }
  // A low two-door chiller is next to the till. The shelves hold tubs, cold
  // cups and cans, with a strip light over the front edge of each one.
  const ux=-1.388,v=4.377,len=2.473
  m.box(ux,.219,v,len,.436,.862,0xaaa7a5,STEEL)
  m.box(ux,.959,v-.382,len,1.072,.021,0x323536)
  m.box(ux,1.501,v,len,.087,.873,0x1d1c1c)
  for(let j=0;j<3;j++){
    const y=.463+j*.322
    m.box(ux,y,v,len,.035,.864,0xc1c3c0,STEEL)
    m.box(ux,y+.282,v+.266,len,.016,.102,0xd6ecff,LIGHT)
    for(let i=0;i<(j===0?8:25);i++){
      const u=ux-1.133+(j===0?.107+.296*i:.094*i)
      if(j===0){
        m.post(u,y+.027,v+.221,.191,.106,0xf0eee2,12,.126)
        m.post(u,y+.215,v+.221,.024,.133,0xd0d7d1,12)
      }else for(let k=0;k<3;k++){
        const f=v+.277-.114*k
        const c=j===1?i<9?0xd3be97:0xb4c05c:i<7?0xb11e20:i<14?0xaca79f:0x286040
        m.post(u,y+.019,f,j===1?.183:.154,.04,c,8,.044,PAINT)
        m.post(u,y+(j===1?.202:.171),f,.012,.045,silver,8,.042,STEEL)
        if(!k)m.face(u,y+.099,f+.046,.058,.041,ivory)
      }
    }
  }
  for(let s of [-1,1]){
    m.box(ux+s*len/2,.928,v+.409,.041,1.058,.061,0x1c1a1b)
    m.post(ux+.945*s,2.513,v+.39,h-2.513,.007,dark,6)
  }
  m.box(ux,2.511,v+.39,2.533,.079,.091,dark)
  m.box(ux,2.473,v+.39,2.419,.012,.059,0xffefd6,LIGHT)
  r.glass.face(ux,.978,v+.421,len-.046,1.031,0xbecbca)
  r.block(ux,v,len,.881,0,1.533,true)
  // Raised sign lighting along a white service wall.
  m.box(-4.016,1.718,1.49,3.741,.065,.511,0xe1cab4,BOARD)
  for(let i=0;i<9;i++)clamshells(m,-5.312+.328*i,1.752,1.472,11+i)
  for(const x of [-5.219,-2.619,-.026,2.573]){
    down(m,x,3.205,h,.084)
    if(x<2)for(const z of [5.626,8.163])down(m,x,z,h,.081)
  }
  r.patron('counter',-3.146,3.237,-.056)
  r.patron('counter',1.937,3.34,.263)
  r.patron('browse',-3.814,5.276,pi-.142)
  vent(m,-4.102,6.881,h)
}
