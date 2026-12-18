import {eastLakeside,fountain,loop} from '../../../../src/park-lake-plan.ts'

// Close the two ends of the oval through the open landing below the last flight.
export const circuit=[...loop,fountain(-6.85,26.4),fountain(7.02,26.4),loop[0]]
export const control=eastLakeside.slice(0,8)
