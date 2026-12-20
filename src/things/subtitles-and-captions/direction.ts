import {Vector4,type Camera} from 'three'
import type {Cue,Point} from '../audio-system/index.ts'
import {ref,type TextService} from '../localized-text-system/index.ts'
import type {Sector} from './index.ts'

export type Projection=(point:Point)=>boolean
export function inFrame({x,y,z,w}:Vector4){
  return w>0&&Math.abs(x)<=w&&Math.abs(y)<=w&&Math.abs(z)<=w
}

// Only sample the gameplay camera on a pose commit or a viewport change.
// Recording and reflection passes can temporarily borrow the same camera.
export function projection(camera:Camera){
  const view=camera.matrixWorldInverse.clone(),lens=camera.projectionMatrix.clone()
  function commit(){
    camera.updateWorldMatrix(true,false)
    if(view.equals(camera.matrixWorldInverse)&&lens.equals(camera.projectionMatrix))return false
    view.copy(camera.matrixWorldInverse)
    lens.copy(camera.projectionMatrix)
    return true
  }
  commit()
  return {commit,visible:({x,y,z}:Point)=>inFrame(new Vector4(x,y,z,1).applyMatrix4(view).applyMatrix4(lens))}
}

export function sector({right,forward,elevation}:Pick<Cue,'right'|'forward'|'elevation'>):Sector|undefined{
  if(![right,forward,elevation].every(Number.isFinite)||Math.abs(elevation)>Math.PI/2)return
  if(Math.abs(elevation)>=Math.PI/4||!right&&!forward){
    return elevation>0?'above':elevation<0?'below':undefined
  }
  const angle=Math.atan2(right,forward)*180/Math.PI
  // sin/cos round trips at exact octant boundaries can lose a few ulps.
  return Math.floor(((angle<0?angle+360:angle)+22.5)/45+1e-14)%8 as Sector
}

const bearings=['subtitles-and-captions.direction.ahead','subtitles-and-captions.direction.ahead-right',
  'subtitles-and-captions.direction.right','subtitles-and-captions.direction.behind-right',
  'subtitles-and-captions.direction.behind','subtitles-and-captions.direction.behind-left',
  'subtitles-and-captions.direction.left','subtitles-and-captions.direction.ahead-left'] as const
export function direction(text:TextService,index:Sector){
  return text.resolve(ref(index==='above'?'subtitles-and-captions.direction.above':
    index==='below'?'subtitles-and-captions.direction.below':bearings[index])).runs[0]
}
