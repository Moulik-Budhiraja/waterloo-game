// One species record and one fork graph decide every vertex of a tree. Metres
// east, up and south from the centre of the stem at grade, angles in radians.
export type Knot={dbh:number,height:number,x:number,z:number,base:number}
export type Blade={length:number,width:number,form:'lobed'|'oval'|'needle'}
type Traits={
  // Reach and crown base as shares of height, then the outline from base to tip.
  crown:number,base:number,profile:readonly number[]
  // Rise of the midpoint of an arm. Then the length of a lateral and a shoot as
  // shares of the reach, their pitch, and how far each may depart from it.
  bend:number,limb:readonly [number,number],pitch:readonly [number,number],stray:number
  blade:Blade,leaf:number,bark:number,knots?:readonly Knot[]
}
export type Species=Partial<Traits>&{
  key:string,kind:number,revision:number,aliases?:readonly string[]
  cultivars?:Readonly<Record<string,Partial<Traits>>>,sources?:readonly {url:string,date:string}[]
}
export type Profile=Traits&{key:string,kind:number,revision:number}
// Parent, place along the parent and heading, then the length and diameter of
// the exported limb. A root joins the stem at -1.
export type Axis=readonly [parent:number,t:number,heading:number,length?:number,diameter?:number]
export const YOUNG=0x928578
export const habits:readonly (Traits&{key:string,rows:number,whorl:number})[]=[
  {key:'spreading',rows:12,whorl:1,crown:.38,base:.30,profile:[.45,.93,1,.84,0],bend:.08,limb:[.46,.27],pitch:[.2,.25],stray:.95,
    blade:{length:.11,width:.1,form:'lobed'},leaf:0x759856,bark:0x706256},
  {key:'upright',rows:12,whorl:1,crown:.28,base:.34,profile:[.30,.70,1,.78,0],bend:.08,limb:[.46,.27],pitch:[.2,.25],stray:.95,
    blade:{length:.08,width:.045,form:'oval'},leaf:0x709345,bark:0x81766a},
  {key:'tiered',rows:8,whorl:4,crown:.21,base:.10,profile:[1,.83,.57,.30,0],bend:-.08,limb:[.25,.1],pitch:[-.05,0],stray:.5,
    blade:{length:.04,width:.002,form:'needle'},leaf:0x456857,bark:0x645144}
]
// Four clusters stand along each shoot. A broadleaf cluster has eight sprigs,
// three of them farther in, on the limbs that carry the shoot.
export const CLUSTERS=4,PARTS=8
// The printed sprigs of each kind, as shares of its largest one.
export const SPRIGS=[1,.74,.55,.43,.327,.24,.165,.1]
// The least and most room of a broadleaf and of a needle sprig, in spray radii
// of its cluster.
const ROOM=[[1.15,2.3],[2.8,3.8]] as const
export const sprig=(b:Blade)=>b.form==='needle'?1.6:19.5*b.length
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>0
const normal=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ')

export function validateGraph(axes:readonly Axis[]){
  if(!axes.length)throw Error('Missing leader')
  axes.forEach(([parent,t,heading],i)=>{
    if(!Number.isInteger(parent)||(i?parent<0||parent>=i:parent!==-1))throw Error('Cyclic or unknown parent of axis '+i)
    if(![t,heading].every(Number.isFinite)||t>1||t<0&&(t!==-1||parent>0))throw Error('Invalid rest frame of axis '+i)
  })
}
function checked(t:Partial<Traits>){
  const {knots,profile,blade,crown,base}=t
  if(knots&&(knots[0]?.dbh!==3||knots.at(-1)!.dbh!==90||knots.some(({dbh,height,x,z,base},i)=>
    ![dbh,height,x,z].every(positive)||!(base>=0&&base<height)||i>0&&dbh<=knots[i-1].dbh)))throw Error('Invalid growth knots')
  if(profile&&(profile.length!==5||profile.some(v=>!(v>=0&&v<=1)))||blade&&!(positive(blade.length)&&positive(blade.width))||
    crown!==undefined&&!positive(crown)||base!==undefined&&!(base>=0&&base<1))throw Error('Invalid crown')
}
// An exact cultivar wins over a binomial, which wins over the habit of the placement.
export function catalogue(){
  const species=new Map<string,Species>(),cultivars=new Map<string,[Species,Partial<Traits>]>()
  function registerSpecies(value:Species){
    const own=structuredClone(value),{key,kind,revision}=own
    const names=[key,...own.aliases??[]].map(normal),forms=Object.entries(own.cultivars??{}).map(([k,v])=>[normal(k),v] as const)
    if(!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(key)||!habits[kind]||!Number.isSafeInteger(revision)||revision<1)throw Error('Invalid species '+key)
    for(const [list,taken] of [[names,species],[forms.map(f=>f[0]),cultivars]] as const)
      if(new Set(list).size!==list.length||list.some(n=>!n||taken.has(n)))throw Error('Duplicate species name in '+key)
    checked(own)
    for(const [,form] of forms)checked(form)
    for(const n of names)species.set(n,own)
    for(const [n,form] of forms)cultivars.set(n,[own,form])
    return ()=>{
      for(const n of names)if(species.get(n)===own)species.delete(n)
      for(const [n] of forms)if(cultivars.get(n)?.[0]===own)cultivars.delete(n)
    }
  }
  habits.forEach(({key},kind)=>registerSpecies({key,kind,revision:1}))
  function resolve(kind:number,name?:string,cultivar?:string):Profile{
    const [own,form]=cultivar&&cultivars.get(normal(cultivar))||[name&&species.get(normal(name))||species.get(habits[kind]?.key)!]
    if(!own)throw Error('Unknown habit '+kind)
    const {rows:_,whorl:__,...habit}=habits[own.kind],{aliases:_a,cultivars:_c,sources:_s,...fields}=own
    return {...habit,...fields,...form}
  }
  return {registerSpecies,resolve}
}

// Keep a measured height and diameter apart. Infer only what is missing.
export function dimensions(p:Profile,diameter?:number|readonly number[],height?:number){
  const stems=diameter===undefined?undefined:[diameter].flat() as number[]
  if(stems&&!(stems.length&&stems.every(positive))||height!==undefined&&!positive(height))throw Error('Invalid dimension')
  // Several stems share one curve. The sum of their sections sets the lookup.
  const dbh=stems?Math.sqrt(stems.reduce((n,d)=>n+d*d,0)):clamp(((height??7)-2.36)/.332,3,90),lookup=clamp(dbh,3,90)
  let h=height??(stems?clamp(2.36+.332*lookup,3.65,22):7),x=p.crown*h,z=x,base=p.base*h
  if(p.knots){
    const k=p.knots,i=Math.max(1,k.findIndex(k=>k.dbh>=lookup)),a=k[i-1],b=k[i],t=(lookup-a.dbh)/(b.dbh-a.dbh)
    const at=(key:keyof Knot)=>t===1?b[key]:a[key]+t*(b[key]-a[key])
    h=height??at('height');x=at('x');z=at('z');base=at('base')*h/at('height')
  }
  return {dbh,lookup,inferred:!stems,stems:stems??[dbh],h,x,z,base,
    // Shorter nursery stock has its caliper at half height.
    ring:h>1.3?1.3:h/2,r:dbh/200,mature:clamp((lookup-3)/87,0,1)}
}
export type Size=ReturnType<typeof dimensions>
export type Site={
  // Semiaxes of the fitted outline and the radius of the collider.
  x?:number,z?:number,foot?:number
  // Height of the soil over the centre, and where a root may run.
  grade?:(x:number,z:number)=>number,soil?:(x:number,z:number)=>boolean
}
type V=[number,number,number]
const add=(a:V,b:V,s=1):V=>[a[0]+s*b[0],a[1]+s*b[1],a[2]+s*b[2]]
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=(a:V):V=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
const facing=(a:number):V=>[Math.cos(a),0,Math.sin(a)]
// The same integers give the same number in the Blender script.
export function chance(a:number,b:number,c:number){
  const n=Math.imul(a+1,73856093)^Math.imul(b+1,19349663)^Math.imul(c+1,83492791)
  return (Math.imul(n^n>>>15,0x9e3779b1)>>>0)/4294967296
}
export type Limb={p:V,c:V,q:V,r:number,depth:number,parent:number,heading:number,reach:number,spray:number}
// A limb runs from p to q through its bend. The third point is the control
// of that curve, so its ends and midpoint are exact.
export function along(l:Limb,t:number):V{
  const a=(1-t)*(1-t),b=2*t*(1-t),c=t*t
  return [a*l.p[0]+b*l.c[0]+c*l.q[0],a*l.p[1]+b*l.c[1]+c*l.q[1],a*l.p[2]+b*l.c[2]+c*l.q[2]]
}
export const heading=(l:Limb,t:number):V=>unit(add([2*(1-t)*(l.c[0]-l.p[0]),2*(1-t)*(l.c[1]-l.p[1]),2*(1-t)*(l.c[2]-l.p[2])],
  [l.q[0]-l.c[0],l.q[1]-l.c[1],l.q[2]-l.c[2]],2*t))

export function skeleton(axes:readonly Axis[],p:Profile,d:Size,variant:number,site:Site={}){
  const {h,base,ring,r}=d,{rows}=habits[p.kind]
  const X=Math.min(d.x,site.x??Infinity),Z=Math.min(d.z,site.z??Infinity)
  const foot=Math.min(1.3*r,site.foot??Infinity)
  if(r>Math.min(X,Z,foot)+1e-9)throw Error('The stem does not fit its outline')
  const girth=(y:number)=>y<ring?r+(foot-r)*(1-clamp(y/ring,0,1)):r*(1-.94*(y-ring)/(h-ring))
  // The leader sways a little between the ring and its tip.
  const sway=(y:number):V=>{
    const u=clamp((y-ring)/(h-ring),0,1),a=.014*h*Math.sin(Math.PI*u)
    return [a*Math.sin(6.9*u+2.4*variant),y,a*Math.cos(5.3*u+2.4*variant)]
  }
  const outline=(t:number)=>{const i=Math.min(3,Math.floor(4*t));return p.profile[i]+(4*t-i)*(p.profile[i+1]-p.profile[i])}
  const most=.18*Math.min(X,Z),limbs:Limb[]=[]
  for(const [parent,t,a] of axes){
    const d2=facing(a)
    if(parent<0){limbs.push({p:[0,0,0],c:[0,h/2,0],q:[0,h,0],r,depth:0,parent,heading:a,reach:0,spray:0});continue}
    if(t<0){
      let reach=3*foot+.05
      // A root stops short of the first paving it would cross.
      if(site.soil)for(let s=foot;s<=reach+.1;s+=.01)if(!site.soil(s*d2[0],s*d2[2])){reach=Math.max(foot,s-.1);break}
      const at=(s:number,y:number):V=>[s*d2[0],y+(site.grade?.(s*d2[0],s*d2[2])??0),s*d2[2]]
      // It starts inside the stem, swells out of the bark as a buttress and turns
      // into the soil. Its underside is buried once it is clear of the stem.
      limbs.push({p:at(.53*foot,Math.min(1.9*foot,.7*ring)),c:at(.66*foot,-.28*foot),q:at(reach,-.5*foot),r:.66*foot,depth:-1,parent,heading:a,reach:0,spray:0})
      continue
    }
    const up=limbs[parent],depth=up.depth+1
    let start:V,radius:number,reach=up.reach,spray=up.spray,rise:number,bend:number,span:number
    if(depth===1){
      const y=base+t*(h-base),share=outline(t)
      reach=share/Math.hypot(d2[0]/X,d2[2]/Z)
      spray=Math.max(p.blade.length,most)
      // Shorten the whole limb so that its outer leaves end at the outline.
      reach*=clamp((reach-spray)/(1.025*reach||1),.3,1)
      radius=girth(y);start=add(sway(y),d2,radius)
      span=.75*reach;rise=.25*(h-base)/rows;bend=p.bend*span
    }else{
      radius=up.r*(1-.8*t)
      const along0=heading(up,t),n=limbs.length,pitch=p.pitch[depth-2]+p.stray*(.35+.65*chance(n,depth,9))*(n%2?1:-1)
      const aim=unit([d2[0],pitch,d2[2]])
      // Leave the parent on the side the child grows toward.
      const side=add(aim,along0,-dot(aim,along0))
      start=add(along(up,t),unit(Math.hypot(...side)>.15?side:cross(cross(along0,[0,1,0]),along0)),.8*radius)
      span=p.limb[depth-2]*reach;rise=pitch*span;bend=.05*span
    }
    const q=add(start,d2,span);q[1]=Math.min(h,start[1]+rise)
    const middle=clamp(.5*(start[1]+q[1])+bend,Math.min(base,start[1]),h)
    limbs.push({p:start,c:[.5*(start[0]+q[0]),2*middle-.5*(start[1]+q[1]),.5*(start[2]+q[2])],q,r:.35*radius,depth,parent,heading:a,reach,spray})
  }
  // The foot of the stem swells toward each root.
  const roots=limbs.filter(l=>l.depth<0)
  const swell=(y:number,angle:number)=>{
    const k=clamp(1-y/(1.7*foot),0,1)
    return k&&.5*foot*k*k*Math.max(0,...roots.map(l=>Math.max(0,Math.cos(angle-l.heading))**5))
  }
  return {limbs,girth,sway,swell,X,Z,foot}
}
export type Cage={axis:ArrayLike<number>,arc:ArrayLike<number>,ring:ArrayLike<number>,count:number}
// Place the exported vertices of the wood. Stem rings count from grade (0) to
// the reference ring (1) and the tip (2). A limb's first ring is its collar,
// which lies on the surface of its parent.
export function poseWood(cage:Cage,d:Size,s:ReturnType<typeof skeleton>,grade:Site['grade']=()=>0){
  const {count}=cage,position=new Float32Array(3*count),normals=new Float32Array(3*count),meter=new Float32Array(2*count),furrow=new Float32Array(3*count)
  const {h,ring}=d,tau=2*Math.PI
  for(let i=0;i<count;i++){
    const id=cage.axis[i],t=cage.arc[i],u=cage.ring[i],limb=s.limbs[id],angle=tau*(u%1),co=Math.cos(angle),si=Math.sin(angle)
    let v:V,n:V,along1:number,girth:number
    if(!id){
      const y=t<0?0:t<=1?t*ring:ring+(t-1)*(h-ring),extra=s.swell(y,angle),radius=s.girth(y)+extra,c=s.sway(y)
      // The swelling leans the bark up, and toward the hollow beside it.
      const turn=(s.swell(y,angle+.01)-s.swell(y,angle-.01))/.02/radius,fall=(extra-s.swell(y+.001,angle))/.001
      n=unit([co+turn*si,(t<1&&t>=0?(s.foot-d.r)/ring:.94*d.r/(h-ring))+fall,si-turn*co])
      v=[c[0]+radius*co,y,c[2]+radius*si]
      // The foot follows the soil, and its underside is buried.
      const low=clamp(1-y/(.3*ring),0,1)
      if(low)v[1]+=low*grade(v[0],v[2])
      if(t<0)v[1]-=.065
      along1=y;girth=d.r
    }else{
      const aim=heading(limb,t),c=along(limb,t),side=unit(cross(aim,[0,1,0])),other=cross(side,aim)
      const root=limb.depth<0,collar=root?Math.min(1,.35+2.2*t):t===0?1.55:t<.1?1.12:1,radius=limb.r*(1-.8*t)*collar
      n=add([co*side[0],co*side[1],co*side[2]],other,si)
      v=add(c,n,radius)
      if(t===0&&!root){
        // Set the collar into the nearest surface of the parent.
        const up=s.limbs[limb.parent]
        let axis:V,thick:number
        if(!limb.parent){const y=clamp(v[1],0,h);axis=s.sway(y);axis[1]=v[1];thick=s.girth(y)}
        else{
          let near=0,best=Infinity
          for(let k=0;k<=40;k++){const e=add(v,along(up,k/40),-1),l=dot(e,e);if(l<best){best=l;near=k/40}}
          axis=along(up,near);thick=up.r*(1-.8*near)
          const f=heading(up,near);axis=add(axis,f,dot(add(v,axis,-1),f))
        }
        const out=unit(add(v,axis,-1))
        v=add(axis,out,.96*thick)
        n=unit(add(n,out,4))
      }
      along1=Math.hypot(...add(c,limb.p,-1))+.37*id;girth=limb.r
    }
    position.set(v,3*i);normals.set(n,3*i)
    meter[2*i]=u*tau*girth;meter[2*i+1]=along1
    // Whole furrows around the limb, so the pattern closes on itself.
    const furrows=Math.max(4,Math.round(tau*girth/(id?.045:.03)))
    // They crowd together toward the tip of a limb, and grow shallow there.
    furrow[3*i]=u*furrows;furrow[3*i+1]=furrows;furrow[3*i+2]=Math.sqrt(d.mature)*clamp(girth/.05,0,1)*(id?1-.8*t:1)
  }
  return {position,normal:normals,meter,furrow}
}
// Place the sprigs of each cluster at a fixed blade size. A sprig is a square
// print folded along its diagonal vein. Move one that would leave the outline
// inward whole, without squeezing its leaves.
export function poseLeaves(cage:Cage,p:Profile,d:Size,s:ReturnType<typeof skeleton>){
  const {count}=cage,position=new Float32Array(3*count),normals=new Float32Array(3*count),sheet=new Float32Array(3*count),shade=new Float32Array(count)
  const needle=p.blade.form==='needle',full=sprig(p.blade),{X,Z}=s,{h,base}=d
  const corner:V[]=[],tilt:V[]=[],glow=[1,1,1,1]
  let id=-1,slot=-1,size=0,light=1,flip=false,sprigs=0
  // The leaves of each arm form one rounded mass, so a crown has lobes and
  // creases. The masses near the tip are smaller, which rounds off the top.
  const least=Math.min(X,Z),masses=new Map<number,{at:V,wide:number,tall:number,tone:number}>()
  function mass(n:number){
    let m=masses.get(n)
    if(!m){
      const arm=s.limbs[n],at=along(arm,.9)
      const wide=(.43+.15*chance(n,1,12))*least*Math.min(1,.5+.9*arm.reach/least),tall=(.72+.2*chance(n,2,12))*wide
      const k=Math.min(1,(1.04-wide/least)/(Math.hypot(at[0]/X,at[2]/Z)||1))
      at[0]*=k;at[2]*=k;at[1]=clamp(at[1]+.25*tall,base+.9*tall,h-tall)
      masses.set(n,m={at,wide,tall,tone:.86+.28*chance(n,3,12)})
    }
    return m
  }
  function place(){
    const cluster=Math.floor(slot/PARTS),part=slot%PARTS,rnd=(k:number)=>chance(id,slot,k)
    // Most sprigs stand on the shoot. The others fill the crown behind it.
    const shoot=s.limbs[id],lateral=s.limbs[shoot.parent],inner=!needle&&part>4
    const limb=!inner?shoot:part<7?lateral:s.limbs[lateral.parent]
    const [small,large]=ROOM[+needle],room=(small+(large-small)*rnd(6))*limb.spray
    size=SPRIGS.findIndex(v=>v*full<=room+1e-9);if(size<0)size=SPRIGS.length-1
    const w=SPRIGS[size]*full,long=Math.SQRT2*w
    const t=!inner?(cluster+1)/CLUSTERS:part<7?.15+.8*rnd(9):.1+.7*rnd(9)
    const aim=heading(limb,t),side=unit(cross(aim,[0,1,0])),other=cross(side,aim)
    // Successive clusters take a quarter turn around the shoot.
    const roll=inner?2*Math.PI*rnd(0):cluster*Math.PI/2+(rnd(0)-.5)*.5
    const S=add([Math.cos(roll)*side[0],Math.cos(roll)*side[1],Math.cos(roll)*side[2]],other,Math.sin(roll)),face=cross(aim,S)
    const fan=(needle?0:inner?1.1:(part-2)*.8)+(rnd(1)-.5)*.5
    const vein=unit(add(add([Math.cos(fan)*aim[0],Math.cos(fan)*aim[1]-(needle?0:.12),Math.cos(fan)*aim[2]],S,Math.sin(fan)),face,(rnd(2)-.5)*(needle?.2:.9)))
    const across=unit(cross(face,vein)),out=cross(vein,across),fold=.16+.14*rnd(5)
    // Both halves keep their shape, so no blade stretches across the fold.
    const half=Math.sqrt(.5-fold*fold)*w
    corner[0]=add(along(limb,t),vein,(needle?-.5:-.06)*long)
    corner[2]=add(corner[0],vein,long)
    const middle=add(add(corner[0],vein,.5*long),out,-fold*w)
    corner[1]=add(middle,across,-half);corner[3]=add(middle,across,half)
    // Sprigs that stop at one height would cut the crown off level, so each has
    // a height of its own. A few stand out of their mass.
    const m=needle?undefined:mass(lateral.parent),loose=1+.4*rnd(10)**3
    const low=base+(needle?.08:.1)*(h-base)*rnd(7),high=(e:number)=>h-(h-base)*((needle?.08:.04)*rnd(8)+.2*Math.min(1,e*e))
    for(let pass=0;pass<4;pass++){
      let over=1,at=corner[0],lift=0,drop=0
      if(m&&part<7){
        let far=loose,out=corner[0]
        for(const v of corner){
          const o=add(v,m.at,-1),k=Math.hypot(o[0]/m.wide,o[1]/m.tall,o[2]/m.wide)
          if(k>far){far=k;out=o}
        }
        if(far>loose)for(let k=0;k<4;k++)corner[k]=add(corner[k],out,loose/far-1)
      }
      for(const v of corner){
        const e=Math.hypot(v[0]/X,v[2]/Z)
        if(e>over){over=e;at=v}
        lift=Math.max(lift,low-v[1]);drop=Math.max(drop,v[1]-high(e))
      }
      if(over>1||lift||drop){
        const shift:V=[at[0]*(1/over-1),drop?-drop:lift,at[2]*(1/over-1)]
        for(let k=0;k<4;k++)corner[k]=add(corner[k],shift,1.0005)
      }
    }
    light=(.88+.24*rnd(4))*(m?.tone??1);flip=rnd(3)<.5
    for(let k=0;k<4;k++){
      const v=corner[k],e=Math.hypot(v[0]/X,v[2]/Z)
      if(e>1){v[0]/=e;v[2]/=e}
      // Light the crown as a soft volume made of one mass for each arm, brighter
      // on top than below, and keep some of each sprig's tilt.
      glow[k]=m?1+.24*clamp((v[1]-m.at[1])/m.tall,-1,1):1
      const swell=unit(add(unit([v[0]/X,1.1*(v[1]-base)/(h-base)-.25,v[2]/Z]),m?unit(add(v,m.at,-1)):[0,0,0],1.1))
      tilt[k]=unit(add(swell,out,dot(out,swell)<0?-.45:.45))
    }
    sprigs++
  }
  for(let i=0;i<count;i++){
    if(cage.axis[i]!==id||cage.arc[i]!==slot){id=cage.axis[i];slot=cage.arc[i];place()}
    const k=cage.ring[i],v=corner[k],far=Math.hypot(v[0]/X,v[2]/Z)
    position.set(v,3*i);normals.set(tilt[k],3*i)
    const a=k===2||k===(flip?3:1)?1:0,b=k===2||k===(flip?1:3)?1:0
    sheet[3*i]=a;sheet[3*i+1]=b;sheet[3*i+2]=size
    shade[i]=clamp(.56+.38*far+.3*(v[1]-base)/(h-base),.56,1.06)*light*glow[k]
  }
  return {position,normal:normals,sheet,shade,sprigs}
}
