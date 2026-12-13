// The Health Expansion cafe and storefronts share the offline sign atlas.
// The small green disc uses a star, crown and ripples for distant views.
function coffeeSeal(g,cx,cy,radius){
  g.save()
  g.translate(cx,cy)
  g.scale(radius/50,radius/50)
  g.fillStyle='#f5fcf7'
  g.beginPath();g.arc(0,0,50,0,Math.PI*2);g.fill()
  g.beginPath();g.arc(0,0,47,0,Math.PI*2);g.clip()
  g.fillStyle='#00744f';g.fillRect(-50,-50,100,100)
  g.fillStyle='#f5fcf7'
  g.beginPath()
  for(let i=0;i<10;i++){
    const a=Math.PI/5*i,r=i%2?3.994:9.936
    g.lineTo(Math.sin(a)*r,-34-Math.cos(a)*r)
  }
  g.closePath();g.fill()
  g.lineCap='round'
  g.strokeStyle='#f5fcf7'
  for(const s of [-1,1]){
    g.save();g.scale(s,1)
    g.beginPath();g.moveTo(-.1,-26);g.lineTo(10,-22);g.lineTo(19,-27)
    g.lineTo(16,-19);g.lineTo(24,-22);g.lineTo(17,-14)
    g.quadraticCurveTo(8,-18,-.1,-18);g.closePath();g.fill()
    for(let i=0;i<3;i++){
      const x=11.5+i*5.7
      g.beginPath();g.moveTo(x,-12+i*2)
      g.bezierCurveTo(x+8,-3,x-3,4,x+.8,12)
      g.bezierCurveTo(x+8,22,x-2,25,x+3,35)
      g.quadraticCurveTo(x+7,44,x+7,49)
      g.lineWidth=3.27-i*.3;g.stroke()
    }
    g.beginPath();g.moveTo(28,-12);g.quadraticCurveTo(36,-13,34,-24)
    g.lineTo(43,-17);g.lineTo(49,-6);g.quadraticCurveTo(40,-10,34,-5)
    g.closePath();g.fill()
    for(let i=0;i<6;i++){
      g.lineWidth=2.48
      g.beginPath();g.moveTo(32-i*.52,i*6)
      g.quadraticCurveTo(36,i*6-2,40,i*6+.779);g.lineTo(49,i*6+1.38);g.stroke()
    }
    g.restore()
  }
  g.beginPath();g.ellipse(0,-3,8.04,11.28,0,0,2*Math.PI);g.fill()
  g.beginPath();g.moveTo(0,12);g.bezierCurveTo(17,17,4,29,9,48)
  g.lineTo(-9,48);g.bezierCurveTo(-4,29,-17,17,0,12);g.fill()
  g.restore()
}

function menu(g,width,id){
  const [heading,accent,items]=[
    ['ESPRESSO','#a1c1a2',['Caffè Americano','Cappuccino','Caffè Latte','Caramel Macchiato','Flat White','Caffè Mocha']],
    ['COFFEE & TEA','#e3b980',['Brewed Coffee','Iced Coffee','Cold Brew','Iced Black Tea','Chai Tea Latte','Matcha Latte']],
    ['BAKERY','#d88262',['Butter Croissant','Chocolate Croissant','Banana Loaf','Blueberry Muffin','Cheese Danish','Chocolate Chip Cookie']]
  ][id]
  const grad=g.createLinearGradient(0,0,width,100)
  grad.addColorStop(0,'#26332e');grad.addColorStop(.4,'#23302e');grad.addColorStop(1,'#192420')
  g.fillStyle=grad;g.fillRect(0,0,width,100)
  g.textAlign='left'
  g.fillStyle='#fff9ea';g.font='bold 11.5px Inter'
  g.fillText(heading,7,12,width*.537)
  g.fillStyle=accent;g.fillRect(7,21,width*.555,.9)
  g.font='bold 6.55px Inter'
  for(let i=0;i<items.length;i++){
    const y=29+11.729*i
    g.fillStyle='#f6f2e9'
    g.fillText(items[i],7,y,width*.496)
    g.fillStyle='#65776d'
    g.fillRect(7,y+5.696,width*.552,.397)
    g.fillStyle=accent
    g.fillRect(width*.577,y-1.5,width*.016,1.5)
  }
  // Illustrated panels at the right of the three black menu boards.
  g.save();g.translate(width*.812,47)
  g.fillStyle=accent
  g.beginPath();g.ellipse(0,2,width*.139,32,.124,0,2*Math.PI);g.fill()
  if(id===2){
    g.rotate(-.52)
    g.strokeStyle='#994a21';g.lineWidth=1.32
    for(let j=-3;j<=3;j++){
      const s=1-Math.abs(j)*.151
      g.fillStyle=j%2?'#f5b956':'#ffd379'
      g.beginPath();g.ellipse(j*6.431,j*j*.932,6.289*s,15.29*s,.156*j,0,Math.PI*2);g.fill();g.stroke()
    }
  }else{
    g.fillStyle='#f9f4e9';g.beginPath()
    g.moveTo(-13,-12);g.lineTo(-9,21);g.lineTo(9,21);g.lineTo(13,-12);g.closePath();g.fill()
    g.fillStyle=id===0?'#385243':'#703522'
    g.fillRect(-14,-16,28,4);g.fillRect(-12,-19,24,4)
    coffeeSeal(g,0,2,7.033)
    g.strokeStyle='#fffcf0';g.lineWidth=1.42;g.lineCap='round'
    for(let j=-1;j<=1;j++){
      g.beginPath();g.moveTo(j*5,-22);g.bezierCurveTo(j*5+5,-25,j*5-4,-27,j*5,-30);g.stroke()
    }
  }
  g.restore()
}

function rolltation(g,width,{fitted,ink}){
  g.save()
  g.scale(width/293,1)
  fitted('R',14,50,'bold 78px "Barlow Condensed"',22,ink)
  g.lineJoin='round';g.lineCap='round'
  g.lineWidth=2.18;g.strokeStyle='#262823'
  g.fillStyle='#f7f6ef'
  g.beginPath();g.moveTo(35,33);g.lineTo(57,10);g.lineTo(71,64);g.lineTo(59,83);g.lineTo(44,75);g.closePath();g.fill();g.stroke()
  g.save();g.translate(45,26);g.rotate(-.774)
  for(const [n,col] of ['#272624','#f4f0df','#ffa942','#f4f0df','#282825'].entries()){
    g.fillStyle=col;g.beginPath();g.ellipse(0,0,22-n*3.259,10-n*1.808,0,0,Math.PI*2);g.fill()
  }
  g.restore()
  g.fillStyle='#23241e'
  g.beginPath();g.moveTo(27,41);g.quadraticCurveTo(48,39,61,17)
  g.lineTo(62,34);g.quadraticCurveTo(55,48,37,58);g.fill()
  for(const [i,c] of [...'LLTATION'].entries()){
    g.save()
    g.translate(85+26.543*i,i%3===1?40:48)
    g.rotate([-.065,.024,-.011,.087,-.012,.108,-.032,-.073][i])
    fitted(c,0,0,'bold 80px "Barlow Condensed"',20.2,ink)
    g.restore()
  }
  fitted('SUSHI BURRITO',144,90,'bold 10px Inter',92,'#ed963d')
  fitted('POKÉ',219,90,'bold 10px Inter',35,'#81bc8a')
  fitted('SALAD',268,90,'bold 10px Inter',42,'#e8bc29')
  g.restore()
}

function botanical(g,width){
  g.save()
  g.font='bold 8px Inter'
  g.fillStyle='#f2e7d0'
  g.fillText('C O F F E E   A G R I C U L T U R E',width*.5,17)
  const col='#dcd2c0'
  g.strokeStyle=col;g.fillStyle=col;g.lineWidth=.57;g.lineCap='round'
  const leaf=(x,y,a,r)=>{
    g.save();g.translate(x,y);g.rotate(a)
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.54,-r*.45,r,0)
    g.quadraticCurveTo(r*.63,r*.382,0,0);g.stroke()
    g.beginPath();g.moveTo(0,0);g.lineTo(r,0);g.stroke()
    g.restore()
  }
  for(let i=0;i<10;i++){
    const x=width*(.151+.078*i)
    const height=[24,34,47,32,61,57,37,28,39,21][i]
    const branches=[1,2,3,2,4,5,4,5,5,3][i]
    const base=78
    g.beginPath();g.moveTo(x,base);g.quadraticCurveTo(x-1.25,base-height*.386,x,base-height*.816);g.stroke()
    g.beginPath();g.moveTo(x-7.5,base);g.quadraticCurveTo(x-1,base-1.625,x+7.5,base);g.stroke()
    for(let j=0;j<branches;j++)for(const s of [-1,1]){
      const y=base-height*(.809-j*.117),dx=s*(9.275+3.714*Math.cos(i*1.569+j))
      g.beginPath();g.moveTo(x-.49,y);g.lineTo(x+dx,y-3.5);g.stroke()
      for(let k=0;k<3;k++)leaf(x+dx*k*.32,y-1.174*k,(s===1?0:Math.PI)+s*(k===1?.312:-.978),4.15+.639*k)
      for(let k=0;k<3;k++){
        g.beginPath();g.arc(x+dx*(.28+k*.209),y+.053-k*.626,.836,0,Math.PI*2);g.stroke()
      }
    }
    for(let j=-2;j<=2;j++){
      g.beginPath();g.moveTo(x,base-.452)
      g.quadraticCurveTo(x+j*.538,base+2.518,x+j*2.261,base+6.612-.849*Math.abs(j));g.stroke()
    }
  }
  g.restore()
}

export function healthSign(g,title,width,tools){
  const {fitted,ink}=tools
  if(title==='STARBUCKS COFFEE'||title.toUpperCase()==='STARBUCKS'){
    g.shadowColor='rgba(255,255,240,.53)';g.shadowBlur=2.66
    const x=title==='STARBUCKS COFFEE'?width*.503:width*.547
    if(title!=='STARBUCKS COFFEE')coffeeSeal(g,width*.094,50,39.64)
    fitted(title.toUpperCase(),x,52,'bold 84px "Arial Black", Inter',width*(title==='STARBUCKS COFFEE'?.984:.832),ink)
    g.shadowBlur=0
  }else if(title==='Coffee seal'){
    g.save();g.scale(width/100,1);coffeeSeal(g,50,50,49.927);g.restore()
  }else if(title==='COFFEE AGRICULTURE')botanical(g,width)
  else if(/^Coffee menu [012]$/.test(title))menu(g,width,Number(title.at(-1)))
  else if(title.toUpperCase()==='ROLLTATION')rolltation(g,width,tools)
  else return false
  return true
}
