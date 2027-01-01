import type {Ranked} from './register.ts'
// The dated evidence behind the ground. tools/things/city-terrain-elevation
// keeps the file list and checksums, and this table travels with the game.
const ontario={
  publisher:'Ontario Ministry of Natural Resources',licence:'Open Government Licence – Ontario',
  terms:'https://www.ontario.ca/page/open-government-licence-ontario',
  credit:'Contains information licensed under the Open Government Licence – Ontario',
  url:'https://www.arcgis.com/home/item.html?id=776819a7a0de42f3b75e40527cc36a0a',
  published:'2026-06-11',horizontal:'NAD83(CSRS) UTM 17N, epoch 2010',vertical:'CGVD2013',units:'metre',
  spacing:.5,kind:'dtm' as const
}
const canada={
  publisher:'Natural Resources Canada',licence:'Open Government Licence – Canada',
  terms:'https://open.canada.ca/en/open-government-licence-canada',
  credit:'Contains information licensed under the Open Government Licence – Canada',
  url:'https://datacube.services.geo.ca/stac/api/collections/hrdem-lidar',
  published:'2026-11-26',horizontal:'NAD83(CSRS) Canada Atlas Lambert, EPSG:3979',vertical:'CGVD2013',units:'metre',
  spacing:1,kind:'national' as const,accuracy:null
}
export type Source=Ranked&{
  publisher:string,licence:string,terms:string,credit:string,url:string,published:string,retrieved:string
  horizontal:string,vertical:string|null,units:string,transform:string,registration:string,masks:string
  accuracy:{statistic:string,metres:number,checks:number,scope:string}|null,use:string
}
const utm='Inverse placement transform, then a forward UTM projection. No datum shift and no height correction.'
const lake={statistic:'95% RTK, non-vegetated',metres:.069,checks:813,scope:'Whole Lake Erie project'}
export const sources:readonly Source[]=[
  {...ontario,id:'lake-erie-2018',acquired:['2018-03','2018-05'],retrieved:'2027-01-01',accuracy:lake,transform:utm,
    registration:'Null. The province\'s own web sampler reads 0.20 m east and 0.95 m north of its files.',
    masks:'No missing cells. Lakes of 8,000 m² or more are flattened. Ground under removed bridges is interpolated.',
    use:'Survey heights over the current map'},
  {...ontario,id:'lake-erie-2017',acquired:['2017-03','2017-12'],retrieved:'2026-12-19',accuracy:lake,transform:utm,
    registration:'Web sampler readings only',masks:'Single readings',use:'Frozen Kitchener readings, outside the current map'},
  {...ontario,id:'upper-thames-2025',acquired:['2025-04','2025-11'],retrieved:'2026-12-19',transform:utm,
    accuracy:{statistic:'95% RTK, non-vegetated',metres:.073,checks:88,scope:'Whole Upper Thames–Grand River project'},
    registration:'Web sampler readings only',masks:'Single readings',use:'Frozen moraine reading, outside the current map'},
  {...canada,id:'hrdem-lake-erie-2018',acquired:['2018-05-08','2018-05-08'],retrieved:'2027-01-01',
    transform:'Forward Lambert projection into the file\'s own transform',registration:'Compared only',
    masks:'No missing cells over the current map',use:'The same flight as lake-erie-2018 republished, counted once'},
  {...canada,id:'hrdem-waterloo-2014',acquired:['2014-10-24','2014-11-03'],retrieved:'2027-01-01',
    transform:'Forward Lambert projection into the file\'s own transform',registration:'Compared only',
    masks:'No missing cells over the current map',use:'Earlier ground for dating cuts and fills'},
  {id:'legacy-campus',kind:'legacy',publisher:'Waterloo Walk',licence:'Project file',terms:'https://www.openstreetmap.org/copyright',
    credit:'Built from Natural Resources Canada HRDEM and OpenStreetMap',url:'https://www.openstreetmap.org/copyright',
    acquired:['2014-10-24','2026-12-13'],published:'2026-12-13',retrieved:'2026-12-13',
    horizontal:'Game metres',vertical:null,units:'centimetre above 330 m',spacing:2,accuracy:null,
    transform:'Already applied by tools/map.mjs',registration:'Residual against lake-erie-2018 recorded for each page',
    masks:'None',use:'The ground the game stands on: the 2014 survey with the game\'s own grading. Never absolute heights.'}
]
