import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {e3Returns,surfaces} from '../../../surfaces.mjs'
import {coverMaterial} from '../../../cover.mjs'
import {bounds,COVER_HALF,COVER_SIDE} from '../../../../src/geo.ts'

const dir='public/assets/',n=1540
const campus=JSON.parse(readFileSync(dir+'campus.json'))
for(const j of [-2,-1]){
  const key='0_'+j,z=j*256
  const inside=a=>{const [l,t,r,b]=bounds(a.p);return r>=-18&&l<274&&b>=z-18&&t<z+274}
  function draw(){
    const g=createCanvas(n,n).getContext('2d')
    g.fillStyle='#000';g.fillRect(0,0,n,n)
    g.setTransform(6,0,0,6,2,2-z*6)
    surfaces(g,campus,inside)
    return g.getImageData(0,0,n,n).data
  }
  const next=draw(),traced=e3Returns.splice(0)
  const old=draw()
  e3Returns.splice(0,Infinity,...traced)

  const tile=createCanvas(n,n).getContext('2d')
  tile.drawImage(await loadImage(dir+'land/'+key+'.png'),0,0)
  const img=tile.getImageData(0,0,n,n),stored=img.data.slice()
  let moved=0,differ=0
  for(let k=0;k<old.length;k+=4){
    if([0,1,2].every(i=>old[k+i]===next[k+i]))continue
    moved++
    if([0,1,2].some(i=>Math.abs(old[k+i]-stored[k+i])>2)&&[0,1,2].some(i=>Math.abs(next[k+i]-stored[k+i])>2))differ++
    for(let i=0;i<3;i++)img.data[k+i]=next[k+i]
  }
  tile.putImageData(img,0,0)
  // The footstep grid, with the same classes as tools/cover.mjs.
  const cover=readFileSync(dir+'cover.bin')
  let cells=0
  for(let i=0;i<512*512;i++){
    const x=i&511,y=i>>9
    const a=((3*y+3)*n+3*x+3)*4
    if([0,1,2].every(c=>old[a+c]===next[a+c]))continue
    const material=coverMaterial(...img.data.subarray(a,a+4),x*.5+.25,z+y*.5+.25)
    const k=(y+(COVER_HALF+z)*2)*COVER_SIDE+COVER_HALF*2+x,s=(k&1)*4
    if(((cover[k>>1]>>s)&15)===material)continue
    cover[k>>1]=cover[k>>1]&~(15<<s)|material<<s;cells++
  }
  console.log({moved,differ,cells})
  if(differ)throw Error('Conflicting edits on '+key)
  if(process.argv.includes('--write')){
    if(!stored.every((v,i)=>img.data[i]===v))writeFileSync(dir+'land/'+key+'.png',tile.canvas.toBuffer('image/png'))
    writeFileSync(dir+'cover.bin',cover)
  }
}
