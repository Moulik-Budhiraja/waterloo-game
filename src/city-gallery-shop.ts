import {label as words} from './things/localized-text-system/city.ts'
import {Batch,LIGHT,PAINT,STEEL,WOOD,BOARD} from './mesh.ts'
import {U,V as depth} from './city-gallery-plan.ts'
import {bench,glazes,mount,vessel} from './city-gallery-art.ts'
import {assembly} from './city-counter.ts'
import type {Room} from './room.ts'

const pine=0xbf8b54,oak=0x915937,iron=0x302d2c,paper=0xf1ebdf,silver=0xa6a597
const pi=Math.PI,half=pi/2

function cabinet(m:Batch,w:number,d:number,h:number,colour=oak){
  const n=Math.ceil(w/.691)
  m.box(0,.045,0,w-.041,.09,d-.068,iron)
  m.box(0,h*.5+.016,0,w,h-.036,d,colour,BOARD)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    m.box(u,h*.5+.036,d/2,w/n-.019,h-.133,.039,colour,WOOD)
    m.post(u+w/n*.417,h-.128,d/2+.032,.056,.012,silver,7,.011,STEEL)
  }
  m.box(0,h-.012,0,w+.066,.049,d+.058,pine,WOOD)
}

function tag(m:Batch,x:number,y:number,z:number){
  m.box(x,y+.041,z,.113,.078,.015,paper)
  m.box(x,y+.053,z+.009,.085,.01,.008,iron)
  m.box(x,y+.032,z+.009,.073,.009,.008,0x9a9991)
}

// The north display case is open-backed. Objects still silhouette against
// the projecting timber windows when seen from the forecourt.
function northCase(r:Room){
  const m=r.m,x=U(2889),v=depth(1057),w=6.039
  r.block(x,v,w,.626,-half,2.064)
  m.frame(x,0,v,-half,()=>{
    cabinet(m,w,.608,.699)
    for(const [a,b,t] of [[-2.964,-1.644,1.348],[-1.644,.925,2.369],[.925,2.957,1.364]]){
      m.box(a,(.691+t)/2,0,.064,t-.693,.604,pine,WOOD)
      m.box((a+b)*.5,t,0,b-a+.072,.053,.611,pine,WOOD)
    }
    m.box(2.964,1.022,0,.064,.685,.604,pine,WOOD)
    m.box(-.543,1.537,0,.038,1.645,.596,pine,WOOD)
    for(const y of [1.349,1.861])m.box(-.36,y,0,2.586,.031,.592,pine,WOOD)
    m.box(.154,1.598,0,1.393,.021,.584,pine,WOOD)
    for(let i=0;i<17;i++){
      const u=-2.784+.343*i
      if(Math.abs(u+1.644)<.169||Math.abs(u+.543)<.134||Math.abs(u-.925)<.124)continue
      const high=u>1||u< -1.781
      vessel(m,u,.71,.031,.125,.24+.249*Math.sin(i*3.729)**2,i,glazes[i%10],9,.108)
      if(i%2===0)tag(m,u-.1,.718,.233)
      if(high)vessel(m,u,1.393,-.081,.126,.274+.131*Math.sin(i*2.149)**2,i+2,glazes[(i+2)%10],10,.108)
    }
    for(let j=0;j<6;j++){
      const u=j*.381-1.383
      vessel(m,u,1.893,.031,.155,.261+.144*Math.sin(j)**2,j+1,glazes[(j+5)%10],11,.163)
      if(j<2)vessel(m,u,1.387,.077,.144,.344,j+3,glazes[j+1],9)
      else for(const y of [1.385,1.642])
        vessel(m,u,y,-.042,.113,.128,j+1,glazes[j],7)
    }
    for(let i=0;i<4;i++){
      const u=i*1.594-2.473
      m.box(u,3.533,.059,.066,.629,.081,iron,STEEL)
      m.tube([u,3.276,.074],[u,3.044,.181],.077,.116,iron,9)
      m.post(u,3.003,.183,.062,.102,0xffdb97,10,.1,LIGHT)
    }
  })
}

function hangingGlass(r:Room,x:number,z:number){
  const m=r.m
  m.frame(x,0,z,0,()=>cabinet(m,2.402,.741,.814))
  r.block(x,z,2.456,.762,0,2.032)
  for(const k of [-1,1])m.box(x+k*1.116,1.432,z,.081,1.273,.165,pine,WOOD)
  m.box(x,2.064,z,2.404,.105,.185,pine,WOOD)
  const pieces:ReturnType<typeof assembly>[]=[]
  for(let i=0;i<6;i++){
    const u=x+(i-2.5)*.367,d=.475+.069*(5-i),b=new Batch()
    b.post(0,-.251,0,.226,.007,iron,6)
    b.post(0,-d,0,d-.23,.114,glazes[(i+1)%10],12,.061,PAINT)
    b.post(0,-d-.039,0,.041,.127,0xd7ac57,12,.119,STEEL)
    b.post(0,-d-.229,0,.21,.004,iron,6)
    b.post(0,-d-.237,0,.076,.039,oak,8,.043)
    m.post(u,1.974,z,.058,.023,0xa5885e,7,.023,STEEL)
    pieces.push(assembly(r,b,u,1.996,z,'Glass chime '+(i+1)))
  }
  r.label('GLASS CHIMES',x,.577,z+.401,1.588,.231,0,oak,paper)
  const [u,v]=r.world(x,z+.834)
  let t=3
  r.activity.interact(u,r.y,v,words('city-gallery-shop.action.play-the-glass-chimes'),note=>{
    if(t<1.24)return
    t=0
    for(const [j,hz] of [523,659,784,880,988,1046].entries()){
      note(hz,.033,.791,j*.126+.079)
      note(hz*2.014,.01,.367,j*.126+.12)
    }
  },1.751,'push',r.yaw+pi)
  r.activity.animate(dt=>{
    if(t>=3)return
    t=Math.min(t+dt,3)
    for(const [i,p] of pieces.entries()){
      const s=Math.max(0,t-.079-i*.126)
      p.rotation.x=t===3?0:.408*Math.sin(s*(8.66+i*.6))*Math.exp(-s*2.08)
    }
  })
}

function information(r:Room){
  const {m}=r,u=U(2204),v=depth(1027)
  m.frame(u,0,v,half,()=>{
    cabinet(m,3.382,.803,.951)
    m.box(0,1.194,.188,.697,.414,.046,iron)
    m.box(0,1.184,.215,.591,.353,.018,0x335555)
    m.box(0,1.072,.171,.134,.236,.074,silver,STEEL)
    m.box(.33,.998,.034,.637,.048,.215,iron)
    m.box(-1.01,1.007,.269,.237,.112,.183,iron)
    m.box(-1.01,1.067,.286,.192,.026,.118,0x49645d)
    for(let i=0;i<6;i++)m.box(.671,.985+i*.011,.074,.176,.009,.324,i%2?paper:0x167580)
  })
  r.block(u,v,3.438,.872,half,1.429)
  m.frame(u+1.425,0,v+1.324,0,()=>cabinet(m,2.132,.739,.951))
  r.block(u+1.425,v+1.324,2.183,.761,0,.976)
  r.patron('standing',u+1.093,v,-half)
  const back=depth(914)
  m.box(U(2261),2.09,back,4.359,1.093,.114,0x41575c)
  r.label('GALLERY SHOP',U(2261),2.228,back+.066,3.66,.441,0,0x41575c,paper)
  r.label('CANADIAN CLAY & GLASS',U(2261),1.809,back+.066,2.761,.163,0,0x41575c,0xe3b861)
  for(let i=0;i<3;i++){
    const x=U(2421)+i*2.153
    m.frame(x,0,back+.166,0,()=>cabinet(m,1.999,.582,.821))
    r.block(x,back+.166,2.046,.648,0,1.23)
    for(let j=0;j<4;j++){
      const a=x+(j-1.5)*.479
      vessel(m,a,.837,back+.126,.113,.239+.091*Math.cos(j+i)**2,i+j,glazes[i+j],8)
      tag(m,a,.843,back+.408)
    }
  }
}

function barnes(r:Room){
  const {m}=r
  for(const [j,[x,z,w,h]] of [[1742,958,.732,.991],[1796,1029,.896,.777],[2046,1077,.836,1.103],[2046,1129,.763,.885]].entries()){
    const u=U(x),v=depth(z)
    mount(r,u,v,w,h,w,.655)
    vessel(m,u,h+.012,v,.213,.373,j,glazes[j*2],17,.07)
    if(!j){
      m.box(u,1.134,v,.513,.071,.073,0xddab51,PAINT)
      m.post(u,1.334,v,.052,.084,oak,12)
    }
  }
  const wall=depth(909)
  r.label('PURPOSE BUILT',U(1685),1.773,wall,1.985,.303,0,0x567065,paper)
  m.box(U(1685),1.78,wall-.021,2.127,.421,.04,0x567065)
  const u=U(1741),v=depth(1121)
  m.post(u,.467,v,.075,.574,pine,22,.574,WOOD)
  m.post(u,.021,v,.439,.108,oak,11,.121,WOOD)
  r.block(u,v,1.127,1.127,0,.538,false)
  for(let i=0;i<6;i++){
    const a=i*pi/3
    m.post(u+.391*Math.sin(a),.544,v+.399*Math.cos(a),.125,.081,glazes[i],7,.055,PAINT)
    m.box(u+.214*Math.sin(a),.547,v+.212*Math.cos(a),.099,.036,.083,glazes[9-i],0,a)
  }
  for(const k of [-1,1])bench(r,u+1.056*k,v,-k*half)
}

export function galleryShop(r:Room){
  information(r)
  northCase(r)
  hangingGlass(r,U(2589),depth(998))
  // Vitrines and the central low island in the shop.
  for(const [i,[a,b]] of [[2197,1138],[2364,1139],[2503,1139],[2726,1139],[2781,972]].entries()){
    const u=U(a),v=depth(b)
    mount(r,u,v,1.814,.822,.743,.744)
    for(let k=0;k<4;k++){
      const x=u+(k-1.5)*.431
      vessel(r.m,x,.835,v,.131,.276+.157*Math.sin(k+2*i)**2,k+i,glazes[(i*3+k)%10],10,.145)
      tag(r.m,x,.837,v+.272)
    }
  }
  const x=U(2455),z=depth(1032)
  r.m.frame(x,0,z,0,()=>cabinet(r.m,2.368,.913,.844))
  r.block(x,z,2.414,.997,0,1.529)
  for(let i=0;i<8;i++){
    const u=x+(i%4-1.5)*.534,v=z+(i<4?.208:-.208)
    vessel(r.m,u,.863,v,.171,.218+(i<4?0:.139),i,glazes[i],9,i%2?.116:0)
  }
  r.patron('standing',U(2786),depth(1065),half)
  barnes(r)
}
