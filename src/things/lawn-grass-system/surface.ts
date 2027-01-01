import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Face} from '../ground-surfaces/faces.ts'
import {cell as candidates,side,type Root} from './roots.ts'
import {smooth} from './profiles.ts'

export type Planted=Root&{y:number,normal:number[],join:number}
export type Obstacle=(x:number,y:number,z:number,r:number)=>boolean
type Edge=readonly [number,number,number,number]
type Patch={turf:Face[],hard:Edge[],soft:Edge[],level:boolean}

// Half of the soft margin where turf runs into open soil.
export const join=.12
// Touching counts as crossing. A micrometre covers the packed survey.
const touch=1e-6
const between=(o:number,a:number,b:number)=>o>=Math.min(a,b)-touch&&o<=Math.max(a,b)+touch

export function crosses(ax:number,az:number,bx:number,bz:number,[cx,cz,dx,dz]:Edge){
  if(Math.max(ax,bx)<Math.min(cx,dx)-touch||Math.min(ax,bx)>Math.max(cx,dx)+touch||
    Math.max(az,bz)<Math.min(cz,dz)-touch||Math.min(az,bz)>Math.max(cz,dz)+touch)return false
  const ux=bx-ax,uz=bz-az,vx=dx-cx,vz=dz-cz,det=ux*vz-uz*vx
  const wx=cx-ax,wz=cz-az,length=Math.hypot(ux,uz),span=Math.hypot(vx,vz)
  if(Math.abs(det)<1e-9*length*span){
    if(Math.abs(wx*uz-wz*ux)>touch*length)return false
    return between(cx,ax,bx)&&between(cz,az,bz)||between(dx,ax,bx)&&between(dz,az,bz)||
      between(ax,cx,dx)&&between(az,cz,dz)
  }
  const s=(wx*vz-wz*vx)/det,t=(wx*uz-wz*ux)/det
  return s>=-touch/length&&s<=1+touch/length&&t>=-touch/span&&t<=1+touch/span
}
function distance(x:number,z:number,[a,b,c,d]:Edge){
  const u=c-a,v=d-b,n=u*u+v*v,t=n?Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/n)):0
  return Math.hypot(x-a-u*t,z-b-v*t)
}
// Where a path is open under the surveyed plan there is no triangle at all,
// so the two ends of a base are looked up as well as its edges.
function find(faces:Face[],x:number,z:number){
  let y=-Infinity,found:Face|undefined
  for(const f of faces){
    const [a,b,c]=f.v
    const area=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2])
    if(!area)continue
    const u=((b[0]-x)*(c[2]-z)-(c[0]-x)*(b[2]-z))/area
    const v=((c[0]-x)*(a[2]-z)-(a[0]-x)*(c[2]-z))/area,w=1-u-v
    if(u< -1e-7||v< -1e-7||w< -1e-7)continue
    const h=u*a[1]+v*b[1]+w*c[1]
    if(h>y){y=h;found=f}
  }
  return found&&{y,face:found}
}
function upright({v:[a,b,c]}:Face){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]
  const s=Math.sign(n[1])/Math.hypot(...n)
  return n.map(k=>k*s)
}
// Clip one base against the actual triangles. Everything that is not this
// run is a cut. Soil alone also thins the blades on the lawn side.
export function rooted(root:Root,{turf,hard,soft,level}:Patch):Planted|undefined{
  const {x,z,azimuth,width}=root,r=width/2000
  const ux=-Math.sin(azimuth)*r,uz=Math.cos(azimuth)*r
  const hit=find(turf,x,z)
  if(!hit)return
  if(!level){
    if(hard.length||soft.length){
      for(const e of hard)if(crosses(x-ux,z-uz,x+ux,z+uz,e))return
      for(const e of soft)if(crosses(x-ux,z-uz,x+ux,z+uz,e))return
    }
    const grow=1+touch/r
    if(!find(turf,x-ux*grow,z-uz*grow)||!find(turf,x+ux*grow,z+uz*grow))return
  }
  let d=join
  for(const e of soft)d=Math.min(d,distance(x,z,e))
  return {...root,y:hit.y,normal:upright(hit.face),join:smooth(.5+.5*d/join)}
}

// Two metre cells of the drawn ground, each with its turf and its cuts.
export function reader(ground:Pick<Surfaces,'tiles'|'revision'>,run:string){
  const cells=new Map<string,Patch|null>()
  let tiles:unknown,revision=-1
  function read(i:number,j:number):Patch|null{
    const key=i+'/'+j
    let patch=cells.get(key)
    if(patch!==undefined)return patch
    const sheet=ground.tiles.get(Math.floor(i/128)+'_'+Math.floor(j/128))
    if(!sheet)return null
    const turf:Face[]=[],hard:Edge[]=[],soft:Edge[]=[]
    for(const f of sheet.get(i+256*j)??[]){
      if(f.part.id===run){turf.push(f);continue}
      const list=f.part.code===2?soft:hard
      f.v.forEach((a,k)=>{const b=f.v[(k+1)%3];list.push([a[0],a[2],b[0],b[2]])})
    }
    patch={turf,hard,soft,level:false}
    if(cells.size>512)cells.clear()
    cells.set(key,patch)
    return patch
  }
  // A block reads its own cell and, at the rim, a hair of its neighbours.
  function around(i:number,j:number):Patch|null{
    const reach=join+.005,out:Patch={turf:[],hard:[],soft:[],level:true}
    const own=read(i>>1,j>>1)
    if(!own)return null
    if(!own.turf.length)return own
    const near=(e:Edge)=>Math.min(e[0],e[2])<=i+1+reach&&Math.max(e[0],e[2])>=i-reach&&
      Math.min(e[1],e[3])<=j+1+reach&&Math.max(e[1],e[3])>=j-reach
    for(let a=Math.floor((i-reach)/2);a<=Math.floor((i+1+reach)/2);a++)
      for(let b=Math.floor((j-reach)/2);b<=Math.floor((j+1+reach)/2);b++){
        const p=read(a,b)
        if(!p)return null
        out.turf.push(...p.turf);out.hard.push(...p.hard.filter(near));out.soft.push(...p.soft.filter(near))
        if(!whole(p,a,b))out.level=false
      }
    return out
  }
  return {
    refresh(){
      if(tiles===ground.tiles&&revision===ground.revision)return
      tiles=ground.tiles;revision=ground.revision;cells.clear()
    },
    clear(){cells.clear()},
    block(i:number,j:number){return around(i,j)}
  }
}
// The turf alone fills the cell, so no base in it can reach an edge.
function whole({turf,hard,soft}:Patch,i:number,j:number){
  if(hard.length||soft.length)return false
  let area=0
  for(const {v:[a,b,c]} of turf){
    if([a,b,c].some(p=>p[0]<2*i-1e-4||p[0]>2*i+2.0001||p[2]<2*j-1e-4||p[2]>2*j+2.0001))return false
    area+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))/2
  }
  return Math.abs(area-4)<1e-3
}
// One square metre, in rank order. Undefined while its ground is missing.
export function plant(stem:number,i:number,j:number,patch:Patch|null,occupied?:Obstacle):Planted[]|undefined{
  if(!patch)return
  const out:Planted[]=[]
  if(!patch.turf.length)return out
  for(let c=i/side;c<(i+1)/side;c++)for(let r=j/side;r<(j+1)/side;r++)
    for(const root of candidates(stem,c,r)){
      const p=rooted(root,patch)
      if(p&&!occupied?.(p.x,p.y,p.z,p.width/2000))out.push(p)
    }
  return out.sort((a,b)=>a.rank-b.rank)
}
