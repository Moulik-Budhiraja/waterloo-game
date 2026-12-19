import proj4 from 'proj4'

export const add=([x,z],[u,v],s=1)=>[x+s*u,z+s*v]
export const sub=(p,q)=>add(p,q,-1)
export const dot=([x,z],[u,v])=>x*u+z*v
export const norm=p=>Math.hypot(...p)
export const unit=p=>p.map(x=>x/norm(p))
export const right=([x,z])=>[-z,x]
export const mid=(a,b)=>add(a,sub(b,a),.5)
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
function grid([i,j]){
  const [lon,lat]=utm.inverse([537034+i/20,4813528-j/20])
  return [(lon+80.542)*80920,(43.47-lat)*111110]
}

// Intersection of each mapped crossing axis with its curb. Match the middle
// of each landing at the asphalt edge. The southwest corner is held out.
export const anchors=[[-3.815,-395.731],[11.825,-403.055],[15.694,-396.276],[.613,-389.179]]
export const photos=[
  {id:44,year:'Spring 2026',ties:[[103,427],[402,240],[498,463],[177,577]],
    bar:[[84,532],[117,597]],walk:[[80,445],[124,405],[212,567],[157,582]]},
  {id:8,year:'August 2023',ties:[[104,432],[403,246],[499,469],[179,583]],
    bar:[[86,538],[118,603]],walk:[[82,450],[125,410],[213,573],[159,587]]}
]
export function register({ties,bar,walk}){
  const errors=ties.map((p,i)=>sub(anchors[i],grid(p)))
  const shift=errors.slice(0,3).reduce((a,p)=>add(a,p,1/3),[0,0])
  const delta=errors.map(p=>sub(p,shift))
  const residuals=delta.map(norm)
  const components=delta.map(d=>[dot(d,forward),dot(d,side)])
  const world=p=>add(grid(p),shift)
  return {shift,residuals,components,bar:bar.map(world),walk:walk.map(world),nominal:bar.map(grid)}
}
export const [road,bend,west]=[[6.53,-395.83],[-1.62,-392.47],[-36.03,-375.19]]
export const forward=unit(sub(bend,west)),side=right(forward)
export const lane=p=>dot(sub(p,bend),side)-1.95
export const station=p=>dot(sub(p,bend),forward)
export const at=(s,v)=>add(add(bend,forward,s),side,v+1.95)

export const fits=photos.map(register)
