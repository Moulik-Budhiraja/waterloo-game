import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {sha} from '../asset-pipeline/measure.mjs'

const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<=t,a+' != '+b)
const limits=points=>[...['x','y'].map(k=>Math.min(...points.map(p=>p[k]))),...['x','y'].map(k=>Math.max(...points.map(p=>p[k])))]
const legacy=['metal','border','green','ink','red']
function inkEdges(tris){
  const open=new Map()
  for(const tri of tris)for(let i=0;i<3;i++){
    const a=tri[i],b=tri[(i+1)%3],key=[a.toArray().join(),b.toArray().join()].sort().join('|')
    if(!open.delete(key))open.set(key,[a.x,a.y,b.x-a.x,b.y-a.y])
  }
  return [...open.values()]
}
// Sample the original Beziers against edges of the *reimported ink*, in each
// side's reading frame. Internal triangulation edges cannot mask missing ink.
function curveError(segments,run){
  let max=0,worst
  for(const ring of run.rings){
    let previous=ring[0]
    for(const cmd of [...ring.slice(1),ring[0]]){
      const points=[...previous,...cmd]
      for(let i=0;i<=16;i++){
        const p=points.slice(),t=i/16
        for(let n=p.length;n>2;n-=2)for(let j=0;j<n-2;j++)p[j]+=t*(p[j+2]-p[j])
        const x=p[0]*(run.scale??1)+(run.offset??0),y=p[1]*(run.scale??1)+(run.scale?run.baseline:0)
        let best=Infinity
        for(const [u,v,dx,dy] of segments){
          const a=x-u,b=y-v,k=Math.max(0,Math.min(1,(a*dx+b*dy)/(dx*dx+dy*dy)))
          best=Math.min(best,(a-k*dx)**2+(b-k*dy)**2)
        }
        if(best>max*max){max=Math.sqrt(best);worst=[run.literal,x,y,cmd]}
      }
      previous=cmd.slice(-2)
    }
  }
  assert.ok(max<=.25,'chord error '+max+' '+JSON.stringify(worst))
  return max
}
function capitals(ink,cap){
  const groups=[]
  for(const p of ink.sort((a,b)=>a.x-b.x)){
    // Project full triangles instead of inferring a gap from sparse vertices.
    const last=groups.at(-1)
    if(!last||last.end<p.x-.001)groups.push({end:p.end,pts:p.pts.slice()})
    else {last.pts.push(...p.pts);last.end=Math.max(last.end,p.end)}
  }
  assert.equal(groups.length,4)
  return groups.map(({pts},i)=>{
    const [l,b,r,t]=limits(pts),height=t-b,ratio=(r-l)/height
    near(height,cap+(i%2?0:3),.25)
    assert.ok(Math.abs(ratio-[.53,.50,.56,.55][i])<.04)
    return {letter:'STOP'[i],height,ratio}
  })
}
export async function inspect(dir,asset,face,level){
  const id=face.entry.id,name=id+'-l'+level+'.glb',file=asset.files[name]
  const bytes=readFileSync(join(dir,name))
  assert.equal(sha(bytes),file.sha256)
  assert.equal(file.colourDraws,1)
  assert.equal(file.textureBytes,0)
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const {geometry:g}=scene.getObjectByName('part__panel__sheet__l'+level)
  const {position,uv,uv1,normal,color}=g.attributes
  assert.ok(uv&&uv1&&color&&normal)
  const palette=face.layout?.colours??[]
  const channels=legacy.concat(palette.map(c=>'sheet-'+c.key))
  const sideGroups=new Map(),records={}
  for(let i=0;i<g.index.count;i+=3){
    const indices=[0,1,2].map(k=>g.index.getX(i+k)),v=indices[0]
    const region=uv1.getX(v),side=uv1.getY(v),key=side+'/'+channels[region]
    assert.ok(channels[region]&&[0,1,-1].includes(side))
    const r=records[key]??={region,side,film:palette[region-5]?.film??[0,1,.18,1,.18][region],print:region!==0,light:palette[region-5]?.light??0,
      uv:[Infinity,Infinity,-Infinity,-Infinity],triangles:0}
    r.triangles++
    const tri=indices.map(j=>{
      assert.equal(uv1.getX(j),region);assert.equal(uv1.getY(j),side)
      const u=uv.getX(j),v=uv.getY(j)
      r.uv=[Math.min(r.uv[0],u),Math.min(r.uv[1],v),Math.max(r.uv[2],u),Math.max(r.uv[3],v)]
      const p=new Vector3().fromBufferAttribute(position,j).multiplyScalar(1000)
      if(region>=2){
        near(p.x,u*1000);near(p.y,side*v*1000)
        near(side,normal.getZ(j))
        p.x*=side
      }
      return p
    })
    if(!sideGroups.has(key))sideGroups.set(key,[])
    sideGroups.get(key).push(tri)
  }
  const measured=[]
  for(const s of face.layout?.sides??[]){
    const get=key=>sideGroups.get(s.normal+'/'+key)
    if(palette.length){
      const runs=[]
      if(!level)for(const run of s.runs){
        const ink=get('sheet-'+run.channel)
        const [l,b,r,t]=run.bounds
        const tris=ink?.filter(tri=>tri.every(p=>p.x>=l-.3&&p.x<=r+.3&&p.y>=b-.3&&p.y<=t+.3))
        assert.ok(tris?.length,'missing ink '+id+' '+run.literal)
        const box=limits(tris.flat())
        run.bounds.forEach((n,i)=>near(n,box[i],.26))
        runs.push({box,curveError:curveError(inkEdges(tris),run)})
      }
      assert.ok(Object.values(records).some(r=>r.side===s.normal),'unprinted side '+id)
      measured.push({side:s.side,runs})
      continue
    }
    const ink=get('ink'),points=ink.flat(),edges=inkEdges(ink)
    const field=limits(get(face.entry.family==='ra-1'?'red':'green').flat())
    near(field[3]-field[1],face.layout.field)
    const runs=s.runs.map(run=>{
      const pts=points.filter(p=>p.x>=run.bounds[0]-.5&&p.x<=run.bounds[2]+.5)
      assert.ok(pts.length)
      const box=limits(pts)
      if(!level)run.bounds.forEach((n,i)=>near(n,box[i],.26))
      return {box,...(!level?{curveError:curveError(edges,run)}:{})}
    })
    const row={side:s.side,field,runs}
    if(!level&&face.entry.family==='ra-1'){
      row.capitals=capitals(ink.map(pts=>({x:limits(pts)[0],end:limits(pts)[2],pts})),s.runs[0].cap)
      assert.deepEqual(Object.keys(records).filter(k=>k.startsWith('-1/')),[])
    }
    measured.push(row)
  }
  return {version:1,digest:file.sha256,part:'panel',slot:'sheet',primitive:0,regions:records,measured}
}
