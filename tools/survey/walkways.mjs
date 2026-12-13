// Register the University basemap with the ground imagery and the matching
// raw laser survey. Distances are metres in the same local frame as the game.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {Atlas} from '../streets-source.mjs'
import {bounds} from '../../src/geo.ts'

export function campusRegistration(folder) {
  const {stats,evaluated}=JSON.parse(readFileSync(join(folder,'cloud-fit-campus.json')))
  const hits=evaluated.filter(({f,L})=>f.len>96&&f.len/L>.626&&Math.hypot(f.x-stats.x,f.z-stats.z)<1.12)
  return function project([x,z]){
    let dx=stats.x*.4,dz=stats.z*.4,n=.4
    for(const {x:u,z:v,f} of hits){
      const w=Math.min(1,f.len/216)/(1+((x-u)**2+(z-v)**2)/15252)**1.64
      dx+=w*f.x;dz+=w*f.z;n+=w
    }
    return [x+dx/n,z+dz/n]
  }
}

export function universityMap(folder,transform=campusRegistration(folder)){
  const map=JSON.parse(readFileSync(join(folder,'survey.json')))
  for(const key in map)map[key]=map[key].map(([p,...holes])=>({p:p.map(transform),holes:holes.map(r=>r.map(transform))}))
  return map
}

export function trace(g,{p,holes},closed=true){
  g.beginPath()
  for(const line of holes?[p,...holes]:[p]){
    g.moveTo(...line[0])
    for(let k=1;k<line.length;k++)g.lineTo(...line[k])
    if(closed)g.closePath()
  }
}

export function windowTest(x,z,r){
  return a=>{
    const [x0,z0,x1,z1]=bounds(a.p)
    return x1>=x-r&&z1>=z-r&&x0<x+r&&z0<z+r
  }
}

export async function view(a,x,z,w,d,yaw,scale){
  const {ctx:g,canvas}=await a.crop(x,z,w,d,yaw,scale)
  g.translate(canvas.width/2,canvas.height/2)
  g.scale(scale,scale);g.rotate(yaw);g.translate(-x,-z)
  const inside=windowTest(x,z,Math.hypot(w,d)*.5+5)
  return {g,canvas,inside}
}

if(import.meta.main){
  const [work,city,...crops]=process.argv.slice(2)
  const atlas=new Atlas(city,Number(process.env.YEAR)||44),map=universityMap(work)
  const game=JSON.parse(readFileSync('public/assets/campus.json'))
  for(const crop of crops){
    const [name,...nums]=crop.split(',')
    const [x,z,w=100,d=84,yaw=0,scale=9]=nums.map(Number)
    const {g,canvas,inside}=await view(atlas,x,z,w,d,yaw,scale)
    const save=label=>writeFileSync(join(work,name+'-'+label+'.jpg'),canvas.toBuffer('image/jpeg',92))
    save('image')
    g.save()
    for(const [items,color] of [[game.areas.filter(a=>a.type==='paved'),'#4bfff3'],[game.blocks,'#ffe853']]){
      g.lineWidth=1.4/scale;g.strokeStyle=color
      for(const f of items)if(inside(f)){trace(g,f);g.stroke()}
    }
    for(const f of game.streets)if(!f.sky&&inside(f)&&['foot','bike','steps'].includes(f.type)){
      trace(g,f,false)
      g.strokeStyle='#ff334566';g.lineWidth=f.w;g.stroke()
      g.strokeStyle='#ff3355';g.lineWidth=1.4/scale;g.stroke()
    }
    save('game');g.restore()
    for(const [items,color] of [[map.sidewalk,'#4bfff3'],[map.drive,'#f97b46'],[map.buildings,'#ffe853']]){
      g.lineWidth=1.43/scale;g.strokeStyle=color
      for(const f of items)if(inside(f)){trace(g,f);g.stroke()}
    }
    save('both')
    const {g:m,canvas:out}=await view(atlas,x,z,w,d,yaw,scale)
    for(const [items,color] of [[map.sidewalk,'#4bfff3'],[map.drive,'#f97b46'],[map.buildings,'#ffe853']]){
      m.lineWidth=1.6/scale;m.strokeStyle=color
      for(const f of items)if(inside(f)){trace(m,f);m.stroke()}
    }
    writeFileSync(join(work,name+'-survey.jpg'),out.toBuffer('image/jpeg',94))
  }
}
