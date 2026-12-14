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
  if(matthewsSign(g,title,width,tools))return true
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

// The painted circle, frosted glass and paired prints seen along BMH 1502.
function matthewsSign(g,title,width,{fitted,ink,rect,line,disk}){
  if(title==='FACULTY OF HEALTH'){
    fitted(title,width/2,52,'bold 86px "Barlow Condensed"',width*.982,'#26262d')
  }else if(title==='HEALTH'){
    g.save()
    g.translate(width*.5,50)
    g.font='bold 131px "Barlow Condensed"'
    g.scale(width*.962/g.measureText(title).width,1)
    g.strokeStyle='#152c35';g.lineWidth=3.72
    g.strokeText(title,0,1);g.fillStyle=ink;g.fillText(title,0,1)
    g.globalCompositeOperation='screen'
    for(let i=-5;i<=5;i++){
      for(let j=-14;j<=14;j++){
        const n=(i*47+j*137)%13
        rect(j*13+n*.2,i*8.42,8-.12*n,1.09,'#438387')
        rect(j*13+n*.2,i*8.42+2,6+.26*n,.86,'#345f6b')
      }
    }
    g.restore()
  }else if(title==='Health cooking club'){
    rect(0,0,width,100,'#f8eee7')
    rect(0,0,width*.136,100,'#454c7c')
    rect(width*.851,0,width*.149,100,'#50597b')
    fitted('COOKING',width*.397,23,'bold 17.12px Inter',width*.422,'#a84030')
    fitted('CLUB',width*.322,39,'bold 17.12px Inter',width*.291,'#a84030')
    disk(width*.652,59,23.1,'#ece6c1')
    for(let i=0;i<18;i++){
      const a=i*2.379,r=3.91*Math.sqrt(i+.56)
      disk(width*.652+r*Math.cos(a),58+r*Math.sin(a),5.32,['#5c974d','#cf4334','#f39a50','#dcbc37'][i%4])
    }
    rect(width*.136,79,width*.714,21,'#dc654c')
    fitted('HEALTH STUDENT LIFE',width*.489,90,'bold 9px Inter',width*.521,'#fff0c8')
  }else if(title==='Health events'){
    rect(0,0,width,13,'#e9fbff')
    fitted('FACULTY OF HEALTH',width*.31,7,'bold 10.6px Inter',width*.557,'#168a91')
    for(let i=0;i<5;i++){
      const x=width*(.051+i*.184)
      rect(x,21,width*.168,27,['#65a7b1','#71bfc8','#91c5c7','#63b1c2','#4aa1b2'][i])
      disk(x+width*.08,32,7.1,'#d3edeb')
      for(let j=0;j<3;j++)rect(x,52+j*4.7,width*.14-2.3*j,2.3,'#5d8293')
    }
    fitted('VOLUNTEER WITH HEALTH',width*.32,82,'bold 12.8px Inter',width*.565,'#17516c')
    rect(width*.69,76,width*.241,12,'#2c8394')
    fitted('LEARN MORE',width*.812,82,'bold 6.58px Inter',width*.195,'#ecfdff')
  }else if(title==='Health story'){
    const c=['#82cec9','#b3d0ce','#3d8a92','#456f7c']
    g.save();g.translate(width*.209,54);g.scale(width/191,1)
    for(let j=0;j<10;j++){
      g.rotate(.322);g.beginPath();g.ellipse(0,-15,8,21,0,0,Math.PI*2);g.lineWidth=1.6;g.strokeStyle=c[j%4];g.stroke()
    }
    g.restore()
    fitted('HEALTH',width*.685,21,'bold 11px Inter',width*.424,'#fbf6ef')
    for(let j=0;j<8;j++)rect(width*.451,38+j*4.111,width*(j===7?.251:.419),1.163,'#cec8b9')
    line(width*.445,84,width*.771,84,'#ffda4b',2.41)
  }else if(title==='Health water'||title==='Health motion'){
    g.save();g.scale(width/100,1)
    const first=title==='Health water'
    const colours=first?['#294249','#498b8b','#73c9be','#bdc7ae','#678aa4']:['#735555','#b28a62','#abc0b0','#659db2','#3c7a64']
    for(let row=0;row<5;row++){
      g.save();g.translate(50,11+row*19);g.rotate(-.26+Math.cos(row)*.49)
      for(let j=0;j<52;j++){
        const u=Math.sin(j*.237+row)*16,v=Math.cos(j*.433)*4
        g.beginPath();g.moveTo(u-43,v*1.4);g.bezierCurveTo(-14,-64+j*1.6,14,53-j*1.53,u+38,v)
        g.strokeStyle=colours[(j+row)%5];g.lineWidth=.538+.28*Math.sin(j);g.stroke()
      }
      g.restore()
    }
    g.restore()
  }else return false
  return true
}
