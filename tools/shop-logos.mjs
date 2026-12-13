// Draw a single wordmark at several real sizes across the strip signs,
// door decals, red wall in the dining room and counter displays.
export function lazeezWordmark(g,x,y,w,h,c){
  g.save();g.translate(x-w/2,y-h/2);g.scale(w/144,h/47)
  g.strokeStyle=c;g.lineWidth=5.07;g.lineJoin='round';g.lineCap='round'
  g.beginPath()
  g.moveTo(29,4);g.bezierCurveTo(23,9,19,34,3,42)
  g.bezierCurveTo(18,37,33,44,42,44)
  g.moveTo(45,18);g.bezierCurveTo(39,8,22,23,27,33)
  g.bezierCurveTo(29,38,38,32,42,22)
  g.bezierCurveTo(38,31,39,35,44,34)
  for(const offset of [0,67]){
    g.moveTo(54+offset,16);g.quadraticCurveTo(63+offset,18,72+offset,14)
    g.lineTo(50+offset,35);g.quadraticCurveTo(61+offset,28,67+offset,35)
    g.lineTo(73+offset,27)
  }
  g.stroke()
  for(const offset of [0,20]){
    g.save();g.translate(offset,0)
    g.beginPath();g.moveTo(76,25);g.bezierCurveTo(93,30,95,10,85,14)
    g.bezierCurveTo(71,20,72,52,96,24);g.stroke()
    g.restore()
  }
  g.lineWidth=1.33
  g.beginPath();g.moveTo(124,7);g.bezierCurveTo(121,14,132,13,128,3)
  g.moveTo(130,4);g.quadraticCurveTo(136,11,133,11);g.lineTo(130,10)
  g.moveTo(133,3);g.lineTo(134,10);g.lineTo(141,9);g.lineTo(136,6);g.stroke()
  g.restore()
}

export function lazeezRoundel(g,x,y,r,c,bg){
  g.save();g.translate(x,y);g.scale(r/40,r/40)
  const disk=(r,fill)=>{
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=fill;g.fill()
  }
  disk(40,c);disk(37,bg);disk(28,c)
  g.fillStyle=bg;g.save();g.rotate(.543)
  for(const j of [-1,1])g.fillRect(-2,j<0?-34:27,4,7)
  for(let i=0;i<4;i++)g.fillRect(-15+1.747*i,-18+8*i,30-i*3.494,5.79)
  g.restore()
  g.beginPath()
  for(const [a,b] of [[-8,22],[-9,19],[-14,17],[-12,16],[-14,11],[-10,12],[-10,8],[-7,11],[-3,8],[-4,13],[0,12],[-2,17],[-1,18],[-7,19]])
    g.lineTo(a,b)
  g.closePath();g.fillStyle=bg;g.fill()
  g.fillStyle=c;g.font='bold 6px Inter';g.textAlign='center';g.textBaseline='middle'
  for(const [name,s] of [['LAZEEZ',-1],['SHAWARMA',1]])for(let j=0;j<name.length;j++){
    g.save();g.rotate(-s*(j+.5-name.length/2)*.217);g.fillText(name[j],0,s*32.8);g.restore()
  }
  g.restore()
}
