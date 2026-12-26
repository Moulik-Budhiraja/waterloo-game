// Curved UV print, physical circumference 25.13 mm and height 24 mm.
import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
const canvas=createCanvas(512,512),c=canvas.getContext('2d')
c.fillStyle='#FAFAF8';c.fillRect(0,0,512,512)
c.translate(256,256);c.rotate(-Math.PI/2);c.textAlign='center';c.fillStyle='#292928'
c.font='bold 44px sans-serif'
const warnings=[['Poison in','every puff'],['Du poison dans','chaque bouffée']]
for(const [j,lines] of warnings.entries()){
  for(const [i,line] of lines.entries())c.fillText(line,0,j*256-136+i*54,462)
}
writeFileSync('public/assets/things/smoking-and-vaping/print.png',canvas.toBuffer('image/png'))
