import {Frustum,Matrix4,Vector3} from 'three'
import type {Observer,Step} from '../wind-field/transport.ts'
import {defaultBlocked,type Cover,type LandingProbe} from './cover.ts'
import type {batch} from './shader.ts'
import {acceptsProbe,clearColumn,type receivers} from './receivers.ts'
import {Queue,type Contact} from './contacts.ts'
import {count as whole,length} from './profile.ts'

// Extend over Float32 seed quantization at exact frame endpoints.
const extension=.000005
const wrap=(v:number,size:number)=>v-size*Math.floor(v/size)
export function lines(seed:Float32Array,cover:(x:number,z:number)=>Cover,render:ReturnType<typeof batch>,
  profile:()=>{D:number,weight:number,F:number},isolated:()=>boolean,
  contacts?:{id:string,queue:Queue,land:ReturnType<typeof receivers>,display:(cam:import('three').Camera)=>void},count=whole){
  const hits:Contact[]=[],end=new Vector3(),eye=new Vector3()
  const points=new Float64Array(count*3),vel=new Float32Array(count*2)
  const dead=new Uint8Array(count),life=new Uint32Array(count)
  const frustum=new Frustum(),matrix=new Matrix4(),a=new Vector3(),b=new Vector3()
  let last:Step|undefined,revision:symbol|undefined,masked=0,wraps=0,stops=0
  const observer:Observer={
    step(next,offset,data){
      const {x,y,z,time}=next
      const extra:LandingProbe={amount:extension}
      contacts?.queue.begin(next,time,next.frame?.instant)
      const grid=cover(x,z)
      const dt=last?time-last.time:0
      const n=isolated()?1:count
      const {weight,F}=profile()
      eye.set(x,y,z)
      hits.length=0
      masked=0
      const column=contacts&&clearColumn(contacts.land)
      for(let i=0;i<n;i++){
        const k=i*4,j=i*2,h=i*3,fall=11+seed[k+3]*4
        const bx=x-21.5+wrap(seed[k]*43+offset[j]-x+21.5,43),
          by=y-8+wrap(seed[k+1]*23-time*fall-y+8,23),
          bz=z-21.5+wrap(seed[k+2]*43+offset[j+1]-z+21.5,43)
        const ax=points[h],ay=points[h+1],az=points[h+2]
        const dy=by-ay
        const restart=!last||Math.abs(dy)>11.5||Math.abs(bx-ax)>21.5||Math.abs(bz-az)>21.5
        const contact=!restart&&dt>0&&!dead[i]?contacts:undefined
        // A spent drop still travels and can wrap. Only fill the probe
        // vectors when a cover or landing callback can observe them.
        const test=contact&&column&&contact.land.clear===column.clear?column.open:undefined
        if(!restart&&dead[i]||test?.(grid,ax,ay,az,bx,by,bz,extension)){
          masked+=dead[i]
          points[h]=bx;points[h+1]=by;points[h+2]=bz
          vel[j]=data[k+2];vel[j+1]=data[k+3]
          continue
        }
        b.set(bx,by,bz)
        if(restart){
          if(last){wraps++;if(dy>11.5&&dt>0&&ay-dt*fall<last.y-8)life[i]++}
          a.copy(b)
          dead[i]=0
        }else a.set(ax,ay,az)
        const clear=!test&&contact?.land.clear?.(grid,a,b,extension)
        const together=contact&&!clear&&grid.blocked===defaultBlocked
        let blocked=!clear&&(together?
          grid.blocked(a,b,i,life[i],undefined,extra):grid.blocked(a,b,i,life[i]))
        if(contact&&!clear){
          end.copy(b)
          end.y-=extension
          const land=contact.land
          const hit=together&&extra.hit!==undefined&&acceptsProbe(land)?
            land(grid,a,end,extra):land.call(contact,grid,a,end)
          if(hit){
            const {point}=hit
            const approach=point.clone()
            approach.y=hit.drawY??point.y
            if(!grid.blocked(a,approach.lerp(a,1e-5),i,life[i])){
              blocked=true
              if(i<weight&&F>0&&point.distanceToSquared(eye)<441){
                const birth=time-dt*Math.max(0,(point.y-b.y)/(a.y-b.y))
                hits.push({...hit,id:contact.id+'/'+life[i]+'/'+i,slot:i,birth,w:seed[k+3],strength:F*Math.min(1,weight-i)})
              }
            }
          }
        }
        if(blocked){
          dead[i]=1
          if(!restart&&dt>0)stops++
        }
        masked+=dead[i]
        b.toArray(points,h)
        vel[j]=data[k+2];vel[j+1]=data[k+3]
      }
      contacts?.queue.advance(time,hits,grid)
      revision=grid.revision
      last=next
    },
    view(cam){
      if(!last)return
      const {D,weight}=profile()
      const grid=cover(last.x,last.z)
      const changed=revision!==grid.revision
      cam.updateMatrixWorld()
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
      const n=isolated()?Math.min(1,Math.ceil(weight)):Math.min(count,Math.ceil(weight))
      let size=0
      for(let i=0;i<n;i++){
        if(dead[i])continue
        b.fromArray(points,i*3)
        if(changed&&grid.blocked(b,b,i,life[i])){dead[i]=1;masked++;continue}
        const d=b.distanceToSquared(cam.position)
        if(d<=.64||d>=441||frustum.planes.some(p=>p.distanceToPoint(b)<-.29))continue
        const w=seed[4*i+3],u=vel[2*i],v=vel[2*i+1],span=length(w,D)
        a.set(-u,11+4*w,-v).setLength(span).add(b)
        if(grid.blocked(b,a,i,life[i]))continue
        render.tip.setXYZW(size,b.x,b.y,b.z,w)
        render.motion.setXYZW(size++,u,v,span,Math.min(1,weight-i))
      }
      revision=grid.revision
      render.display(size,D,cam)
      contacts?.display(cam)
    }
  }
  return {observer,trace:()=>({time:last?.time??null,masked,wraps,stops,
    slot:{seed:Array.from(seed.slice(0,4)),tip:Array.from(points.slice(0,3)),velocity:[vel[0],-11-4*seed[3],vel[1]],life:life[0],dead:!!dead[0]}})}
}
