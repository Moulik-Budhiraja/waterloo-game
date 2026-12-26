// node tools/things/smoking-and-vaping/atlas.mjs /absolute/path/to/basisu /external/scratch
// basisu npm 1.16.3. Transcode once during export to avoid shipping a decoder.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const encoder=realpathSync(process.argv[2]),dir=resolve(process.argv[3])
assert(!dir.startsWith(realpathSync('.')+sep))
mkdirSync(dir)
const out='public/assets/things/smoking-and-vaping/'
const canvas=createCanvas(512,512),c=canvas.getContext('2d')
c.fillStyle='#FAFAF8';c.fillRect(0,0,512,512)
// A continuous 2 by 2 block avoids a seam through either line of print.
c.drawImage(await loadImage(out+'print.png'),8,8,240,240)
const cells=[2,3,6,7,8,9,10,11,12,13,14,15]
for(const [i,slot] of cells.entries()){
  const x=slot%4*128,y=Math.floor(slot/4)*128
  c.fillStyle=['#445260','#944C42','#353637','#445260','#944C42','#353637','#BDC1C4','#77736F'][i]??'#000000'
  c.fillRect(x,y,128,128)
  if(i>=8){
    const fade=c.createRadialGradient(x+64,y+64,0,x+64,y+64,56)
    fade.addColorStop(0,'white');fade.addColorStop(.15+i*.004,'white');fade.addColorStop(1,'black')
    c.fillStyle=fade;c.fillRect(x,y,128,128)
  }
}
writeFileSync(dir+'/atlas.png',canvas.toBuffer('image/png'))
execFileSync(encoder,['-ktx2','-uastc','-uastc_level','2','-mipmap','-file','atlas.png','-output_file','atlas.ktx2'],
  {cwd:dir,stdio:'inherit'})
const root='node_modules/three/examples/jsm/libs/basis/basis_transcoder'
const require=createRequire(import.meta.url)
const module={exports:{}}
const library=readFileSync(root+'.js','utf8')
Function('module','exports','require','__dirname',library)(module,module.exports,require,resolve(root,'..'))
const decoder=await module.exports({wasmBinary:readFileSync(root+'.wasm')})
decoder.initializeBasis()
const file=new decoder.KTX2File(new Uint8Array(readFileSync(dir+'/atlas.ktx2')))
assert(file.isValid()&&file.isUASTC()&&file.getLevels()===10&&file.startTranscoding())
const transcode=(level,format)=>{
  const data=Buffer.alloc(file.getImageTranscodedSizeInBytes(level,0,0,format))
  assert(file.transcodeImage(data,level,0,0,format,0,-1,-1))
  return data
}
const blocks=Buffer.concat(Array.from({length:10},(_,i)=>transcode(i,7)))
assert.equal(blocks.length,349552)
writeFileSync(out+'atlas.bc7.bin',blocks)
const raw=c.createImageData(512,512)
raw.data.set(transcode(0,13))
c.putImageData(raw,0,0)
writeFileSync(out+'atlas.png',canvas.toBuffer('image/png'))
file.close();file.delete()
