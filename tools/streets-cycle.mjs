// The one-way tracks on University run between the traffic curb and the
// boulevard. OSM's simplified lines can drift into a traffic lane over a
// long bend. Use the same stations as the adjacent measured road edges.
import {local,distSq,clamp} from '../src/geo.ts'

export function universityTracks(c,streets){
  for(let i=streets.length-1;i>=0;i--){
    const r=streets[i]
    if(r.type==='bike'&&r.name===c.road.name)streets.splice(i,1)
  }
  function track(side,start,end,surface='asphalt'){
    const p=[]
    const n=Math.ceil((end-start)/4.1)
    for(let j=0;j<=n;j++){
      const s=start+(end-start)*j/n
      let v=side*c.edge(s,side)+1.173
      // Keats Way has a third westbound turn pocket on the far side
      // of the signals. Keep the cycle track outside its taper.
      if(side<0&&s<310)v+=3.67*clamp(Math.min((s-204)/47,(310-s)/22),0,1)
      if(side>0&&s>=265&&s<294)v=11.287
      // At the curbside bus stop east of Albert, the double-width
      // concrete apron separates the track from the short power riser.
      if(side<0&&s>1950)v+=.357*clamp(Math.min((s-1952)/15,(1990-s)/11),0,1)
      p.push(c.pos(s,v*side))
    }
    if(side<0)p.reverse()
    streets.push({type:'bike',name:c.road.name,p,w:1.795,surface})
  }
  // Where the bike lane is painted on the carriageway the cycle profile
  // already supplies both edges and the stencil.
  track(1,Math.max(-270,c.start),286.6,'concrete')
  track(-1,Math.max(-270,c.start),438.7,'concrete')
  track(-1,1018.7,c.end)
  track(1,1018.7,c.end)
}

// The platform spur at Sunview was mapped to the back of the bench. Link
// it around the west end of the glass instead of through a side panel.
export function approachStops(streets,props,plan){
  const byStop=plan.posts.filter(p=>p[3]==='shelter')
  const shelterAt=(x,z)=>byStop.find(p=>Math.hypot(p[0]-x,p[1]-z)<1.4)
  const roof=shelterAt(768.36,-366.22)
  if(roof){
    const [x,z,a]=roof,pt=(u,v)=>local(x,z,a,u,v).map(k=>+k.toFixed(2))
    for(const r of streets){
      if(r.type!=='foot'||r.p.length!==2)continue
      if(distSq(767.93,-368.66,...r.p)<.02&&distSq(770.13,-364.27,...r.p)<.02){
        r.p=[pt(-4.58,2.481),pt(-4.58,-1.97),pt(-3.82,-2.42),pt(.19,-2.42)]
      }
    }
  }
  // The waiting bench at the western stop serves the shelter and
  // belongs behind the bike lane, just beside the west panel.
  for(const p of props||[]){
    if(p[2]!=='bench'||Math.hypot(p[0]-932.85,p[1]+476.21)>.25)continue
    p[0]=934.64;p[1]=-479.549;p[3]=.468
  }
  const university=shelterAt(206.23,174.11)
  if(university)for(const p of props||[]){
    if(p[2]!=='rack'||Math.hypot(p[0]-208.72,p[1]-174.16)>.2)continue
    const [x,z,a]=university
    const [u,v]=local(x,z,a,7.18,.06)
    p[0]=+u.toFixed(2);p[1]=+v.toFixed(2);p[3]=a
  }
}
