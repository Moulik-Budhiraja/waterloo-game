import type {BufferAttribute,InterleavedBufferAttribute} from 'three'
import {sourceVersion} from '../level-of-detail/clip.ts'
import type {Packet} from './scene.ts'

type Attribute=BufferAttribute|InterleavedBufferAttribute
const attributes=new WeakMap<Packet,(Attribute|undefined)[]>()
export function watch(packet:Packet,...columns:(Attribute|undefined)[]){
  attributes.set(packet,columns)
  return packet
}

// Names belong to one worker's lifetime. Retain no strong reference to an
// attribute, array or scene once its batch has been sent.
export function names(){return {ids:new WeakMap<object,number>(),serial:0}}
type Names=ReturnType<typeof names>
function id(state:Names,item?:object){
  if(!item)return 0
  let key=state.ids.get(item)
  if(!key)state.ids.set(item,key=++state.serial)
  return key
}

// Snapshot uses read-only attributes. Check their upload versions at
// staging time too, for edits during an earlier batch. A raw packet
// has no such contract and always falls back to a complete bake.
export function revision(state:Names,packet:Packet){
  const columns=attributes.get(packet)
  if(!columns)return
  const {pos,ix,col,surface,uv,mask,transform,tint,metal,transmission,ground,room,first,end}=packet
  const value=[...transform,...tint,metal,transmission,+ground,+room,first,end,id(state,ix)]
  // Zero marks an absent attribute. All assigned names start at one.
  for(const a of columns){
    if(!a)value.push(0)
    else if('isInterleavedBufferAttribute' in a)value.push(id(state,a.data),a.data.version)
    // A new camera or shadow frustum can upload another index range.
    // Only changes to the complete CPU index affect a light ray.
    else value.push(id(state,a),a===columns[1]?sourceVersion(a)!:a.version)
  }
  for(const c of [pos,col,surface,uv]){
    if(c)value.push(id(state,c.data),id(state,c.ids),c.stride,c.offset,c.scale)
    else value.push(0)
  }
  if(mask)value.push(id(state,mask.alpha),mask.width,mask.height,+mask.flip,mask.cut,mask.bits?1:0)
  return value
}
