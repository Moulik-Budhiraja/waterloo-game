import {Batch,BRICK,GLASS,LIGHT,PANEL,PLASTER,ROOF,STEEL,STONE,WOOD} from './mesh.ts'
import {edgeFrame,type Layout} from './layout.ts'
import {local,random,type Ring,type Pt} from './geo.ts'
import {lifeRise} from './life-rises.ts'
import {officeRoof} from './life-original.ts'
import {east,lifeOrigin,lifeYaw,inEast,upper,third} from './union-plan.ts'
import {lifeAxis,lifeCentre,lifeColumns,lifeCurve,lifeEnd,lifeGarden,lifeGates,lifeHead,lifeNorth,lifeProjection,lifeRoof,lifeSill,lifeThird,lifeTop,lifeWindow} from './life-centre-plan.ts'

const half=Math.PI/2,pi=Math.PI
const concrete=0xc7c0b7,shade=0xaaa9a0,black=0x262a2e,grey=0x515355
const white=0xe3e5e2,silver=0xbfc7c9,spandrel=0x9eb4bb,marine=0x537785,stone=0x46474b


// Full-height colonnade and low dining room. Each glazed bay closes
// independently at a pier. Only the infill steps up behind the bridge.
export function lifeSkin(m:Batch,glass:Batch,l:Layout,outer:Ring,near:boolean){
  const [x,z]=lifeOrigin,base=l.b.base
  const colour=near?0x8ea7ad:0x486878
  m.frame(x,base,z,lifeYaw,()=>{
    const pane=(x:number,y:number,z:number,w:number,h:number,a:number,tone=colour)=>{
      if(w<.001||h<.001)return
      if(near)glass.face(...m.world(x,y,z),w,h,tone,y<6?164:64,lifeYaw+a)
      else m.face(x,y,z,w,h,tone,GLASS,a)
    }
    const band=(x:number,y:number,z:number,w:number,d:number,a:number,h:number,c:number,k=STEEL)=>
      m.box(x,y,z,w,h,d,c,k,a)
    // Broken thermal spacers, a dark bottom rail and the intermediate
    // transom sit behind the concrete fin. Door leaves come from the room.
    const bay=(p:Pt,a:number,w:number,h:number,door?:[number,number],link?:[number,number])=>{
      const level=lifeRise(...p)
      const frame=(u:number,b:number,t:number,span:number,c=black,k=STEEL,th=.127,o=.014)=>{
        if(t<=b||span<.004)return
        const [x,z]=local(...p,a,u,o)
        band(x,(b+t)/2,z,span,th,a,t-b,c,k)
      }
      const light=(u:number,span:number,b:number,t:number)=>{
        if(t-b<.01||span<.01)return
        const [x,z]=local(...p,a,u,0)
        pane(x,(b+t)/2,z,span,t-b,a)
      }
      const ground=(u:number,d:number)=>{
        light(u,d,level+.177,link?upper-.017:h)
        frame(u,-.117,level+.184,d,black,STEEL,.172)
      }
      const edges=(f:(u:number,d:number)=>void,door:[number,number])=>{
        const [u,d]=door
        f((u-d/2-w/2)/2,w/2+u-d/2)
        f((u+d/2+w/2)/2,w/2-u-d/2)
      }
      if(door){
        edges(ground,door)
        light(door[0],door[1],level+2.776,link?upper-.017:h)
        frame(door[0],level+2.773,level+3.058,door[1]+.198)
        for(const s of [-1,1])frame(door[0]+s*(door[1]/2+.042),level,level+2.795,.084,black,STEEL,.122)
      }else ground(0,w)
      if(link){
        edges((u,d)=>light(u,d,upper-.017,third-.149),link)
        light(link[0],link[1],upper+2.857,third-.149)
      }
      frame(0,-3.64,-.095,w,shade,STONE,.154)
      frame(0,3.618+level,3.687+level,w)
      const lintel=(u:number,d:number)=>frame(u,h-.142,h+.021,d,black,STEEL,.211)
      if(link)edges(lintel,link)
      else lintel(0,w)
      if(!near)return
      const n=Math.max(1,Math.round(w/1.158))
      for(let j=1;j<n;j++){
        const u=-w/2+j*w/n
        if(!door||Math.abs(u-door[0])>door[1]/2+.117)frame(u,0,link?upper-.021:h,.068)
        else frame(u,level+3.02,link?upper-.021:h,.068)
      }
      const rail=(u:number,d:number)=>frame(u,h-.387,h-.254,d,black,STEEL,.091,-.164)
      if(link)edges(rail,link)
      else rail(0,w)
    }
    const mount=(x:number,z:number)=>m.frame(x,0,z,half,()=>{
      m.box(0,.468,0,.137,.764,.188,0x363a3c,STEEL)
      m.box(0,.474,.099,.099,.655,.016,0xe5e4da,STEEL)
    })
    // Concrete blanks are not equally spaced. The three at the entrance
    // to the bridge have shorter tails on the interior.
    for(let i=0;i<lifeColumns.length;i++){
      const v=lifeColumns[i],h=v>34?lifeHead:lifeSill
      const d=v>33.9&&v<43?1.178:1.496
      const w=i===0?.419:.404
      const sill=lifeRise(-.747,v)
      m.box(.75-d/2,(h+sill)/2,v,d,h-sill,w,concrete,PLASTER)
      m.box(.75-d/2,(sill-.84)/2,v,d,.84+sill,w,shade,PLASTER)
      if(near){
        m.box(.747,2.506,v,.013,.015,w+.002,shade,STONE)
        if(v===-31.469||v===-2.008||v===27.435||v===63.399){
          m.box(.028,sill+1.147,v+.218,.163,.609,.062,silver,STEEL)
          m.box(.028,sill+1.147,v+.253,.134,.494,.019,white,STEEL)
          m.tube([.028,sill+1.177,v+.259],[.028,sill+1.177,v+.274],.041,.041,black,11,STEEL)
        }
        if(v===63.399||v===4.5||v===33.946)mount(.789,v)
      }
      if(i===0)continue
      const lo=v+w*.5,hi=lifeColumns[i-1]-(i===1?.2095:.202),at=(lo+hi)*.5
      const gate=lifeGates.find(([j,u])=>j!==19&&u>lo&&u<hi)
      bay([0,at],half,hi-lo+.011,at>34?lifeHead:lifeSill,gate?[at-gate[1],gate[2]]:undefined,gate?.[0]===21?[at-lifeAxis,2.497]:undefined)
    }
    bay([-3.246,70.218],0,6.492,lifeHead,[.15,2.068])
    m.box(-.542,lifeHead/2,70.514,.427,lifeHead,1.007,concrete,PLASTER)
    m.box(.366,lifeHead/2,70.119,.767,lifeHead,.391,concrete,PLASTER)
    const corner=(h:number,w:number,d:number,y:number,c:number,k:number)=>{
      m.box(.106,y,52.597,w,h,36.681,c,k)
      m.box(-3.231,y,70.254,6.571,h,d,c,k)
    }
    corner(.215,1.777,1.668,lifeHead+.079,concrete,PLASTER)
    corner(.578,1.612,1.571,5.389,white,STEEL)
    corner(.054,1.651,1.606,5.562,silver,STEEL)
    corner(.108,1.72,1.658,5.773,white,STEEL)
    // Narrow two-storey stair window at the end of the older brown
    // masonry return. A separate dark transom is visible around the corner.
    const endGlass=(x:number,z:number,width:number,a:number)=>{
      pane(x,3.743,z,width,7.182,a)
      band(x,-.217,z,width,.234,a,.742,shade,PLASTER)
      band(x,7.556,z,width+.098,.236,a,.946,black)
      for(const y of [.234,.817,2.476,3.617,4.246,4.868,5.887,7.103])
        band(x,y,z,width+.055,.177,a,y===4.246?.19:.062,black)
      for(const side of [-.5,-.108,.5]){
        const [u,v]=local(x,z,a,side*width,.021)
        band(u,3.965,v,.087,.211,a,7.822,black)
      }
    }
    endGlass(-6.492,76.654,2.422,half)
    endGlass(-7.831,77.865,2.679,0)
    m.box(-6.526,3.673,74.398,.213,8.346,2.138,0x89624b,BRICK)
    m.box(-6.526,5.536,71.783,.213,4.599,3.177,0x89624b,BRICK)
    m.box(-6.535,1.415,71.788,.191,3.64,3.176,black,STEEL)
    for(let i=0;i<3;i++)pane(-6.413,1.616,70.702+i*1.043,.942,3.063,half)
    m.box(-6.487,7.827,72.836,.247,.101,5.311,grey,STEEL)
    // The planted semicircle is visible from both third-storey lounges.
    const low:Ring=[...lifeGarden,[0,34.284],[0,70.218],[-6.492,70.218]]
    m.slab(low,lifeRoof-.263,0x616563,ROOF)
    const meadow:Ring=[...lifeCurve(15.772,half,-half,32),[-3.161,35.333],[-3.161,66.877]]
    m.slab(meadow,lifeRoof-.17,0x65764d,ROOF)
    if(near){
      const rand=random(820)
      for(let j=0;j<358;j++){
        const a=(rand()-.5)*pi,r=1.05+14.374*Math.sqrt(rand()),[u,v]=lifeCentre(r,a)
        m.box(u,lifeRoof-.151+rand()*.028,v,.21+rand()*.78,.048,.14+rand()*.884,j%3===0?0x80763e:j%3===1?0x6c8454:0x52684d,ROOF,rand()*pi)
      }
    }

    const end=lifeEnd,u=lifeProjection,north=lifeNorth
    const cladding=(p:Pt,a:number,length:number,n:number,fins=false,bridge=false)=>{
      const strip=(y:number,Y:number,c:number,back=0,depth=.11,k=STEEL)=>{
        const [x,z]=local(...p,a,0,back)
        band(x,(y+Y)/2,z,length+.026,depth,a,Y-y,c,k)
      }
      const canopy=fins?.134:.099
      const foot=bridge?third-.198:lifeSill
      if(!bridge)strip(lifeSill-.065,lifeSill+.171,silver)
      strip(bridge?foot:lifeSill+.17,8.061,spandrel,-.038,.076)
      strip(8.009,8.089,grey,.025)
      strip(12.736,lifeTop-.123,spandrel,-.038,.087)
      strip(12.674,12.762,grey,.022)
      strip(lifeTop-.153,lifeTop,white,.024,canopy+.107)
      pane(p[0],10.393,p[1],length,4.695,a,near?0x80a3ac:marine)
      const step=length/n
      for(let i=0;i<=n;i++){
        const offset=(i-n/2)*step
        const [x,z]=local(...p,a,offset,.019)
        band(x,(lifeTop+foot)/2,z,.055,.119,a,lifeTop-foot-.047,grey)
        if(fins){
          const [fx,fz]=local(...p,a,offset+.009,.15)
          band(fx,(lifeTop+foot)/2,fz,.137,.364,a+.17,lifeTop-foot-.135,white)
        }
      }
      for(const t of [9.177,12.761])strip(t,t+.059,black,-.067,.066)
    }
    const span=end-north,mid=(north+end)/2
    cladding([(u-6.348)*.5,end],0,u+6.348,10)
    // Over the MC skyway the skin and lower lip stop just above the
    // bridge roof. The light tracks and soffit stop at the outside glass.
    const j=lifeAxis-1.987,k=lifeAxis+1.987
    for(const [a,b,n] of [[north,j,80],[k,end,3]]){
      cladding([u,(a+b)/2],half,b-a,n,true)
      m.box((u-.248)/2,lifeSill-.075,(a+b)/2,u+.248,.194,b-a,grey,PANEL)
    }
    cladding([u,lifeAxis],half,k-j,4,true,true)
    cladding([(u-2.752)/2,north],pi,u+2.752,6)
    m.box(-3.138,lifeSill-.069,34.934,6.371,.201,1.725,grey,PANEL)
    m.box(-2.666,lifeSill-.06,-46.22,5.557,.164,1.311,grey,PANEL)
    m.box(u,lifeTop-.118,mid,.597,.184,span+.167,white,STEEL)
    m.box(-1.837,lifeTop-.09,end,9.227,.169,.267,white,STEEL)
    if(near){
      for(let j=0;j<32;j++){
        const z=end-1.501-j*2.542
        if(Math.abs(z-lifeAxis)<2.218)continue
        m.box(1.691,lifeSill-.193,z,1.525,.034,.071,0xfffee9,LIGHT)
        m.box(1.438,lifeSill-.175,z-.122,2.494,.023,.044,0x848889,STEEL)
      }
      for(let j=0;j<7;j++)m.box(-1.84,13.297,end-1.041-j*1.422,7.787,.058,.094,0xfffaed,LIGHT)
    }
    // The third-floor office return and the arc of Lounge on 3. The west
    // wall above the original roof traces the angled older wing.
    const back=lifeThird(outer).map(p=>inEast(...p)),firstArc=back.length-lifeWindow.length-3
    for(const [i,e] of edgeFrame(back).entries()){
      if(i<11||i===back.length-1)continue
      if(i>=firstArc&&i<firstArc+lifeWindow.length-1){
        const {x,z,yaw:a,length:w}=e
        band(x,third+.399,z,w+.065,.211,a,.826,0xb3b5b2)
        band(x,lifeTop-.295,z,w+.073,.278,a,.625,white)
        pane(x,11.815,z,w+.035,3.041,a)
        band(x,13.738,z,w+.033,.162,a,1.191,silver)
        band(e.a[0],11.981,e.a[1],.079,.153,a,4.959,white)
        if(near)band(x,10.354,z,w+.077,.319,a,.105,white)
      }else{
        const foot=Math.min(officeRoof(east(...e.a)[0]),officeRoof(east(...e.b)[0]))-.109
        band(e.x,(foot+14.586)*.5,e.z,e.length+.082,.193,e.yaw,14.586-foot,stone,53)
        band(e.x,14.511,e.z,e.length+.102,.283,e.yaw,.147,silver)
      }
    }
    // Clerestory that curves over the food hall, inside the gallery.
    for(const edge of edgeFrame(lifeGarden).slice(0,-1)){
      const {x,z,yaw:a,length:w}=edge
      band(x,5.687,z,w+.077,.178,a,.753,silver)
      pane(x,7.331,z,w+.008,2.744,a+pi)
      band(x,9.061,z,w+.083,.244,a,.927,white)
      band(edge.a[0],7.433,edge.a[1],.052,.149,a,3.681,grey)
    }
    m.box(-6.492,7.365,30.634,.145,4.421,7.621,stone,53)
    m.box(-6.492,7.365,69.191,.145,4.421,2.584,stone,53)
    m.box(-3.175,7.365,34.244,6.442,4.421,.154,stone,53)
    // Tall north corner of the climbing gym has a continuous wrap of
    // clear glazing rather than the smaller bays of the fitness studio.
    const tower=16.054
    const rock=(p:Pt,w:number,a:number,n:number)=>{
      pane(p[0],7.84,p[1],w,14.818,a,near?0x829aa5:0x4c6b7e)
      band(p[0],.253,p[1],w,.177,a,.541,black)
      for(const y of [.557,4.426,5.686,9.451,12.841,15.114])band(p[0],y,p[1],w,.145,a,.096,black)
      for(let j=0;j<=n;j++){
        const [x,z]=local(...p,a,w*(j/n-.5),0)
        band(x,7.732,z,.074,.162,a,15.101,black)
      }
      band(p[0],15.445,p[1],w,.301,a,.621,black)
    }
    m.box(-1.376,7.327,-45.901,2.771,14.65,.146,stone,BRICK)
    m.box(-2.752,tower/2,-48.821,.171,tower,5.846,stone,BRICK)
    rock([-2.752,-55.871],8.537,half,6)
    rock([-4.268,-60.124],3.031,pi,2)
    m.box(-6.153,tower/2,-60.134,.748,tower,.275,stone,BRICK)
    m.box(-6.172,15.259,-53.479,7.024,1.615,13.571,stone,BRICK)
    m.box(-5.747,tower,-53.479,8.51,.35,15.417,black,STEEL)
    m.box(-5.713,tower+.219,-53.479,8.511,.124,15.456,white,STEEL)
    if(near)for(let i=0;i<6;i++)m.post(-2.154,tower-.198,-59.611+i*2.43,.026,.118,0xffefcd,9,.115,LIGHT)
  })
}
