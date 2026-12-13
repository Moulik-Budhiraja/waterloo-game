// Stationing along the roads. Survey cross sections use metres right of the
// direction below as positive. These are guide points, not lane centres.
import {local,clamp,lerp,segments} from '../src/geo.ts'
import {writeFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {upstream,downstream,uptown} from './streets-approaches.mjs'
import {Atlas} from './streets-source.mjs'
export const guides={
  columbia:[[-1125,-145],[-735,-336],[-483,-459],[-352,-525],[-115,-642],[88,-738],[167,-776],[353,-867],[544,-959],[595,-984],[667,-1019]],
  hagey:[[-316,-452],[-351.6,-524],[-421,-662],[-491,-804]],
  university:[[96,1069],[48,1012],[38,998],[20,967],[9,945],[1,921],[-4,898],[-6,878],[-6,821],[-4,791],[1,758],[10,725],[22,693],[44,642],[131,410],[236,142],[301,-31],[329,-101],[344,-129],[362,-156],[382,-177],[413,-202],[464,-227],[646,-318],[755,-372],[836,-416],[1010,-504]],
  westmount:[[-1115,72],[-1064,96],[-1024,109],[-990,117],[-956,120],[-927,119],[-889,116],[-793,99],[-742,90],[-715,89],[-686,91],[-658,96],[-634,104],[-600,119],[-575,135],[-549,157],[-525,182],[-387,366],[-347,409],[-312,439],[-267,467],[-145,544],[-80,583],[-41,606],[43,642],[81,657],[121,679],[163,715],[186,738],[199,756],[219,786],[237,828],[255,880],[292,993],[324,1063]],
  phillip:[[25,-1079.5],[68.5,-986.6],[94.7,-929.6],[105.2,-904.7],[118,-878],[167,-776],[227,-664],[306,-518],[464,-227]],
  seagram:[[233,139],[305,166],[415,211],[435,215],[450,215],[463,212],[475,207],[486,201],[493,193],[543,128],[558,110],[574,97],[722,-19],[908,-169],[985,-230]],
  ring:[[168,122],[158,137],[150,155],[142,177],[82,351],[75,369],[65,382],[52,392],[33,399],[19,400],[12,400],[-4,395],[-38,381],[-56,370],[-70,358],[-92,337],[-108,315],[-117,295],[-124,280],[-134,246],[-142,194],[-153,107],[-161,57],[-167,33],[-201,-65],[-210,-87],[-223,-103],[-235,-111],[-248,-117],[-402,-169],[-424,-177],[-447,-191],[-462,-205],[-474,-220],[-486,-246],[-491,-264],[-492,-291],[-490,-316],[-487,-330],[-480,-348],[-471,-361],[-457,-377],[-439,-393],[-407,-409],[-338,-441],[-307,-456],[-273,-474],[-231,-495],[-148,-534],[-136,-540],[-123,-543],[-114,-544],[-104,-543],[-86,-538],[-69,-529],[-56,-517],[-43,-494],[-2,-411],[25,-365],[46,-336],[85,-285],[141,-224],[175,-193],[224,-152],[259,-124],[271,-113],[280,-102],[286,-88],[288,-74],[288,-61],[282,-41],[258,10],[246,32],[233,49],[208,75],[178,109],[168,122]],
  mainEntry:[[173,115],[233,139]],
  lester:[[353,-867],[358,-858],[641,-332],[650,-319],[658,-311],[824,-103]],
  albert:[[487,-1075],[547,-960],[551,-949],[566,-921],[835,-416],[981,-234],[1077,-113]],
  sunview:[[574,-688],[739,-373],[743,-365],[747,-360],[750,-357],[801,-296]],
  hickory:[[474,-640],[526,-665],[574,-688],[655,-729],[664,-733],[672,-738],[751,-780],[843,-805],[980,-844]],
  tompa:[[-831,-652],[-816,-658],[-528,-799],[-496,-815],[-460,-832],[-346,-891]],
  keats:[[-6,821],[-17,820],[-41,819.7],[-66,822],[-76,824],[-86,827.5],[-96,832.3],[-110.6,841],[-119.5,847.6],[-137.9,863.1],[-230,940],[-285,984],[-366,1055]],
  bauer:[[237,828],[245,814],[251,807],[286,779],[308,762],[339,736],[347,729],[365,707],[377,687],[400,661],[426,638],[461,616],[501,593],[519,585],[543,577],[558,573],[576,569],[595,567],[670,557],[745,547],[797,541],[850,533],[896,528],[914,529],[930,531],[958,539],[1045,566]],
}
export function surveyGuide(key){
  const loop=key==='ring',base=Array.isArray(key)?key:guides[key]??uptown[key]
  const pre=upstream[key]||[],post=downstream[key]||[]
  const points=pre.concat(base,post),list=[...segments(points)]
  const start=-list.slice(0,pre.length).reduce((sum,[,,d])=>sum+d,0)
  const end=list.reduce((sum,[,,d])=>sum+d,start),first=Math.floor(start),reach=loop?5:9
  const linear=s=>{
    if(loop)s=(s%end+end)%end
    s-=start
    for(const [a,b,d] of list){
      if(s<=d||b===points.at(-1))return [lerp(a[0],b[0],s/d),lerp(a[1],b[1],s/d)]
      s-=d
    }
  }
  const samples=[]
  for(let i=first-reach-2;i<=end+reach+3;i++)samples.push(linear(i))
  const smoothed=[]
  for(let i=first-2;i<=end+3;i++){
    let u=0,v=0
    for(let j=0;j<=2*reach;j++){
      const [x,z]=samples[i-first+2+j]
      u+=x;v+=z
    }
    smoothed.push([u/(2*reach+1),v/(2*reach+1)])
  }
  function pos(s){
    const k=Math.floor(s),t=s-k,a=smoothed[k-first+2],b=smoothed[k-first+3]
    return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
  }
  function frame(s){
    s=clamp(s,start,end)
    const [x,z]=pos(s),[u,v]=pos(s-1),[m,n]=pos(s+1)
    return {x,z,yaw:Math.atan2(v-n,m-u)}
  }
  function at(s,o=0){
    const {x,z,yaw}=frame(s)
    return local(x,z,yaw,0,o)
  }
  function nearest(x,z){
    let result=0,min=Infinity
    for(let i=first;i<=end;i++){
      const [u,v]=smoothed[i-first+2],d=(x-u)**2+(z-v)**2
      if(d<min){result=i;min=d}
    }
    const p=frame(result),[dx,v]=local(0,0,-p.yaw,x-p.x,z-p.z)
    return [result+dx,v]
  }
  return {start,end,at,frame,nearest}
}
// Produce straightened strips for comparison, with a one-metre ruler at both
// ends. Each transverse sample follows the local normal, including on bends.
export async function proof(atlas,key,file,scale=5,span=20){
  const basis=surveyGuide(key),width=300,begin=Math.floor(basis.start/width)*width,body=span*2*scale,pad=27,n=Math.ceil((basis.end-begin)/width)
  const c=createCanvas(width*scale,n*(body+pad)),g=c.getContext('2d')
  g.fillStyle='#152025';g.fillRect(0,0,c.width,c.height)
  for(let row=0;row<n;row++){
    const y=row*(body+pad),top=y+pad
    g.save()
    g.beginPath();g.rect(0,top,c.width,body);g.clip()
    let x=0
    while(x<c.width&&x/scale+begin+row*width<=basis.end){
      const w=Math.min(20*scale,c.width-x),s=begin+row*width+(x+w/2)/scale
      const p=basis.frame(s)
      const crop=await atlas.crop(p.x,p.z,30,span*2+12,p.yaw,scale)
      for(let j=0;j<w;j++){
        const q=basis.frame(begin+row*width+(x+j+.5)/scale)
        const [u,v]=local(0,0,-p.yaw,q.x-p.x,q.z-p.z)
        g.save();g.beginPath();g.rect(x+j,top,1,body);g.clip()
        g.translate(x+j+.5,top+body/2)
        g.rotate(q.yaw-p.yaw)
        g.drawImage(crop.canvas,-crop.width/2-u*scale,-crop.height/2-v*scale);g.restore()
      }
      x+=w
    }
    g.restore()
    for(let i=0;i<=width;i+=10){
      g.fillStyle=i%50?'#bbc6cc':'#fbb255';g.font='12px Arial';g.textAlign='center';g.fillText(begin+row*width+i,clamp(i*scale,16,c.width-16),y+19)
      g.fillStyle=i%50?'#00223340':'#ffc31a99';g.fillRect(i*scale,top,1,body)
    }
    for(let j=-span;j<=span;j+=2){
      g.fillStyle=j===0?'#10fcbbc0':j%10===0?'#30ffcf88':'#00000025'
      g.fillRect(0,top+body/2+j*scale,c.width,1)
      if(j%4!==0)continue
      g.fillStyle='#12262ecc';g.fillRect(0,top+body/2+j*scale-7,24,14);g.fillRect(c.width-24,top+body/2+j*scale-7,24,14)
      g.fillStyle='#fff';g.fillText(j,12,top+body/2+j*scale+4);g.fillText(j,c.width-12,top+body/2+j*scale+4)
    }
  }
  writeFileSync(file,c.toBuffer('image/jpeg',94))
}
if(import.meta.main){
  const [dir,out,layer,...keys]=process.argv.slice(2)
  const atlas=new Atlas(dir,+layer,4)
  for(const key of keys)await proof(atlas,key,out+'/'+key+'-'+layer+'.jpg')
}
