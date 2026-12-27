import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
const canvas=createCanvas(512,512), c=canvas.getContext('2d')
c.textAlign='center';c.textBaseline='middle'
function mark(text,x,y,size){
 const i='♣♦♥♠▲●◆★'.indexOf(text)
 if(i>=0){
  c.save();c.translate(x,y);c.scale(size/20,size/20)
  const circle=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function polygon(points){c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()}
  if(i===0){circle(0,-4,5);circle(-5,2,4.8);circle(5,2,4.8)}
  if(i===1||i===6)polygon([[0,-10],[8,0],[0,10],[-8,0]])
  if(i===2||i===3){
   if(i===3)c.rotate(Math.PI)
   c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-18,-5,-5,-13,0,-5);c.bezierCurveTo(5,-13,18,-5,0,9);c.fill()
   if(i===3)c.rotate(Math.PI)
  }
  if(i===0||i===3)polygon([[0,0],[-3,9],[3,9]])
  if(i===4)polygon([[0,-9],[-9,8],[9,8]])
  if(i===5)circle(0,0,9)
  if(i===7)polygon(Array.from({length:10},(_,j)=>{const r=j%2?4:10;return [r*Math.sin(j*Math.PI/5),-r*Math.cos(j*Math.PI/5)]}))
  c.restore();return
 }
 c.font='bold '+size+'px Georgia'
 c.fillText(text,x,y)
}
for(let i=0;i<64;i++){
 c.save();c.translate(32+64*(i%8),32+64*Math.floor(i/8))
 c.fillStyle='#fff6dd';c.fillRect(-32,-32,64,64)
 if(i<52){
  const suit='♣♦♥♠'[Math.floor(i/13)]
  c.fillStyle=i>=13&&i<39?'#ac2925':'#142632'
  mark(suit,0,0,30)
  for(let j=0;j<2;j++){
   mark(['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][i%13],-20,-21,14)
   mark(suit,-20,-9,12);c.rotate(Math.PI)
  }
 }else if(i<54){
  c.fillStyle=i===52?'#16565d':'#932f3f';c.fillRect(-28,-28,56,56)
  c.strokeStyle='#ebcb87';c.strokeRect(-25,-25,50,50)
  c.rotate(Math.PI/4)
  for(let j=3;j<=18;j+=3)c.strokeRect(-j,-j,j*2,j*2)
 }else if(i<58){
  c.fillStyle=['#a43429','#19615f','#d69a37','#283857'][i-54];mark('▲●◆★'[i-54],0,0,40)
 }else{
  const count=i-57
  c.fillStyle='#162331'
  for(const x of [-1,0,1])for(const y of [-1,0,1]){
   if(x===0?y===0&&count%2:y===0?count===6:count>=4||count>=2&&x===y){
    c.beginPath();c.arc(15*x,15*y,4,0,Math.PI*2);c.fill()
   }
  }
 }
 c.restore()
}
writeFileSync('public/assets/things/tabletop-and-bar-games-equipment/print.png',canvas.toBuffer('image/png'))
