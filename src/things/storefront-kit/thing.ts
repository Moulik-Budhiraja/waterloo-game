import {Box3,Frustum,Matrix4,Vector3} from 'three'
import {local} from '../../geo.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Detail} from '../level-of-detail/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {building,fits,fixed,key,mounts,moving,panes} from './index.ts'
import {controls} from './qa.ts'

export default {
  id:'storefront-kit',requires:['level-of-detail','exterior-door-family','material-library'],
  setup(ctx){
    const l=ctx.plan.layouts.find(l=>fits(l))
    if(!l)return {}
    const e=l.edges[0],rooms=ctx.rooms,detail=ctx.get<Detail>('level-of-detail')
    const frame={key,building,unit:106,level:1,edge:0,base:l.b.base,width:e.length,room:building+'/1'}
    const service={
      frontage:(id:string)=>id===key?frame:undefined,
      forUnit:(unit:number)=>unit===106?[frame]:[],
      parts:(id:string)=>id===key?[...fixed,...moving]:undefined,
      mounts:(id:string)=>id===key?mounts:undefined,
      print:(texture:Parameters<NonNullable<typeof ctx.sound.architecture>['shopGlass']['print']>[0])=>ctx.sound.architecture?.shopGlass.print(texture)
    }
    let held=false
    const release=()=>{if(held)rooms.detailRooms.delete(l);held=false}
    for(const {id,center:[u,h,v],size:[w,d]} of panes){
      const polygon=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
        const [x,z]=local(e.x,e.z,e.yaw,u+i*w/2,v)
        return new Vector3(x,l.b.base+h+j*d/2,z)
      })
      const box=new Box3().setFromPoints(polygon)
      ctx.onCleanup(detail.registerOpening({host:key+'/'+id,polygon,floor:1,rooms:[frame.room],open:false,transmission:.82,
        contributes:({camera})=>new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(box),
        prepare(){
          if(rooms.active||rooms.phys.passage||!ctx.sound.architecture?.live.has(l))return
          if(!rooms.detailRooms.has(l)){rooms.detailRooms.add(l);held=true}
          rooms.load(l,1).setVisible(true)
        }}))
    }
    ctx.onCleanup(()=>{release();service.print(null)})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=controls(ctx,l)
      Object.assign(window,{storefrontQA:qa})
      ctx.onCleanup(()=>{Reflect.deleteProperty(window,'storefrontQA');qa.dispose()})
      if('__take' in window)ctx.onCleanup(registerCapture('storefront-kit',qa))
    }
    return {service,update:release}
  }
} satisfies Thing
