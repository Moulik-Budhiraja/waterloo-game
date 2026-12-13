import {firstTower,villageTowers} from '../src/west-towers.ts'
import {vWorld,villageHouses,villageLinks} from '../src/west-plan.ts'
import {along,clamp,distSq,local,segments,winding} from '../src/geo.ts'

const point=(u,v)=>vWorld(u,v).map(q=>+q.toFixed(2))
const round=x=>+x.toFixed(2)
const ordered=p=>winding(p)>0?p.reverse():p

// These OSM compound outlines contain the individual house outlines plus
// the corridors joining them. Split on the same jambs that the smaller
// features use, keeping the survey vertices on the exposed brick faces.
// Elevations are in the game datum (DSM and DTM minus 330 metres).
function separate(blocks){
  const byId=new Map(blocks.map(b=>[b.id,b]))
  if(byId.has(2146361000))return
  function cut(id,count){
    const b=byId.get(id),p=ordered(b.p)
    if(p.length!==count)throw Error('Check Village 1 house corners at '+id)
    const span=(a,z)=>a>z?[...p.slice(a),...p.slice(0,z+1)]:p.slice(a,z+1)
    function room(newId,name,ring,base,top){
      const q={...b,id:newId,name,base,h:round(top-base),p:ordered(ring),levels:3,
        city:{...b.city,front:undefined}}
      if(newId===id)Object.assign(b,q)
      else blocks.push(q)
    }
    return {p,span,room}
  }
  function link(index,p,base,bottom,top){
    blocks.push({id:2146361000+index,p:ordered(p),base,h:round(top-base),
      kind:'yes',lifted:round(bottom-base),levels:2,roof:'flat',
      city:{style:'link',wall:0x956046,roof:0x78756e}})
  }
  if(byId.has(141712447)){
    const {p,span,room}=cut(141712447,90)
    const a=point(-19.17,52.416),b=point(-21.832,60.195)
    const c=point(-36.079,65.568),d=point(-36.162,69.782),e=point(-45.21,69.037)
    // There is a low, open path between the east pair of South houses.
    // The plan outline extends the entire southern wall out to that link.
    // Follow the 10 cm roof line and the fall-off in the 1 m surface grid.
    const j=point(-21.947,52.414),k=point(-19.283,60.202)
    room(141712447,'South 1',[point(-6.657,52.417),...span(49,62),point(-25.322,52.397)],8.581,16.714)
    room(293225024,'South 2',[...span(36,44),point(-15.354,60.28),k,b,point(-21.921,63.774),point(-36.069,63.326),c,d],7.343,16.103)
    room(293225025,'South 3',[...span(24,33),e,...span(68,71)],5.513,14.945)
    room(293225026,'South 4',span(72,23),4.84,13.732)
    link(0,[a,j,b,k],8.04,11.286,16.723)
    link(1,[c,d,...span(34,35).reverse(),p[33],e,p[67],p[66]],7.32,10.691,16.009)
    link(2,[p[71],p[72],p[23],p[24]],5.23,8.763,14.975)
  }
  if(byId.has(141712436)){
    const {p,span,room}=cut(141712436,87)
    const a=point(-73.012,30.866)
    room(141712436,'South 5',[...span(68,22),a],7.341,15.511)
    room(293225028,'South 6',span(23,67),8.625,16.756)
    link(3,[p[67],p[68],a,p[23]],8.31,11.453,16.702)
  }
  if(byId.has(141712451)){
    const {p,span,room}=cut(141712451,54)
    const a=point(-84.7,-74.566),b=point(-78.558,-76.804)
    const c=point(-55.244,-79.185),d=point(-55.218,-81.899),e=point(-48.747,-81.886)
    const f=point(-36.299,-71.686),g=point(-33.426,-65.739)
    room(141712451,'West 3',[...span(46,5),a],9.889,19.181)
    room(293219226,'West 4',[...span(6,11),c,d,...span(38,45),b],10.533,19.237)
    room(293219227,'West 5',[...span(12,14),f,...span(27,37),e],11.257,20.407)
    room(293219228,'West 6',[...span(15,25),g],11.033,19.194)
    link(4,[p[46],a,p[6],b],10.18,13.461,19.299)
    link(5,[d,c,p[12],e],11.2,14.434,20.338)
    link(6,[f,p[15],g,p[27]],11.56,14.651,20.33)
  }
  if(byId.has(141718267)){
    const {span,room}=cut(141718267,15)
    const a=point(77.969,34.971),b=point(80.172,34.961)
    room(141718267,'East 5',[point(82.16,47.224),point(82.01,34.954),point(65.292,35.055),...span(9,13),point(82.17,50.581)],7.99,16.14)
    link(8,[point(77.798,23.064),a,b,point(80.154,23.298)],8.23,11.44,16.553)
    const east=byId.get(182922408)
    if(east){east.p[1]=point(82.12,47.223);east.p[2]=point(82.129,50.565)}
  }
  if(byId.has(141712434)){
    const {p,span,room}=cut(141712434,58)
    const a=point(-69.671,-26.92)
    room(141712434,'West 2',[...span(19,8),a],8.58,16.74)
    link(7,[a,p[8],...span(9,18)],9.3,12.441,17.977)
  }
}

const joinery=[
  // id, underside above the local base, top elevation. Low service wing
  // north of Central and the south stair have solid ground floors.
  [182922402,2.991,20.418],[182922403,2.803,19.085],[182922405,3.289,21.733],
  [182922406,0,12.687],[182922408,3.417,16.669],[182922409,2.916,20.966],
  [182922416,3.245,16.217],[182922419,2.976,16.064],[182922420,2.847,16.942],
  [294030019,2.67,12.739],[294030020,0,12.393],[294030021,3.598,18.993],
  [294269724,3.617,19.193],[294269725,4.1,19.224],[350394203,2.991,14.255]
]
// Entrance aprons terminate at the outer edge of the local asphalt or
// paver work. Retain mapped entrances where the original way supplies one.
const thresholds=[
  ['East 5',82.12,43.73,85.092,43.778],
  ['West 2',-72.64,-30.78,-65.177,-34.964],
  ['West 3',-87.602,-63.41,-80.523,-63.213],
  ['West 4',-59.724,-75.678,-55.388,-75.631],
  ['West 5',-48.745,-76.922,-54.52,-76.676],
  ['West 6',-29.334,-45.486,-34.998,-44.539],
  ['South 1',-32.246,46.532,-34.187,46.25],
  ['South 2',-23.447,63.815,-24.813,56.138],
  ['South 3',-60.547,67.105,-61.093,55.193],
  ['South 4',-77.433,56.427,-77.498,54.475],
  ['South 5',-72.93,27.416,-66.685,27.316],
  ['South 6',-63.391,23.281,-66.765,23.174]
]

export function houseMap(blocks,streets){
  separate(blocks)
  if(!blocks.some(b=>b.id===firstTower)){
    const byId=new Map(blocks.map(b=>[b.id,b]))
    const outline=(x,z,u,v)=>[point(x,z),point(x,v),point(u,v),point(u,z)]
    // Split the walking bridge between North 6 and the terrace. Its
    // previous survey footprint also filled the open air over the stairs.
    const n6=byId.get(294269724)
    if(n6){
      n6.p=outline(43.973,-33.959,48.304,-31.607)
      blocks.push({id:2146361009,kind:'yes',p:outline(39.044,-30.528,40.925,-28.34),
        base:9.729,h:2.947,levels:1,city:{style:'link',wall:0x92644e,roof:0x67675e}})
    }
    const dock=byId.get(182922406)
    if(dock)dock.p=outline(5.883,-50.021,9.806,-32.152)
    const south=byId.get(294030020)
    if(south)south.p=outline(-42.218,19.379,-38.575,24.735)
    for(const [i,[x,z,u,v,base,top]] of villageTowers.entries()){
      blocks.push({id:firstTower+i,kind:'yes',p:outline(x,z,u,v),base,h:round(top-base),
        levels:4,roof:'flat',city:{style:'link',wall:0x936856,roof:0x77736f}})
    }
  }
  const sills={
    'West 3':10.846,'West 4':10.899,'West 5':11.851,'West 6':10.989,
    'North 1':11.536,'North 3':13.424,'North 4':12.811,'North 6':10.978,
    'East 2':8.353,'East 3':7.966,'East 4':6.772,'East 5':7.974,'East 6':8.411,
    'South 1':8.395,'South 2':7.876,'South 3':6.709,'South 4':5.619,
    'South 5':7.863,'South 7':4.922,'South 8':6.392
  }
  for(const b of blocks){
    if(villageLinks.has(b.id)){
      const link=joinery.find(q=>q[0]===b.id)
      if(!link)continue
      const [,under,top]=link
      b.h=round(top-b.base)
      b.levels=under?2:b.h<4?1:2
      b.city.style='link'
      delete b.city.front
      if(under)b.lifted=under
      continue
    }
    if(!villageHouses.has(b.id))continue
    b.levels=3
    const base=sills[b.name]
    if(base){b.h=round(b.base+b.h-base);b.base=base}
    const spec=thresholds.find(q=>q[0]===b.name)
    if(!spec)continue
    const [,x,z,u,v]=spec
    const q=point(x,z)
    let front,best=Infinity,yaw
    for(const [a,c,w,angle] of segments(b.p,true)){
      if(w<1.653)continue
      const s=distSq(...q,a,c)
      if(s>=best)continue
      const margin=Math.min(w*.5,1.823)
      best=s;yaw=angle
      front=local(...a,angle,clamp(along(...q,a,c)*w,margin,w-margin),0)
    }
    b.city.front=front.map(round)
    if(!streets.some(t=>t.type==='approach'&&Math.hypot(t.p[0][0]-front[0],t.p[0][1]-front[1])<.23)){
      streets.push({p:[b.city.front,local(...front,yaw,0,1.094).map(round),point(u,v)],w:2.016,type:'approach',surface:'concrete'})
    }
  }
}
