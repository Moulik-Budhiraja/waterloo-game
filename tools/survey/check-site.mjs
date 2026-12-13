// Compare the metre grid on independent city orthoimagery, terrain and
// building surface observations. Blue dots are surveyed entrances. Green
// bars show the actual world apertures. Orange is the registered drawing.
import {join} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Atlas} from '../streets-source.mjs'
import {offset,getElevations} from '../elevation.mjs'
import {where,plan,labels} from '../../tests/world.mjs'
import {Room} from '../../src/room.ts'
import {bounds,local,inRing} from '../../src/geo.ts'
import {swings,massing} from './fitments.mjs'
import {draft} from './draft.mjs'

const [,,source,city,out,...keys]=process.argv
const atlas=new Atlas(city,+(process.env.LAYER||42)),dsm=await getElevations(source,'dsm'),dtm=await getElevations(source,'dtm')
mkdirSync(out,{recursive:true})
for(const entry of keys){
  let [code,fl]=entry.split('-')
  const l=where(code==='E7'?'PSE':code),r=new Room(l,plan,labels)
  const {origin,yaw}=r
  const [x0,z0,x1,z1]=bounds(r.outer),cx=(x0+x1)/2,cz=(z0+z1)/2
  const w=Math.ceil(x1-x0+35),d=Math.ceil(z1-z0+35),scale=Math.min(10,1198/w,967/d)
  const [x,z]=r.world(cx,cz)
  const {canvas,ctx}=await atlas.crop(x,z,w,d,yaw,scale)
  const surface=createCanvas(canvas.width,canvas.height),f=surface.getContext('2d')
  const base=dsm[offset(...origin)]
  let roads=0,ground=0,roof=0
  for(let j=0;j<d;j++)for(let i=0;i<w;i++){
    const u=cx+i+.5-w/2,v=cz+j+.5-d/2
    const s=offset(...r.world(u,v)),h=dsm[s]-dtm[s]
    if(inRing(u,v,r.outer)){
      if(h>3.3)roof++;else ground++
    }
    f.fillStyle=h<2?'#eeeef2':'hsl('+Math.max(0,224-h*6)+',45%,'+(71-Math.min(h*1.15,38))+'%)'
    f.fillRect(i*scale,j*scale,scale+1,scale+1)
    if((j%5)===1&&(i%5)===3){
      f.fillStyle=h<13?'#161c28':'#ffffff';f.font='9px Arial'
      f.fillText(h.toFixed(1),i*scale-5,j*scale+6)
    }
  }
  function setup(g){
    g.translate(canvas.width/2,canvas.height/2);g.scale(scale,scale);g.translate(-cx,-cz)
    g.lineJoin='round'
  }
  for(const g of [ctx,f]){
    setup(g)
    g.strokeStyle=g===ctx?'#ffffff99':'#18242688';g.lineWidth=1.5/scale
    g.beginPath();for(const [u,v] of r.outer)g.lineTo(u,v);g.closePath();g.stroke()
    for(const p of l.b.entries||[]){
      g.beginPath();g.arc(...r.toRoom(p),.71,0,2*Math.PI)
      g.fillStyle='#24a3ff';g.fill();g.lineWidth=1/scale;g.strokeStyle='#fff';g.stroke()
    }
    for(const door of l.doors){
      const [u,v]=r.toRoom([door.x,door.z]),a=door.yaw-r.yaw
      g.strokeStyle='#38ee7c';g.lineWidth=.39
      g.beginPath();g.moveTo(...local(u,v,a,-door.w/2,0));g.lineTo(...local(u,v,a,door.w/2,0));g.stroke()
    }
  }
  const parents=process.env.PAGES,registered=process.env.STACKS
  if(parents&&registered&&existsSync(join(registered,code+'.json'))){
    const cfg=JSON.parse(readFileSync(join(registered,code+'.json')))
    const key=code+'-'+(fl||(code==='LIB'?'02':'01'))
    const b=cfg[key],page=draft(join(parents,key+'.pdf'))
    const solids=massing(page,b),g=ctx
    g.fillStyle='#ff924bd1'
    for(const [x,z,u,v] of solids.rect)g.fillRect(x,z,Math.max(.144,u-x),Math.max(.144,v-z))
    g.fillStyle='#ffee40'
    for(const [x,z,k,w] of swings(page,b))g.fillRect(x-(k?.15:w*.5),z-(k?w*.5:.15),k?.3:w,k?w:.3)
  }
  writeFileSync(join(out,entry+'-plan.png'),canvas.toBuffer('image/png'))
  writeFileSync(join(out,entry+'-roof.png'),surface.toBuffer('image/png'))
  console.log(entry,(100*roof/(ground+roof)).toFixed(1),origin.map(v=>+v.toFixed(3)),+yaw.toFixed(6),l.b.entries?.length||0,l.doors.length)
}
