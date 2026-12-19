import {loadImage,createCanvas} from '@napi-rs/canvas'
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
const dir=process.argv[2]
for(const [name,x,y,w,h] of [['snow',780,290,100,50],['snow',109,338,72,34],['street',543,355,100,55],['street',305,365,100,56],['lamps',662,157,26,15],['lamps',560,283,40,26],['lamps',330,395,48,36]]){
 const file=join(dir,name+'-close-0.png')
 if(!existsSync(file))continue
 const c=createCanvas(960,540).getContext('2d')
 c.drawImage(await loadImage(file),0,0)
 const a=c.getImageData(x,y,w,h).data,values=[]
 for(let i=0;i<a.length;i+=4)values.push(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2])
 values.sort((a,b)=>a-b)
 console.log(name,x,y,w,h,[0,.05,.5,.95,1].map(q=>values[Math.floor((values.length-1)*q)].toFixed(2)))
}
for(const name of ['enter','exit','dayWalk','nightWalk']){
 const file=join(dir,name+'.json')
 if(!existsSync(file))continue
 const {rows}=JSON.parse(readFileSync(file))
 console.log(name)
 for(const [i,r] of rows.entries()){
  const prev=rows[i-1]?.info
  if(!prev||r.views.wide||r.info.room!==prev.room||[.1,.5,.9].some(k=>(r.info.inside>k)!==(prev.inside>k)))
   console.log(i,r.info.room??'out',r.info.inside,r.player.x,r.player.z)
 }
}
