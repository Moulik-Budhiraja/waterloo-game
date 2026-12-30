import {relabel} from './things/localized-text-system/city.ts'
import {ref,literal} from './things/localized-text-system/index.ts'
import {Batch,STEEL,WOOD,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {MeshBasicMaterial} from 'three'

// Little original prints for the framing table. Keep the paper, mat and
// four mitred rails separate so the visitor can try different combinations.
const prints=['Silver Lake','ION','Canada goose']
const mats=[0xfff8e6,0x30404c,0x91b7ac,0xc46d4a]
const woods=[0x845131,0xc8933e,0x2a2a2e,0xe6d8bf,0x922938]
const names=['walnut','gold','charcoal','maple','red']
const ink=0x172a37,milk=0xffedcb,sun=0xffc64a,vermillion=0xdf5031
type Point=[number,number]
function paper(m:Batch){
  let z=.014
  function rectangle(x:number,y:number,w:number,h:number,c:number){
    m.face(x,y,z+=.00018,w,h,c)
  }
  function poly(points:Point[],c:number){
    z+=.00018
    const p=points.map(([x,y]):V=>[x,y,z])
    for(let i=2;i<p.length;i++){
      const [a,b,v]=[p[0],p[i-1],p[i]]
      const normal=(b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0])
      if(normal>0)m.tri(a,b,v,c)
      else m.tri(b,a,v,c)
    }
  }
  function ellipse(x:number,y:number,w:number,h:number,c:number){
    poly(Array.from({length:24},(_,j)=>[x+w*Math.cos(j*Math.PI/12),y+h*Math.sin(j*Math.PI/12)]),c)
  }
  function pen(points:Point[],width:number,c:number){
    z+=.00018
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[x,y]=points[j]
      const d=.5*width/Math.hypot(y-b,x-a),s=(y-b)*d,t=(a-x)*d
      m.quad([a+s,b+t,z],[x+s,y+t,z],[x-s,y-t,z],[a-s,b-t,z],c)
    }
  }
  return {rectangle,poly,ellipse,pen}
}
export function postcard(m:Batch,i:number){
  const {rectangle:rect,poly,ellipse,pen}=paper(m)
  rect(0,0,.846,.539,[0x66a6bf,0xf4ca64,0xe98f67][i])
  ellipse(i===1?-.197:.193,.122,.114,.114,i===1?vermillion:milk)
  if(i===1){
    for(let j=0;j<13;j++){
      const h=.046+.089*((j*7)%12)/12
      rect((j-6)*.064,h/2,.065,h,0xad6545)
      rect((j-6)*.064-.009,h-.024,.018,.03,0xbd9163)
    }
    for(const x of [-.318,.263])rect(x,.12,.008,.282,ink)
    pen([[-.423,.197],[-.319,.202],[.262,.139],[.423,.156]],.004,ink)
    rect(0,-.121,.846,.299,0x465366)
    for(const y of [-.219,-.243])pen([[-.423,y],[.423,y+.104]],.007,0xb7beaf)
    const body=(dx:number,dy:number)=>[
      [-.364+dx,.067+dy],[.248+dx,.067+dy],[.307+dx,.027+dy],[.356+dx,-.069+dy],[-.364+dx,-.151+dy]
    ] as Point[]
    poly(body(0,-.017),ink)
    poly(body(0,0),0x3386b6)
    poly([[-.364,.008],[.31,.008],[.342,-.049],[-.364,-.13]],milk)
    for(let j=0;j<8;j++){
      const h=.053+(8-j)*.006
      rect(-.324+.077*j,.022-h/2,.063,h,ink)
      rect(-.343+.077*j,.015-h/2,.009,h*.78,0x7291a1)
    }
    poly([[.237,.039],[.299,.007],[.327,-.046],[.246,-.039]],ink)
    pen([[-.072,.067],[.033,.17],[-.029,.138]],.009,ink)
  }else{
    for(let j=0;j<29;j++){
      const x=(j-14)*.028,h=.034+.061*(1+Math.cos(17*j))/2
      poly([[x-.025,-.073],[x,h],[x+.025,-.073]],j%2===1?0x324c44:0x254149)
    }
    rect(0,-.163,.846,.214,i?0x244b61:0x265775)
    for(let j=0;j<18;j++){
      const x=((j*19)%17)*.043-.34
      rect(x,-.076-(j%9)*.022,.061+(j%4)*.015,.006,[0x457b88,0x77a6aa,0xf5ce78][j%3])
    }
    if(i===0){
      ellipse(-.053,-.147,.153,.012,0x7cc1c1)
      ellipse(-.053,-.142,.057,.015,milk)
      for(let j=-4;j<=4;j++){
        const top=.207-Math.abs(j)*.063
        pen(Array.from({length:17},(_,q)=>[-.053+j*.052*q/16,-.145+(top+.147)*Math.sin(Math.PI*q/16)]),.006,milk)
      }
      for(let i=0;i<4;i++)rect(-.058,-.172-i*.024,.082-i*.016,.005,0x8fcdca)
    }else{
      ellipse(-.076,-.086,.221,.063,milk)
      ellipse(-.06,-.068,.204,.062,0x665550)
      poly([[-.344,.008],[-.071,-.031],[.059,-.1],[-.174,-.101]],ink)
      ellipse(-.092,-.042,.144,.049,0x80503c)
      pen([[.08,-.102],[.14,-.057],[.153,.099],[.135,.154]],.056,ink)
      ellipse(.165,.158,.071,.052,ink)
      poly([[.203,.169],[.301,.136],[.214,.13]],ink)
      ellipse(.155,.134,.041,.021,milk)
      ellipse(.193,.174,.009,.009,sun)
      ellipse(.195,.174,.005,.005,ink)
    }
  }
}

function corners(m:Batch,w:number,h:number,depth:number,col:number,kind:number){
  for(const s of [-1,1]){
    m.box(s*w,0,.047,.068,h*2+.068,depth,col,kind)
    m.box(0,s*h,.047,w*2-.066,.068,depth,col,kind)
    m.box(s*(w-.027),0,.083,.007,h*2-.047,.018,col,kind)
    m.box(0,s*(h-.027),.083,w*2-.049,.007,.018,col,kind)
  }
}
export function framing(r:Room,x:number,z:number){
  const y=1.625
  const paint=new MeshBasicMaterial({vertexColors:true})
  r.cleanup.push(()=>paint.dispose())
  const picture=(name:string,i:number,draw:(m:Batch)=>void,flat=false)=>{
    const m=new Batch()
    draw(m)
    const item=m.mesh(flat?paint:r.gfx.walls,false)
    item.position.set(x,y,z)
    item.name='Mount · '+name
    item.visible=i===0
    r.group.add(item)
    return item
  }
  const layers=[
    prints.map((v,i)=>picture(v,i,m=>postcard(m,i),true)),
    mats.map((v,i)=>picture('mat '+i,i,m=>{
      m.box(0,0,.003,1.045,.723,.011,v)
      for(const s of [-1,1]){
        m.box(.433*s,0,.012,.008,.557,.005,0x9b855c)
        m.box(0,.279*s,.012,.874,.008,.005,0x9b855c)
      }
    })),
    woods.map((v,i)=>picture(names[i],i,m=>corners(m,.531,.373,.078,v,i===1?STEEL:WOOD)))
  ]
  const labels=[prints,['ivory','slate','sage','terracotta'],names]
  const control=['Print','Mat','Frame']
  const [a,b]=r.world(x,z+.083)
  for(const [i,choices] of layers.entries()){
    const [u,v]=r.world(x+(i-1)*1.946,z+1.312)
    let choice=0
    const caption=()=>ref(i===0?'west-crafts-print.action.print':i===1?'west-crafts-print.action.mat':'west-crafts-print.action.frame',
      {design:literal(labels[i][(choice+1)%choices.length],'en-CA')})
    const q=r.activity.interact(u,r.y,v,caption(),note=>{
      choices[choice].visible=false
      choice=(choice+1)%choices.length
      choices[choice].visible=true
      relabel(q,caption())
      note(349.228*2**((choice*2+i)/12),.044,.25,0)
    },1.599)
    q.repeat=true
    q.inspect={x:a,y:r.y+y,z:b,yaw:r.yaw,width:1.206,height:.861,seconds:2.233}
    const dx=x+(i-1)*1.946
    r.m.box(dx,.747,z+1.01,.744,.208,.037,0x323332)
    r.label(control[i],dx,.749,z+1.032,.71,.189,0,0x383637,0xf9edcf)
  }
}
