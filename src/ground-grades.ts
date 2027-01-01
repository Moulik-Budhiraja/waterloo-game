import {graduateGrade} from './graduate-steps.ts'
import {needlesWalk} from './needles-walk.ts'
import {scienceGrades,cimLane} from './science-approaches.ts'
import {merchantGrade} from './merchant-grade.ts'
import {creekGrades} from './park-plan.ts'
import {campusGrades} from './rack-pads.ts'
import type {Campus} from './data.ts'
import type {Ground} from './height.ts'

// Every finished surface laid over the survey, in order. The terrain worker
// grades its own copy of the ground, so both must read this one list.
export const groundGrades=(ground:Ground,props:Campus['props'])=>
  [graduateGrade,...campusGrades(ground,props),merchantGrade,...scienceGrades,cimLane,needlesWalk,...creekGrades(ground)]
