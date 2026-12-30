import {machine} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {MeshBasicMaterial,type Mesh} from 'three'
import {local,random} from './geo.ts'
import {Batch,LIGHT,STEEL,STONE,tint,type V,WOOD} from './mesh.ts'
import {ink,ivory,pi} from './furniture.ts'
import type {Room} from './room.ts'

// Mostly flat faces with a split, inclined crown. Reuse the same
// vertices on adjacent triangles to avoid light leaks in the rock wall.
export function specimen(m:Batch,rnd:()=>number,x:number,y:number,z:number,w:number,h:number,d:number,c:number,sides=6){
  const ring=(s:number,v:number,twist:number):V[]=>Array.from({length:sides},(_,i)=>{
    const a=(i+twist+rnd()*.21)*pi*2/sides,r=s*(.347+.225*rnd())
    return [x+w*r*Math.cos(a),y+h*(v+(.203*rnd()-.101)*(v>0?1:0)),z+d*r*Math.sin(a)]
  })
  const toe=ring(.936,0,0),belt=ring(1,.538,.256),edge=ring(.653,.906,.378)
  const crown:V=[x+w*.144,y+h,z+d*.043]
  for(let j=0;j<sides;j++){
    const k=(j+1)%sides
    for(const [a,b] of [[toe,belt],[belt,edge]]){
      m.tri(a[j],b[j],b[k],tint(c,.764+rnd()*.354),STONE)
      m.tri(b[k],a[k],a[j],tint(c,.766+rnd()*.439),STONE)
    }
    m.tri(edge[j],crown,edge[k],tint(c,.913+rnd()*.302),STONE)
  }
}

function crystal(m:Batch,rnd:()=>number,x:number,y:number,z:number,t:number,color:number){
  const lean=t*(rnd()-.5)*.381
  const a:V=[x,y,z],b:V=[x+lean,y+t*.701,z],tip:V=[x+lean*1.287,y+t,z]
  m.tube(a,b,t*.159,t*.183,color,6)
  m.tube(b,tip,t*.183,.001,tint(color,1.246),6)
}

// The illuminated wood cabinets have glass doors above low storage.
// The ultraviolet cabinet in the collection has a timed push button.
export function galleryCase(r:Room,x:number,z:number,w:number,a:number,id:number,uv=false,inset=false){
  const {m}=r,rnd=random(id)
  const glow=new Batch()
  const row=[0x8c7062,0x545a66,0xb5aa95,0x6c5445,0xb5843e,0x8f8498,0x518379,0xbfc0b2]
  const c=0x85492f
  m.frame(x,0,z,a,()=>{
    m.box(0,.288,0,w,.573,.593,c,WOOD)
    m.box(0,.051,.021,w-.08,.1,.487,ink)
    m.box(0,1.547,-.279,w,2.005,.065,0x693623,WOOD)
    if(inset)m.box(0,1.462,-.239,w-.17,1.748,.021,0xd5a779,LIGHT)
    m.box(0,2.473,0,w,.233,.638,c,WOOD)
    m.box(0,2.343,.103,w-.151,.028,.073,0xffdf96,LIGHT)
    for(const s of [-1,1]){
      m.box(s*(w*.5-.043),1.477,0,.087,1.867,.623,c,WOOD)
      m.box(s*.079,.394,.306,.027,.118,.032,0xbfa579,STEEL)
    }
    m.box(0,.329,.305,.012,.49,.009,ink)
    m.box(0,1.455,.307,.034,1.769,.032,c,WOOD)
    m.box(0,1.238,.329,.015,.122,.037,0xc09762,STEEL)
    const n=Math.max(2,Math.floor(w/.479))
    for(let j=0;j<3;j++){
      const y=.592+.552*j
      if(inset&&j>0)m.box(0,y-.049,.184,w-.22,.016,.061,0xffebb4,LIGHT)
      m.box(0,y-.018,0,w-.152,.036,.536,j?0xb9bdb4:0xdecfb7)
      for(let i=0;i<n;i++){
        const u=(i+.5-n*.5)*(w-.15)/n,v=-.049+(rnd()-.5)*.112,d=.18+rnd()*.164
        const f=Math.floor(rnd()*row.length)
        const h=d*(.71+rnd()*.36)
        specimen(m,rnd,u,y,v,d,h,.254,row[f])
        if(uv){
          const lum=[0x62e373,0xee754a,0x8e82ff,0xe6b857,0x65ebca,0xff757e][(i+j*2)%6]
          specimen(glow,rnd,u,y+.015,v,d*1.116,h*1.027,.291,lum)
        }else if((i+j+id)%4===0){
          for(let k=0;k<6;k++)crystal(m,rnd,u+(rnd()-.5)*d*.74,y+h*.77,v+(rnd()-.5)*.166,
            .071+rnd()*.135,k%2?0x9255bb:0xac85c4)
        }else if((i+j+id)%5===0){
          for(let k=0;k<3;k++)m.box(u+rnd()*.108,y+h*.86,v+.024,.105,.088,.103,0xd5ac5b,STEEL,rnd()*1.484)
        }
        m.box(u,y+.016,.194,.143,.032,.073,ivory)
        for(let k=0;k<3;k++)m.box(u,y+.027-k*.01,.231,.105-k*.021,.004,.003,ink)
      }
    }
    if(uv){
      m.box(.202,.735,.338,.388,.175,.046,ink,STEEL)
      m.tube([.02,.735,.351],[.02,.735,.394],.057,.048,0xd23321,12)
    }
  })
  const [u,v]=local(x,z,a,0,.299)
  r.glass.face(u,1.472,v,w-.139,1.747,0xb5d5da,0,a)
  r.block(x,z,w,.612,a,2.584)
  if(!uv)return
  r.label('Push & Wait',...tag(x,z,a,.226,.744,.362),.29,.087,a,ink,ivory)
  let light:Mesh|undefined,age=0
  const [X,Z]=r.world(...local(x,z,a,.027,.482))
  const control=r.activity.interact(X,r.y,Z,words('eng-earth-cases.action.illuminate-minerals'),note=>{
    if(!light){
      const material=new MeshBasicMaterial({vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
      light=glow.mesh(material,false)
      light.position.set(x,0,z)
      light.rotation.y=a
      const geometry=light.geometry
      r.group.add(light)
      r.cleanup.push(()=>{material.dispose();geometry.dispose()})
    }
    age=.001
    light.visible=false
    note(313,.028,.049,.216)
    note(225,.026,.076,.342)
  },1.629,'push',r.yaw+a+pi)
  machine(r,control,x,z,a,.02,.735,.394,.096,.096)
  r.activity.animate(dt=>{
    if(!light||!age)return
    age+=dt
    light.visible=age>.386&&age<9.731
    if(age>9.731)age=0
  })
}

function tag(x:number,z:number,a:number,u:number,y:number,v:number):V{
  const [p,q]=local(x,z,a,u,v)
  return [p,y,q]
}
