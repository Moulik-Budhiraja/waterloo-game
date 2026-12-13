// BMH sheets cover the Expansion and both Hallman wings. On sheet 2 the
// existing complex was plotted about a metre east of its new addition.
// Register the stair cores in each wing before splitting by structural grid.
import {basis} from './register.mjs'
import {extent,massing,placement,swings} from './fitments.mjs'

const registration=[
  [1,'BMH-01',7.2,247.08,71.76],
  [2,'BMH-02',7.232,257.439,65.735],
  [3,'BMH-03',7.187,253.162,48.327],
  [4,'BMH-04',7.225,242.041,85.135]
]
const existing=[registration[0],[2,'BMH-02',7.228,264.081,65.782],[3,'BMH-03',7.199,252.17,48.211]]
export const healthPlacements={
  HLTH:registration.map(p=>[...p,0]),
  BMH:existing.map(p=>[...p,-43.5/90]),
  LHI:existing.map(p=>[...p,1.5/90])
}

// The Expansion on levels 2 and 4 uses parallel .72pt wall strokes in
// place of fills. Recover the space between those strokes, excluding
// the stair symbols, seats, benches and risers on the same sheets.
function wallPairs(page,b,n){
  const tr=placement(b),axes=[[],[]],walls=[]
  for(const p of page.vectors){
    if(p[0]!==.72)continue
    const pts=tr(p,1)
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],c=pts[i]
      const x=(a[0]+c[0])*.5,z=(a[1]+c[1])*.5
      const k=Math.abs(c[0]-a[0])<.022?0:1
      if(x<.26||x>32.49||z<.245||z>39.09)continue
      if(n===2&&x<24.71&&z>9.71&&z<30.32)continue
      if(Math.abs(a[k]-c[k])>.022||Math.abs(a[1-k]-c[1-k])<.119)continue
      axes[k].push([(a[k]+c[k])*.5,Math.min(a[1-k],c[1-k]),Math.max(a[1-k],c[1-k])])
    }
  }
  // Convert back into plot units so the survey's rectangle union and
  // centimetre snapping run identically for filled and outlined walls.
  const reverse=([x,z])=>[b[1]+x*b[0],b[2]+z*b[0]]
  for(let k=0;k<2;k++){
    const lines=axes[k].sort((a,b)=>a[0]-b[0])
    for(let i=0;i<lines.length;i++){
      const [u,l,r]=lines[i]
      for(let j=i+1;j<lines.length;j++){
        const [v,s,t]=lines[j]
        if(v-u>.31)break
        const lo=Math.max(l,s),hi=Math.min(r,t)
        if(v-u<.076||hi-lo<.115)continue
        walls.push([[u,lo],[u,hi],[v,hi],[v,lo]].flatMap(p=>reverse(k?p.reverse():p)))
      }
    }
  }
  return walls
}

// The older second-floor plan omits swing arcs entirely in the two
// original wings. The two collinear wall ends still give the jambs.
function openings(rect,doors){
  for(let i=0;i<2;i++){
    const j=1-i
    const spans=rect.filter(p=>p[j+2]-p[j]<.355&&p[i+2]-p[i]>.41)
    const centre=p=>(p[j]+p[j+2])/2
    for(const a of spans)for(const b of rect)for(const reverse of [true,false]){
      const left=reverse?b[i+2]:a[i+2],right=reverse?a[i]:b[i]
      const gap=right-left
      if(gap<.751||gap>1.22)continue
      if(b[j]>centre(a)+.124||b[j+2]<centre(a)-.124)continue
      const p=[0,0]
      p[j]=centre(a)
      p[i]=left+gap*.5
      if(doors.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<gap*.5+.085))continue
      if(rect.some(q=>q[i]<right-.046&&q[i+2]>left+.046&&q[j]<p[j]+.095&&q[j+2]>p[j]-.095))continue
      doors.push([...p,i,gap,1,1])
    }
  }
}

export function healthSurvey(page,b,ref,n){
  if(!Object.hasOwn(healthPlacements,ref))return
  const exp=ref==='HLTH'
  const sheet=basis(registration[n-1].slice(2)),tr=placement(b)
  const region=(x,z)=>x> -17&&x<131&&z> -5&&z<97.5&&((x<40&&z<55||n===4)===exp)
  const belongs=(x,z)=>region(...sheet(x,z))
  function accept(p){
    if(!belongs(...p))return false
    if(exp)return true
    // A long oblique triangle's bounding box otherwise creates a solid
    // diamond several metres wide through neighbouring rooms.
    const q=tr(p)
    const [l,t,r,d]=extent(q)
    let longest=0,unmatched=0
    for(let i=0,j=q.length-1;i<q.length;j=i++){
      const dx=Math.abs(q[i][0]-q[j][0]),dz=Math.abs(q[i][1]-q[j][1])
      if(Math.hypot(dx,dz)<=longest)continue
      longest=Math.hypot(dx,dz)
      unmatched=Math.min(dx,dz)
    }
    if(longest<.034)return false
    if(unmatched/longest>.382)return false
    return Math.min(r-l,d-t)<Math.max(.79,.24*longest)
  }
  const walls=exp&&(n===2||n===4)?wallPairs(page,b,n):page.walls.filter(accept)
  const {rect}=massing({walls},b)
  const doors=swings({vectors:page.vectors.filter(p=>belongs(p[1],p[2]))},b).filter(([u,v,a])=>{
    if(exp)return true
    // Arc fitting occasionally recovers a diagonal leaf on both grids.
    // Keep its match to an actual jamb on this one.
    return rect.some(([x,z,r,d])=>a?
      u>x-.154&&u<r+.154&&Math.min(Math.abs(z-v),Math.abs(d-v))<.92:
      v>z-.154&&v<d+.154&&Math.min(Math.abs(x-u),Math.abs(r-u))<.92)
  })
  if(!exp&&n===2)openings(rect,doors)
  return {rect,doors}
}
