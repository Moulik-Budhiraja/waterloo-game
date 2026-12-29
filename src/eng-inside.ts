import {novelties} from './eng-novelties.ts'
import {projectShop} from './project-shop.ts'
import {studyFive,studySeven} from './eng-study.ts'
import {coffee,garage,ideas,roboHub} from './eng-foyer.ts'
import {classrooms} from './eng-classes.ts'
import {buildNow} from './mesh.ts'
import type {Room} from './room.ts'
import {engineeringFloor} from './eng-structure.ts'
import {redStairs,blackStairs,floorPattern} from './eng-atrium.ts'

export function pearl(r:Room){
  buildNow(engineeringFloor(r,true))
  classrooms(r)
  redStairs(r)
  studySeven(r)
  if(r.level<3){roboHub(r);ideas(r)}
  if(r.level===1){floorPattern(r,0);coffee(r);projectShop(r);novelties(r)}
}
export function* five(r:Room){
  yield* engineeringFloor(r,false)
  yield
  classrooms(r)
  yield
  blackStairs(r)
  yield
  studyFive(r)
  if(r.level<3)garage(r)
  yield
}
