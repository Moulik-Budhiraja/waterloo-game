import type {Object3D} from 'three'
import type {Layout} from '../../layout.ts'
import type {Panel,Model} from '../../buildings.ts'
import type {Room} from '../../room.ts'
import type {Batch} from '../../mesh.ts'
import {entranceLevel} from '../../levels.ts'
import {local} from '../../geo.ts'
import {Leaf,type Grip,type Site} from './hinge.ts'

// Builders publish the same anchors they use to draw. No scene-name matching,
// world scans or order-dependent identity, even in a split or joined building.
export type Mode='manual'|'slide'|'swing'|'fixed'
export type Mount={
  at:Site,width:number,height:number,level:number,building:string,role:string,mode:Mode,variant:string,
  leaves:Leaf[],draw:(l:Leaf,i:number)=>void,live?:boolean,forced?:boolean,call?:boolean,
  mask?:(i:number)=>string|undefined,gate?:string,room?:Room,model?:Model,panel?:Panel,
  layout?:Layout,edge?:number,pane?:(i:number)=>Object3D|undefined
}
const anchors=new WeakMap<object,Mount[]>()
export const mounts=(host:object)=>anchors.get(host)??[]
export function attach(host:object,m:Mount){
  const list=mounts(host)
  list.push(m);anchors.set(host,list)
  return m
}
export function transfer(from:object,to:object){
  const list=anchors.get(from)
  if(list)anchors.set(to,list)
}
export function identity(m:Mount,i:number){
  const {x,y,z}=m.at
  return JSON.stringify(['waterloo-walk','Waterloo',m.building,'common',m.level,
    [x,y,z].map(v=>Math.round(v*1000)).join(','),m.role,m.leaves[i].sign>0?'left':'right','leaf'])
}
export function install(m:Mount,l:Leaf,w:number,turn:number,depth:number,hardware?:(side:number)=>Grip){
  l.ordinary=true;l.width=w;l.arc=turn;l.level=m.level;l.bankWidth=m.width
  l.height=m.height;l.bottom=0;l.depth=depth
  l.pivot=local(m.at.x,m.at.z,m.at.yaw,-l.sign*m.width/2,0)
  if(hardware)l.hardware=hardware
  l.locked=m.mode==='fixed'
  l.enabled=m.mode==='manual'||l.locked
  m.leaves.push(l);l.key=identity(m,m.leaves.length-1)
  return l
}
export function roomMount(r:Room,x:number,z:number,a:number,base:number,width:number,height:number,role:string,mode:Mode,draw:Mount['draw']){
  const [u,v]=r.world(x,z)
  return attach(r,{at:{x:u,y:r.y+base,z:v,yaw:r.yaw+a},building:String(r.l.b.id),role,variant:role,
    level:r.level,width,height,mode,room:r,leaves:[],draw})
}
export function interior(r:Room,x:number,z:number,a:number,base:number,w:number,h:number,
  swing:number,style:string,leaves:{leaf:Object3D,side:number}[]){
  const m=roomMount(r,x,z,a,base,w,h-.038,'interior','manual',(l,i)=>{leaves[i].leaf.rotation.y=l.yaw()-r.yaw})
  m.variant=style
  m.mask=i=>'room/'+r.l.b.id+'/'+r.level+'/leaf/'+r.group.children.indexOf(leaves[i].leaf)
  m.pane=i=>leaves[i].leaf.children[0]
  const opaque=style==='timber'||style==='panel',size=w/leaves.length,face=size-.008
  for(const {side} of leaves){
    const l=install(m,new Leaf(m.at,-side),size,-1.559*swing,opaque?.052:.067,s=>
      opaque?{reach:size/2+face*.244,stand:.071,height:1.022,span:.17,radius:.0215,horizontal:true}:
      s===1&&style==='glass'?{reach:size/2,stand:.061,height:.969,span:face*.716,radius:.027,horizontal:true}:
      {reach:size/2+face/2-(style==='grid'?.126:.063)*.56,stand:.089,height:1.0075,span:.265,radius:.018})
    l.bottom=.026
    if(opaque)l.mass=style==='timber'?34:39
  }
  return m
}
export function slider(m:Mount,count:number,travel:number){
  for(let i=0;i<count;i++){
    const l=install(m,new Leaf(m.at,i?-1:1),m.width/count,0,.076)
    l.track=(count===1||i?1:-1)*travel
  }
  return m
}
export function shell(layout:Layout,model:Model,d:Panel){
  const {width,height,y,yaw}=d
  const slide=!!(!d.single&&d.sliding&&!d.timber&&!d.arts&&!d.leftSwingWidth)
  const [x,z]=local(...d.center,yaw,0,slide?.024:d.single?.011:.012)
  const at={x,y,z,yaw}
  const matches=(o:{x:number,z:number})=>Math.hypot(o.x-d.center[0],o.z-d.center[1])<.001
  const index=layout.doors.findIndex(matches),outlet=layout.outlets?.find(matches)
  const building=String(layout.b.id),entry='entry/'+building+'/'+model.panels.indexOf(d)
  const m:Mount={at,width,height,level:outlet?.level??entranceLevel(layout),building,
    mode:slide?'slide':'manual',role:layout.b.shop?'shop':outlet?'outlet':'exterior',
    variant:slide?'twin':d.timber?'timber':d.arts?'arts':d.leftSwingWidth?'unequal':d.single?d.rightHinge?'right':'single':'pair',
    leaves:[],layout,model,panel:d,edge:outlet?.edge??layout.doors[index]?.edge,
    gate:index>=0?'door:'+building+':'+index:undefined,mask:i=>entry+'/'+i,
    pane:i=>d.parts?.[i].children[1],draw(l,i){
      // Use Architecture.moveDoor's closed centre directly. Going via the
      // hinge rounds twice and can invalidate a whole static lighting page.
      const obj=d.parts![i]
      const [px,pz]=l.q!==0?l.point(l.width/2):d.single?[x,z]:
        local(...d.center,yaw,(i?1:-1)*(width-l.width)*.5,slide?.024:.012)
      obj.rotation.y=l.yaw();obj.position.set(px,y,pz)
      d.open=Math.max(...m.leaves.map(q=>q.q))
    }}
  if(slide)return slider(m,2,width*.51)
  for(let i=0;i<(d.single?1:2);i++){
    const sign=i||d.rightHinge?-1:1
    const w=d.leftSwingWidth?(i?width-d.leftSwingWidth:d.leftSwingWidth):width/(d.single?1:2)
    const scale=height/2.74
    const l=install(m,new Leaf(at,sign),w,d.single?-1.531:-1.554,d.timber?.067:.075,side=>{
      if(d.timber)return {reach:w*.901,stand:.112,height:1.007,span:.332,radius:.023}
      if(d.arts)return side>0?{reach:w-.123,stand:.086,height:1.1195,span:.519,radius:.021}:
        {reach:w/2,stand:.117,height:1.057,span:w-.141,radius:.026,horizontal:true}
      if(side>0)return {reach:w-.125,stand:.071,height:1.135*scale,span:.63*scale,radius:.023}
      if(d.light)return {reach:w/2+(i?-1:1)*sign*.129,stand:.071,height:1.171*scale,span:.51*scale,radius:.022}
      return {reach:w/2,stand:.041,height:1.03*scale,span:w-.06,radius:.011,horizontal:true}
    })
    if(d.timber||d.arts)l.mass=d.timber?34:39
  }
  return m
}

// These handles are part of a fixed facade batch. There is no cut, room
// or key owner behind them. Permit a fitted refusal, never a false opening.
export function fixed(batch:Batch,building:number,yaw:number,width:number,lobby:boolean,court=false){
  const [x,y,z]=batch.world(0,0,0),at={x,y,z,yaw}
  const m=attach(batch,{at,width,height:2.12,level:1,building:String(building),
    role:lobby?'lobby':'home',mode:'fixed',variant:lobby?'pull':'knob',leaves:[],draw(){}})
  const n=lobby&&width>=1.5?2:1
  for(let i=0;i<n;i++){
    const l=install(m,new Leaf(at,i?-1:1),width/n,-1.531,.06,()=>lobby?
      {reach:width/n-(n===1?.127:.129),stand:.254,height:1.153,span:.623,radius:.019}:
      {reach:width*.815,stand:court?.174:.173,height:court?.99:.991,span:.109,radius:.033})
    l.closer=false
  }
  return m
}
