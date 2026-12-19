// Measurements use the unshifted City grid. Coordinates picked on the 1200 px images.
// Set FETCH=1 to obtain fresh public images in the output folder.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const inventory=JSON.parse(readFileSync(new URL('../fix-model-campus-rack-1/survey/inventory.json',import.meta.url))).features
const photos=[[193,234,'17 Jul 2025','Five posts at the wall'],[194,328,'24 Jul 2025','Signal behind four hoops'],[195,327,'24 Jul 2025','Stairs beyond the second frame'],
 [193,413,'13 Nov 2025','Rings stay on concrete'],[194,415,'13 Nov 2025','Both frames on grass'],[195,414,'13 Nov 2025','Same bikes and fence']]
const url='https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0'
if(process.env.FETCH==='1'){
 for(const [id,j] of photos)execFileSync('curl',['-fsSL',url+'/'+id+'/attachments/'+j,'-o',out+'/'+j+'.jpg'])
 for(const layer of [43,44,8,42])execFileSync(process.execPath,['tools/world/findings/fix-model-campus-rack-1/survey/aerial.mjs','132','-294','16','1200',String(layer),out+'/a'+layer+'.jpg'],{env:{...process.env,SRC:process.cwd()}})
}
const coords=([x,y])=>[116+x/37.5,-310+y/37.5],px=([x,z])=>[(x-116)*37.5,(z+310)*37.5]
const unrotate=([x,y])=>{
 const c=Math.cos(.4875668),s=Math.sin(.4875668)
 return [600+c*(x-520)+s*(y-360),600-s*(x-520)+c*(y-360)]
}
const points={wall:[130.346129,-297.137845],signal:[134.58525,-290.121162],candidate:[132.5,-289.13]}
for(const id of [193,194,195]){
 const {geometry:{x,y},attributes:f}=inventory.find(r=>r.attributes.OBJECTID===id)
 const q=[(x+80.542)*80920,(43.47-y)*111110]
 points[id]=q
 console.log(id,'latitude error m',(f.Latitude-y)*111110,'created',new Date(f.CreationDate),'edited',new Date(f.EditDate))
}
// 44 wall marks are shadow centres. 43 use the midpoint of each half of
// the long rack trace, rotated clockwise 27.94 degrees about (600,600)
// into a 1040 x 720 crop. Bicycle shadows prevent exact end picks.
const marks=[[470,503],[497,489],[523,475],[549,461],[576,448]]
const ground={posts:coords(marks[2]),west:coords(unrotate([380,522])),east:coords(unrotate([517,522])),
 nearGrass:coords([724,909]),farGrass:coords([799,993])}
Object.assign(points,ground)
const d=(a,b)=>Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1])
for(const [k,p] of Object.entries(points))console.log(k,p.map(q=>q.toFixed(3)).join(','),Object.keys(points).map(j=>j+' '+d(k,j).toFixed(2)).join('  '))
console.log('wall pitch',Math.hypot(106,55)/150)
for(const [key,game,seen] of [['wall east',[608,397],[586,401]],['wall west',[404,505],[400,505]],['stair north',[754,403],[752,401]],['stair south',[891,662],[893,649]]])
 console.log(key,'control residual m',Math.hypot(game[0]-seen[0],game[1]-seen[1])/37.5)
const navy='#102331',gold='#ffda58',cyan='#54efff',pink='#ff90cf'
function label(g,x,y,msg,col='white',size=21){
 g.font='bold '+size+'px Arial'
 g.fillStyle=navy;g.fillRect(x-7,y-size-4,g.measureText(msg).width+14,size+11)
 g.fillStyle=col;g.fillText(msg,x,y)
}
const board=createCanvas(1260,1200),b=board.getContext('2d')
b.fillStyle=navy;b.fillRect(0,0,1260,1200)
for(const [i,[id,j,date,caption]] of photos.entries()){
 const x=i%3*420,y=Math.floor(i/3)*600
 const jpg=readFileSync(out+'/'+j+'.jpg')
 const exif=jpg.toString('latin1').match(/2025:\d\d:\d\d \d\d:\d\d:\d\d/)?.[0]
 console.log(id,j,exif)
 assert(exif)
 const photo=await loadImage(jpg)
 assert(Math.abs(photo.width/photo.height-.75)<.01)
 b.drawImage(photo,x+9,y+42,402,536)
 label(b,x+18,y+29,id+' / '+j+'     '+date,'white',20)
 label(b,x+19,y+559,caption,gold,21)
}
writeFileSync(out+'/records.jpg',board.toBuffer('image/jpeg',93))
const plate=createCanvas(1660,1070),g=plate.getContext('2d')
g.fillStyle=navy;g.fillRect(0,0,1660,1070)
for(const [i,n] of [43,44].entries()){
 g.save();g.translate(10+i*825,60)
 g.drawImage(await loadImage(out+'/a'+n+'.jpg'),195,175,815,970,0,0,815,970)
 label(g,9,-20,i?'Spring 2026   /   two frames beside the fence':'Summer 2025   /   two frames along one edge','white',25)
 g.translate(-195,-175)
 function leader([x,y],dx,dy,text,col){
   g.lineWidth=2.5;g.strokeStyle=col;g.beginPath();g.arc(x,y,7,0,2*Math.PI);g.stroke()
   g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke()
   label(g,x+dx,y+dy+6,text,col,19)
 }
 for(const [k,dx,dy] of [['wall',-205,-24],['signal',84,-60]])leader(px(points[k]),dx,dy,'Game '+k,cyan)
 for(const [k,dx,dy] of [[193,38,-49],[194,-121,54],[195,91,25],['candidate',-217,13]])
   leader(px(points[k]),dx,dy,k==='candidate'?'Skipped pin':'UW '+k,pink)
 if(i){
   for(const [x,y] of marks){g.fillStyle=gold;g.fillRect(x-3,y-20,6,6)}
   leader(marks[2],78,-113,'Five marks',gold)
   leader(px(ground.nearGrass),93,-29,'Near frame',gold)
   leader(px(ground.farGrass),45,65,'Far frame',gold)
 }else{
   leader(px(ground.west),-62,-133,'Track end',gold)
   leader(px(ground.east),60,-143,'Stair end',gold)
 }
 g.fillStyle='white';g.fillRect(220,1107,187.5,5)
 label(g,226,1095,'5 m    /    north up')
 g.restore()
}
label(g,18,1056,'City of Waterloo   /   10 cm imagery         Cyan = game centres         Pink = inventory or skipped candidate         Yellow = image estimates','white',20)
writeFileSync(out+'/registered.jpg',plate.toBuffer('image/jpeg',95))
