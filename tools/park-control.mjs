// Regional 10 cm ortho sampling by tools/park-audit.mjs --snapshot.
// Each pixel represents a 3 metre interval. Grass = g, infield = d.
export const observations={
  imagery:"2026 10cm Imagery Spring",
  grids:[
    {x:606,z:423,rows:[
      'gggggggggggg','gggggggggggg','gggggggggggg','gggggggggggg',
      'gggggggggggg','gggggggggggg','gggggg.ggggg','gggggggggggg',
      'gggggggggggg','gggggggggggg','ggdddddggggg','dddddddd.ggg',
      'ddddddddd.gg','ddddddddddgg','dddddddddd.g','dddddddddddg'
    ]},
    {x:607,z:352,rows:[
      'ddddddddgggg','ddddddddgggg','ddddddddgggg','dddddddd..gg',
      'ddddddddgggg','ddddddddgggg','ddddddd.gggg','dddddd.ggggg',
      'ddddd.gggggg','ddgggggggggg','.ggggggggggg','dggggggggggg',
      'dggggggggggg','..gggggggggg','g..ggggggggg','g..ggggggggg'
    ]},
    {x:752,z:131,rows:[
      'g.g......ggg','ggg........g','gg.g....g...','ggggggggg...',
      'gggggggg.ggg','ggggggggg.g.','ggggggg.ggg.','gggggggg....',
      'ggggg..ggg.g','.ggdddddd...','g.dddddddd..','gdddddddddd.',
      '.ddddddddddd','dddddddddddd','dddddddddddd','dddddddddddd'
    ]},
    {x:795,z:65,rows:[
      'dddddddddddd','dddddddddddd','dddddddddddd','dddddddddddd',
      '.ddddddddddd','gdddddddddd.','ggdddddddd..','..g.dddd.g..',
      'g.gggggg.ggg','..gggggg.g.g','.ggggggggggg','gggggggggggg',
      'gggggggggggg','gggggggggggg','gggggggggggg','gggggggggggg'
    ]}
  ]
}

// Summer 2025 measured touchline and goal line intersections.
export const juniorCorners=[
  [[221.11,476.58],[262.16,457.91],[274.58,485.21],[233.53,503.89]],
  [[236.8,511.19],[277.9,492.49],[290.32,519.8],[249.23,538.5]]
]

// Official visitor map coordinates, in world metres. The displayed pins
// for the west swings and north junior pitch are offset from the actual
// sites. Verify those against the imagery independently. Each optional
// final value is the distance of a displaced pin from its named feature
// with a margin of about a metre for the original map precision.
export const markers=[
  ['Splash Pad Washroom',670.34,479,'Washrooms'],
  ['East Side Washroom',948.46,282.33,158979424],
  ['West Side Washroom',495.8,498.55,'Servery terrace',4],
  ['Cookhouse Picnic Area A',962.79,215.55,'Cookhouse A'],
  ['Cookhouse Picnic Area B',944.09,189.11,'Cookhouse B'],
  ['Farmhouse Picnic Area',883.48,204,'tables',6.5],
  ['West Gazebo',385.66,604.11,'Gazebo West',5.5],
  ['Hilltop Picnic Shelter',443.93,536.22,'Hilltop shelter'],
  ['Hilltop Picnic Area',437.37,443,'tables',2.5],
  ['Servery',472.65,498.55,'Servery terrace',1.16],
  ['Community Harvest Table',661.28,515.22,'Harvest table',6.7],
  ['Waterloo Park Playground #2',943.93,260.78,'East swings'],
  ['Splash Pad Playground',664.76,494.66,'Swings',20.5],
  ['Eby Farm Playground',893.6,318.66,'Eby Farm Playground'],
  ['Natural play area',631.9,518.99,'West playground'],
  ['Baseball Diamond # 1',619.93,444,'Baseball Diamond 1'],
  ['Baseball Diamond #2',631.1,370.33,'Baseball Diamond 2'],
  ['Baseball Diamond #3',770.84,167.66,'Baseball Diamond 3'],
  ['Baseball Diamond #4',809.44,68.55,'Baseball Diamond 4'],
  ['West Side Basketball Court',729.41,448,'Basketball'],
  ['East Side Basketball Court',961.73,317.33,'East half court'],
  ['Skatepark',703.36,508.77,'W Skatepark'],
  ['Soccer Field #1',228.7,523.34,'Soccer Field 1',21.3],
  ['Soccer Field #2',252.24,535.27,'Soccer Field 2'],
  ['Soccer Field #3',607.66,192.85,'Soccer Field 3'],
  ['West Side Parking Lot',297.7,646.44,'parking'],
  ['Central Parking Lot',1042.49,51.44,'parking'],
  ['Waterloo Service Parking Lot',541.52,425.22,'parking'],
  ['West Entrance Parking Lot',429.77,582.77,'parking'],
  ['Baseball Parking Lot',569.11,393.22,'parking'],
  ['Bauer Parking Lot',750.69,487.22,'parking'],
  ['Seagram Parking Lot',710.23,39.89,'parking'],
  ['Bicycle Shelter',704.65,457.88,'Bicycle shelter'],
  ['Leash Free Dog Park',295.52,673.1,'Leash-free dog park',5.4],
  ['Park Inn Concession',991.84,356.77,'Park Inn Concession'],
  ['Waterloo Park Splash Pad',691.3,475.88,'Splash pad'],
  ['Log School House',985.04,319.77,'First School House in Waterloo'],
  ['Westmount Entrance',200.76,726.66,'gate',7.4],
  ['Park Map Locator Display (accessible)',953.97,290.55,'locators',4.7],
  ['Park Map Locator Display',1028.49,92.67,'locators',0.7],
]
