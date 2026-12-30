import {varsity} from './varsity.ts'
import {waterlooSun} from '../../weather.ts'
import {key,iso} from '../game-clock/calendar.ts'
import {hours,type Session} from './catalogue.ts'
import {home} from './rangers.ts'

const w='https://www.waterloo.ca/arts-culture-and-events/city-events/'
const k='https://www.kitchener.ca/arts-culture-and-events/events/'
const square='Waterloo Public Square',hall='200 King Street West',park='Waterloo Park, Hilltop Picnic Area'
const profiles={
  election:[30,30,80,2,{welcomeTable:1}],
  procession:[180,90,2000,12,{startPost:1,finishPost:1,speakerStack:2,waste:4}],
  meeting:[30,30,80,2,{welcomeTable:1}],
  festival:[180,90,2000,12,{stage:1,speakerStack:2,stall:10,waste:4}],
  screening:[90,60,300,4,{screen:1,projector:1,speaker:2}],
  sports:[60,30,600,4,{checkIn:2}],
  market:[90,60,400,8,{stall:12,waste:2}],
  gathering:[180,90,2000,12,{waste:4}]
} as const
/** The same weekday of the same week of the month in another year. */
export function onWeekday(date:string,year:number){
  const base=key(date),first=key(year+date.slice(4,8)+'01')
  const n=first+((base-first)%7+7)%7+7*Math.floor((Number(date.slice(-2))-1)/7)
  return iso(iso(n).slice(5,7)===date.slice(5,7)?n:n-7)
}
export function programmes(year:number){
  const rows:Session[]=[]
  const relative=(date:string,y=year)=>onWeekday(date,y)
  const project=(md:string)=>relative('2026-'+md)
  function add(series:string,date:string,site:string,address:string,name:string,start:number,end:number,
    category:keyof typeof profiles,source:string,keys:string[],extra:Partial<Session>={}){
    const [lead,cleanup,peak,workers,inventory]=profiles[category],slot=extra.slot??'main'
    const id=[series,date,site,slot].join('.')
    const r:Session={id,series,site,slot,parent:id+'.parent',original:date,...hours(date,start,end,lead,cleanup),lead,cleanup,
      revision:1,cancelled:null,city:'Waterloo',public:true,category,name,aliases:[],address,entrance:address,level:'ground',
      route:[],links:[],accessibility:'unpublished',source,retrieved:'2026-12-19',effective:date,
      status:year===2026?'confirmed':'estimated',admission:'free',cost:0,priceCADCents:[0,0],capacity:null,
      visits:null,visitsLowerBound:false,observedPeak:null,peak,workers,inventory:{...inventory},
      evidence:'Dated host programme and calendar profile estimates',cancellation:'storm or operator',
      children:keys.map(key=>({id:id+'.'+key,parent:id,key})),finale:null,...extra}
    rows.push(r)
    return r
  }
  const indoor={cancellation:'operator'},ticket={admission:'ticket',cost:null,priceCADCents:null}
  add('event-winterloo',project('01-24'),'square',square,'Winterloo',720,1020,'festival',w+'winterloo/',
    ['rink','ice-carving','music'],{status:year<=2027&&year>=2026?'confirmed':'estimated'})
  for(const day of year===2026?[14,17]:[17]){
    add('event-st-patricks-ezra',year+'-03-'+day,'university-district','Marshall Street and King Street','St. Patrick’s Day gathering',
      420,1380,'gathering','https://www.waterloo.ca/post-secondary-safety',['safety','cleanup'],
      {admission:'unsanctioned',route:['Columbia West','Weber North','Bridgeport East','Albert'],...(day===14?{observedPeak:7500,peak:7500}:{})})
  }
  const open=add('event-open-streets',project('06-13'),'willis',square,'Open Streets',720,1080,'festival',w+'open-streets/',
    ['art-market','performance'],{links:['willis-east','willis-west'],route:['Caroline','Willis Way','King South'],cancellation:'rain or storm or operator'})
  open.inventory.barrier=4
  for(const md of ['05-28','07-23','08-20'])
    add('event-art-markets',project(md),'square',square,'Art Market',1020,1260,'market',w+'art-markets/',['artists','music'],
      {inventory:{stall:20,waste:2},cues:[{minute:1140,key:'music'}]})
  for(const md of ['06-11','06-18','06-25','07-09','07-16','07-23','08-06','08-13','08-20']){
    const r=add('event-summer-concerts-and-movies',project(md),'hilltop',park,'Movies in the Park',1260,1380,'screening',
      w+'movies-in-the-park/',['film'],{cancellation:'rain or storm or operator'})
    const minute=Math.max(1260,Math.floor(waterlooSun(r.open).sunset)+1)
    if(minute<r.end)r.cues=[{minute,key:'projection'}]
    else rows.pop()
  }
  for(let day=key(year+'-07-01');day<key(year+'-09-01');day++)if((day+4)%7===4)
    add('uptown-night-market',iso(day),'library-lot','Albert Street, Main Library lower lot','Uptown Night Market',1140,1320,
      'market','https://uptownwaterloobia.com/events-dummy/uptown-night-market-2026/',['trading'])
  add('event-homecoming',project('09-19'),'warrior-field','Warrior Field','UW Homecoming',690,960,'sports',
    'https://athletics.uwaterloo.ca/sports/football/schedule/',['tailgate','game','safety'],{...ticket,cues:[{minute:780,key:'kickoff'}]})
  add('event-homecoming',project('09-26'),'university-stadium','University Stadium','Laurier Homecoming',780,960,'sports',
    'https://laurierathletics.com/news/2026/9/28/football-golden-hawks-snap-three-game-skid-with-homecoming-win-over-york.aspx',
    ['tailgate','game','safety'],{...ticket,status:'estimated'})
  add('event-lumen',project('09-19'),'uptown',square,'Lumen',1080,1380,'festival',w+'lumen/',['walking-route'],
    {visits:40000,visitsLowerBound:true,peak:10000,inventory:{installation:35,waste:4}})
  for(const season of [year-1,year]){
    const offset=season===1999?(Date.UTC(1999,8,17)-Date.UTC(2026,8,18))/86400000:key(relative('2026-09-18',season))-key('2026-09-18')
    for(const [original,team] of home){
      const date=iso(key(original)+offset)
      if(!date.startsWith(String(year)))continue
      const start=(key(date)+4)%7===0?840:1140
      add('kitchener-rangers-fans',date,'aud','400 East Avenue','Kitchener Rangers vs '+team,start,start+180,'sports',
        'https://www.oursportscentral.com/services/schedule/kitchener-rangers/t-1307',['game'],
        {...ticket,...indoor,city:'Kitchener',capacity:7777,seats:7234,status:season===2026?'confirmed':'estimated'})
    }
  }
  for(const [i,starts] of [[600,870,1110],[600,870]].entries())for(const start of starts)
    add('event-convocation',iso(key(project('10-23'))+i),'pac','Physical Activities Complex','UW Fall Convocation',start,start+120,
      'sports','https://uwaterloo.ca/convocation/ceremonies/ceremony-dates-and-times',['procession','conferral'],
      {...ticket,...indoor,slot:'ceremony-'+start})
  const first=key(project('12-03'))
  for(let i=0;i<11;i++){
    const trading=i<4||i>=7,weekday=i%7,visits=i===10?9090:9091
    add('event-christkindl-market',iso(first+i),'city-hall',hall,'Christkindl Market',trading?weekday===0?960:600:1080,
      trading?[1260,1260,1380,960][weekday]:1380,'festival',k+'christkindl-market/visit-christkindl-market/',
      trading?['trading','huts','rotunda-1','rotunda-2','food','tent','entertainment']:['entertainment'],
      {city:'Kitchener',parent:'event-christkindl-market.'+iso(first)+'.city-hall.parent',visits,visitsLowerBound:true,
        peak:Math.ceil(visits/4),...(!trading?{inventory:{stage:1,speakerStack:2,waste:4}}:{})})
  }
  add('event-new-years-eve',year+'-12-31','square',square,'New Year’s Eve',1080,1260,'festival',w+'new-years-eve-celebration/',['skating','dj'])
  add('event-new-years-eve',year+'-12-31','city-hall',hall,'New Year’s Eve',1200,1440,'festival',k+'new-years-eve/',
    ['family','countdown'],{city:'Kitchener',cues:[{minute:1320,key:'family-countdown'},{minute:1439,key:'final-countdown'}]})
  function weekly(first:string,last:string,day:number,visit:(date:string)=>void){
    for(let d=key(year+'-'+first);d<=key(year+'-'+last);d++)if((d+4)%7===day)visit(iso(d))
  }
  weekly('06-01','08-31',2,date=>add('dance-it-off-tuesdays',date,'square',square,'Dance It Off Tuesdays',
    1140,1320,'festival',w+'dance-it-off-tuesdays/',['dance']))
  weekly('01-01',iso(key(year+'-03-01')-1).slice(5),3,date=>add('event-public-square-skating',date,'square',square,
    'Skate Night Date Night',1080,1200,'festival',w+'skate-night-date-night/',['rink','dj'],
    {status:year===2027?'confirmed':'estimated'}))
  add('beats-in-the-square',project('06-05'),'square',square,'Beats in the Square',1110,1320,'festival',w+'beats-in-the-square/',['music'])
  add('waterloo-vampire-hangout',relative('2027-10-30'),'square',square,'Waterloo Vampire Hangout',1080,1260,'festival',
    w+'waterloo-vampire-hangout/',['music','fashion'],{status:year===2027?'confirmed':'estimated',cues:[{minute:1200,key:'fashion'}]})
  add('service-centre-open-house',relative('2027-06-12'),'service-centre','265 Lexington Court','Service Centre Open House',
    600,840,'meeting',w+'service-centre-open-house/',['tour'],{status:year===2027?'confirmed':'estimated'})
  const city={city:'Kitchener'},victoria='Victoria Park, Kitchener'
  add('event-neighbours-day',project('06-20'),'neighbourhoods','Kitchener neighbourhoods','Neighbours Day',720,1020,'festival',
    k+'neighbours-day/',['porch-concerts'],city)
  for(const md of ['06-24','07-08','07-22','08-05','08-19'])
    add('rockin-it-at-rockway',project(md),'rockway','Rockway Centre patio','Rockin’ it at Rockway',1080,1200,'festival',
      k+'rockin-it-at-rockway/',['concert'],{...city,admission:'registration'})
  add('event-victoria-park-summer-series',project('08-16'),'victoria',victoria,'KidsPark',600,1080,'festival',k+'kidspark/',['family'],city)
  add('event-victoria-park-summer-series',project('09-05'),'victoria',victoria,'Endless Summer',840,1380,'festival',k+'endless-summer/',['concert'],city)
  add('downtown-paddle-palooza',project('08-25'),'city-hall',hall,'Downtown Paddle Palooza',540,1260,'sports',
    k+'downtown-paddle-palooza/',['pickleball'],city)
  add('downtown-showdown',project('03-18'),'city-hall',hall,'Downtown Showdown',720,1020,'sports',k+'downtown-showdown/',['game'],city)
  add('grillefest',project('10-09'),'city-hall',hall,'Grillefest',660,840,'market',k+'grillefest/',['food'],city)
  add('new-years-levee',relative('2027-01-03'),'city-hall',hall,'New Year’s Levee',780,960,'meeting',k+'new-years-levee/',
    ['reception'],{...city,...indoor,status:year===2027?'confirmed':'estimated'})
  const wayback=project('07-24')
  for(let i=0;i<2;i++)add('wayback-festival',iso(key(wayback)+i),'city-hall',hall,'Wayback Festival',i?1020:1140,
    i?1380:1350,'festival',k+'wayback-festival/',['concert'],{...city,parent:'wayback-festival.'+wayback+'.city-hall.parent'})
  const multi=project('06-20'),july=project('07-17')
  for(let i=0;i<2;i++)
    add('event-kw-multicultural-festival',iso(key(multi)+i),'victoria',victoria,'KW Multicultural Festival',720,i?1080:1200,
      'festival','https://www.kwmf.ca/',['food','performance','crafts'],
      {...city,parent:'event-kw-multicultural-festival.'+multi+'.victoria.parent',visits:25000,visitsLowerBound:true,peak:6250})
  for(let i=0;i<3;i++){
    const date=iso(key(july)+i)
    add('event-kitchener-ribfest',date,'victoria',victoria,'Ribfest',720,i===2?1140:1320,'festival',
      'https://www.todocanada.ca/city/kitchener/event/ribfest-craft-beer/',['food','music','beer'],
      {...city,parent:'event-kitchener-ribfest.'+july+'.victoria.parent'})
    add('event-uptown-jazz-festival',date,'regina','100 Regina Street South','Uptown Waterloo Jazz Festival',
      [930,600,720][i],i===2?990:1380,'festival','https://waterloojazzfest.com/festival-line-up-1',['concert','food'],
      {parent:'event-uptown-jazz-festival.'+july+'.regina.parent',status:'estimated',evidence:'First performance through 90 minutes after final billed start'})
  }
  const parade=relative('2026-10-12')
  add('event-oktoberfest-parade',parade,'weber-bridgeport','Frederick and Weber','Thanksgiving Day Parade',
    570,720,'procession','https://www.oktoberfest.ca/thanksgiving-day-parade/',['parade'],
    {...city,route:['Frederick','Weber','Bridgeport'],parent:'event-oktoberfest-season.'+project('09-25')+'.region.parent',
      observedPeak:null,visits:150000,peak:37500,links:['frederick-duke-edna','weber-scott-noecker'],
      inventory:{...profiles.procession[4],barrier:4}})
  add('event-kw-santa-claus-parade',project('11-21'),'weber-erb','Frederick and Weber','Santa Claus Parade',
    600,780,'procession','https://explorewaterloo.ca/2025/10/santa-claus-parades-waterloo-region/',['parade'],
    {...city,route:['Frederick','Weber','Erb'],links:['weber-frederick-erb'],inventory:{...profiles.procession[4],barrier:2}})
  for(const city of ['Waterloo','Kitchener']){
    const waterloo=city==='Waterloo'
    add('event-remembrance-day',year+'-11-11',city.toLowerCase()+'-cenotaph',waterloo?'Waterloo City Hall':'Frederick and Duke',
      'Remembrance Day',660,780,'meeting','https://www.kitchener.ca/news/posts/remembrance-day-ceremonies-and-city-facility-closures/',
      ['silence','wreaths'],{city,route:waterloo?[]:['Ontario','King','Frederick','Duke']})
    if(year===2026)add('event-municipal-election','2026-10-26',city.toLowerCase()+'-polls',city+' polling stations',
      'Municipal election',600,1200,'election',waterloo?'https://www.waterloo.ca/elections/':'https://www.kitchener.ca/elections/',
      ['voting'],{city,...indoor,admission:'registration'})
  }
  const lights=project('11-28')
  for(let d=key(year+'-01-01');d<=key(year+'-12-31');d++){
    const date=iso(d)
    if(date>year+'-01-02'&&date<lights)continue
    const season=date<lights?year-1:year
    add('event-wonders-of-winter',date,'waterloo-park','Waterloo Park','Wonders of Winter',1020,1350,'festival',
      'https://www.wondersofwinter.ca/',['lights'],{parent:'event-wonders-of-winter.'+season+'.waterloo-park.parent',
        status:season===2026?'confirmed':'estimated'})
  }
  const uw='https://uwaterloo.ca/',brief='design/wishlist/activities-and-quests.json'
  const estimate={status:'estimated',evidence:brief+' and linked organiser. Inferred session, entrance, staffing and duration.'}
  const registration={admission:'registration',cost:null,priceCADCents:null}
  for(const [host,sport,fixture,stamp,venue,opponent] of varsity){
    const original=stamp.slice(0,10),school=host.startsWith('laurier')?'laurier':'warriors'
    const start=Number(stamp.slice(11,13))*60+Number(stamp.slice(14,16))
    const date=relative(original),source='https://'+host+'/sports/'+sport+'/schedule/'
    const fixtureId=school+'-'+fixture
    if(sport==='football'&&(fixtureId==='warriors-9407'||fixtureId==='laurier-10589')){
      const game=rows.find(r=>r.series==='event-homecoming'&&r.date===date)!
      Object.assign(game,{fixtureId,source,status:original===date?'confirmed':'estimated',aliases:[opponent,school+'-'+sport]})
      continue
    }
    const site=venue.startsWith('Warrior Field')?'warrior-field':venue.includes('University Stadium')?'university-stadium':venue.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
    const time=start||720
    add(school+'-'+sport,date,site,venue,school+' '+sport+' vs '+opponent,time,time+180,'sports',source,['game'],
      {...ticket,...(/pool|court|arena|gym|club/i.test(venue)?indoor:{}),slot:fixtureId,fixtureId,
        ...(/Jack Couch/.test(venue)?city:{}),status:start&&date===original?'confirmed':'estimated',
        evidence:'Home fixture '+fixture+' dated '+stamp+'. Projected weekday outside edition, noon for TBA, inferred entrance and duration.'})
  }
  const span=(date:string,i:number)=>iso(key(date)+i)
  for(let i=0;i<5;i++){
    for(const [school,venue,site,date,times,source] of [
      ['UW','Physical Activities Complex','pac',project('06-16'),[600,870],uw+'important-dates/undergraduate/2025-2026/convocation-spring-2026'],
      ['Laurier','Lazaridis Hall','lazaridis',project('06-15'),i<3?[570,780,990]:[570,780],
        'https://wlu.ca/news/news-releases/2026/june/laurier-to-graduate-more-than-4%2C000-students-at-waterloo-and-brantford-spring-convocation-ceremonies.html']
    ] as const)for(const start of times)add('event-convocation',span(date,i),site,venue,school+' Spring Convocation',
      start,start+120,'sports',source,['procession','conferral'],{...ticket,...indoor,...estimate,slot:'ceremony-'+start})
  }
  const blues=project('08-06')
  for(let i=0;i<4;i++)add('event-kitchener-blues-festival',span(blues,i),i?'city-hall':'victoria',i?hall:victoria,
    i?'Blues Festival':'Clocktower fundraiser',i?720:1080,i===3?1200:1380,'festival','https://www.kitchenerbluesfestival.com/',
    i?['music','city-hall','12-bar-blues']:['music','clocktower'],{...city,...estimate,...(!i?ticket:{}),
      parent:'event-kitchener-blues-festival.'+blues+'.downtown.parent',visits:25000,peak:6250})
  add('event-pride',project('06-06'),'victoria',victoria,'tri-Pride Summerfest',720,1200,'festival',
    'https://tri-pride.ca/summerfest/',['music','community'],city)
  for(let i=0;i<14;i++)add('event-victoria-park-summer-series',span(project('06-03'),7*i),'roos-island',
    'Roos Island, Victoria Park','Roos Island Music Series',1140,1260,'meeting','https://www.kitchener.ca/parks-and-trails/parks/victoria-park',
    ['concert'],{...city,...estimate})
  const fest='event-oktoberfest-season.'+project('09-25')+'.region.parent',platz=span(parade,-3)
  for(let i=0;i<3;i++)add('event-oktoberfest-season',span(platz,i),'city-hall',hall,'Willkommen Platz',660,i===2?1140:1320,
    'festival','https://www.oktoberfest.ca/events/willkommen-platz-2026/',['music','food','trading'],
    {...city,parent:fest,route:['Queen','King','City Hall'],cues:i?[]:[{minute:720,key:'keg-tapping'}]})
  for(const i of [0,1,7,8])for(const [site,address,source] of [
    ['concordia','429 Ottawa Street South','https://concordiaclub.ca/oktoberfest/'],
    ['alpine','464 Maple Avenue','https://alpineclub.ca/event/oktoberfest-2026/']])
    add('event-oktoberfest-festhallen',span(platz,i),site,address,'Oktoberfest at '+site,1080,1500,'meeting',source,
      ['music','food','dancing'],{...city,...estimate,...ticket,...indoor,parent:fest,route:['Breslau boundary','Mannheim boundary']})
  const campus='University of Waterloo',slc='Student Life Centre'
  for(let i=0;i<7;i++)add('event-orientation-week',span(project('09-06'),i),'uw',campus,'Orientation',540,1080,'meeting',
    uw+'events/events/waterloo-orientation',['tours','welcome'],{...estimate,...registration})
  for(const [i,start,end] of [[0,1260,1440],[1,0,1440],[2,0,540]])
    add('event-hack-the-north',span(project('09-18'),i),'e7','Engineering 7','Hack the North',start,end,'meeting',
      'https://hackthenorth.com/',['hackathon','mentors'],{...estimate,...registration,...indoor,peak:1000,
        parent:'event-hack-the-north.'+project('09-18')+'.e7.parent'})
  for(const md of ['01-22','05-21','09-24'])for(const i of [0,1])
    add('event-clubs-day',span(project(md),i),'slc',slc,'Clubs Fair',660,960,'market','https://wusa.ca/',
      ['registration'],{...estimate,...indoor,inventory:{stall:200,waste:2}})
  for(const md of ['01-16','05-15','09-18'])add('event-warrior-weekend',project(md),'slc',slc,'Warrior Weekend',
    1200,1440,'meeting','https://wusa.ca/',['games','crafts'],{...estimate,...indoor})
  add('event-open-house',project('05-23'),'uw',campus,'Spring Open House',600,960,'meeting',uw+'future-students/tours-events',['tour'],estimate)
  add('event-winter-carnival',project('02-07'),'uw',campus,'Winter Carnival',720,1020,'festival',uw+'events/',
    ['registration','snow-sculpture','broomball','sled-race'],estimate)
  add('event-earth-day-cleanup',project('04-18'),'waterloo-park','Waterloo Park','Earth Day cleanup',540,660,
    'meeting',w,['cleanup'],{...estimate,...registration})
  for(const md of ['05-10','09-20'])add('event-charity-runs',project(md),'waterloo-park','Waterloo Park','Charity run',
    540,720,'sports','https://www.runwaterloo.com/',['5km','10km'],{...estimate,...registration})
  for(const md of ['12-05','12-12'])add('event-santa-and-holiday-markets',project(md),'square',square,'Holiday market',
    720,960,'market',w,['trading'],estimate)
  weekly('06-01','08-31',1,date=>add('event-car-cruise-nights',date,'cruise-lot','Kitchener plaza lot','Cruise night',
    1080,1260,'meeting',k,['display'],{...city,...estimate}))
  for(let i=1;i<=12;i++){
    const month=String(i).padStart(2,'0')
    const first=key(year+'-'+month+'-01')
    const day=(n:number)=>iso(first+(n+7-(first+4)%7)%7)
    add('event-observatory-open-house',day(3),'observatory','Gustav Bakos Observatory','Public observing',1200,1320,
      'meeting',uw+'astrophysics-centre/gustav-bakos-observatory',['viewing'],{...estimate,cancellation:'rain or storm or operator'})
    if(i!==7&&i!==8)add('event-perimeter-public-lecture',span(day(3),7),'perimeter','31 Caroline Street North',
      'Public lecture',1140,1260,'meeting','https://perimeterinstitute.ca/public-lectures',['talk','questions'],
      {...estimate,...indoor,admission:'ticket'})
    for(const town of ['Kitchener','Waterloo'])add('event-council-meeting',span(day(1),7),town==='Kitchener'?'city-hall':'waterloo-hall',
      town==='Kitchener'?hall:'100 Regina Street South',town+' council',1140,1260,'meeting',
      town==='Kitchener'?'https://www.kitchener.ca/':'https://www.waterloo.ca/',['delegations','vote'],{...estimate,...indoor,city:town})
  }
  if(year===2026){
    for(const date of ['2026-02-03','2026-02-04','2026-02-05'])add('event-student-elections',date,'wusa',slc,
      'WUSA voting',540,1020,'meeting','https://wusa.ca/october-board-meeting-recap/',['voting'],{...estimate,...indoor,...registration})
    add('event-cultural-festivals','2026-02-28','eastside','Eastside Branch, Program Room','Celebrate Lunar New Year',
      840,960,'meeting','https://wpl.libnet.info/event/15874847',['crafts'],indoor)
    add('event-big-game-watch-parties','2026-06-22','alpine','464 Maple Avenue','Austria vs Argentina viewing',
      780,900,'meeting','https://happeningnext.com/event/live-world-cup-viewing-austria-v-argentina-eid3a0drp4e31',
      ['watch-party'],{...estimate,...city,...indoor})
    for(const [day,time,name] of [[18,1200,'Burton Cummings and His Band'],[19,900,'Bublé Christmas'],[19,1170,'Yuletide Pops']] as const)
      add('centre-in-the-square','2026-12-'+day,'centre-square','101 Queen Street North',name,time,time+120,'meeting',
        'https://centreinthesquare.com/visit-us/',['performance'],{...ticket,...city,...indoor,slot:'show-'+time})
  }
  return rows
}
