// Compile-time coverage of every current consumer. Deliberately synthetic
// IDs are never selectable legends. No fixture instantiates an owner in play.
import {ownership,type Adoption,type Content} from './owners.ts'
const road={pattern:'Ra-1',restrictionId:'qa-rule'}
const profile:Content['city-gateway-signs']={outline:[[0,0],[450,0],[450,200],[0,200]],regions:[[20,20,410,160]]}
const content:Content={
  'regulatory-signs':{...road,tab:'Ra-1t'},
  'warning-signs':{...road,pattern:'Wb-1',arrow:'up'},
  'construction-signs-and-flaggers':{...road,pattern:'TC-22',paddle:'slow',temporaryVariant:'qa-zone',message:'qa',distance:1000},
  'traffic-signals':{overhead:'qa-road',restriction:'qa-panel',reflectiveBorder:true},
  'rail-crossing-signals-and-gates':{strips:['a','b'],warning:'qa',gateBands:[120,240]},
  'street-name-signs':{city:'waterloo',authority:'waterloo',streetRuns:['King','St'],reverse:['King','St']},
  'kitchener-district-and-heritage-street-signs':{city:'kitchener',authority:'kitchener',district:'market',
    streetRuns:['KING','ST.E'],reverse:['KING','ST.E'],crown:75,bracket:[0,0,12]},
  'highway-guide-signs':{destinations:[{name:'qa',arrow:'right',distance:1,unit:'km'}],exits:['qa'],shields:['qa'],serviceColour:'#175894'},
  'bicycle-route-signs':{badge:'1',blaze:'qa',countWindow:'qa',junction:'qa'},
  'bus-stop-signs':{stopId:'qa',routes:['qa'],mark:'qa',sides:['out','back'],schedule:'qa'},
  'parking-signs':{lot:'qa',arrows:['left','right'],accessible:true,permit:'qa',windows:['qa'],exceptions:['qa']},
  'campus-wayfinding-signs':{campus:'Health Sciences',code:'PHR',map:'qa',accessibleRoute:'qa',roomOrLot:'qa'},
  'park-and-trail-signs':{stack:[290,13,450],facts:{length:1000,surface:'asphalt',widths:[3,2],running:[1,2],cross:[1,2],
    amenities:['bench']},operator:'waterloo',rules:['qa-leash']},
  'stormwater-pond-signs':{number:'56',address:'312 Tealby Cres.',prohibitions:['qa'],ownership:'city'},
  'heritage-plaques-and-markers':{relief:1,copy:['qa','qa'],attribution:'qa'},
  'city-gateway-signs':profile,'neighbourhood-entry-signs':profile,
  'construction-barriers-and-hoarding':{zone:'qa',art:'qa',posters:['qa']},
  'development-notice-boards':{image:'qa',dates:['2026-12-19'],contacts:['qa']},
  'real-estate-and-boulevard-signs':{listing:'qa',event:'qa',riders:['qa'],stolen:true},
  'billboards-and-transit-ads':{campaign:'qa',panel:'qa'},
  'church-and-school-letter-boards':{rows:['qa'],window:'qa',lit:true},
  'pylon-and-monument-signs':{slots:[{tenant:'qa',price:'qa',window:'qa',lit:false}]}
}
export function fixtures(){
  return (Object.keys(content) as (keyof Content)[]).sort().map(owner=>{
    const input={owner,id:'fixture/'+owner,content:content[owner],revision:1,visible:true,damage:0,
      replacement:null,maximum:[4,4,4],support:[12,12,12]} as Adoption
    return ownership(input,owner,758,[730,710,478])
  })
}
