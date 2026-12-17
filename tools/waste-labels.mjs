// Label artwork for the three-stream outdoor station, drawn for tools/waste-station.py.
// Wording and colours follow photos of the installed stations and the August 2026
// university receptacle sheet. Pictures are plain redrawings without brand marks.
// node tools/waste-labels.mjs out.png
import {createCanvas,GlobalFonts} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
GlobalFonts.registerFromPath(fileURLToPath(new URL('../node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2',import.meta.url)),'Label')
const W=340,P=524,L=116,c=createCanvas(1024,P+L+8),g=c.getContext('2d')
const poly=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
const oval=(col,x,y,a,b,r=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
const bar=(col,x,y,w,h,a=0,r=2)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.roundRect(-w/2,-h/2,w,h,r);g.fill();g.restore()}
const cup=(col,x,y,s=1,lid)=>{poly(col,[x-13*s,y-22*s],[x+13*s,y-22*s],[x+9*s,y+22*s],[x-9*s,y+22*s]);bar(lid||'#e8e4da',x,y-23*s,30*s,5*s)}
const can=(col,x,y)=>{bar(col,x,y,21,40,0,4);oval('#d5d9da',x,y-19,10,3)}
const bottle=(col,x,y)=>{bar(col,x,y+9,18,42,0,6);poly(col,[x-9,y-8],[x-4,y-24],[x+4,y-24],[x+9,y-8]);bar('#e9eced',x,y-27,9,6)}
const sheets=(x,y)=>['#d9706a','#e8c15c','#86bd8f','#8fc0cf','#f1efe6'].forEach((q,i)=>bar(q,x-15+i*8,y+Math.abs(i-2)*3,28,42,-.5+i*.25))
const bag=(x,y)=>{bar('#c99f6a',x,y+6,38,46);g.strokeStyle='#a97f4c';g.lineWidth=3;g.beginPath();g.arc(x,y-17,10,Math.PI,0);g.stroke()}
const pile=(x,y)=>{for(let i=0;i<7;i++)bar(i%2?'#d2d4d0':'#f3f3ee',x+(i%3-1)*3,y+18-i*6,50-i*2,5,(i%3-1)*.06)}
const scraps=(x,y)=>{for(let i=0;i<34;i++)bar(i%3?'#f4f4f0':'#c9ccca',x+Math.sin(i*7.1)*28,y+Math.cos(i*4.3)*15,15,3,i*1.7)}
const streams=[
 ['GARBAGE','#0b0b0c','#101012',[
  [(x,y)=>['#d8566a','#e98b98','#5b4636','#3f9a66','#f0e9dd'].forEach((q,i)=>bar(q,x+i*3-6,y-12+i*7,52,6,-.35)),['PLASTIC STRAWS','& STIR STICKS']],
  [(x,y)=>{bar('#e4c43b',x-9,y-3,30,40,-.1);bar('#83b04e',x+15,y,26,36,.16);bar('#31589b',x-16,y+14,34,15,.1)},['CHIP BAGS &','SNACK WRAPPERS']],
  [(x,y)=>{cup('#eee9df',x,y);bar('#cf4a35',x,y+2,19,16)},['FOUNTAIN DRINK','CUPS']],
  [(x,y)=>{poly('#e9dcc5',[x-28,y-5],[x-4,y-24],[x+26,y-8],[x+14,y+20],[x-16,y+18]);poly('#c8574a',[x-20,y-4],[x-2,y-16],[x+8,y-4],[x-8,y+8]);poly('#d4b23f',[x+2,y+2],[x+20,y-3],[x+11,y+14])},['FOOD WRAPPING','PAPER']],
  [(x,y)=>{poly('#e6eaeb',[x-22,y-14],[x-13,y-24],[x-8,y-8],[x+2,y-22],[x+9,y-18],[x+12,y+20],[x-12,y+22]);poly('#8d9a9b',[x+8,y-12],[x+25,y-10],[x+22,y+18],[x+11,y+20])},['PLASTIC SHOPPING','& ZIP BAGS']],
  [(x,y)=>{bar('#efece3',x,y+9,44,22,0,7);bar('#faf8f1',x,y-9,42,20,0,8);bar('#cfcabd',x,y,44,2)},['ALL STYROFOAM']]]],
 ['RECYCLING','#2277bd','#2277bd',[
  [(x,y)=>{can('#b9c0c2',x-22,y);can('#c8343a',x,y+2);can('#a8adb0',x+22,y+1)},['TIN & ALUMINUM','CANS']],
  [(x,y)=>{bar('#8b5638',x-14,y+3,25,42);poly('#d8c3a6',[x-27,y-17],[x-14,y-27],[x-1,y-17]);bar('#3b65a6',x+15,y+4,24,40);poly('#e8e8e4',[x+3,y-15],[x+15,y-25],[x+27,y-15])},['MILK CARTONS & JUICE','BOXES (STRAWS IN GARBAGE)']],
  [(x,y)=>{cup('#d7dcd9',x-13,y-11,.8);cup('#c9d0cd',x+13,y-11,.8);bar('#4b4d4c',x-14,y+17,28,13);bar('#e3e6e3',x+15,y+16,30,17)},['PLASTIC CUPS &','FOOD PACKAGES']],
  [(x,y)=>{bottle('#dfe9ea',x-12,y);bottle('#71413a',x+12,y)},['GLASS / PLASTIC','BOTTLES']],
  [(x,y)=>{oval('#2c2a29',x-19,y-8,17,14);oval('#694735',x+19,y-5,17,14);oval('#f2f1ec',x,y+7,20,16);oval('#d4d5d1',x,y+7,13,10)},['COFFEE CUP LIDS (CUP IN','ORGANICS OR PAPER)']],
  [(x,y)=>{for(const i of [-1,0,1]){bar('#22282b',x+i*17,y+9,4,32);i?i<0?[-4,0,4].forEach(k=>bar('#22282b',x-17+k,y-15,2,18)):oval('#22282b',x+17,y-13,6,10):bar('#22282b',x,y-14,7,22)}},['UTENSILS']]]],
 ['PAPERS','#666b74','#666b74',[
  [sheets,['PAPER']],[bag,['PAPER SHOPPING','BAGS']],
  [(x,y)=>['#f2efe7','#4a3629','#e6dccb','#b7332f'].forEach((q,i)=>cup(q,x-33+i*22,y,.8)),['COFFEE CUPS','(LIDS IN RECYCLING)']],
  [pile,['NEWSPRINT /','MAGAZINES']],
  [(x,y)=>{bar('#d2b07c',x-18,y-4,24,38);bar('#a98254',x+17,y-4,26,36);bar('#ede6d4',x,y+9,26,28)},['PAPER TAKE-OUT','BAGS']],
  [scraps,['SHREDDED PAPER']]]]]
g.fillStyle='#17181a';g.fillRect(0,0,c.width,c.height)
streams.forEach(([name,plate,poster,items],i)=>{
 const x=i*342
 g.fillStyle=poster;g.fillRect(x,0,W,P)
 g.textAlign='center';g.textBaseline='middle'
 items.forEach(([draw,words],k)=>{
  const u=x+92+(k%2)*156,v=80+Math.floor(k/2)*168
  g.save();g.translate(u,v);g.scale(1.4,1.4);draw(0,0);g.restore()
  g.fillStyle='#eef0ee';g.font='12px Label'
  words.forEach((w,j)=>g.fillText(w,u,v+56+j*14,150))
 })
 g.fillStyle=plate;g.fillRect(x,P+8,W,L)
 g.fillStyle='#e6dc66';g.font='34px Label';g.fillText(name,x+W/2,P+8+L/2+2)
})
writeFileSync(process.argv[2],c.toBuffer('image/png'))
