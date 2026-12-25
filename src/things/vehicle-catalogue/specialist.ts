import {identity,specification} from './production.ts'
import {palette} from './data.ts'
import {profiles} from './profiles.ts'
import {bus,inventory} from './inventory.ts'
import {fraction} from './exact.ts'

// LWH metres, kg, installed seats, mL or Wh, km/h, m/s², m, CAD.
type Gap=[number,number,number,number,number,string,number,number,number,number,number|null,number,number]
const gaps:Record<string,Gap>={
 B:[1.8,.65,1.1,15,1,'pedal',0,32,1.5,4,2,800,350],
 B9:[1.85,.68,1.1,25,1,'assist',500,32,2,4,2,2400,1200],
 K:[2.1,.81,1.15,190,2,'petrol',11200,160,5,8,3,8500,5500],
 Q:[1.8,.72,1.1,90,1,'petrol',6000,55,2,5,2,3200,1700],
 stand:[1.2,.5,1.2,16,0,'electric',450,24,1.5,4,2,750,300],
 Y:[7,2.45,3.2,4225,2,'diesel',120000,137,2,6,9,90000,45000],
 T:[7.4,2.55,3.9,8200,2,'diesel',600000,105,1,5,12,210000,95000],
 TR:[16.15,2.55,4.1,6500,0,'passive',0,105,0,0,null,60000,28000],
 CB:[12.2,2.59,3.15,12925,32,'diesel',400000,100,1,4,12,750000,175000],
 LR:[30,2.65,3.6,40000,57,'overhead',0,80,1.2,1.3,null,5000000,2000000],
 EQ:[4,2,2.6,3800,1,'diesel',80000,30,1,4,4,95000,46000],
 small:[2.4,1.2,1.8,450,2,'electric',6000,24,1.5,4,3,9000,4500],
 MR:[5,2,1.8,750,4,'petrol',60000,50,2,1,10,35000,18000]
}
// Each family is a separate planning pool. Only civilian truck and motorcycle
// subtypes enter traffic. No emergency, company or agency units are spawned.
const plan:Record<string,string>={
 'bicycle-family':'B25:commuter B125:road B225:mountain B325:bmx B425:fixie B525:folding B625:cargo B725:child B825:fat B925:personal',
 'motorcycles-and-scooters':'K04,24:sport,cruiser,standard,adventure,dirt Q24:moped,scooter,stand',
 'box-trucks-and-moving-rentals':'Y07,19,20,21:cube,box',
 'semi-trucks-and-trailers':'T20,21:day-cab,sleeper TR21:dry,reefer,flatbed,tanker',
 'grt-bus-fleet':'CB22:local,hybrid,electric,xd-local,heritage CB23:rapid,xd-express,ion-bus',
 'go-and-intercity-coaches':'CB23:double-deck,intercity,airport',
 'school-buses':'SB22:full,short',
 'ion-light-rail-vehicles':'LR23:urban',
 'intercity-trains':'LR23:go-engine,go-car,via-engine,via-car',
 'police-vehicle-fleet':'X02:patrol,hybrid,community,unmarked,supervisor M01:unmarked-sedan F07:police-pickup A19:prisoner K24:police-bike',
 'paramedic-vehicles':'Y20:ambulance,command X02:supervisor,first-response',
 'fire-apparatus':'Y20:pumper,aerial,rescue,tanker,ladder,command,quint,hazmat',
 'snow-clearing-fleet':'Y20:plow,brine EQ20:grader,loader,sidewalk',
 'tow-trucks':'Y20:wheel-lift,rollback,wrecker',
 'campus-service-vehicles':'F07:pickup,electric-pickup A19:van,mail,food,electric-van EQ25:cart X02:constable EQ20:grounds CB22:shuttle',
 'waste-collection-trucks':'Y20:side-loader,front-loader,rear-loader',
 'municipal-service-fleet':'F07:pickup,electric-pickup A19:van,electric-van Y20:bucket,sweeper,vacuum,sign,dump',
 'utility-company-trucks':'F07:locate Y20:bucket,derrick A19:cable',
 'construction-equipment':'EQ20:excavator,backhoe,skid-steer,loader,crane,paver,roller,painter Y20:dump,mixer,pump',
 'mobilityplus-paratransit':'CB22:minibus V02:accessible-taxi',
 'campers-rvs-and-trailers':'TR21:travel,tent,boat,snowmobile F07:camper Y20:motorhome',
 'limousines-party-buses-and-hearses':'N07:stretch,hearse,funeral CB22:party',
 'armoured-cash-trucks':'Y20:armoured',
 'farm-tractors-and-implements':'EQ20:tractor,combine EQ21:wagon,sprayer,implement',
 'forklifts-and-pallet-jacks':'EQ20:forklift EQ25:pallet,manual',
 'ice-resurfacers':'EQ20:resurfacer',
 'golf-carts-and-go-karts':'EQ25:golf,kart',
 'marine':'MR21:boat',
 'legacy':'A19:catering B25:bicycle B925:assisted K24:motorcycle EQ20:mower'
}
function gap(key:string,body:string){
 const [l,w,h,massKg,places,kind,size,limit,launch,brake,radius,n,u]=gaps[key]
 const manual=body==='manual',engine=body.endsWith('-engine'),car=body.endsWith('-car')
 const fuel=manual?'human':car?'passive':engine?'diesel':body==='electric'?'electric':kind
 const capacity=manual?0:engine?600000:body==='electric'?75000:size
 const unit=['assist','electric'].includes(fuel)?'Wh':'mL'
 const passive=fuel==='passive'
 const targets=key==='Y'?profiles.boxtruck:key==='CB'?bus:null
 const seats=manual||body==='pallet'?0:body==='urban'?16:body==='double-deck'?81:body==='local'?31:engine?2:body==='kart'?1:places
 return {bounds:[w,h,l],massKg,seats,fuel,capacity,unit,stores:capacity?[{kind:unit==='Wh'?'electric':fuel,capacity,unit,dispense:true}]:[],
  newCents:n*100,usedCents:u*100,profile:key==='Y'?'boxtruck':key==='CB'?'bus':key,targets,
  motion:{limit,top:passive?null:manual?5:Math.min(limit,targets?.['Top km/h']??limit),launch:passive?null:manual?1:launch,
    brake:passive?null:brake,radius,zeroTo100:limit<100||passive||manual?'unreachable':targets?.['0–100 s']??null}}
}
// The bus owner's simulation roster, not a municipal registration survey.
export const grt:Record<string,number>={local:60,rapid:12,hybrid:92,electric:11,'xd-local':55,'xd-express':20,'ion-bus':9,heritage:0}
function transit(body:string){
 const r=gap('CB',body),xd=body.startsWith('xd-')||body==='ion-bus',hybrid=body==='hybrid',electric=body==='electric'
 r.bounds=xd?[2.60,3.20,12.24]:[2.59,hybrid?3.33:electric?3.30:3.20,12.19]
 r.seats=31
 r.massKg=hybrid?13000:electric?14500:12000
 r.capacity=electric?564000:473000
 r.stores[0].capacity=r.capacity
 if(hybrid){
  r.fuel='hybrid'
  r.stores.push({kind:'electric',capacity:10000,unit:'Wh',dispense:false})
 }
 return r
}
export function* specialists(){
 for(const [family,schedule] of Object.entries(plan))for(const group of schedule.split(' ')){
  const [line,types]=group.split(':'),token=line.match(/^(.+?)\d\d(?:,|$)/)![1]
  for(const no of line.slice(token.length).split(',').map(Number))for(const body of types.split(',')){
   const key=body==='stand'?'stand':token==='EQ'?no===21?'TR':no===25?'small':'EQ':
    token==='SB'?'CB':/^B[1-8]$/.test(token)?'B':token
   const host=family==='legacy'?body:body==='local'?'grt':body==='double-deck'?'coach':body==='rapid'?'express':body==='urban'?'ion':null
   const bike=token.startsWith('B'),motor=['K','Q'].includes(token)
   const pool=family==='legacy'?null:family==='motorcycles-and-scooters'&&body!=='stand'?'motorcycle':
    (token==='Y'&&family.startsWith('box-')||token==='T')?'truck':family
   const civilian=bike||pool==='motorcycle'||pool==='truck'||['TR','MR'].includes(token)||body==='stand'
   const name=identity(no,token,'Rise'),id=[name.make,token,family,body].join('-').toLowerCase()
   const code=body.startsWith('electric')?'b':body==='hybrid'?'h':'g'
   const stats=family==='grt-bus-fleet'?transit(body):gaps[key]?gap(key,body):specification(token,'crew',code,2026)
   if(body==='double-deck')stats.bounds[2]=13.817
   if(body==='catering')stats.bounds=[1.884,stats.bounds[1],4.624]
   const file=host&&({bicycle:'racks',assisted:'cycles',motorcycle:'cycles',mower:'mower',grt:'grt',coach:'grt',express:'grt'} as Record<string,string>)[host]
   const asset=file?inventory.assets.find(a=>a.path.endsWith('/'+file+'.glb')||a.path===file+'.glb')??null:null
   const year=body==='heritage'?2003:2026
   yield {id,...name,...stats,segment:token,first:year,last:year,year,revision:1,identityRevision:1,
    duty:civilian?'civilian':family,family,body,host,asset,installed:!!host,tag:'normal',engineFactor:1,
    equipment:body==='stand'?['standing-station']:body==='assisted'?['charge-index-0-100']:['minibus','accessible-taxi'].includes(body)?['securement','lift']:[],
    class:pool??family,pool,appeal:!civilian?0:bike||motor?40:10,retail:pool==='motorcycle',
    palette:civilian?palette:[{name:'owner-livery',tickets:1,srgb:'f3f4f1'}],share:fraction(0)}
  }
 }
}
export type Specialist=ReturnType<typeof specialists> extends Generator<infer T>?T:never
