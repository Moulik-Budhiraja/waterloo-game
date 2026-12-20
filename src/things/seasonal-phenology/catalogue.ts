import {municipal} from './municipal.ts'
import type {DatePair} from './calendar.ts'
import type {Declaration,Form,Profile,Triple} from './profiles.ts'

// Regional order from RBG's bloom guide, PlantWatch and Explore Waterloo.
// The exact month/day pairs are estimates. The city layers supply names.
const estimate='design/specs/seasonal-phenology.md (estimate)'
const provenance={growth:estimate,colour:estimate,shedding:estimate,flowers:estimate,release:estimate}
function add([month,date]:DatePair,days:number):DatePair{
  const d=new Date(Date.UTC(2027,month-1,date+days))
  return [d.getUTCMonth()+1,d.getUTCDate()]
}
function window(peak:DatePair,radius=7):Triple{return [add(peak,-radius),peak,add(peak,radius)]}
const pods=window([11,15],20)
const crown={B:[4,25],F:[6,4],C:[10,1],P:[10,15],E:[11,20]} as const
const deciduous={form:'deciduous',...crown,h:0,flowers:[window([5,20])],release:[window([10,15])],
  showy:false,provenance} as const
const oak={C:[10,10],P:[10,25],E:[11,26],h:.2} as const
const evergreen={form:'evergreen',flowers:[],release:[pods]} as const
const larch={C:[10,12],P:[10,26],E:[11,12],flowers:[],release:[pods]} as const
const red={B:[4,24],C:[9,25],P:[10,10],E:[10,31]} as const

export function declarations(){
  const rows:Declaration[]=[]
  function tree(key:string,aliases:string[],changes:Partial<Profile>={},flower?:DatePair,seed?:DatePair){
    rows.push({...deciduous,key,name:key.replaceAll('-',' '),aliases,
      ...(flower?{flowers:[window(flower)],showy:true}:{}),...(seed?{release:[window(seed)]}:{}),...changes})
  }
  function inherit(base:string,key:string,aliases:string[],changes:Partial<Profile>={}){
    rows.push({base,key,name:key.replaceAll('-',' '),aliases,...changes})
  }
  tree('deciduous',[])
  tree('evergreen',[],evergreen)
  tree('willow',['Salix','Willow, var'],{B:[4,12],F:[5,22]})
  tree('silver-maple',['Acer saccharinum','Maple, silver'],{B:[4,20],showy:false},[4,5],[6,2])
  tree('red-maple',['Acer rubrum','Maple, red'],red,[4,12],[6,2])
  tree('freeman-maple',['Acer x freemanii','Maple, freeman'],red,[4,12])
  tree('sugar-maple',['Acer saccharum','Maple, sugar','Maple, sugar\r\n'],{showy:false},[5,3],[10,8])
  tree('norway-maple',['Acer platanoides','Maple, norway'],{C:[11,5],P:[11,12],E:[11,27],showy:false},[5,3],[10,8])
  tree('honey-locust',['Gleditsia triacanthos','Locust, honey'],{B:[5,5],C:[9,24],P:[10,8],E:[10,30],release:[pods]})
  tree('black-walnut',['Juglans nigra','Walnut, black'],{B:[5,10],C:[9,20],P:[10,4],E:[10,25]},undefined,[9,24])
  tree('kentucky-coffeetree',['Gymnocladus dioicus','Gymnodladus dioicus'],{B:[5,12],release:[pods]})
  tree('oak',['Quercus'],oak,undefined,[10,5])
  tree('beech',['Fagus'],oak)
  tree('ginkgo',['Ginkgo biloba','Gingko biloba','Gingko biloba, female','Female Ginkgo'],{C:[10,16],P:[10,28],E:[10,30],flowers:[]},undefined,[11,10])
  tree('tamarack',['Larix laricina'],larch)
  tree('european-larch',['Larix decidua'],larch)
  tree('larch',['Larix'],larch)
  tree('dawn-redwood',['Metasequoia glyptostroboides','Metasequoia'],larch)
  for(const key of ['spruce','pine','fir','douglas-fir','cedar','false-cypress','juniper','hemlock','yew'])
    tree(key,[],evergreen)
  tree('boxwood',['Buxus'],{form:'evergreen'})
  tree('serviceberry',['Amelanchier'],{B:[4,23]},[4,29],[6,23])
  tree('magnolia',[],{},[5,5])
  tree('ornamental-pear',['Pear, ornamental','Pyrus calleryana','Pear'],{C:[10,15],P:[11,1],E:[11,24]},[5,9])
  tree('cherry',[],{},[5,11])
  tree('plum',[],{},[5,11])
  tree('redbud',['Cercis canadensis','Eastern Redbud'],{B:[5,15]},[5,15])
  tree('crabapple',[],{},[5,18],[10,25])
  tree('common-lilac',['Syringa vulgaris'],{},[5,26])
  tree('dogwood',[],{},[6,6])
  tree('tulip-tree',['Liriodendron tulipifera'],{},[6,13])
  tree('catalpa',['Catalpa speciosa'],{release:[pods]},[6,19])
  tree('tree-lilac',['Syringa reticulata'],{},[6,25])
  tree('linden',['Tilia cordata','Littleleaf Linden'],{},[7,4],[7,14])
  tree('basswood',['Tilia americana'],{},[7,4],[7,14])
  tree('witch-hazel',['Hamamelis virginiana','Hazel, witch'],{},[10,28])
  tree('cottonwood',['Populus deltoides'],{},undefined,[6,12])
  tree('mulberry',[],{},undefined,[7,18])
  tree('forsythia',[],{},[4,20])
  tree('ninebark',[],{},[6,10])
  tree('spirea',[],{},[6,20])
  tree('hydrangea',[],{},[7,25])
  tree('rose-of-sharon',[],{},[8,10])

  inherit('tree-lilac','ivory-silk',['Lilac, Ivory Silk',"Syringa reticulata 'Ivory Silk'"])
  inherit('ginkgo','princeton-sentry',["Gingko biloba 'Princeton Sentry'",'Princeton Sentry Ginkgo'],{nonfruiting:true})
  inherit('ginkgo','autumn-gold',["Ginkgo biloba 'Autumn Gold'",'Autumn Gold Ginkgo'],{nonfruiting:true})
  inherit('kentucky-coffeetree','espresso',["Gymnocladus dioicus 'Espresso'"],{nonfruiting:true})
  inherit('norway-maple','crimson-king',["Acer platanoides 'Crimson king'",'Crimson King Maple'])
  inherit('norway-maple','emerald-queen',["Acer platanoides 'Emerald Queen'",'Emerald Queen Norway Maple'])
  inherit('norway-maple','purple-norway-maple',['Acer platanoides Red Variety','Norway Maple Red Variety'])
  inherit('freeman-maple','autumn-blaze',["Acer X freemanii 'Autumn Blaze'",'Autumn Blaze Maple'])
  for(const cultivar of ['Green Mountain','Legacy','Bonfire'])
    inherit('sugar-maple',cultivar.toLowerCase().replaceAll(' ','-'),["Acer saccharum '"+cultivar+"'",cultivar+' Sugar Maple'])
  inherit('oak','red-oak',['Quercus rubra','Oak, red'])
  inherit('spruce','white-spruce',['Picea glauca'])
  inherit('spruce','norway-spruce',['Picea abies'])
  inherit('serviceberry','canada-serviceberry',['Amelanchier canadensis'])
  inherit('serviceberry','smooth-serviceberry',['Amelanchier laevis','Amelancheir laevis','Serviceberry, smooth'])

  addGround(rows)
  municipal(rows)
  // Named plantings outside the street survey inherit a complete regional
  // interval, even when a bed or field is not currently attached to a tile.
  function cohort(base:string,keys:string[],changes:Partial<Profile>={}){
    for(const key of keys)inherit(base,key,[],changes)
  }
  cohort('deciduous',['privet','burning-bush','potentilla','barberry','sumac','alder','shrub'])
  cohort('willow',['white-willow','shrub-willow'])
  cohort('eastern-white-cedar',['dwarf-globe-cedar'])
  cohort('turf',['lawn','boulevard','sod','median','paving-grass'])
  cohort('weed',['plantain','thistle','clover'])
  cohort('weed',['crabgrass'],{showy:false})
  inherit('weed','wayside-chicory',['Chicory, weed'])
  inherit('soy','soybean',[])
  inherit('tulip','bulb',[],{flowers:[],showy:false})
  cohort('herb',['bed','vine','boston-ivy','virginia-creeper','understory'])
  cohort('herb',['ornamental-grass'],{showy:false})
  cohort('rose',['shrub-rose','climbing-rose'])
  cohort('annual-display',['annual','petunia','geranium','begonia','coleus','trailing-plant'])
  cohort('vegetable',['tomato','bean','zucchini'])
  inherit('meadow','queen-annes-lace',["Queen Anne's lace"])
  cohort('meadow',['chicory','bergamot','jewelweed','riparian-herb'])
  cohort('meadow',['big-bluestem','meadow-grass'],{showy:false})
  cohort('reed',['cattail','bulrush','reed-canary-grass','phragmites'])
  cohort('water-lily',['wetland','wetland-herb'],{flowers:[window([7,25])]})
  return rows
}

type Dates=readonly [DatePair,DatePair,DatePair,DatePair,DatePair]
function addGround(rows:Declaration[]){
  const turf:Dates=[[3,25],[5,1],[10,20],[11,10],[11,25]]
  const bulb:Dates=[[3,20],[4,10],[5,25],[6,10],[6,25]]
  const woods:Dates=[[4,10],[5,1],[6,20],[7,10],[7,25]]
  const bed:Dates=[[4,20],[6,1],[9,25],[10,15],[11,1]]
  const annual:Dates=[[5,24],[7,1],[9,20],[10,5],[10,15]]
  const crop:Dates=[[5,15],[8,1],[9,1],[9,25],[10,20]]
  const meadow:Dates=[[4,15],[6,10],[9,10],[10,5],[11,5]]
  function group(form:Form,[B,F,C,P,E]:Dates,peaks:Record<string,DatePair|null>,changes:Partial<Profile>={}){
    for(const [key,peak] of Object.entries(peaks))
      rows.push({key,name:key.replaceAll('-',' '),aliases:[],form,B,F,C,P,E,h:0,provenance,
        flowers:peak?[window(peak)]:[],showy:!!peak,release:[],...changes})
  }
  // Use hay's June 10 activity for turf. Only the seed date is specified.
  group('turf',turf,{turf:[6,10]},{showy:false,release:[window([6,15])]})
  group('turf',turf,{dandelion:[5,10]},{release:[window([5,24])]})
  group('turf',turf,{weed:[7,10]},{release:[window([7,31])]})
  group('bulb',bulb,{crocus:[4,1],daffodil:[4,20],tulip:[5,8]})
  group('bed',woods,{trillium:[5,5],mayapple:[5,20]})
  group('bed',bed,{iris:[6,1],allium:[6,5],peony:[6,10],rose:[6,22],clematis:[6,22],lavender:[7,5],
    hosta:[7,15],daylily:[7,15],coneflower:[7,25],'black-eyed-susan':[8,8],sedum:[9,10],herb:[7,15],fern:null})
  group('annual',annual,{'annual-display':[7,20]},{flowers:[[annual[0],[7,20],annual[4]]]})
  group('crop',annual,{vegetable:[7,10]},{showy:false,release:[window([8,20])]})
  group('crop',crop,{corn:[7,20],soy:[7,20]},{showy:false,harvest:[10,1]})
  group('crop',turf,{wheat:[6,10],hay:[6,10]},{showy:false,harvest:[7,20]})
  const heads=[window([9,25])]
  group('meadow',meadow,{milkweed:[7,10],meadow:[7,25],goldenrod:[8,25],aster:[9,10]},{release:heads})
  group('wetland',meadow,{'water-lily':[7,10]},{release:heads})
  group('wetland',meadow,{reed:[7,25],sedge:[7,25],nettle:[7,25]},{release:heads,showy:false})
  group('moss',turf,{moss:null,lichen:null})
  group('fungus',bed,{fungus:null},{release:[[[9,1],[10,10],[11,15]]]})
}
