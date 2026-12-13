import {finnLobby,louisHall,letsonHall} from './west-jerome-letson.ts'
import {hallInterior} from './west-jerome-commons.ts'
import type {Room} from './room.ts'
import {storey} from './west-college.ts'
import {sjSurvey,sj2,finn,louis,letson,sweeney,dorms} from './west-jerome-plan.ts'
import {rshLobby} from './west-jerome-residence.ts'
import {academicCentre} from './west-jerome-academic.ts'

export function sjInterior(r:Room){
  const id=r.l.b.id,q=sjSurvey[id]
  if(id===sj2){academicCentre(r);return}
  if(id===dorms){rshLobby(r);return}
  if(id===sweeney){hallInterior(r);return}
  if(id===finn){finnLobby(r);return}
  if(id===louis){louisHall(r);return}
  if(id===letson){letsonHall(r);return}
  storey(r,q.p,q.rise[r.level]-q.rise[r.level-1]-.178)
}
