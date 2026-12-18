// node references.mjs OUTPUT (after audit.mjs > OUTPUT/results.json)
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {ground,plan} from '../../../../tests/world.mjs'
import {insideWorld} from '../../../../src/geo.ts'
const out=process.argv[2],{rows,routes}=JSON.parse(readFileSync(join(out,'results.json')))
const project=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const utm=([x,z])=>project.forward([-80.542+x/80920,43.47-z/111110])
const centers=[[-35,1280],[1265,-101],[965,-740],[585,-1088],[-1260,340],[-1290,302],[-1216,266],[-1210,200],[-593,1116],[-1152,528],[833,961],[689,-999],[-1143,440],[-1140,580]]
const urls=[]
for(const [i,[x,z]] of centers.entries()){
 const [a,b]=utm([x,z]),r=i<2?85:55,S=550,k=S/(2*r)
 const canvas=createCanvas(S*3,S+68),g=canvas.getContext('2d')
 g.fillStyle='#152334';g.fillRect(0,0,S*3,S+68)
 for(const [layer,label] of [[44,'Waterloo 44   Spring 2026'],[43,'Waterloo 43   Summer 2025'],[0,'Game cover   Red tint outside play limit']]){
  g.save()
  g.fillStyle='white';g.font='bold 17px Arial';g.fillText(label,12,23)
  g.translate(0,34);g.beginPath();g.rect(0,0,S,S);g.clip()
  const xy=p=>{
   const [e,n]=layer?utm(p):p
   return layer?[275+(e-a)*k,275+(b-n)*k]:[275+(e-x)*k,275+(n-z)*k]
  }
  function line(path,color,w){
   g.beginPath()
   for(const p of path)g.lineTo(...xy(p))
   g.lineWidth=w;g.strokeStyle=color;g.stroke()
  }
  if(layer){
   const url='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:'+layer+'&bbox='+[a-r,b-r,a+r,b+r]+'&bboxSR=26917&imageSR=26917&size=1100,1100&format=jpg&f=image'
   const file=join(out,layer+'-'+i+'.jpg')
   urls.push(url)
   if(!existsSync(file))execFileSync('curl',['-fsSL','--retry','2',url,'-o',file])
   g.drawImage(await loadImage(file),0,0,S,S)
  }else{
   const tile=createCanvas(S,S),ctx=tile.getContext("2d"),pixels=ctx.createImageData(S,S)
   for(let h=0;h<S;h++)for(let j=0;j<S;j++){
    const u=x+(h-275)/k,v=z+(j-275)/k
    const color=[0xcccccc,0x8da768,0x466245,0xdddddd,0xaaaaaa,0x666666][ground.surface(u,v)]??0xffffff
    const t=insideWorld(u,v)?1:.65,j0=4*(j*S+h)
    pixels.data[j0]=(color>>16)*t+220*(1-t)
    pixels.data[j0+1]=((color>>8)&255)*t+50*(1-t)
    pixels.data[j0+2]=(color&255)*t+50*(1-t)
    pixels.data[j0+3]=255
   }
   ctx.putImageData(pixels,0,0)
   g.drawImage(tile,0,0)
   for(const {edges,origin} of plan.layouts)if(Math.hypot(origin[0]-x,origin[1]-z)<180)
    for(const e of edges)line([e.a,e.b],'#171a21',1.3)
  }
  for(const t of routes){
   line(t.route,'#17293c',4);line(t.route,'#31e9ff',2)
   if(t.failed)line([t.route.at(-1),t.failed.end],'#ff8550',3)
  }
  for(const t of rows){
   const [u,v]=xy(t.point)
   if(u<0||u>S||v<0||v>S)continue
   const focus=routes.some(r=>r.id===t.id)
   g.fillStyle=focus?'#ff3252':'#fff'
   g.beginPath();g.arc(u,v,focus?5:3,0,2*Math.PI);g.fill()
   const suffix=String(t.id).slice(-4)
   g.font='bold 13px Arial';g.lineWidth=3;g.strokeStyle='#14202c'
   const h=u+(suffix==='8221'?-40:6)
   g.strokeText(suffix,h,v-4);g.fillText(suffix,h,v-4)
  }
  g.restore();g.translate(S,0)
 }
 g.resetTransform();g.fillStyle='white';g.font='16px Arial'
 g.fillText('North up    '+2*r+' m square    Centre '+x+', '+z+'    Dots show game openings by ID suffix    Cyan shows test walks only    Orange marks failed attempts to reach excluded stops',12,S+57)
 writeFileSync(join(out,'plate-'+i+'.jpg'),canvas.toBuffer('image/jpeg',94))
}
writeFileSync(join(out,'references.txt'),urls.join('\n')+'\n')
