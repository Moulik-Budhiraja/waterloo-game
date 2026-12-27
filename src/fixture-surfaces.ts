import {BufferAttribute,Color,InstancedMesh,Mesh,type BufferGeometry,type Material,type Object3D} from 'three'

// vSurface is flat. Check the complete attribute, including sections
// outside the current draw range, before omitting any wall finishes.
const finishes=new Set([0,2,7,8,9,10,11,13,14,15,20,22,175,177,180,191])
function inspect(accepts:(code:number)=>boolean){
  const inspected=new WeakMap<BufferAttribute,{version:number,data:ArrayBufferView,ok:boolean}>()
  return (object:Mesh)=>{
    const a=object.geometry.attributes.surface
    if(!(a instanceof BufferAttribute)||a.itemSize!==1||a.normalized||'isFloat16BufferAttribute' in a)return false
    const {array:data,version}=a
    if(!(data instanceof Uint8Array||data instanceof Uint16Array||data instanceof Float32Array))return false
    const last=inspected.get(a)
    if(last&&last.version===version&&last.data===data)return last.ok
    let ok=true
    for(const code of data){
      // A door leaf can use the same finish with the follow mask enabled.
      if(!accepts(code>=256?code-256:code)){ok=false;break}
    }
    inspected.set(a,{version,data,ok})
    return ok
  }
}

const fixture=inspect(code=>finishes.has(code))
const furniture=inspect(code=>finishes.has(code)||code===17||code===18||code===21||code===23)
// The room shell also contains floors and signs. Keep the full shader for
// anything else, including exterior windows in the middle of this range.
const room=inspect(code=>Number.isInteger(code)&&(
  code>=0&&code<=28||code>=33&&code<=78||code===167||code===169||code===170||code===172))

export function fixturesOnly(object:Object3D){
  return object instanceof InstancedMesh&&fixture(object)
}

const white=new Color()
export function fixtureInstances(g:BufferGeometry,material:Material|Material[]|undefined,capacity:number){
  const mesh=new InstancedMesh(g,material,capacity)
  // Share one program with painted fixtures. Three initializes the entire
  // tint buffer to white on the first write, including unused slots.
  if(capacity&&material&&'fixturesOnly' in material&&material.fixturesOnly===fixturesOnly&&fixture(mesh))
    mesh.setColorAt(0,white)
  return mesh
}

export function roomFinishes(object:Object3D){
  return object instanceof InstancedMesh?furniture(object):object instanceof Mesh&&room(object)
}

// Only these opaque city finishes lack every glass branch in the solar
// shader. Check the full attribute, even if the camera clips part of it.
// Keep the ordinary replay for unrecognised materials and surface codes.
const solid=inspect(code=>Number.isInteger(code)&&(
  code>=0&&code<=28&&code!==3&&code!==12||code>=33&&code<=68&&code!==47||
  code>=71&&code<=78||code===167||code===169||code===170||code===172||finishes.has(code)))

export function solidFinish(object:Mesh,material:Material){
  return material.depthTest&&material.depthWrite&&!material.transparent&&(
    'fixturesOnly' in material&&material.fixturesOnly===fixturesOnly||
    'roomFinishes' in material&&material.roomFinishes===roomFinishes)&&solid(object)
}
