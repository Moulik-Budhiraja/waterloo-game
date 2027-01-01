import {graduateGrade} from './graduate-steps.ts'
import {needlesWalk} from './needles-walk.ts'
import {scienceGrades,cimLane} from './science-approaches.ts'
import {merchantGrade} from './merchant-grade.ts'
import {creekGrades} from './park-plan.ts'
import {campusGrades} from './rack-pads.ts'
import type {Campus} from './data.ts'
import type {Grade,Ground} from './height.ts'

// Every finished surface laid over the survey, by name and in order. The
// terrain worker grades its own copy of the ground, so both must read this one list.
export const groundGrades=(ground:Ground,props:Campus['props']):Record<string,Grade[]>=>({
  graduate:[graduateGrade],'campus-props':campusGrades(ground,props),merchant:[merchantGrade],science:scienceGrades,
  'cim-lane':[cimLane],needles:[needlesWalk],creek:creekGrades(ground)})
