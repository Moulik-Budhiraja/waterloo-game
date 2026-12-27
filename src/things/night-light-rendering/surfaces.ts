import {Color,Vector3,type Mesh} from 'three'
import {smooth} from '../../geo.ts'
import {readBatchAttribute} from '../../mesh-attributes.ts'
import {fixedSocket,world,type RGB,type Fixture} from './photometry.ts'
import {head,lens} from './vehicles.ts'
import {anchors} from './anchors.ts'

const fract=(v:number)=>v-Math.floor(v)
const f=Math.fround
// Match Graphics.noise21, including the single precision multiplications.
export function noise(x:number,y:number){
  const a=fract(f(x*f(.1031))),b=fract(f(y*f(.1030))),c=fract(f(x*f(.0973)))
  const d=f(f(f(a*f(b+f(33.33)))+f(b*f(c+f(33.33))))+f(c*f(a+f(33.33))))
  return fract(f(f(f(a+d)+f(b+d))*f(c+d)))
}
export function hue(r:number,g:number,b:number):RGB{
  const v=Math.max(r,g,b)
  return v?[r/v,g/v,b/v]:[1,1,1]
}
const opening=[[.536,.506],[.558,.495],[.803,.684],[.877,.765],[.958,.416],[.457,.473],[.952,.579],[.43,.416],[.928,.662]]
export function bay(kind:number,x:number,y:number){
  const seed=noise(x,y),shade=noise(y+172,x+31),tall=kind===92||kind===93
  const occupied=kind===98?.105:seed>=(tall?.578:.653)?.223+.5*shade:0
  const [width,height]=opening[kind-90]
  const centre=tall?.556:kind===98?.523:.57
  const tint=hue(1-.043*shade,.54+.306*shade,.205+.438*shade)
  return {width,height,centre,tint,occupied}
}
const up={x:0,y:1,z:0}
export const pointKey=(v:Vector3)=>[v.x,v.y,v.z].map(x=>Math.round(x*1000)).join(',')
const evidence={position:'Batch socket',dimensions:'mesh UV aperture',colour:'linear face',candela:'inferred',
  gate:'inferred from material',rangeM:'inferred'}
export type Signal={row:Fixture,phase:number,code:number}
// Register the same mounting list the road builder draws. A cell may be
// retired and rebuilt several times without changing junction lens slots.
export const junctions=new WeakMap<object,Map<string,Signal>>()
export const signalColours=[0x35ed8a,0xffad15,0xff2415]
export function signalHead(physics:object,x:number,y:number,z:number,phase:number,slot:number){
  let list=junctions.get(physics)
  if(!list)junctions.set(physics,list=new Map())
  for(const [i,hex] of signalColours.entries()){
    const p=new Vector3(x,y+(i-1)*.371,z)
    const id='street/signal/'+pointKey(p)
    const c=new Color(hex)
    list.set(id,{row:lens(id,p,'signal',hue(c.r,c.g,c.b),1),phase,code:slot<0?i:i+4*(slot+1)})
  }
}
export function signalOn({phase,code}:Signal,time:number,slots:Float32Array){
  const override=code>=4?slots[Math.floor(code/4)-1]:-1
  if(override>=0)return code%4===override
  const t=((time+phase)%66+66)%66
  return code%4===(t<27.5?0:t<31?1:2)
}
type Wall={building:number,level:number,room:boolean,glazing:boolean}
// Opening one room changes which exterior windows are lit, but need not
// reconstruct every other window from its vertices. Keep the unfiltered
// fixtures so the caller can redo the circuit and overlap decisions.
export function mountedSockets(){
  const columns=['position','color','surface','normal','uv']
  type Entry={keys:unknown[],matrix:Mesh['matrixWorld'],result:ReturnType<typeof sockets>}
  const entries=new WeakMap<Mesh,Entry>()
  return (mesh:Mesh,wall:Wall,cx:number,cz:number)=>{
    const g=mesh.geometry,keys:unknown[]=[g,wall.building,wall.level,wall.room,wall.glazing,cx,cz]
    for(const key of columns){
      const attribute=g.attributes[key]
      if(!attribute){keys.push(null);continue}
      const data='isInterleavedBufferAttribute' in attribute?attribute.data:attribute
      // Reading .array hands out a writable column. Key the survey by the
      // immutable palette until a real writer replaces it.
      keys.push(attribute,readBatchAttribute(attribute)??data.array,data.version)
    }
    const ids=anchors.get(g)
    if(ids)for(const n of ids)keys.push(n)
    const old=entries.get(mesh)
    if(old&&old.keys.length===keys.length&&old.matrix.equals(mesh.matrixWorld)&&keys.every((v,i)=>v===old.keys[i]))
      return old.result
    const result=sockets(mesh,wall,p=>Math.abs(p.x-cx)<=144&&Math.abs(p.z-cz)<=144)
    result.records=result.records.map(fixedSocket)
    entries.set(mesh,{keys,matrix:mesh.matrixWorld.clone(),result})
    return result
  }
}

export function sockets(obj:Mesh,wall:Wall,near:(p:Vector3)=>boolean){
  const {geometry:g,matrixWorld:matrix}=obj,ids=anchors.get(g)??[]
  const {position,normal,color,uv,surface}=g.attributes
  const records:Fixture[]=[],signals:Signal[]=[]
  // A box can have 24 transformed vertices. Keep the centre and axis
  // of each light independent, and reuse the other vertices locally.
  const sample=new Vector3(),start=new Vector3()
  const at=(i:number,out=new Vector3())=>out.fromBufferAttribute(position,i).applyMatrix4(matrix)
  const root=wall.room?'room/'+wall.building+'/'+wall.level:'exterior/'+wall.building
  for(let n=0;n<ids.length;n+=2){
    const i=ids[n],count=ids[n+1],kind=surface.getX(i)
    const p=at(i)
    if(count!==1){
      for(let j=1;j<count;j++)p.add(at(i+j,sample))
      p.multiplyScalar(1/count)
    }
    if(!near(p)&&!wall.room&&kind!==144&&kind!==145)continue
    const tint=hue(color.getX(i),color.getY(i),color.getZ(i)),level=wall.level
    if(kind===8||kind===145||kind===144){
      const signal=kind===144
      // The amber markers, red rear lenses and white coach/tram heads
      // share material 145 with the square neutral street luminaires.
      if(kind===145&&(tint[1]<.5||color.getX(i)>.925)){
        const white=tint[1]>.5,id=root+'/running/'+pointKey(p)
        if(white&&count>=6){
          const axis=new Vector3()
          for(let j=0;j<count;j+=2)axis.add(at(i+j+1,sample).sub(at(i+j,start)))
          axis.y=0
          if(axis.lengthSq()>1e-9){
            axis.normalize().setY(-Math.tan(5*Math.PI/180)).normalize()
            const {kelvin,...lamp}=head(id,p,axis,count===24,1)
            records.push({...lamp,linearRGB:tint})
            continue
          }
        }
        records.push(lens(id,p,'tail',tint,1))
        continue
      }
      const face=signal?'signal':kind===145?'lamp':'bulb'
      const id=root+'/'+face+'/'+pointKey(p)
      const string=kind===8&&count!==24&&count!==4&&at(i,sample).distanceTo(at(i+1,start))<.36
      const row:Fixture={world,level,position:p,inferred:true,evidence,id,key:id,kind:'point',face,linearRGB:tint,circuit:root,
        ...(kind===145?{kind:'spot',axis:{x:0,y:-1,z:0},inner:55,outer:85} as const:undefined),
        candela:signal?12:kind===145?600:string?10:60,
        rangeM:signal?4:kind===145?20:string?3:6,gate:wall.room||signal?'owner':'automatic'}
      if(signal)signals.push({row,phase:uv.getX(i),code:uv.getY(i)})
      else records.push(row)
      continue
    }
    const axis=new Vector3().fromBufferAttribute(normal,i).transformDirection(matrix)
    const a=at(i,start),right=at(i+1,sample).sub(a),vert=at(i+3).sub(a)
    const w=right.length(),h=vert.length()
    if(!w||!h||Math.abs(axis.y)>.01)continue
    axis.y=0;axis.normalize()
    const sign=[23,167,169,178].includes(kind)
    if(!sign&&(w<.23||h<.23||Math.abs(vert.y)<.22))continue
    const id=root+'/'+(sign?'sign':'window')+'/'+pointKey(p)
    function pane(position:Vector3,width:number,height:number,dimmer:number,linearRGB:RGB,floor:number,bay:number){
      if(width<=0||height<=0||!dimmer)return
      const key=id+'/'+floor+'/'+bay
      records.push({world,level,position,inferred:true,evidence,axis,up,width,height,kind:'rectangle',
        face:sign?'sign':'window',linearRGB,
        id:key,key,gate:sign&&kind!==167?'owner':'automatic',dimmer,candela:sign?40:80,rangeM:sign?5:8,circuit:root})
    }
    if(sign){
      pane(p,w,h,1,kind===167?hue(.457,.008,.017):kind===169?[1,.82,.62]:tint,wall.level,0)
      continue
    }
    const u=uv.getX(i),v=uv.getY(i),du=uv.getX(i+1)-u,dv=uv.getY(i+3)-v
    const corner=a.x*axis.z-a.z*axis.x-u,baseY=a.y-v
    if(wall.glazing){
      const x=Math.floor(corner*.51+.217),y=Math.floor(baseY*.431+.217)
      const z=Math.floor((a.x*axis.x+a.z*axis.z)*.192+.217)
      const band=fract(Math.sin(x*126.74+y*74.5+z*94.13)*4381.198)
      pane(p,w,h,band>=.422?.26+band*.263:0,hue(1-.132*band,.607+.247*band,.272+.513*band),wall.level,0)
      continue
    }
    if(!(du&&dv))continue
    const city=kind>=90&&kind<=98
    const sx=city||kind>=159?1:kind===32?4:kind===158?1/1.45:.62
    const sy=city?1:kind===32?1:kind===161?1/4.876:kind>=158?.233:.275
    const oy=kind===161?.69:kind===159||kind===160?-.89:0
    const l=u*sx,r=(u+du)*sx,b=(v+oy)*sy,t=(v+dv+oy)*sy
    for(let x=Math.floor(Math.min(l,r));x<Math.max(l,r);x++)
      for(let y=Math.floor(Math.min(b,t));y<Math.max(b,t);y++){
        const seed=noise(x,y)
        let width=.94,height=.94,centre=.5,dimmer=1,linear:RGB=[1,.695,.392]
        if(city){
          const q=bay(kind,x,y)
          width=q.width;height=q.height;centre=q.centre;dimmer=q.occupied;linear=q.tint
        }else if(kind===3||kind===12){
          const key=noise(Math.floor(x/2)+Math.floor(.35*corner+.197),y+Math.floor(.53*baseY+.197))
          dimmer=key>=.52?.31+.42*key:0
          const blend=smooth(.41,.87,seed)
          linear=hue(1-.16*blend,.594+.278*blend,.254+.577*blend)
          if(kind===12)height=.56
        }else if(kind===32){
          const q=noise(Math.floor(x/2),Math.floor(y/2))
          dimmer=.058+.14*q+.677*smooth(.255,.58,q+.193*seed)
        }else if(kind===161)dimmer=seed>=.66?1:0
        else if(kind===159)dimmer=smooth(.368,.534,seed)
        else if(kind>=29&&kind<=31)dimmer=seed>=.31?.17:0
        const x0=Math.max(Math.min(l,r),x+.5-width/2),x1=Math.min(Math.max(l,r),x+.5+width/2)
        const y0=Math.max(Math.min(b,t),y+centre-height/2),y1=Math.min(Math.max(b,t),y+centre+height/2)
        const pos=a.clone().addScaledVector(right,((x0+x1)/2-l)/(r-l)).addScaledVector(vert,((y0+y1)/2-b)/(t-b))
        pane(pos,(x1-x0)*w/Math.abs(r-l),(y1-y0)*h/Math.abs(t-b),dimmer,linear,y,x)
      }
  }
  return {records,signals}
}
