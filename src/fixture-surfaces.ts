import {BufferAttribute,InstancedMesh,type Object3D} from 'three'

// vSurface is flat. Check the complete attribute, including sections
// outside the current draw range, before omitting any wall finishes.
const finishes=new Set([0,2,7,8,9,10,11,13,14,15,20,22,175,177,180,191])
const inspected=new WeakMap<BufferAttribute,{version:number,data:ArrayBufferView,ok:boolean}>()
export function fixturesOnly(object:Object3D){
  if(!(object instanceof InstancedMesh))return false
  const a=object.geometry.attributes.surface
  if(!(a instanceof BufferAttribute)||a.itemSize!==1||a.normalized||'isFloat16BufferAttribute' in a)return false
  const {array:data,version}=a
  if(!(data instanceof Uint8Array||data instanceof Uint16Array||data instanceof Float32Array))return false
  const last=inspected.get(a)
  if(last&&last.version===version&&last.data===data)return last.ok
  let ok=true
  for(const code of data){
    // A door leaf can use the same finish with the follow mask enabled.
    if(!finishes.has(code>=256?code-256:code)){ok=false;break}
  }
  inspected.set(a,{version,data,ok})
  return ok
}
