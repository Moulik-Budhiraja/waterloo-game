import {local,smooth} from '../src/geo.ts'
import {vPoint,vLocal} from '../src/west-luther-plan.ts'
import {arborIsland,villaRows,villas,outline,porchAt,rearBay,villaDoors} from '../src/west-villa-plan.ts'

const point=p=>p.map(x=>+x.toFixed(3))
const world=p=>point(vPoint(...p))
const footprints=new Map()
for(const [id,rows] of villaRows)footprints.set(id,outline(rows).map(point))

// The north through road bends into Garden Court. The middle of Arbor
// Lane is one broad carriageway, dividing at the planted wedge to the
// south. The two lines from the map cross the wedge for almost 40 m.
const lanes=[
  [[-167.98,-5.86],6.147,[[-167.912,-7.063],[-168.198,1.957],[-163.148,116.83],
    [-163.629,118.623],[-164.801,119.669],[-166.012,119.934],[-182.34,120.289],[-185.636,120.704]]],
  [[-205.74,174.44],6.139,[[-205.743,174.442],[-178.103,174.351],[-119.281,174.421],
    [-115.259,174.748],[-111.93,175.649],[-108.272,177.985],[-105.475,180.763],
    [-103.073,184.327],[-101.804,188.094],[-101.258,192.102],[-101.07,198.67]]],
  [[-80.59,-19.97],6.443,[[-80.59,-19.97],[-85.117,-18.424],[-114.159,-11.761],
    [-132.643,-8.1],[-146.024,-7.601],[-164.551,-7.345],[-170.787,-6.902],
    [-175.606,-6.192],[-182.198,-4.603],[-189.211,-1.732],[-202.72,4.38]]],
  [[-213.01,-65.54],6.112,[[-213.01,-65.54],[-202.72,4.38],[-185.636,120.704],[-178.103,174.351]]],
  [[-111.33,38.6],6.304,[[-110.143,27.243],[-109.733,32.55],[-89.563,115.285],
    [-88.542,117.296],[-86.95,118.777],[-85.074,119.603],[-83.77,119.695]]]
]
const match=(p,a)=>Math.hypot(p[0]-a[0],p[1]-a[1])<.16
function driveLanes(streets){
  for(const s of streets)if(s.type==='service'){
    const start=vLocal(...s.p[0]),end=vLocal(...s.p.at(-1))
    for(const [from,w,p] of lanes)if(match(start,from)){
      s.w=w
      s.p=p.map(world)
    }
    if(match(end,[-113.06,-12.02])&&match(start,[-79.49,-73.96])){
      // Existing service from the Sunshine entrance continues to the
      // gardens. Keep its north segment on the original registration.
      const turn=s.p.findIndex(p=>match(vLocal(...p),[-57.58,116.65]))
      if(turn>=0){
        const tail=[[-57.58,116.65],[-83.77,119.695],[-97.504,122.49],[-101.539,122.662],
          [-104.061,121.526],[-105.443,119.917],[-106.025,117.804],[-111.258,-3.906],
          [-111.792,-6.34],[-112.868,-8.411],[-114.159,-11.761]]
        s.p=s.p.slice(0,turn+1)
        streets.push({type:'service',w:6.194,p:tail.map(world)})
      }
    }
  }
}

// Four short rows of five around the lawn and the three visitor bays
// immediately south of the gazebo. The narrow rows have no aisle inside
// the parking lot. They back directly onto Garden Court.
function courtLots(areas){
  const east=areas.find(q=>q.lot===255726056)
  if(!east)return
  east.p=[[-172.938,91.817],[-172.272,105.855],[-166.943,105.609],[-167.602,91.562]].map(world)
  areas.push({type:'parking',surface:'asphalt',lot:-156065012,p:[
    [-178.562,138.936],[-177.358,147.101],[-171.979,146.311],[-173.177,138.134]
  ].map(world)})
}

export function villaMap(blocks,streets,areas){
  courtLots(areas)
  driveLanes(streets)
  walks(streets)
  for(const b of blocks){
    const rows=villaRows.get(b.id)
    if(!rows||!b.city)continue
    b.p=footprints.get(b.id)
    b.name='Garden Villas'
    b.base=Math.min(...rows.map(t=>t.base))
    b.h=Math.max(...rows.map(t=>Math.max(t.ridge+(t.style==='cross'?1.628:t.bays.some(q=>rearBay(t,q).raised)?1.742:0),
      ...t.bays.map(q=>q.peak+.849))))-b.base
    b.levels=1
    // A single nearest door is not representative of these long rows.
    // Publish the first one after the ordinary house routing pass.
    b.city={style:'terrace',wall:0xb88969,roof:0xbf9472}
    for(const t of rows)for(const bay of t.bays){
      const h=(x,z)=>point(t.point(bay.x+x,-z)),d=bay.depth
      const tall=t.style==='tall',walk=porchAt(t,bay)
      const add=(w,...p)=>streets.push({type:'approach',w,p,surface:'concrete'})
      add(2*bay.w+.193,h(0,d-.191),h(0,d+(t.id===156065012?5.967:2.368)))
      for(const side of [-1,1]){
        const offset=side*walk
        if(tall){
          add(1.537,h(offset,t.depth-.08),h(offset,d-.128),h(side*(bay.w-.399),d+.741))
        }else{
          add(1.695,h(offset,t.depth-.09),h(offset,8.742))
          add(walk+1.947-bay.w,h(side*(walk+1.239+bay.w)*.5,8.646),h(side*(walk+1.239+bay.w)*.5,d+1.732))
        }
      }
    }
  }
}
export function villaFronts(blocks){
  for(const b of blocks)if(b.name==='Garden Villas'&&b.city){
    b.city.front=point(villaDoors(villaRows.get(b.id))[0].p)
  }
}

// Fit the slab of each paired entrance rather than the terrain centre of
// the entire block. Opposite ends of the south row differ by 0.77 m.
// Mature crowns visible on the summer mosaic, with height above the
// path surface from the air survey. Keep space for the narrow public paths.
const crowns=[
  [-103.36,-7.89,9.25],[-93.2,-10.9,4.65],[-86.4,-9.2,5.24],[-127.53,-3.64,6.49],[-104.36,17.82,4.4],
  [-116.52,21.99,4.31],[-102.43,40.83,4.43],[-118.25,44.23,3.37],[-116.39,66.54,6.41],[-129.76,71.99,4.06],
  [-96.16,66.08,3.62],[-94.31,68.21,6.07],[-81.3,62.49,6.95],[-112.87,95.16,4.48],[-101.98,110.66,4.08],
  [-101.46,115.62,5.81],[-98.95,108,3.31],[-96.51,110.86,4.84],[-95.52,116.74,3.65],[-82.71,112.21,8.15],
  [-125.11,121.64,3.59],[-120.99,120.83,5.24],[-123.63,125.47,5.2],[-112.67,129.92,4.09],[-185.29,4.66,6.97],
  [-191.81,8.25,8.53],[-178.07,2.58,7.88],[-173.91,10.35,5.6],[-173.71,14.89,6.11],[-173.3,21.61,6.62],
  [-193.73,23.19,7.18],[-192.8,28.81,5.79],[-173.07,27.25,5.05],[-192.32,32.96,5.76],[-178.34,36.27,7.8],
  [-178.59,43.44,7.65],[-183.94,45.5,6.62],[-182.47,53.77,5.7],[-183.8,59.81,3.94],[-176.53,59.54,3.79],
  [-181.6,67.31,8.88],[-177.22,67.46,8.77],[-181.07,73.43,9.13],[-172.34,72.88,8.95],[-169.83,77.65,7.34],
  [-174.28,81.25,5.03],[-181.67,81.99,4.28],[-184.36,90.85,5.95],[-179.31,94.19,5.57],[-178.85,98.07,4.64],
  [-173.81,99.76,4.82],[-173.56,104.06,5.73],[-194.56,128.55,8.28],[-163.59,126.79,4.17],[-152.66,125.69,7.94],
  [-201.09,134.15,9.59],[-207.35,135.17,9.52],[-215.29,131.69,8.55],[-155.12,135.09,8.27],[-152.72,140.63,5],
  [-140.63,133.17,7.3],[-123.78,132.33,6.08],[-123.08,140.06,5.55],[-104.03,139.5,8.34],[-171.66,147.59,5.91],
  [-171.9,163.13,2.97],[-171.2,158.85,3.75],[-167.26,168.13,2.83],[-152.51,165.68,4.31],[-138.16,165.26,4.01],
  [-121.99,165.11,4.05],[-106.61,165.89,3.75],[-194.27,169.98,4.76],[-213.39,154.22,5.51],[-214.2,159.54,2.79],
  [-211.71,169.97,11.42],[-206.19,180.06,7.96],[-204.03,189.04,7.29],[-208.87,195.46,2.85],[-168.62,182.53,2.66],
  [-152.21,182.39,3.38],[-136.8,182.47,3.56],[-117.66,182.86,3.06],[-117.35,198.65,8.02],[-109.37,191.17,8.64],
  [-136.53,202.16,7.49],[-140.26,205.17,5.84],[-170.83,-34.87,4.08],[-160.17,-34.22,5.16],[-122.12,-40.72,4.99],
  [-122.44,-36.99,4.94],[-86.83,-28.17,6.51],[-108.05,-22.73,4.3],[-141.75,-15.41,3.27],[-158.15,-1.38,3.75],
  [-191.68,-6.37,5.23],[-157.89,23.74,5.1],[-156.63,45.77,3.95],[-154.61,96.97,4.29],[-198.46,75.33,3.85],
  [-200.42,78.36,4.37],[-195.05,111.7,4.06],[-202.14,58.53,4.45],
]
export function villaGrade(field,ix,trees){
  for(const [u,v,h] of crowns){
    const [x,z]=world([u,v])
    if(!trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<2.533))trees.push([x,z,h,h<3.5?2:u<-170?0:1])
  }
  const [x,z]=vPoint(-171.53,132.14)
  for(let i=Math.floor(x*.5)-4;i<=x*.5+4;i++)for(let j=Math.floor(z*.5)-4;j<=z*.5+4;j++){
    const k=ix(i,j)
    field[k]+=(-.741-field[k])*smooth(6.953,4.378,Math.hypot(i*2-x,j*2-z))
  }
  for(const t of villas)for(const bay of t.bays){
    const [x,z]=t.point(bay.x,-(t.depth+bay.depth)*.5)
    const half=porchAt(t,bay)+1.575
    for(let i=Math.floor(x*.5)-9;i<=x*.5+9;i++)for(let j=Math.floor(z*.5)-9;j<=z*.5+9;j++){
      const [u,v]=local(0,0,-t.yaw,i*2-t.x,j*2-t.z)
      const face=Math.max(Math.abs(u-bay.x)-half,v+t.depth-1.424,-v-bay.depth-1.246)
      if(face>3.628)continue
      const k=ix(i,j)
      // Transition on the party wall, clear of both neighbouring
      // porches. The garage slab either side remains level.
      const target=t.id===156065012
        ?-1.49+.766*smooth(-120.826,-124.116,vLocal(i*2,j*2)[0]):t.base
      field[k]+=(target-.021-field[k])*smooth(3.628,-.124,face)
    }
  }
}

// Walks trace the curb side of the garage aprons. The previous two metre
// centrelines clipped doors on each of the four sides of the court.
function walks(streets){
  const moves=[
    [[-199.42,179.07],[-199.415,178.404]],
    [[-119,178.7],[-119.231,178.609]],
    [[-158.93,118.77],[-159.654,118.743]],
    [[-164.03,1.55],[-164.742,1.587]],
    [[-183.07,164.5],[-183.183,164.488]],
    [[-207.19,1.39],[-207.303,1.421]],
    [[-174.81,-10.02],[-174.668,-10.15]],
    [[-168.27,-11.33],[-168.236,-10.845]],
    [[-160.19,-12.14],[-160.15,-11.622]],
    [[-154.47,-11.97],[-154.451,-11.646]],
    [[-134.19,-12.53],[-134.19,-11.757]],
    [[-89.44,-22.05],[-89.412,-21.351]],
    [[-115.04,-5.84],[-115.002,-5.871]],
    [[-110.24,117.35],[-109.802,117.342]],
    [[-87.97,109.87],[-88.963,109.841]],
    [[-106.08,33.72],[-107.072,33.704]],
    [[-107.29,-5.12],[-108.073,-5.11]]
  ]
  for(const s of streets)if(s.type==='foot'&&s.p[0][0]>305&&s.p[0][0]<592&&s.p[0][1]>651&&s.p[0][1]<965){
    s.p=s.p.map(p=>{
      const q=vLocal(...p)
      const correction=moves.find(([from])=>match(from,q))
      if(!correction)return p
      s.w=1.569
      return world(correction[1])
    })
  }
}

const apron=[[-110.461,23.122],[-110.332,38.716],[-107.689,99.87],[-105.592,123.017],[-85.338,120.739],
  [-88.279,114.883],[-108.119,31.72]].map(world)
const wedge=arborIsland.map(world)
const gazebopad=Array.from({length:20},(_,i)=>world([-171.53+5.612*Math.cos(i*Math.PI/10),132.14+5.612*Math.sin(i*Math.PI/10)]))
export function villaPaving(g,inside,{fill,colors}){
  if(inside({p:apron})){
    fill(g,apron,null,colors.parking)
    fill(g,wedge,null,colors.grass)
  }
  if(inside({p:gazebopad}))fill(g,gazebopad,null,colors.concrete)
}
