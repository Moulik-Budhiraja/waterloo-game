import {label as words,relabel} from './things/localized-text-system/city.ts'
import {Color} from 'three'
import {Batch,STEEL,WOOD,type V} from './mesh.ts'
import {U,V as depth} from './city-gallery-plan.ts'
import {assembly} from './city-counter.ts'
import {glazes,vessel} from './city-gallery-art.ts'
import type {Room} from './room.ts'

const tau=2*Math.PI,clay=0xc17957,pine=0xb98756,iron=0x474341,paper=0xf1ead8,silver=0xa4a298
const smooth=(t:number)=>t*t*(3-2*t)

// The public classes build with the hands. A clay bat supports the pot
// while the visitor presses the thumb well and pinches up the thin wall.
// The outer edge, inner edge and bottom share one continuous mesh.
function pinch(r:Room,x:number,z:number){
  const profiles=[
    [[.01,0],[.128,0],[.178,.048],[.184,.119],[.152,.195],[.112,.234],[.091,.245],[.068,.254],[.031,.26],[0,.262]],
    [[.01,0],[.113,0],[.181,.059],[.181,.144],[.146,.223],[.121,.241],[.082,.218],[.075,.161],[.048,.102],[0,.085]],
    [[.01,0],[.101,0],[.159,.044],[.22,.187],[.249,.272],[.243,.288],[.222,.275],[.192,.179],[.123,.054],[0,.037]]
  ]
  const batch=new Batch(),n=32
  for(let j=0;j<profiles[0].length;j++)for(let i=0;i<=n;i++){
    const k=j*(n+1)+i
    batch.add([0,0,0],[0,1,0],clay,0,0,0)
    if(i&&j)batch.indices.push(k-n-2,k-n-1,k-1,k-n-1,k,k-1)
  }
  const pot=assembly(r,batch,x,.913,z,'Pinch pot')
  const {position,normal,color}=pot.geometry.attributes
  const earth=new Color(clay),blue=new Color(0x297c88),white=new Color(paper)
  const labels=[words('city-gallery-studio.action.press'),words('city-gallery-studio.action.pinch'),words('city-gallery-studio.action.colour'),words('city-gallery-studio.action.restart')]
  let from=0,to=0,t=1
  const draw=(a:number,b:number,q:number)=>{
    const p=profiles[Math.min(2,a)],f=profiles[Math.min(2,b)]
    const tint=a===3?1-q:b===3?q:0
    for(let j=0;j<p.length;j++){
      const [R,H]=p[j],h=H+q*(f[j][1]-H),radius=R+q*(f[j][0]-R)
      const prev=Math.max(0,j-1),next=Math.min(p.length-1,j+1)
      const dh=(1-q)*(p[next][1]-p[prev][1])+q*(f[next][1]-f[prev][1])
      const dr=(1-q)*(p[next][0]-p[prev][0])+q*(f[next][0]-f[prev][0])
      const len=Math.hypot(dh,dr)||1
      for(let i=0;i<=n;i++){
        const angle=tau*i/n,s=Math.sin(angle),c=Math.cos(angle),id=j*(n+1)+i
        const wave=1+.037*Math.sin(5*angle)+.023*Math.sin(3*angle-.537)
        position.setXYZ(id,s*radius*wave,h*wave,c*radius*wave)
        normal.setXYZ(id,s*dh/len,-dr/len,c*dh/len)
        const col=new Color().lerpColors(earth,j===5||j===3&&i%4===0?white:blue,tint)
        color.setXYZ(id,col.r,col.g,col.b)
      }
    }
    position.needsUpdate=normal.needsUpdate=color.needsUpdate=true
    pot.rotation.y=3.927*q
    pot.geometry.computeBoundingSphere()
  }
  draw(0,0,1)
  const [u,v]=r.world(x,z+.779)
  const action=r.activity.interact(u,r.y,v,labels[0],note=>{
    if(t<1)return
    from=to;to=(to+1)%4;t=0
    note(86,.024,.097,.13)
    note(115,.022,.169,.414)
    note(to===3?488:150,.021,.255,.963)
  },1.535,'rub',r.yaw+Math.PI)
  r.activity.animate(dt=>{
    if(t>=1)return
    t=Math.min(1,t+dt*.773)
    draw(from,to,smooth(t))
    if(t>=1)relabel(action,labels[to])
  })
}

// Coil a single continuous rope over the form. Advancing by centreline
// length keeps the hand speed constant as each successive turn widens.
function coils(r:Room,x:number,z:number){
  const mesh=new Batch(),N=223
  let dist=0
  const counts=[{dist,count:0}]
  const path=(t:number):V=>{
    const R=.116+.154*Math.sin(t*1.228)
    return [Math.cos(t*tau*6.8)*R,.018+.296*t,Math.sin(t*tau*6.8)*R]
  }
  for(let i=1;i<=N;i++){
    const a=path((i-1)/N),b=path(i/N)
    mesh.tube(a,b,.0227,.0227,i%32<5?0xad5e43:clay,8,0,false)
    dist+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
    counts.push({dist,count:mesh.indices.length})
  }
  r.m.post(x,.911,z,.028,.133,clay,24,.128)
  const bowl=assembly(r,mesh,x,.924,z,'Rolled coil bowl')
  bowl.geometry.setDrawRange(0,counts[4].count)
  let k=4,d=counts[k].dist,running=false
  const [u,v]=r.world(x,z+.779)
  const action=r.activity.interact(u,r.y,v,words('city-gallery-studio.action.roll-a-coil-bowl'),note=>{
    if(running)return
    running=true;k=4;d=counts[k].dist
    for(let i=0;i<6;i++)note(103+i*7,.016,.17,i*.26)
  },1.534,'rub',r.yaw+Math.PI)
  r.activity.animate(dt=>{
    if(!running)return
    d+=dt*dist/1.895
    while(k<N&&counts[k+1].dist<d)k++
    bowl.geometry.setDrawRange(0,counts[k].count)
    bowl.rotation.y=(d/dist-1)*tau
    if(k===N){running=false;relabel(action,words('city-gallery-studio.action.roll-another-bowl'));bowl.rotation.y=0}
  })
}

function table(r:Room,x:number,z:number,w:number,d:number,h:number){
  r.m.box(x,h-.056,z,w,.112,d,pine,WOOD)
  for(const i of [-1,1])for(const j of [-1,1]){
    r.m.box(x+i*(w/2-.103),h*.481,z+j*(d/2-.103),.098,h*.96,.098,iron,STEEL)
  }
  r.block(x,z,w,d,0,h,false)
}

function tools(m:Batch,x:number,y:number,z:number){
  m.post(x,y,z,.16,.083,0x897969,12,.102,STEEL)
  for(let j=0;j<4;j++){
    const u=x+.031*j-.045
    const end:V=[u+.017*j,y+.26+.043*(j%2),z+.053*(j-2)]
    m.tube([u,y+.021,z],end,.011,.014,pine,6)
    m.tube(end,[end[0],end[1]+.046,end[2]],.015,.003,j%2?0x663627:glazes[j],6)
  }
}

function stool(r:Room,x:number,z:number,a:number){
  const m=r.m
  m.post(x,.421,z,.07,.212,pine,17,.212,WOOD)
  for(let i=0;i<3;i++){
    const u=Math.cos(i*tau/3),v=Math.sin(i*tau/3)
    m.tube([x+u*.206,0,z+v*.206],[x+u*.122,.432,z+v*.122],.027,.026,iron,7)
  }
  r.seat(x,z,a)
  r.block(x,z,.384,.384,a,.452,false)
}

function workbench(r:Room,x:number,z:number,handle:boolean){
  const m=r.m
  table(r,x,z,2.613,1.237,.862)
  m.box(x,.872,z,1.993,.021,1.015,0xa1a692)
  const v=z+.201
  m.post(x,.885,v,.028,.329,0xe2d0ab,24,.329,WOOD)
  tools(m,x+.81,.881,z-.222)
  for(let j=0;j<4;j++){
    const u=x-.887+.13*j,a=.22*j
    m.box(u,.891,z,.029,.028,.396,iron,STEEL,a)
    m.box(u-.062*Math.sin(a),.894,z-.062*Math.cos(a),.039,.039,.24,pine,WOOD,a)
  }
  for(let j=0;j<3;j++)m.post(x+.364*j-.366,.883,z-.365,.147,.094,glazes[j+4],12,.113)
  r.label(handle?'PINCH POTS':'COIL BOWLS',x,.77,z+.624,1.037,.186,0,0xe4cab2,0x493228)
  if(handle)pinch(r,x,v)
  else coils(r,x,v)
}

export function studio(r:Room){
  const m=r.m
  for(const [i,x] of [1268,1451].entries())workbench(r,U(x),depth(644),!i)
  // The north workbench is for painting, the deep south shelf for
  // drying bisque. The studio doorway to the education gallery stays clear.
  const u=U(1443),v=depth(556)
  table(r,u,v,3.837,.965,.817)
  for(let i=0;i<4;i++){
    const x=u+(i-1.5)*.911
    stool(r,x,v+.881,Math.PI)
    m.box(x,.828,v,.613,.016,.527,paper)
    vessel(m,x,.845,v,.116,.127,i,glazes[i],10)
    tools(m,x+.241,.834,v-.145)
  }
  const back=depth(836)
  m.box(U(1348),1.291,back,7.967,2.582,.312,pine,WOOD)
  for(let j=0;j<5;j++){
    const y=.227+j*.461
    m.box(U(1348),y,back-.372,7.977,.053,.512,pine,WOOD)
    for(let i=0;i<12;i++){
      const x=U(1348)+(i-5.5)*.658
      vessel(m,x,y+.035,back-.389,.147,.176+.032*(i%4),i+j,i%3?0xdbb997:0xaf6944,8)
    }
  }
  r.block(U(1348),back-.212,7.977,.82,0,2.566)
  r.label('WORKSHOP PICKUP',U(1348),2.465,back-.173,2.334,.202,Math.PI,iron,paper)
  for(const x of [1328,1439]){
    const z=depth(745)
    table(r,U(x),z,1.627,1.228,.805)
    for(const k of [-1,1]){
      stool(r,U(x),z+k*1.019,k===1?Math.PI:0)
      m.box(U(x),.81,z+k*.282,1.131,.015,.439,0xcea47c)
      tools(m,U(x)+k*.457,.827,z+k*.285)
    }
    vessel(m,U(x),.827,z,.179,.219,2,clay,11)
  }
  const wash=U(1206)
  table(r,wash,depth(563),.734,3.663,.842)
  for(let i=0;i<2;i++){
    const z=depth(563)+.938*i
    m.box(wash,.842,z,.528,.031,.811,silver,STEEL)
    m.box(wash,.862,z,.452,.017,.718,iron)
    m.post(wash-.214,.86,z,.383,.025,silver,8,.025,STEEL)
    m.box(wash-.122,1.239,z,.204,.043,.05,silver,STEEL)
  }
  r.label('STUDIO CLASSROOM',U(1445),2.301,depth(531),3.36,.373,0,0x49685b,paper)
  for(let j=0;j<6;j++){
    m.box(U(1402+17*j),1.629,depth(531),.363,.411,.025,paper)
    m.box(U(1402+17*j),1.619,depth(532),.291,.316,.027,glazes[j])
  }
}

export function drawingTable(r:Room){
  const x=U(3187),v=depth(928)
  table(r,x,v,1.877,1.117,.747)
  for(const k of [-1,1])for(const i of [-1,1]){
    stool(r,x+i*.49,v+k*.934,k===1?Math.PI:0)
    r.m.box(x+i*.464,.756,v+k*.255,.469,.011,.363,paper,0,.094*i)
    r.m.box(x+i*.467,.765,v+k*.262,.156,.011,.094,glazes[4+i+2*k],0,k*.778)
    r.m.box(x+i*.536,.778,v+k*.238,.017,.017,.205,pine,0,.731*k)
  }
  tools(r.m,x,.751,v)
}
