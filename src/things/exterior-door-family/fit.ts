import {Matrix4,Vector3} from 'three'
import {partsFor,shapesFor,socketsFor,costFor,type readAsset} from '../asset-pipeline/index.ts'
import {hash,bucket} from '../material-library/catalog.ts'
import {local} from '../../geo.ts'

export const id='exterior-door-family'
export const paints=['#75503a','#384447','#733930','#344b57','#404d3c']
export type Stock='wood'|'steel'|'french'|'patio'
export type Frame={x:number,y:number,z:number,yaw:number}
export type Cut={
  city:string,building:string,unit:string,level:number,opening:string,frame:Frame,route:string,floor:string,
  source:string,confidence:string,ready:boolean,width:number,height:number,trim:number,recess:number,
  role:'front'|'side'|'patio',stock?:Stock,hand?:1|-1,panels?:2|4|6,paint?:number,storm?:boolean,
  sides?:0|1|2,head?:boolean,grid?:boolean,locked?:boolean,year?:number,insert?:'diamond'|'rectangle',screen?:boolean,
  authorize?:(actor:string,side:number)=>boolean,clear?:(hand:number,outer:boolean)=>boolean
}
export type Catalogue=Map<string,ReturnType<typeof readAsset>>
export type Vec=[number,number,number]
export type Box={id:string,part:string,center:Vec,size:Vec}
export type Socket={id:string,part:string,center:Vec}
export type Placement={asset:string,variant:string,node:string,name:string,slot:string,mirror:number,at:Vec,size:Vec}
export type Member={key:string,name:string,hand:number,model:string,x:number,z:number,arc:number,track:number,pivot:Vec,
  mass:number,locked:boolean,boxes:Box[],pieces:Placement[],sockets:Socket[],triangles:number}
export type Assembly=ReturnType<typeof fit>
export type Options=ReturnType<typeof select>
const W=.9204,H=2.044
export function select(c:Cut,override?:number){
  const base=['waterloo-walk',c.city,c.building,c.unit,c.level,c.opening]
  const key=JSON.stringify(base)
  const draw=(name:string)=>override??hash(key,'entry',name)%100
  if(override!==undefined&&(!Number.isInteger(override)||override<0||override>99))throw Error('Bad bucket')
  const sides=c.sides??0,head=c.head??false,choice=draw('panels')
  const stock=c.stock??(c.role==='side'?'steel':c.role==='patio'?
    (Math.abs(c.width-2*W)<=.001&&Math.abs(c.height-H)<=.001?'french':'patio'):
    draw('skin')<((c.year??2000)<1961?70:30)?'wood':'steel')
  const patio=stock==='patio',pair=stock==='french',entry=!pair&&!patio
  const width=patio?1.80975:pair?2*W:W+.30*sides
  const height=patio?2.0193:H+(head?.35:0)
  const paint=c.paint??Math.floor(draw('paint')/20)
  const panels=c.panels??(choice<30?2:choice<70?4:6)
  const hand=c.hand??(c.clear&&!c.clear(1,false)?-1:1)
  const wanted=entry&&(c.storm??(c.screen||draw('storm')<40))
  const storm=wanted&&c.recess>=.22&&(!c.clear||c.clear(hand,true))
  if(!c.ready||![c.building,c.unit,c.opening,c.source,c.confidence,c.route,c.floor,c.city].every(s=>s?.trim())||
    !Number.isSafeInteger(c.level)||![c.width,c.height,c.trim,c.recess,c.frame.x,c.frame.y,c.frame.z,c.frame.yaw].every(Number.isFinite)||
    ![1,-1].includes(hand)||![0,1,2].includes(sides)||![2,4,6].includes(panels)||!paints[paint]||
    !['wood','steel','french','patio'].includes(stock)||c.recess<0||!entry&&(head||sides||c.storm)||
    Math.abs(c.width-width)>.001||Math.abs(c.height-height)>.001||c.trim<(patio?0:.045)||
    c.clear&&!c.clear(hand,false)||!storm&&(c.storm||c.screen))throw Error('Unready or unsafe reservation '+key)
  if(c.insert&&(!entry||!['diamond','rectangle'].includes(c.insert)))throw Error('Unsupported insert')
  return {insert:c.insert,screen:c.screen,key,base,stock,width,height,hand,storm,head,sides,paint,panels,entry,pair,patio,
    exclusion:wanted&&!storm?'Insufficient storm recess or sweep':'',wear:bucket(draw('wear'))}
}
export function needed(o:Options,fixture=false){
  const files:Record<string,string>={trim:'stock',[o.entry?o.insert??'entry':o.stock]:o.entry&&!o.insert?'panel-'+o.panels:'stock'}
  if(o.screen)files.screen='stock'
  if(o.storm)files.storm='stock'
  if(o.head||o.sides)files.lights='stock'
  if(o.pair)files.meeting='stock'
  if(fixture)files.bay='stock'
  return files
}
export function fit(c:Cut,assets:Catalogue,override?:number){
  const o=select(c,override),{stock,width,height,hand,storm,head,sides,entry,pair,patio}=o
  const center=sides===1?-.15*hand:0
  const members:Member[]=[]
  const files=needed(o)
  function member(name:string,model:string,x:number,z:number,sign:number,mass:number,arc=0,track=0):Member{
    const key=JSON.stringify([...o.base,name==='storm'?'outer':'main',name,'leaf'])
    const pivot:Vec=[arc?-sign*.4572:0,0,arc?-(model==='storm'?-.015875:.022225)-Math.sign(arc)*.003:0]
    const m:Member={key,name,hand:sign,model,x,z,arc:arc*sign,track,pivot,mass,locked:name==='passive'||name==='main'&&(c.locked??true),
      boxes:[],pieces:[],sockets:[],triangles:0}
    members.push(m)
    return m
  }
  function add(m:Member,asset:string,nodes:string[]|null=null,at:Vec=[0,0,0],size:Vec=[1,1,1],mirror=1,prefix=''){
    const a=assets.get(asset)
    if(!a)throw Error('Missing '+asset)
    const instance=m.key,variant=files[asset],state={instance,removed:a.parts.filter(p=>nodes&&!nodes.includes(p.id)).map(p=>p.id)}
    const scale:Vec=[mirror*size[0],size[1],size[2]]
    const map=(p:Vec)=>p.map((v,i)=>v*scale[i]+at[i]) as Vec
    for(const p of partsFor(a,state)){
      const name=prefix+p.id
      if(m.pieces.some(v=>v.name===name))throw Error('Duplicate part '+name)
      m.pieces.push({asset,variant,node:p.id,name,slot:p.slots[0],at,size,mirror})
    }
    for(const s of shapesFor(a,state)){
      if(s.type!=='box')throw Error('Unexpected stock shape')
      m.boxes.push({id:prefix+s.part+'/'+s.id,part:prefix+s.part,center:map(s.center),size:s.size.map((v,i)=>v*size[i]) as Vec})
    }
    for(const s of socketsFor(a,state))m.sockets.push({id:s.id,part:prefix+s.part,center:map(s.center)})
    m.triangles+=costFor(a,variant,0,state,1).triangles
  }
  const fixed=member('surround','trim',0,0,1,0)
  const clear=patio?1.72:width,top=patio?1.94:height
  for(const sign of [-1,1]){
    const side=sign<0?'left-':'right-'
    add(fixed,'trim',['jamb'],[sign*(clear/2+.0225),0,0],[patio?.044875/.045:1,top/H,1],1,side)
    if(sides===2||sides===1&&sign===hand)add(fixed,'lights',['frame','pane','panel'],[center+sign*(W/2+.15),0,0],[1,1,1],1,side)
    if(!patio){
      add(fixed,'trim',['weather'],[center+sign*(pair?W:W/2),0,.026225],[1,1,1],1,side)
      if(storm)add(fixed,'trim',['jamb'],[center+sign*(W/2+.0225),0,.18],[1,1,1],1,'outer-'+side)
    }
  }
  add(fixed,'trim',['head'],[0,top,0],[(clear+.09)/1.0104,patio?.03965/.045:1,1])
  add(fixed,'trim',['sill'],[0,0,0],[clear/W,patio?.03965/.012:1,1])
  if(head)add(fixed,'lights',['transom','top'],[0,H,0],[width/W,1,1])
  if(entry){
    add(fixed,'trim',['strike'],[center+hand*(W/2+.001),0,0])
    const main=member('main',stock,center,0,hand,stock==='wood'?34:39,1.531)
    add(main,o.insert??'entry',null,[0,0,0],[1,1,1],hand)
    if(storm){
      add(fixed,'trim',['head'],[center,H,.18],[1,1,1],1,'storm-')
      const outer=member('storm','storm',center,.22,hand,16,-1.531)
      add(outer,'storm',o.screen?['frame','hinges','lever','latch','bolt']:null,[0,0,0],[1,1,1],hand)
      if(o.screen)add(outer,'screen')
      add(outer,'trim',['closer'],[-hand*.25,0,-.038])
    }
  }else if(pair){
    for(const sign of [hand,-hand]){
      const active=sign===hand
      const m=member(active?'main':'passive','french',-sign*W/2,0,sign,30,1.554)
      add(m,'french',active?null:['frame','pane','hinges'],[0,0,0],[1,1,1],sign)
      add(m,'meeting',c.grid?['gasket','muntins']:['gasket'])
      if(!active){
        add(m,'meeting',['astragal'],[sign*.4572,0,.028225])
        add(m,'meeting',['bolts','edge'],[sign*.4597,0,0])
        for(const side of [-1,1]){
          const suffix=side<0?'in':'out'
          m.sockets.push({id:'lock-'+suffix,part:'edge',center:[sign*.432,.99,side*.036]},
            {id:'grip-'+suffix,part:'frame',center:[sign*.404,1.14,side*.036]})
        }
      }
    }
  }else{
    const m=member('main','patio',-.42*hand,.0325,hand,32,0,.84*hand)
    add(m,'patio',null,[0,0,0],[1,1,1],hand)
    add(fixed,'patio',['frame','pane'],[.42*hand,0,-.0325],[1,1,1],-hand,'fixed-')
    for(const sign of [-1,1])add(fixed,'trim',['sill'],[0,-.006,sign*.0325],[1.72/W,.5,.07],1,'track-'+(sign+1)+'-')
  }
  return {cut:c,options:o,members}
}
export function matrix(frame:Frame,m:Member,q:number){
  const [x,z]=local(frame.x,frame.z,frame.yaw,m.x+m.pivot[0]+m.track*q,m.z+m.pivot[2])
  return new Matrix4().makeRotationY(frame.yaw+m.arc*q).setPosition(x,frame.y,z)
    .multiply(new Matrix4().makeTranslation(-m.pivot[0],0,-m.pivot[2]))
}
export function point(frame:Frame,m:Member,q:number,p:Vec){
  return new Vector3(...p).applyMatrix4(matrix(frame,m,q))
}
export function gap(body:{x:number,y:number,z:number,r:number,h:number},frame:Frame,m:Member,q:number){
  const p=new Vector3(body.x,body.y,body.z).applyMatrix4(matrix(frame,m,q).invert())
  let best=Infinity
  for(const {center:[x,y,z],size:[w,h,d]} of m.boxes){
    if(p.y>=y+h/2-1e-9||p.y+body.h<=y-h/2)continue
    const dx=Math.max(0,Math.abs(p.x-x)-w/2),dz=Math.max(0,Math.abs(p.z-z)-d/2)
    best=Math.min(best,Math.hypot(dx,dz)-body.r)
  }
  return best
}
