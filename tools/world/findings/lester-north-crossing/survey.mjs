// Waterloo spring 2026, layer 9, EPSG:26917. 40 m square centred on
// (537685.935,4813442.923), game (643,-328). West bar falls outside
// the automatic search window. Preserve the measured irregular spacing.
export const north={u:-.1,skew:-.11,slope:.09,length:2.72,ink:.42,
  rows:[-3.25,-2.3,-1.39,-.49,.43,1.34,2.24,3.16,4.06,4.98,5.89]}

// Follow the flared gutter from the end of the west curb to University.
// The concrete overlaps the asphalt slightly along their common edge.
export const apron=[
  {surface:'parking',p:[[637.66,-329.35],[636.35,-328.94],[636.44,-327.59],
    [636.23,-325.79],[635.67,-323.39],[635.21,-322.29],[635.56,-321.39],
    [639.4,-320.02],[643.47,-322.49],[642.74,-326.35],[640.45,-328.96]]},
  {surface:'concrete',p:[[632.45,-328.76],[634.25,-329.4],[635.09,-327.04],
    [635.93,-325.84],[636.4,-326.09],[636.08,-324.34],[635.46,-322.29],
    [633.76,-321.1],[631.97,-323.51],[632.73,-325.01],[633.04,-326.61]]}
]
