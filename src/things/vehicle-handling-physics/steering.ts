import type {Matrix4} from 'three'
import type {Car} from '../../stalls.ts'

// Driving and the renderer share a matrix even when the moving record is a copy.
export const steering=new WeakMap<Matrix4,{steerAngle:number}>()
export const driverInput=new WeakMap<Car,number>()
