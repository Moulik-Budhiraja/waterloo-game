// Scale in points/metre, the floor origin on the page, and clockwise
// quarter turns. Common columns and cores register each level independently.
import {scienceUploads} from './science.mjs'
import {precinct} from './precinct.mjs'
import {academic} from './academic.mjs'
import {engineeringPlacements} from './engineering.mjs'
import {healthPlacements} from './health.mjs'
export const sheets={
  ...scienceUploads,...precinct,...healthPlacements,...academic,...engineeringPlacements,
  QNC:[[0,"QNC-0M_MEZ",9.4089,620.82729,386.54718,0],
       [1,"QNC-01",9.4105,621.65,388.1,0],
       [2,"QNC-02",9.41026,620.94049,387.97588,0],
       [3,"QNC-03",9.41119,405.45792,620.79061,-1],
       [4,"QNC-04",9.41747,620.93438,386.50133,0],
       [5,"QNC-05",9.41081,620.9435,385.45273,0]]
}
