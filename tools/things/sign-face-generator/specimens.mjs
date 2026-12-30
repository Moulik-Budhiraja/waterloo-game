// Inputs are the two downloaded authority PDFs and the untouched standard rig.
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {sha} from '../asset-pipeline/measure.mjs'
import {sources} from './entries.mjs'
import assert from 'node:assert/strict'
const [reference,rig,out]=process.argv.slice(2).map(p=>resolve(p))
for(const [authority,file,model,crop,rendered] of [
  ['waterloo','waterloo','blade',[120,133,467,154],[155,308,458,152]],
  ['ontario','otm','road',[86,222,120,120],[100,100,568,568]]
]){
  const source=sources[authority],path=join(reference,file+'.pdf')
  assert.equal(sha(readFileSync(path)),source.sha256)
  const tmp=join(out,authority+'-source.png')
  execFileSync(process.env.FACE_PYTHON||'python3',['-c',`
import pymupdf as pdf,sys
page=pdf.open(sys.argv[1])[int(sys.argv[2])-1]
page.get_pixmap(matrix=pdf.Matrix(1.2,1.2)).save(sys.argv[3])
`,path,String(source.page),tmp])
  const canvas=createCanvas(1440,840),ctx=canvas.getContext('2d')
  ctx.fillStyle='#d9dddd';ctx.fillRect(0,0,1440,840)
  ctx.font='24px sans-serif';ctx.fillStyle='#172426'
  const [orig,face]=await Promise.all([loadImage(tmp),loadImage(join(rig,model,'24.png'))])
  for(const [i,img,box,title] of [[0,orig,crop,authority==='waterloo'?'CW-611 • May 2023':'Book 5 • December 2021'],
    [1,face,rendered,model==='blade'?'Barlow Condensed 700 • 610 mm':'Calibration • 758 mm']]){
    const h=656*box[3]/box[2],x=32+i*720
    ctx.drawImage(img,...box,x,(780-h)/2,656,h)
    ctx.fillText(title,x,788)
  }
  writeFileSync(join(out,model+'-comparison.png'),canvas.toBuffer('image/png'))
}
