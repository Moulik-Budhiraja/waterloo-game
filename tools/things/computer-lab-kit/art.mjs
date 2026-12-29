// Run from project root with Node. The last two cells stay empty.
import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
const canvas=createCanvas(1024,1024),c=canvas.getContext('2d')
const cyan='#69dae5',paper='#fff4dd',orange='#efb451',base='#121c26'
function fill(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
// A 5x7 dot matrix within each 8x12 cell, shared by keycaps and displays.
const face={
 '0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202',
 '5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
 A:'0e11111f111111',B:'1e11111e11111e',C:'0e11101010110e',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
 G:'0e11101711110e',H:'1111111f111111',I:'0e04040404040e',J:'0702020202120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11111915131111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',
 S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f',
 a:'00000e010f110f',b:'1010161911111e',c:'00000e1010100e',d:'01010d1311110f',e:'00000e111f100e',f:'0608081c080808',
 g:'00000f110f010e',h:'10101619111111',i:'04000c0404040e',l:'0c04040404040e',m:'00001a15151515',n:'00001619111111',
 o:'00000e1111110e',p:'00001e111e1010',q:'00000f110f0101',r:'00001619101010',s:'00000f100e011e',t:'00081c08080906',
 u:'0000111111130d',x:'0000110a040a11',y:'000011110f010e',
 '.':'00000000000606',',':'00000000060604',':':'00040000000400','(':'02040808080402',')':'08040202020408',
 '[':'0e08080808080e',']':'0e02020202020e','*':'0004150e150400','/':'01010204081010','$':'040f140e051e04',
 '-':'0000000e000000','=':'00001f001f0000',';':'00040000000408'
}
function label(s,x,y,color=paper){
 for(const [i,g] of [...s].entries()){
  if(g===' ')continue
  const bits=face[g]
  if(!bits)throw Error('Missing glyph '+g)
  for(let j=0;j<7;j++)for(let k=0;k<5;k++)
   if(parseInt(bits.slice(j*2,j*2+2),16)&(16>>k))fill(color,x+i*8+k+1,y-8+j,1,1)
 }
}
fill(base,0,0,1024,1024)
for(let i=0;i<10;i++){
 const alt=i%2,col=Math.floor(i/2),values=alt?'3, 4, 5':'2, 3, 4'
 c.save();c.translate(i%4*256+8,Math.floor(i/4)*144+4)
 fill('#26394a',0,0,240,17);fill(orange,0,0,4,17)
 label(['square.py','console','front / mm','prices','orders'][col],12,13,cyan)
 if(!col){
  fill('#1a2e40',0,17,26,118)
  ;['def square(xs):','  for x in xs:','    print(x * x)','','square(['+values+'])'].forEach((s,j)=>{
   label(String(j+1),8,37+j*17,cyan);label(s,32,37+j*17,j===4?orange:paper)
  })
 }else if(col===1){
  label('$ python square.py',10,36,cyan)
  ;(alt?[9,16,25]:[4,9,16]).forEach((v,j)=>label(String(v),12,56+j*16))
  label('$',10,112,orange);fill(cyan,24,102,7,12)
 }else if(col===2){
  for(let x=0;x<240;x+=10)fill('#253849',x,17,1,118)
  for(let y=20;y<135;y+=10)fill('#253849',0,y,240,1)
  const w=alt?200:160,x=120-w/2
  c.strokeStyle=cyan;c.lineWidth=2;c.strokeRect(x,38,w,80)
  for(const a of [x+30,x+w-30]){c.beginPath();c.arc(a,78,8,0,Math.PI*2);c.stroke();fill(orange,a-12,78,24,1);fill(orange,a,66,1,24)}
  label(String(w/2),109,32);label('40',1,78);label('2 x D8',96,100,orange)
 }else{
  ;[cyan,orange,paper].forEach((color,j)=>{
   const last=21+j*8+alt
   if(col===3){
    c.strokeStyle=color;c.beginPath()
    for(let n=0;n<=18;n++)c.lineTo(10+n*9,40+32*j+Math.sin((n+alt)*(j+1))*7-n*.28)
    c.stroke();label(last+'.25',181,40+j*32,color)
   }else label(['ALP','RIV','ELM'][j]+'    '+(90+j*40)+'    '+last+'.25',10,40+j*32,color)
  })
 }
 c.restore()
}
for(let j=0;j<5;j++)for(let i=0;i<15;i++){
 const x=8+i*40,y=460+j*40
 fill('#454c51',x,y,37,36)
 label(['1234567890-=   ',' QWERTYUIOP[]  ',' ASDFGHJKL;    ',' ZXCVBNM,./    ','               '][j][i],x+14,y+22)
}
for(let i=0;i<24;i++)fill('#536471',8+i*12,680,5,54)
writeFileSync('public/assets/things/computer-lab-kit/art.png',canvas.toBuffer('image/png'))
