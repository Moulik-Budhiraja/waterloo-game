import type {Room} from '../../room.ts'
import type {Handle} from './body.ts'
import type {Material} from './impulses.ts'
import type {Wheel} from './wheels.ts'

// The item that knows what the ground is made of installs itself here, as
// `Physics.ground`. Without one every surface keeps its fixed material and
// every tyre the same grip.
export type Face={x:number,y:number,z:number,part:string,code?:number,room?:Room}
// Grip as a share of the vehicle's own, and rolling drag as a share of load.
export type Tread=Readonly<{grip:number,drag:number}>
export type GroundLink={
  // Rises whenever a material named before may have changed.
  readonly version:number
  // The same name must always carry the same numbers.
  material(face:Face):Readonly<Material&{name:string}>
  // One tread per tyre, front left to rear right, for this solver step.
  treads(vehicle:Handle,wheels:readonly Wheel[]):readonly Tread[]
  // After the tyre forces of that step, whoever decided them.
  rolled(vehicle:Handle,wheels:readonly Wheel[]):void
  // Every vehicle that rolled in this step has been named.
  settle():void
  // Between frames, when listeners may call the solver again.
  publish():void
}
