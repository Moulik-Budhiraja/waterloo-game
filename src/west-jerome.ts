import {finnLobby,louisHall,letsonHall} from './west-jerome-letson.ts'
import {hallInterior} from './west-jerome-commons.ts'
import type {Room} from './room.ts'
import {classesLibrary} from './west-jerome-library.ts'
import {sj1,sj2,finn,louis,letson,sweeney,dorms} from './west-jerome-plan.ts'
import {rshLobby} from './west-jerome-residence.ts'
import {academicCentre} from './west-jerome-academic.ts'

export function sjInterior(r:Room){
  const id=r.l.b.id
  if(id===sj1){classesLibrary(r);return}
  if(id===sj2){academicCentre(r);return}
  if(id===dorms){rshLobby(r);return}
  if(id===sweeney){hallInterior(r);return}
  if(id===finn){finnLobby(r);return}
  if(id===louis){louisHall(r);return}
  if(id===letson){letsonHall(r);return}
  throw new Error('Unregistered St. Jerome’s interior '+id)
}
