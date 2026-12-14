// Check the *drawn* slabs, risers, tables and walls, including storeys
// above/below. Physics headroom alone cannot catch these obstructions.
import {Vector3,Ray,Box3} from 'three'
import {fileURLToPath} from 'node:url'
import {mathSkin} from '../../src/math-skin.ts'
import {mathThreeSkin} from '../../src/m3-skin.ts'
import {optSkin} from '../../src/optometry-skin.ts'
import {davisSkin} from '../../src/davis-skin.ts'
import {instituteSkin} from '../../src/perimeter-shell.ts'
import {Batch} from '../../src/mesh.ts'
import {envSkin} from '../../src/environment-skin.ts'
import {languagesSkin} from '../../src/languages-skin.ts'
import {porterSkin} from '../../src/porter-skin.ts'
import {couttsSkin} from '../../src/coutts-skin.ts'
import {psychologySkin} from '../../src/psychology-skin.ts'
import {artsSkin} from '../../src/arts-skin.ts'
import {quantumSkin} from '../../src/quantum-skin.ts'
import {scienceSection} from '../../src/science-plan.ts'
import {scienceSkin} from '../../src/science-shell.ts'
import {museumSkin} from '../../src/eng-earth-shell.ts'
import {sciencesSkin} from '../../src/eng-sciences-shell.ts'
import {eastSection,museum,earthChem,physics} from '../../src/eng-east-plan.ts'
import {engineeringTwoSkin} from '../../src/eng-two-shell.ts'
import {engineeringSouthSkin} from '../../src/eng-south-shell.ts'
import {engineeringThreeSkin} from '../../src/eng-three-shell.ts'
import {cimSkin} from '../../src/eng-cim-shell.ts'
import {physicsSkin} from '../../src/eng-physics-shell.ts'
import {engineeringMapped} from '../../src/eng-plan.ts'
import {engineeringSkin} from '../../src/eng-shell.ts'
import {sixMapped} from '../../src/eng-six-plan.ts'
import {sixSkin} from '../../src/eng-six-shell.ts'
import {healthSkin} from '../../src/health-skin.ts'
import {where,labels} from '../../tests/world.mjs'
import {floor} from '../../tests/routes.mjs'
import {storeys} from '../../src/levels.ts'
import {local} from '../../src/geo.ts'

function tree(tris){
  const box=new Box3()
  for(const t of tris)box.union(t.box)
  if(tris.length<=13)return {box,tris}
  const d=box.getSize(new Vector3())
  const a=d.x>d.z&&d.x>d.y?'x':d.z>d.y?'z':'y'
  tris.sort((p,q)=>p.mid[a]-q.mid[a])
  const i=tris.length>>1
  return {box,left:tree(tris.slice(0,i)),right:tree(tris.slice(i))}
}
export function geometry(rooms,clip){
  const faces=[]
  for(const r of rooms){
    const m=r.m,pts=[]
    for(let i=0;i<m.positions.length;i+=3){
      pts.push(new Vector3(m.positions[i],m.positions[i+1]+r.y,m.positions[i+2]))
    }
    for(let i=0;i<m.indices.length;i+=3){
      const [a,b,c]=[pts[m.indices[i]],pts[m.indices[i+1]],pts[m.indices[i+2]]]
      const box=new Box3().setFromPoints([a,b,c])
      if(clip&&!clip.intersectsBox(box))continue
      faces.push({level:r.level,a,b,c,box,mid:box.getCenter(new Vector3()),kind:m.kinds[m.indices[i]]})
    }
  }
  const root=tree(faces)
  const ray=new Ray(),hit=new Vector3()
  return (src,to,clearance=.054)=>{
    ray.origin.copy(src)
    ray.direction.subVectors(to,src).normalize()
    let min=src.distanceTo(to)-clearance,result
    const find=n=>{
      if(!ray.intersectsBox(n.box)||n.box.distanceToPoint(src)>min)return
      if(n.tris){
        for(const t of n.tris)if(ray.intersectTriangle(t.a,t.b,t.c,false,hit)){
          const d=src.distanceTo(hit)
          if(d<min&&d>.035){min=d;result={p:hit.clone(),triangle:t}}
        }
      }else{find(n.left);find(n.right)}
    }
    find(root)
    return result
  }
}

export function shell(r,glass=false){
  const skin={MC:mathSkin,M3:mathThreeSkin,OPT:optSkin,DC:davisSkin,PI:instituteSkin,EV1:envSkin,EV2:envSkin,EV3:envSkin,ML:languagesSkin,LIB:porterSkin,QNC:quantumSkin,HLTH:healthSkin,BMH:healthSkin,AL:artsSkin,RCH:couttsSkin}[r.l.b.ref]
  const body=new Batch(),windows=new Batch()
  if(skin)skin(body,windows,r.l,labels,true)
  else if(r.l.b.ref==='PAS')psychologySkin(body,windows,r.l,labels,true)
  else if(engineeringMapped(r.l))engineeringSkin(body,windows,r.l,true)
  else if(sixMapped(r.l))sixSkin(body,windows,r.l,r.plan,true)
  else if(eastSection(r.l.b)===earthChem)sciencesSkin(body,windows,r.l,r.plan,true)
  else if(r.l.b.ref==='E3'&&eastSection(r.l.b))engineeringThreeSkin(body,windows,r.l,r.plan,true)
  else if(r.l.b.ref==='CIM'&&eastSection(r.l.b))cimSkin(body,windows,r.l,true)
  else if(r.l.b.ref==='E2'&&eastSection(r.l.b))engineeringTwoSkin(body,windows,r.l,r.plan,true)
  else if((r.l.b.ref==='CPH'||r.l.b.ref==='DWE')&&eastSection(r.l.b))engineeringSouthSkin(body,windows,r.l,r.plan,true)
  else if(eastSection(r.l.b)===physics)physicsSkin(body,windows,r.l,r.plan,true)
  else if(scienceSection(r.l.b))scienceSkin(body,windows,r.l,r.plan,true)
  else if(eastSection(r.l.b)===museum)museumSkin(body,windows,r.l,r.plan,true)
  else return []
  return (glass?[body,windows]:[body]).map(m=>{
    for(let j=0;j<m.positions.length;j+=3){
      const [x,z]=r.toRoom([m.positions[j],m.positions[j+2]])
      m.positions[j]=x
      m.positions[j+2]=z
    }
    return {m,y:0,level:m===body?'exterior':'window'}
  })
}

export function sightlines(key){
  const l=where(key),rs=storeys(l).map(level=>floor(l,level))
  const all=rs.flatMap(r=>r.screens.map(sc=>({...sc,r,seats:[],hits:[],rays:0})))
  for(const r of rs)for(const [type,items] of r.items.entries){
    if(!/^(chair-|pas-gold|pas-black|m3-chair|auditorium|al-seat|al-tablet|swivel|dc-swivel)/.test(type))continue
    for(const mat of items){
      const e=mat.elements,owner=r.chairOwners.get(mat)
      let best,weight=Infinity
      const x=e[12],y=e[13]+r.y+1.206,z=e[14]
      if(owner){
        const displays=all.filter(screen=>screen.owner===owner)
        if(displays.length){
          // Paired screens share users. Trace to both surfaces.
          for(const screen of displays)screen.seats.push(new Vector3(x,y,z))
          continue
        }
      }
      for(const screen of all){
        const {r:q,a,w,h}=screen
        if(screen.owner)continue
        if(q!==r&&(key!=='QNC'||r.level!==1||q.level!==0))continue
        const [u,v]=local(0,0,-a,x-screen.x,z-screen.z)
        if(v<.4||v>27||Math.abs(u)>w*1.844+1.85||Math.abs(screen.y+q.y-y)>5.35)continue
        const score=Math.hypot(u,v)
        if(score>weight)continue
        const facing=(e[8]*(screen.x-x)+e[10]*(screen.z-z))/score
        if(key==='AL'){
          if(type!=='swivel'&&!type.startsWith('al-'))continue
          if((screen.z>0)!==(type==='swivel')||((screen.x>0)!==(x>(type==='swivel'?0:3))))continue
        }else if(key==='HLTH'){
          if(type!=='chair-grey'||z<6||z>34||x>29)continue
        }else if(key==='QNC'){
          if(q.level===0?type!=='auditorium'||Math.abs(u)>6:type!=='chair-grey'||Math.abs(u)>9||v>11.5)continue
        }else if(q.at(...q.world(x,z))!==q.at(...q.world(...local(screen.x,screen.z,a,0,1.4)))||score>13||facing<.185)continue
        best=screen;weight=score
      }
      if(best)best.seats.push(new Vector3(x,y,z))
    }
  }
  const layers=[...rs,...shell(rs[0])]
  return all.map(({r,x,z,y,a,w,h,seats,owner})=>{
    const points=[]
    for(const f of [-.415,0,.415])for(const g of [-.391,0,.391]){
      const [u,v]=local(x,z,a,f*w,.08)
      points.push(new Vector3(u,r.y+y+g*h,v))
    }
    const clip=new Box3().setFromPoints([...seats,...points]).expandByScalar(.02)
    const trace=geometry(layers,clip)
    const hits=new Map(),obstructions=[]
    for(const p of seats){
      let k=0
      for(const [i,target] of points.entries()){
        const result=trace(p,target,.001)
        if(!result)continue
        const {triangle:t}=result
        const id=t.level+' '+t.kind+' '+t.mid.toArray().map((v,i)=>(v-(i===1?r.y:0)).toFixed(2)).join(',')
        hits.set(id,(hits.get(id)||0)+1)
        k++
      }
      obstructions.push(k)
    }
    return {level:r.level,x,z,owner,seats:seats.length,rays:points.length*seats.length,
      bySeat:obstructions,obscured:obstructions.reduce((a,b)=>a+b,0),hidden:obstructions.filter(n=>n>4).length,
      blocked:[...hits].sort((a,b)=>b[1]-a[1]).slice(0,5)}
  })
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const key of process.argv.slice(2))for(const q of sightlines(key)){
    const {level,x,z,seats,rays,obscured,hidden,blocked}=q
    console.log(key,level,x.toFixed(1),z.toFixed(1),seats,'seats',hidden,'hidden',obscured+'/'+rays,'rays blocked')
    if(process.env.ALL&&blocked.length)console.log(blocked.map(([a,n])=>n+'× '+a).join('   '))
  }
}
