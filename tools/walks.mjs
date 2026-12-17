// Georeferenced centre lines are shared by the land raster, pedestrian
// routing, roadside furniture and the grade solver. Key by end points
// rather than array order, since edits elsewhere may split an unrelated way.
export const idFor=r=>r.type+'|'+r.p[0].join(',')+'|'+r.p.at(-1).join(',')
export const walk=r=>!r.cross&&!r.bridge&&!r.sky&&(r.type==='foot'||r.type==='bike')
export function adjustWalks(streets,{widths,moved,bends={}}){
  for(const r of streets)if(walk(r)){
    r.w=widths[idFor(r)]??r.w
    r.p=r.p.map(p=>moved[p.join(',')]||p)
    // Extra corners, keyed by the two surveyed points they go between.
    r.p=r.p.flatMap((p,i)=>[p,...i+1<r.p.length&&bends[p.join(',')+'|'+r.p[i+1].join(',')]||[]])
  }
}
