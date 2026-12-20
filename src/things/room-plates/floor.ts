import {local,inRing,type Pt} from '../../geo.ts'
import type {Face} from './campus.ts'
import type {Room} from '../../room.ts'
import type {BuildingRooms} from '../campus-room-registry/model.ts'
import {parent,openings,identified,type Opening} from './inventory.ts'
import {bearing,overlaps,type Site} from './support.ts'

export type Family='plan'|'directory'|'department'|'washroom'|'stair'|'paper'|'room'|'lift'|'exit'
export type Mark={key:string,kind:Family,text:string,anchor:Pt,site:Site,door?:string,room?:string,
  evidence?:string[],accessible?:boolean|null,landing?:string,face?:Face}
const half=Math.PI/2
export function site(x:number,z:number,a:number,width=.24,height=.122,clamp=0):Site{
  return {x,z,a,width,height,clamp}
}
function panel(x:number,z:number,a:number){return site(x,z,a,.9,.72)}
function fit(r:Room,group:Opening[],prior:Mark[]){
  const valid=(s:Site)=>!prior.some(p=>overlaps(s,p.site))&&bearing(r,s)
  for(const step of ['wall','clamp'])for(const side of [1,-1])for(const o of group){
    const a=o.yaw+(inRing(...local(o.x,o.z,o.yaw,0,.2),o.ring)?Math.PI:0)
    if(step==='wall'){
      if(o.glazed)continue
      for(let gap=150;gap<=600;gap+=10){
        const s=site(...local(o.x,o.z,a,side*(o.clear+.0315+.12+gap/1000),.0645),a)
        if(valid(s))return s
      }
    }else{
      const s=site(...local(o.x,o.z,a,side*(o.clear+.095),.0905),a,.24,.122,-side*.095)
      if(valid(s))return s
    }
  }
}
function surveyed(r:Room,h:BuildingRooms,marks:Mark[],gaps:string[]){
  // The builder encounters the same OSM mark on adjoining or curved edges.
  // Group only coincident gaps for the same destination and approach.
  const groups:Opening[][]=[]
  for(const o of openings.get(r)??[]){
    if(!identified(o))continue
    const group=groups.find(([q])=>q.ref===o.ref&&q.name===o.name&&Math.hypot(q.x-o.x,q.z-o.z)<.02)
    if(group)group.push(o)
    else groups.push([o])
  }
  // Match the paired openings in sheet 037 to the built jambs in the
  // two stack wings. These sheet-only records have no verified door ID.
  const stacks=[
    [-.206,17.226,'1925'],[-.206,18.894,'1926'],[-.202,20.853,'1927'],
    [47.304,-21.219,'1920'],[48.955,-21.208,'1921'],
    [.648,30.454,'1809'],[43.942,30.571,'1810']
  ] as const
  for(const [x,z,ref] of stacks){
    const group=(openings.get(r)??[]).filter(o=>!o.name&&!o.ref&&Math.hypot(o.x-x,o.z-z)<.005)
    if(!group.length)throw Error('Lost stacks opening '+ref)
    groups.push(group.map(o=>({...o,ref})))
  }
  const rows=h.floor(1)
  for(const group of groups){
    const o=group[0],anchor:Pt=[o.x,o.z],key=(o.ref??o.name)+'@'+anchor.map(x=>x.toFixed(2)).join(',')
    const matches=rows.filter(v=>v.parent===parent&&!v.retired&&(o.ref?v.number===o.ref:!!o.name&&v.names.includes(o.name)))
    const row=matches[0]
    const doors=row?.doors.filter(d=>d.level===1&&Math.hypot(...offset(r.toRoom([d.east,d.south]),anchor))<.1&&
      (!d.verified||h.byDoor(d.id).some(q=>q.id===row.id)))??[]
    // The owner has no entrance for the two builder-created default gaps.
    // Silent study is an unnumbered function, not a unique registry ID.
    const shaft=o.ref==='1809'||o.ref==='1810'
    const inferred=stacks.some(([, ,id])=>id===o.ref)||['1301B','1336'].includes(o.ref??'')
    if(!shaft&&o.name!=='Silent Study'&&(matches.length!==1||doors.length!==1&&!inferred))
      throw Error('Unmatched floor opening '+key)
    const returns:Record<string,Site>={
      '1926@-0.21,18.89':site(-.539025,19.464858,-3.140967),
      '1927@-0.20,20.85':site(-.528847,21.437064,-3.140967),
      '1301@20.71,-60.59':site(21.729625,-61.288721,-1.576897),
      'Study Room N@-0.18,28.38':site(-.40667,29.016982,3.141037),
      '1558@-0.29,-9.41':site(-.524026,-8.764225,3.13819),
      '1554@-0.30,-12.37':site(-.460057,-11.786645,3.14121),
      '1312@23.16,-82.34':site(23.724079,-81.894099,.000625)
    }
    const support=fit(r,group,marks)??returns[key]
    if(!support){gaps.push(key);continue}
    marks.push({key,anchor,kind:shaft?'stair':row?.type==='washroom'?'washroom':'room',text:row?.number??o.ref??o.name!,
      room:row?.id,door:doors[0]?.id,site:support,accessible:doors[0]?.accessible,evidence:row?.evidence})
  }
}
const offset=(p:Pt,q:Pt):Pt=>[p[0]-q[0],p[1]-q[1]]

// Sheet 037. Follow the built flights, not every stair polygon on the
// drawing. The two short stage flights in each auditorium share one exit.
export function floorSurvey(r:Room,h:BuildingRooms){
  const marks:Mark[]=[],gaps:string[]=[]
  function add(key:string,kind:Family,text:string,anchor:Pt,site:Site,landing?:string){
    if(!bearing(r,site))gaps.push('unsupported '+key)
    for(const other of marks)if(overlaps(site,other.site))gaps.push('overlap '+key+' / '+other.key)
    marks.push({key,kind,text,anchor,site,landing})
  }
  for(const [name,ref,side] of [['Concourse','1818',1],['Library','1819',-1]] as const){
    const bank=r.elevators.filter(e=>e.name===name&&e.stops.includes(r.level))
    if(bank.length!==1)throw Error('Missing bank '+ref)
    const {x,z,angle}=bank[0],p=r.toRoom([x,z]),a=angle-r.yaw
    add('plan-'+ref,'plan',name+' lift',p,panel(...local(...p,a,side*1.36,-2.53),a+side*half),ref)
    add('lift-'+ref,'lift',ref,p,site(...local(...p,a,-1.12,-1.415),a))
  }
  const landings:[string,Pt,Site][]=[
    ['1805',[7.788,-28.179],{...panel(6.55,-27.3205,0),rail:.15}],
    ['1806',[35.969,-28.113],panel(35.25,-29.1538,-.0001)],
    ['1841A',[2.684,-51.545],panel(.017,-53.62,half)],
    ['1841B',[2.684,-76.838],panel(-.864,-77.32,half)],
    ['1842A',[41.144,-51.545],panel(43.701,-53.62,-half)],
    ['1842B',[41.144,-76.838],panel(42.877242,-78.59992,-1.568368)],
  ]
  for(const [ref,p,s] of landings){
    const matches=r.stairs.filter(f=>Math.hypot(...offset(r.toRoom(f.lower===1?f.bottom:f.top),p))<1.54)
    if(matches.length!==1)throw Error('Landing changed '+ref)
    add('plan-'+ref,'plan','Stair '+ref,p,s,ref)
    const yaw=s.a
    const delta=ref.endsWith('A')?(ref==='1841A'?.7:-.7):ref==='1842B'?.75:-.68
    const plate=ref==='1805'?{...site(7.18,-27.3205,0),rail:-.48}:site(...local(s.x,s.z,yaw,delta,0),yaw)
    add('stair-'+ref,'stair',ref,p,plate,ref)
  }
  for(const [id,p,s] of [
    ['east',[43.057,-40.289],panel(41.91,-36.905,Math.PI)],
    ['west',[.723,-40.289],panel(1.94,-36.905,Math.PI)],
    ['north',[4.268,-87.399],panel(.649472,-86.873446,1.574955)]
  ] as const){
    const door=r.entrances.find(pt=>Math.hypot(pt[0]-p[0],pt[1]-p[1])<.01)
    if(!door)throw Error('Missing lobby '+id)
    add('directory-'+id,'directory',id,door,s)
    add('exit-'+id,'exit','Exit',door,site(...local(s.x,s.z,s.a,id==='west'?1:id==='north'?-.8:-1,0),s.a))
  }
  // The main library has two separate double-leaf frames. The western
  // one has glass on both sides and takes a shoe on its stationary post.
  add('library-west','room','Library',[24.075,-36.815],site(22.868,-37.0055,Math.PI,.24,.122,-.095))
  add('library-east','room','Library',[29.311,-36.815],site(30.751,-36.905,Math.PI))
  surveyed(r,h,marks,gaps)
  return {marks,gaps}
}
