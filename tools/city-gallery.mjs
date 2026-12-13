import {clamp,inRing} from '../src/geo.ts'
import {galleryId,galleryBase,galleryDoor,galleryLocal,galleryWorld,galleryOutline,galleryLanding,gallerySteps,gallerySouth,galleryPublic,galleryRamp} from '../src/city-gallery-plan.ts'
const point=(u,v)=>galleryWorld(u,v).map(k=>+k.toFixed(3))
const projected=p=>p.map(q=>point(...q))

export function galleryMap(blocks,areas,streets){
  const b=blocks.find(b=>b.id===galleryId)
  if(!b)return
  delete b.city
  Object.assign(b,{p:projected(galleryOutline),name:'Canadian Clay and Glass Gallery',ref:'CCGG',kind:'museum',
    base:galleryBase,h:12.28,levels:2,publicLevels:1,visit:true,entries:[point(galleryDoor.u,0)]})
  // The north ramp joins the public sidewalk. The split walk in front
  // descends to Erb on either side of the small sculpture garden.
  areas.push({p:projected([[-3.863,8.95],[2.425,8.95],[2.51,13.842],[.461,14.15],[-1.77,13.936]]),surface:'paving_stones',type:'paved'})
  for(const l of streets){
    if(l.type!=='foot'||l.p.length<2)continue
    const [u,v]=galleryLocal(...l.p[0])
    if(Math.abs(v-13.534)>.69||Math.abs(u) >2.141)continue
    l.p.unshift(point(u<0?-1.04:.75,10.621),point(u<0?-1.276:.811,11.901))
  }
  areas.push({type:'paved',surface:'paving_stones',p:projected([[27.03,-10.27],[36.706,-7.784],[40.693,-4.216],[40.27,7.319],[36.72,10.735],[33.58,10.71],[33.58,7.4],[27.03,2.07]])})
}

export function galleryGrade(field,ix,layouts,trees){
  const centre=layouts.find(l=>galleryPublic(l.b))
  if(!centre)return
  const s=gallerySteps,b=gallerySouth,g=galleryBase
  const low=g-s.rise*s.count,side=g-b.rise*b.count
  for(let i=625;i<656;i++)for(let j=258;j<306;j++){
    const k=ix(i,j),x=2*i,z=2*j,[u,v]=galleryLocal(x,z)
    if(inRing(x,z,centre.b.p))field[k]=Math.min(field[k],g-.247)
    const flat=(y,d,pad)=>{
      const t=clamp(1-d/pad,0,1)
      field[k]+=(y-field[k])*t*t*(3-2*t)
    }
    flat(galleryRamp(u)-.081,Math.max(-6.84-v,v-4.289,24.98-u,u-40.123),3.77)
    flat(g-.097,Math.max(-.248-v,v-4.16,-17.29-u,u-27),3.97)
    flat(side-.007,Math.max(-2.358-v,v-4.331,-24.556-u,u+20.051),2.251)
    flat(low-.007,Math.max(7.451-v,v-10.654,s.start-1.75-u,u-s.end-2.529),3.5)
    if(inRing(u,v,galleryLanding))field[k]=Math.min(field[k],galleryRamp(u)-.083)
  }
  for(let i=trees.length-1;i>=0;i--){
    const [u,v]=galleryLocal(trees[i][0],trees[i][1])
    if(u> -22&&u<39&&v> -8&&v<8.42||u> -6.032&&u<30.28&&v>=8.42&&v<10.21)trees.splice(i,1)
  }
}
