import {Group,Line,Vector3,type Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Person} from '../../people.ts'
import type {Physics} from '../../physics.ts'
import {DogWalks} from '../../dog-walk.ts'
import {walks} from './walk.ts'
import type {Choices} from './profile.ts'

export async function fixture(scene:Scene,[x,y,z]:number[],choices:()=>Choices,beforeLoad:()=>Promise<void>){
  const loader=new GLTFLoader()
  const [{scene:group},asset]=await Promise.all(['pedestrian','dog'].map(k=>loader.loadAsync('/assets/'+k+'.glb')))
  const parent=new Group()
  parent.add(group)
  scene.add(parent)
  const npc={group,bones:{HandL:group.getObjectByName('HandL')!}} as unknown as Person
  const phys={plan:{floor:()=>y+.25,at:()=>false,data:{areas:[],blocks:[],streets:[]}},
    blocked:()=>false,wet:()=>false} as unknown as Physics
  const host=new DogWalks(phys,[]),adapter=walks(phys,{choices,beforeLoad})
  host.asset=asset
  const route={tag:67,identity:{slot:0},companionSeed:67,path:[[x+9,z-5.76],[x-9,z-5.76]] as [number,number][],
    points:2,times:[0,18],span:18,speed:1,time:0,priority:0,phase:0,a:Math.PI/2,x,z,moving:1}
  host.routes.set(route,{lead:.30,scale:1,chance:0})
  let available=true,offset=0,start=0,district=''
  function tick(time:number){
    group.position.set(x-.7+Math.min(.70,time-start),y+.25,z-5.76)
    group.rotation.y=Math.PI/2
    route.moving=Number(time-start<.7)
    host.reset()
    host.show(phys,npc,route,12,time-offset,[],false)
    adapter.finish()
    group.visible=available
  }
  host.available=()=>available
  function read(){
    const w=[...adapter.active.values()][0],slot=host.pool[0]
    if(!w||!slot)return {visible:host.used,owners:adapter.active.size}
    const [model,line]=slot.root.children
    const positions=(line as Line).geometry.attributes.position
    const error=(i:number,end:Vector3)=>new Vector3().fromBufferAttribute(positions,i).distanceTo(end)
    return {id:w.id,record:w.dog,visible:host.used,owners:adapter.active.size,district,legacy:model.visible,
      root:w.skin?.root.position.toArray(),state:w.state,reason:w.reason,
      hand:error(0,npc.bones.HandL.localToWorld(new Vector3(0,-.064,-.018))),
      lead:w.lead&&error(12,new Vector3().fromArray(w.lead)),children:slot.root.children.length}
  }
  return {tick,read,async show(time:number,options:{tag?:number,slot?:number,available?:boolean,district?:string,restart?:boolean,wait?:boolean}){
    route.tag=options.tag??route.tag
    route.identity.slot=options.slot??route.identity.slot
    available=options.available??true
    district=options.district??district
    if(options.restart){offset=time;start=time-.70}
    tick(time)
    if(options.wait!==false)await Promise.all([...adapter.active.values()].map(w=>w.ready))
    return read()
  },dispose(){adapter.dispose();parent.removeFromParent();return parent}}
}
