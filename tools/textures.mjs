import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {random,clamp} from '../src/geo.ts'
const rnd=random(2871)
const source=process.argv[2],out='public/assets/'
function save(c,key,quality=88){writeFileSync(out+key+'.webp',c.toBuffer('image/webp',quality))}
async function texture(file,w=1024,h=w) {
  const src=await loadImage(join(source,file))
  const c=createCanvas(w,h),g=c.getContext('2d')
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  g.drawImage(src,0,0,w,h)
  return c
}
async function mat(name,id,target,contrast,size=1024){
  const src=await texture(id+'.jpg',size),g=src.getContext('2d')
  const im=g.getImageData(0,0,size,size),data=im.data
  const ao=existsSync(join(source,id+'AO.jpg'))?(await texture(id+'AO.jpg',size)).getContext('2d').getImageData(0,0,size,size).data:null
  const normal=existsSync(join(source,id+'nor_gl.jpg'))?(await texture(id+'nor_gl.jpg',size)).getContext('2d').getImageData(0,0,size,size).data:null
  const avg=[0,0,0]
  for(let i=0;i<data.length;i+=4)for(let j=0;j<3;j++)avg[j]+=data[i+j]/size**2
  for(let i=0;i<data.length;i+=4){
    const shade=(ao?(ao[i]/255)*.53+.47:1)*(normal?1+((normal[i]-128)*.6+(normal[i+1]-128))*.0019:1)
    const diff=(data[i]+data[i+1]+data[i+2]-avg[0]-avg[1]-avg[2])/3
    for(let j=0;j<3;j++){
      const d=data[i+j]-avg[j]
      data[i+j]=(target[j]+contrast*(.6*d+.4*diff))*shade
    }
  }
  g.putImageData(im,0,0)
  save(src,name,86)
}
await mat('lawn','grass_ground',[113,139,68],1.15)
await mat('asphalt','asphalt_01',[119,117,116],1.39)
await mat('walk','concrete_pavement_02',[176,173,162],.92)
await mat('pavers','brick_pavement_04',[192,182,172],1.16)
await mat('wall','brick_wall_11',[195,188,179],1.28)
await mat('cement','rough_concrete',[203,199,193],.87,512)
await mat('bark','trident_maple_bark',[127,112,95],1.63,512)
await mat('earth','brown_mud_leaves_01',[105,92,61],.91,512)
await mat('gravel','brushed_concrete',[158,149,141],1,512)
await mat('oak','oak_wood_planks',[189,187,184],1.08)
await mat('weave','dirty_carpet',[165,163,162],.91,512)
await mat('counter','wood_table_001',[179,173,167],1.02,512)
await mat('terrazzo','linoleum_brown',[176,174,173],1.51,512)
const sky=await texture('kloofendal_48d_partly_cloudy_puresky.jpg',4096,2048)
save(sky,'sky',88)

// A connected branch with a real alpha edge. Leaf subdivisions stay legible
// near the lens, while the outer shape survives mipmapping at a distance.
function makeCrown(index) {
  const c=createCanvas(768,768),g=c.getContext('2d')
  const leaf=(x,y,ang,l,w,col)=>{
    g.save();g.translate(x,y);g.rotate(ang)
    g.scale(w,l)
    g.fillStyle='rgb('+[col*.94,col,col*.75].map(v=>Math.floor(v)).join(',')+')'
    g.beginPath();g.moveTo(0,0)
    if(index===0){
      g.lineTo(-.7,-.09);g.lineTo(-.56,-.24);g.lineTo(-1,-.48);g.lineTo(-.72,-.49);g.lineTo(-.86,-.72);g.lineTo(-.28,-.58);g.lineTo(-.35,-.79);g.lineTo(-.15,-.76);g.lineTo(.04,-1);g.lineTo(.19,-.77);g.lineTo(.34,-.81);g.lineTo(.33,-.5);g.lineTo(.82,-.67);g.lineTo(.69,-.5);g.lineTo(.96,-.49);g.lineTo(.5,-.24);g.lineTo(.66,-.13)
    } else {
      g.bezierCurveTo(-.9,-.17,-.8,-.57,0,-1)
      g.bezierCurveTo(.77,-.51,.8,-.22,0,0)
    }
    g.closePath();g.fill()
    g.fillStyle='rgba(39,54,26,.20)';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.98,-.5,0,-1);g.lineTo(0,0);g.fill()
    g.strokeStyle='rgba(255,255,212,.38)';g.lineWidth=.027;g.beginPath();g.moveTo(0,0);g.lineTo(.02,-.98);g.stroke()
    g.restore()
  }
  function limb(x,y,ang,len,depth,vigor){
    const dx=Math.sin(ang)*len,dy=-Math.cos(ang)*len
    g.strokeStyle=depth===0?'#929173':'#706849';g.lineWidth=depth*1.45+1;g.lineCap='round'
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.47+4,y+dy*.46,x+dx,y+dy);g.stroke()
    if(depth===0) {
      for(let j=1;j<10;j++){
        let u=j/10
        const l=(29+rnd()*33)*(index?.9:1)
        leaf(x+dx*u,y+dy*u,ang+(j%2?1:-1)*(.53+rnd()*.85),l,l*(index?.45:.48),vigor*(.58+rnd()*.4))
      }
      leaf(x+dx,y+dy,ang,52,22,vigor)
      return
    }
    for(let j=0;j<(depth===2?4:3);j++){
      const f=.42+j*(depth===2?.19:.28)
      const a=ang+(j%2?1:-1)*(.34+rnd()*.78)*(j===2?.56:1)
      limb(x+dx*f,y+dy*f,a,len*(.48+rnd()*.27),depth-1,clamp(vigor+rnd()*48-15,116,255))
    }
  }
  for(let j=0;j<5;j++)limb(386,724,(j-2)*.39,258+rnd()*57,2,150+rnd()*75)
  return c
}
const cards=createCanvas(1536,1536),g=cards.getContext('2d')
for(let i=0;i<2;i++){
  const branch=makeCrown(i)
  g.save();g.beginPath();g.rect(768*i,0,768,768);g.clip();g.drawImage(branch,768*i,0);g.restore()
}
const fir=await texture('fir_tree_01alpha.png')
const firData=fir.getContext('2d').getImageData(0,0,1024,1024)
for(let i=0;i<firData.data.length;i+=4){
  firData.data[i+3]=firData.data[i]
  firData.data[i]=firData.data[i+1]=firData.data[i+2]=160+rnd()*86
}
fir.getContext('2d').putImageData(firData,0,0)
g.save()
g.beginPath();g.rect(0,768,768,768);g.clip()
for(let i=0;i<12;i++){
  g.save();g.translate(384,1475-i*39);g.rotate((i%2?1:-1)*(1.01-i*.042));g.drawImage(fir,621,388,345,492,-142, -340,284,340);g.restore()
}
g.drawImage(fir,621,388,345,492,237,796,294,358)
g.restore()
g.save();g.translate(768,768)
for(let j=0;j<250;j++){
  const x=384+(rnd()-.5)*614,y=740-rnd()*125
  const h=90+rnd()**2*510,l=(rnd()-.5)*170
  g.fillStyle='rgb('+[.9,1,.67].map(q=>Math.round(q*(170+rnd()*79))).join(',')+')'
  g.beginPath();g.moveTo(x-6,y);g.quadraticCurveTo(x+l*.1,y-h*.8,x+l,y-h);g.quadraticCurveTo(x+l*.4,y-h*.7,x+6,y);g.fill()
}
g.restore()
save(cards,'canopy',84)

// Periodic asphalt wear at a much larger scale than the aggregate.
{
  const n=1536, c=createCanvas(n,n),g=c.getContext('2d')
  const rng=random(131149)
  g.fillStyle='#d6d6d6';g.fillRect(0,0,n,n)
  for(let j=0;j<260;j++){
    const w=8+rng()**2*133,x=w+rng()*(n-w*2),y=w+rng()*(n-w*2)
    const v=rng()>.4?18:242
    const f=g.createRadialGradient(x,y,0,x,y,w)
    f.addColorStop(0,'rgba('+v+','+v+','+v+','+rng()*.27+')')
    f.addColorStop(1,'rgba('+v+','+v+','+v+',0)')
    g.fillStyle=f;g.fillRect(x-w,y-w,w*2,w*2)
  }
  const fissure=(x,y,a,l,r,depth=0)=>{
    const pts=[[x,y]]
    let distance=0,t=a
    while(distance<l){
      const step=2+rng()*7
      t+=.28*(a-t)+.88*(rng()-.5)
      x+=step*Math.cos(t)+(rng()-.5)*3
      y+=step*Math.sin(t)+(rng()-.5)*3
      pts.push([x,y])
      if(depth<2&&rng()<.078)fissure(x,y,t+(rng()>.5?1:-1)*(.46+rng()*.77),l*(.07+rng()*.281),r*.54,depth+1)
      distance+=step
    }
    g.beginPath()
    for(let u=-n;u<=n;u+=n)for(let v=-n;v<=n;v+=n){
      g.moveTo(pts[0][0]+u,pts[0][1]+v)
      for(const p of pts)g.lineTo(p[0]+u,p[1]+v)
    }
    g.lineJoin='round';g.lineCap='round'
    g.strokeStyle='#645e5421';g.lineWidth=r*6;g.stroke()
    g.strokeStyle='#372e235e';g.lineWidth=r*2;g.stroke()
    g.strokeStyle='#1f1715ad';g.lineWidth=r;g.stroke()
  }
  for(let j=0;j<13;j++)fissure(rng()*n,rng()*n,(j%3)*1.571+rng()*.6,rng()*621+179,1+rng()*1.5)
  save(c,'wear',86)
}
