import {Bounds,type Physics} from '../../physics.ts'

// The controller compares the grid's identity before committing each step.
// Publish both sets together even when an exterior and vestibule are live.
type Parts={entrances?:Bounds,local?:Bounds}
const sets=new WeakMap<Physics,Parts>()
export function publish(physics:Physics,part:keyof Parts,grid?:Bounds,expected?:Bounds){
  const layers=sets.get(physics)??{}
  if(expected&&layers[part]!==expected)return
  layers[part]=grid
  sets.set(physics,layers)
  const {entrances,local}=layers
  if(!entrances||!local){physics.movingDoors=entrances??local;return}
  const next=new Bounds()
  for(const layer of [entrances,local])for(const [key,rows] of layer.grid.cells){
    const occupied=next.grid.cells.get(key)
    next.grid.cells.set(key,occupied?[...occupied,...rows]:rows)
  }
  physics.movingDoors=next
}
export function current(physics:Physics){return sets.get(physics)?.local}
