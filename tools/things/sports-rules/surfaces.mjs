// From source: node tools/things/sports-rules/surfaces.mjs   writes src/things/sports-rules/grounds.ts from the map's own plans.
// Pitches come from public/assets/campus.json, and from the plan files where the game draws them more closely. Rooms use the
// frames of their buildings, which the browser check compares with the rooms themselves.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {local} from '../../../src/geo.ts'
import {warrior} from '../../../src/grounds.ts'
import {basketball,diamonds,eastCourt,soccer,tennisCourts,turf} from '../../../src/park-plan.ts'
import {graniteCenter,indoorCourts,rinkSheet} from '../../../src/park-club-plan.ts'
import {sandCourts} from '../../../src/west-volleyball-plan.ts'
import {lanes} from '../../../src/west-lawn-plan.ts'
import {cricketYaw,wicket} from '../../../src/park-cricket-plan.ts'

const half=Math.PI/2,uw='University of Waterloo',city='City of Waterloo',laurier='Wilfrid Laurier University',board='Waterloo Region District School Board',
  near='Neighbourhood association',luther='Luther Village on the Park',beechwood='Beechwood II Homes Association'
/** Floor heights of the outdoor grounds, read from the running game by the check `26-heights`. */
const heights=JSON.parse(fs.readFileSync(new URL('./heights.json',import.meta.url)))
/** What people can play on each kind of pitch, and what stands or is drawn on it. */
const kinds={
  soccer:[['soccer','ultimate','football'],'goals'],canadian_football:[['football','soccer','rugby','lacrosse','field-hockey','ultimate'],'posts'],
  rugby_union:[['rugby','soccer','ultimate'],'posts'],baseball:[['baseball','softball','slo-pitch'],'bases'],basketball:[['basketball'],'hoops'],
  tennis:[['tennis'],'net'],beachvolleyball:[['beach-volleyball'],'net'],running:[['running'],'lanes'],athletics:[['athletics'],'pit'],
  cricket:[['cricket'],'wickets'],bocce:[['bocce','lawn-bowling'],'lines'],shuffleboard:[['shuffleboard'],'lines'],skateboard:[['skateboarding'],'ramps']}
/** Pitches the map leaves unnamed. The map names no owner either: it is the school or college they lie at, and else chosen. */
const names={'1085,-982':['Waterloo Collegiate track',board],'-1194,395':['Beechwood II tennis court 1',beechwood],'-1180,400':['Beechwood II tennis court 2',beechwood],
  '1417,-74':['MacGregor school diamond',board],'-963,974':['Centennial school diamond 1',board],'-873,927':['Centennial school diamond 2',board],
  '-899,915':['Centennial school jumping pit 1',board],'-901,911':['Centennial school jumping pit 2',board],'-935,927':['Centennial school jumping pit 3',board],
  '-933,931':['Centennial school jumping pit 4',board],'-901,984':['Centennial school soccer field',board],'-851,1000':['Centennial school basketball court 1',board],
  '-881,1031':['Centennial school basketball court 2',board],'-1000,929':['Centennial tennis court 1',city],'-1015,936':['Centennial tennis court 2',city],
  '-219,1135':['Keatsway school diamond',board],'-383,1123':['Keatsway school basketball court',board],'-833,31':['Village basketball court',uw],
  '-674,-181':['Student Village 1 basketball court',uw],'-427,-96':['Village Green',uw],'-270,241':['Colleges basketball and pickleball court',uw],
  '-756,-1004':['Ira G. Needles Park sand court',uw],'-1370,138':['Western tennis courts',near],'-1415,236':['Western basketball court',near],
  '-552,343':['Beechwood tennis courts',near],'-882,533':['Southern tennis court 1',near],'-867,534':['Southern tennis court 2',near],
  '747,-833':['Northdale basketball court',city],'446,-397':['University Avenue basketball court',city],
  '995,-942':['Waterloo Collegiate tennis court 1',board],'984,-935':['Waterloo Collegiate tennis court 2',board],
  '972,-928':['Waterloo Collegiate tennis court 3',board],'961,-922':['Waterloo Collegiate tennis court 4',board],'1328,-460':['Alumni Field',laurier],
  '-625,-479':['Warrior Field',uw],'-706,-654':['Playing Field 7',uw],'-857,-352':['Playing Field 1',uw],'-874,-520':['Playing Field 4',uw],'-825,-542':['Playing Field 3',uw],
  '-770,-426':['Playing Field 2',uw],'704,513':['W Skatepark',city]}
/** What the map lists as a pitch and nobody plays a match on, or what another row already has. */
const skipped=[[/batting_cage/,'practice nets, no match is played there'],[/^basketball -5(20|13),/,'the courts inside the Columbia Icefield, which its rooms give'],
  [/^recreation (?!East half court)/,'a playground, shelter or table']]
const slug=t=>t.toLowerCase().replace(/ii/g,'2').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const middle=p=>[0,1].map(i=>p.reduce((n,q)=>n+q[i],0)/p.length)
/** The smallest rectangle round a ring, longest side first. */
export function box(ring){
  let best
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),at=ring.map(([x,z])=>local(0,0,-yaw,x,z))
    const [u0,u1,v0,v1]=[Math.min(...at.map(p=>p[0])),Math.max(...at.map(p=>p[0])),Math.min(...at.map(p=>p[1])),Math.max(...at.map(p=>p[1]))],l=u1-u0,w=v1-v0
    if(best&&best.length*best.width<=l*w+1e-6)continue
    const [x,z]=local(0,0,yaw,(u0+u1)/2,(v0+v1)/2)
    best=l>=w?{x,z,yaw,length:l,width:w}:{x,z,yaw:yaw+half,length:w,width:l}
  }
  return best
}
const turn=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<=-Math.PI?a+2*Math.PI:a}
export function surfaces(areas){
  const rows=[],used=[]
  const add=(id,name,owner,sports,fittings,place,room=null)=>{
    if(rows.some(r=>r.id===id))throw Error('Twice '+id)
    const n=(v,k=1000)=>Math.round(v*k)/k,y=room?room.y:heights[id]
    if(!Number.isFinite(y))throw Error('No height for '+id)
    rows.push({id,name,owner,sports,fittings,...(room?{room:[room.ref,room.level]}:{}),place:{world:'waterloo',x:n(place.x),y:n(y),z:n(place.z),yaw:n(turn(place.yaw),10000),length:n(place.length),width:n(place.width)}})
  }
  /** Rows that the plan files give, each with the pitch of the map it stands for. */
  const plan=(id,name,owner,kind,place,extra)=>{add(id,name,owner,...kinds[kind],place);if(!extra)used.push([place.x,place.z])}
  for(const [i,c] of soccer.entries())plan('park-soccer-'+(i+1),['Waterloo Park east field','Waterloo Park west field 1','Waterloo Park west field 2'][i],city,'soccer',c)
  for(const [i,d] of diamonds.entries()){
    // The home plate is in the middle of one end, and the outfield fence is at the other.
    const far=d.line.map(([x,z])=>local(0,0,-d.direction,x-d.home[0],z-d.home[1])),length=Math.max(...far.map(p=>p[0])),width=2*Math.max(...far.map(p=>Math.abs(p[1])))
    const [x,z]=local(...d.home,d.direction,length/2,0)
    add('park-diamond-'+(i+1),'Waterloo Park diamond '+(i+1),city,...kinds.baseball,{x,z,yaw:d.direction,length,width})
    used.push(middle(areas.find(a=>a.name==='Baseball Diamond '+(i+1)).p))
  }
  for(const [i,c] of tennisCourts.entries())plan('park-tennis-'+(i+1),'Waterloo Park tennis court '+(i+1),city,'tennis',{x:c.x,z:c.z,yaw:c.yaw+half,length:c.width,width:c.length},true)
  used.push(middle(areas.find(a=>a.name==='Tennis courts').p))
  plan('park-basketball','Waterloo Park basketball court',city,'basketball',basketball)
  plan('park-half-court','Waterloo Park east half court',city,'basketball',eastCourt)
  const [wx,wz]=wicket(0,0),oval=box(areas.find(a=>a.sport==='cricket').p)
  add('park-cricket','Waterloo Park cricket ground',city,...kinds.cricket,{x:wx,z:wz,yaw:cricketYaw+half,length:oval.length,width:oval.width});used.push(middle(areas.find(a=>a.sport==='cricket').p))
  add('university-stadium','Knight-Newbrough Field, University Stadium',laurier,...kinds.canadian_football,{x:turf.x,z:turf.z,yaw:turf.yaw,length:100.584,width:59.436})
  used.push(middle(areas.find(a=>a.name==='Knight-Newbrough Field').p))
  add('warrior-field','Warrior Field',uw,...kinds.canadian_football,{x:warrior.x,z:warrior.z,yaw:warrior.angle,length:100.584,width:59.436});used.push(middle(areas.find(a=>a.name==='Warrior Field').p))
  for(const [i,c] of sandCourts.entries())plan('campus-sand-'+(i+1),['St. Jerome’s sand court','Conrad Grebel sand court','Columbia sand court 1','Columbia sand court 2','Columbia sand court 3'][i],uw,'beachvolleyball',
    {x:c.centre[0],z:c.centre[1],yaw:c.yaw+half,length:16,width:8})
  for(const l of lanes)plan('luther-'+l.kind+'-'+l.id,'Luther Village '+(l.kind==='bocce'?'bocce lane ':'shuffleboard court ')+l.id,luther,l.kind==='bocce'?'bocce':'shuffleboard',
    {x:l.x,z:l.z,yaw:l.a+half,length:l.d,width:l.w})
  const left=[]
  for(const a of areas)if(a.type==='pitch'&&a.sport){
    const [x,z]=middle(a.p),key=Math.round(x)+','+Math.round(z),skip=skipped.find(([re])=>re.test(a.sport+' '+(a.name??key)))
    if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<8))continue
    if(skip){left.push({pitch:a.sport+' '+(a.name??key),why:skip[1]});continue}
    const [name,owner]=names[key]??[];if(!name)throw Error('Nobody has named '+a.sport+' at '+key)
    const all=a.sport.split(';').map(s=>kinds[s]??[[s],'net'])
    add(slug(name),name,owner,[...new Set(all.flatMap(k=>k[0]))],all[0][1],box(a.p))
  }
  // Rooms: the frame of the building, then each floor's own drawing.
  const frame=(ref,level,y,x,z,yaw)=>({ref,level,y,put:(u,v,a,length,width)=>{const [px,pz]=local(x,z,yaw,u,v);return {x:px,z:pz,yaw:yaw+a,length,width}}})
  const inside=(f,id,name,owner,sports,fittings,...at)=>add(id,name,owner,sports,fittings,f.put(...at),f)
  const gym=['basketball','volleyball','badminton','dodgeball','pickleball','roundnet']
  const pac=frame('PAC',1,1.485,-329.126,-266.221,1.2796),up=frame('PAC',2,5.009,-329.126,-266.221,1.2796)
  inside(pac,'pac-main','Carl Totzke Court, PAC Main Gym',uw,gym,'hoops',-17.663,-5.132,0,28.108,15.075)
  inside(pac,'pac-small','PAC Small Gym',uw,gym,'hoops',-47.291,-2.642,half,28.108,15.075)
  for(let i=0;i<4;i++)inside(pac,'pac-badminton-'+(i+1),'PAC Small Gym badminton court '+(i+1),uw,['badminton','pickleball'],'net',-47.462,-13.713+7.303*i,0,13.4,6.1)
  let start=-36.766
  for(const [i,w] of [6.4,6.4,5.64,5.64].entries()){inside(pac,'pac-squash-'+(i+1),'PAC squash court '+(i+1),uw,['squash'],'walls',start+w/2+.161,35.166,half,9.75,w);start+=w+.337}
  inside(pac,'pac-pool','PAC swimming pool',uw,['swimming','water-polo'],'lanes',39.116,-1.531,0,22.86,13.713)
  inside(up,'pac-esports','PAC Esports Gaming Lounge',uw,['esports'],'stations',14.44,-10.164,0,12.164,10.141)
  const cif=frame('CIF',1,17.005,-524.991,-602.852,.45457)
  inside({...cif,y:16.98},'icefield','Columbia Icefield arena',uw,['hockey','ball-hockey','broomball','skating'],'goals',-25.606,-38.148,0,61.126,25.974)
  for(const [i,[x,z,a]] of [[-3.84,20.16,0],[-3.84,38.81,0],[37.318,25.389,half]].entries())inside(cif,'cif-gym-'+(i+1),'Columbia Icefield gym '+(i+1),uw,gym,'hoops',x,z,a,28.108,15.075)
  inside(frame('FH',1,heights.FH,-641.09,-560.155,.45457),'field-house','Field House turf',uw,['soccer','ultimate','football','lacrosse','roundnet'],'goals',-3.73,-2.555,0,100.584,54)
  const wmrc=frame('WMRC',1,-3.297,642.195,608.02,.53294)
  inside({...wmrc,y:-3.322},'wmrc-arena','Sun Life Financial Arena, WMRC',city,['hockey','ball-hockey','broomball','skating'],'goals',79.679,136.904,-half,60.39,30.108)
  inside(wmrc,'wmrc-gym','WMRC activity court',city,gym,'hoops',134.006,122.25,half,28.04,15.04)
  for(let i=0;i<3;i++)inside(wmrc,'wmrc-badminton-'+(i+1),'WMRC badminton and pickleball court '+(i+1),city,['badminton','pickleball'],'net',134.006,122.25+9.446*(i-1),0,13.4,6.1)
  inside(wmrc,'wmrc-pool','WMRC lap pool',city,['swimming','water-polo'],'lanes',68.827,52.24,0,20.202,21.324)
  for(const [i,u] of indoorCourts.entries())inside(frame('193325266',1,3.865,868.11,30.035,-1.10249),'tennis-club-'+(i+1),'Waterloo Tennis Club court '+(i+1),'Waterloo Tennis Club',['tennis'],'net',u,0,half,23.77,10.97)
  for(const [i,z] of rinkSheet.entries())inside(frame('151955106',1,2.385,780.694,-12.333,.68884),'granite-'+(i+1),'K-W Granite Club sheet '+(i+1),'K-W Granite Club',['curling'],'houses',graniteCenter,z,0,45.72,4.75)
  inside(frame('147781148',1,4.117,935.806,-98.84,.4665),'stadium-gym','University Stadium gym',laurier,gym,'hoops',0,0,0,28.04,15.04)
  inside(frame('RSH',1,heights.RSH,-320,72,-.1406),'st-jeromes-gym','St. Jerome’s residence gym',uw,['basketball','volleyball','badminton','table-tennis'],'hoops',-21.67,40.549,0,21,13.4)
  for(const [id,name,owner,ref,level,x,z,yaw,u,v,a] of [['e7-table-tennis','Engineering 7 table tennis',uw,'PSE',2,...heights.PSE.slice(1),-38.798,28.605,half],
    ['mkv-table-tennis','Mackenzie King Village table tennis',uw,'MKV',1,-843,-127,.1,19.752,-1.768,0],['rev-table-tennis','Ron Eydt Village table tennis',uw,'REV',1,-992,-34,.716,3.864,26.752,0],
    ['pavilion-table-tennis','Community Pavilion table tennis',city,'WPAV',1,642.195,608.02,.53294,17.643,77.928,0]])
    inside(frame(ref,level,ref==='PSE'?heights.PSE[0]:{MKV:5.188,REV:2.884,WPAV:-3.938}[ref],x,z,yaw),id,name,owner,['table-tennis'],'table',u,v,a,2.74,1.525)
  return {rows,left}
}
export function print({rows,left}){
  return `// Generated by tools/things/sports-rules/surfaces.mjs from public/assets/campus.json and the plan files.
import type {Surface} from './surfaces.ts'
/** Every ground, court, rink, pool and table of the map where a match can be played. */
export const grounds:readonly Surface[]=[
${rows.map(r=>'  '+JSON.stringify(r)).join(',\n')}
]
/** Pitches of the map that have no row of their own, and why. */
export const leftOut:readonly Readonly<{pitch:string,why:string}>[]=[
${left.map(r=>'  '+JSON.stringify(r)).join(',\n')}
]
`
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const all=surfaces(JSON.parse(fs.readFileSync('public/assets/campus.json','utf8')).areas)
  fs.writeFileSync('src/things/sports-rules/grounds.ts',print(all))
  console.log(all.rows.length+' surfaces, '+all.left.length+' left out')
}
