// Keep withheld frames and landmarks out of the fit. A fourth number
// on a landmark marks a point measured independently of the anchors.
export function observations({tag,ref,origin,yaw,source,start,test,anchors,obs,edges={},checks,noise=2.6,seed}){
  const controls=[],held=[],lines=[],checkLines=[]
  for(const [name,xyz]of Object.entries(anchors))for(const [ms,p]of Object.entries(obs))if(name in p){
    const items=+ms===test||xyz.length===4?held:controls
    items.push([+ms,...xyz.slice(0,3),...p[name],name])
  }
  for(const [ms,points]of Object.entries(edges))for(const [name,pixels]of Object.entries(points)){
    const key=name.split(':')[0],axis=name.split(':')[1]||'y'
    const v=['x','y','z'].map(d=>d===axis?1:0)
    const dest=+ms===test?checkLines:lines
    for(let i=0;i<pixels.length;i+=2)dest.push([+ms,anchors[key].slice(0,3),v,pixels[i],pixels[i+1]])
  }
  return {tag,ref,origin,yaw,start,test,source,controls,held,lines,checkLines,obs,checks,noise,seed,
    frames:Object.keys(obs).map(Number)}
}
