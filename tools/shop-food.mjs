// Draw at the poster's physical aspect ratio. A round bowl, slice or
// drinking straw should read the same on a tall window and a menu strip.
export function dish(g,p,x,y,r,i,type){
  const {box,oval,circle,line,a,rng}=p
  g.save()
  g.translate(x,y)
  g.scale(r/(100*a),r/100)
  const ellipse=(x,y,w,h,c,angle=0)=>oval(x,y,w,h,c,angle)
  const disk=(x,y,r,c)=>ellipse(x,y,r,r,c)
  const cream='#ffefd1',ivory='#fff9ec',bark='#6e3219',orange='#e98a2e',ink='#341b15'
  const red='#bd3419',lime='#84ae36',green='#416d2c'
  const pick=arr=>arr[Math.floor(rng()*arr.length)]
  function fleck(x,y,R,n,col,r=3){
    for(let j=0;j<n;j++){
      const d=6.283*rng(),f=R*Math.sqrt(rng())
      ellipse(x+f*Math.cos(d),y+f*Math.sin(d),r,r*.48,pick(col),d*3.772)
    }
  }
  ellipse(3,6,99,98,'#2c1c0d48')
  disk(0,0,99,ivory)
  disk(0,0,94,cream)
  disk(0,0,92,ivory)
  if(type==='pot'||type==='noodles'){
    const stock=['#ca5b21','#d49a49','#ae3121'][i%3]
    disk(0,0,94,ink);disk(0,0,91,'#dad2bc');disk(0,0,87,stock)
    fleck(0,0,82,146,[orange,'#eaad53','#cc481e'],4)
    if(type==='noodles'){
      for(let k=0;k<24;k++){
        g.beginPath();g.strokeStyle=pick(['#f8e9a3','#fff1bc','#dfc16c']);g.lineWidth=2.9
        g.ellipse((rng()-.5)*56,(rng()-.5)*39,43,11+22*rng(),rng()*2.89,0,Math.PI*2)
        g.stroke()
      }
    }else{
      g.beginPath()
      g.fillStyle=['#eee0b0','#c47535','#efd7a2'][i%3]
      g.arc(0,0,87,Math.PI*.5,Math.PI*1.5)
      g.bezierCurveTo(81,-80,-76,89,0,87)
      g.fill()
      g.lineWidth=4;g.strokeStyle='#c6bda8';g.stroke()
    }
    for(let j=0;j<6;j++){
      const theta=1.05*j+i*.448
      const u=55*Math.sin(theta),v=55*Math.cos(theta)
      const base=[lime,'#f5eead','#e6a099',bark,cream,'#34763e'][j]
      for(let k=0;k<7;k++)ellipse(u+(rng()-.5)*18,v+(rng()-.5)*15,12,7,base,k*2.15)
      fleck(u,v,17,14,[ivory,base,bark],2.1)
    }
    fleck(2,1,29,22,[red,lime,'#e9c965',green],4)
  }else if(type==='curry'){
    disk(0,0,91,bark)
    disk(0,0,87,['#cf4821','#b83419','#c77424'][i%3])
    for(let k=0;k<13;k++){
      const d=6.28*rng(),u=67*rng(),x=u*Math.cos(d),y=u*Math.sin(d)
      ellipse(x,y,16,13,'#8f3218',d)
      ellipse(x+3,y-4,15,10,orange,d)
      fleck(x,y,14,14,['#f1ae54','#c75c22','#8b351c'],3)
    }
    g.beginPath()
    g.ellipse(0,0,42,54,.833,0,Math.PI*2);g.strokeStyle='#fff1d8';g.lineWidth=3.78;g.stroke()
    fleck(-7,-17,43,47,[green,lime,cream],3.8)
  }else if(type==='wrap'||type==='sandwich'){
    fleck(0,0,76,165,[lime,green,red,'#a5ce5a'],5.1)
    for(let k=0;k<2;k++){
      g.save();g.translate(-34+k*64,0);g.rotate(-.35+i*.066)
      box(-29,-58,58,108,'#e3a95a')
      ellipse(0,51,29,18,'#e3a95a')
      for(let j=0;j<6;j++)line(-26,33-j*13,22,53-j*13,j%2?'#8d471f':'#ac5a27',4)
      for(let j=0;j<66;j++)disk((rng()-.5)*52,-51+98*rng(),rng()*2.4,'#b87437')
      ellipse(0,-56,30,24,cream);ellipse(0,-56,25,19,bark)
      fleck(0,-56,19,52,[green,red,cream,'#c56127',lime],4.8)
      g.restore()
    }
  }else if(type==='fried'){
    for(let j=0;j<19;j++){
      const d=.999*rng()-.38,x=42+(rng()-.5)*43
      line(x,46-93*rng(),x-d*60,59-66*rng(),'#efab43',8)
    }
    for(let j=0;j<4;j++){
      const x=42*(j%2)-45,y=(j>>1)*63-39
      ellipse(x,y,25,29,bark,j)
      fleck(x,y,26,122,['#c25b14','#a94d14','#dc7327','#f2aa47'],6)
    }
  }else if(type==='bun'){
    for(let j=0;j<6;j++){
      const x=j?53*Math.cos(1.256*j):0,y=j?53*Math.sin(1.256*j):0
      disk(x+2,y+3,27,'#6e421e');disk(x,y,27,'#f9d591')
      for(let k=0;k<11;k++)line(x,y,x+23*Math.cos(k*.571),y+23*Math.sin(k*.571),'#e6b16e',3)
      fleck(x,y,20,27,[bark,ivory,green],2.5)
    }
  }else if(type==='bbq'){
    fleck(0,0,81,960,['#f0d299','#faf2d4','#f1e8cd'],3.1)
    for(let j=0;j<7;j++){
      const x=19*j-61,h=44-3.7*Math.abs(3-j)
      ellipse(x,0,16,h,'#752812',.26)
      ellipse(x-3,-5,11,h-7,pick(['#b4471e','#98411e','#aa471e']),.26)
      line(x,13,x+6,-16,'#e99445',3.8)
    }
    fleck(9,54,17,36,[green,lime],7.1)
  }else if(type==='pie'){
    disk(0,0,91,'#b16a2a');disk(0,0,83,'#eacf71')
    fleck(0,0,78,200,[orange,cream,'#e9c96c'],5)
    for(let j=0;j<15;j++)disk((j>8?33:64)*Math.cos(6.283*j/8),(j>8?33:64)*Math.sin(6.283*j/8),11,red)
    for(let j=0;j<4;j++)line(-Math.cos(j*.785)*82,-Math.sin(j*.785)*82,Math.cos(j*.785)*82,Math.sin(j*.785)*82,bark,2.2)
  }else return g.restore(),false
  g.restore()
  return true
}

export function wallPrint(g,title,p){
  const {bg,text,box,circle,oval,line,a}=p
  if(title==='Kismet'||title==='SOUPER'){
    bg(title==='Kismet'?'#f5b522':'#0a2420')
    text(title.toUpperCase(),256,252,400,478,title==='Kismet'?'#af2721':'#dba762')
  }else if(title==='Eye chart'){
    bg('#fffefa')
    for(const [i,s] of ['E','F  P','T O Z','L P E D','P E C F D','E D F C Z P','F E L O P Z D'].entries())text(s,256,94+58*i,91-i*11,391,'#161618')
  }else if(title==='Shawerma mural'){
    bg('#f6e9ce')
    for(let i=0;i<46;i++){
      const x=24+i%11*47,y=42+113*Math.floor(i/11)
      if(i%4===1){
        g.save();g.translate(x,y);g.rotate(.35-Math.sin(i*.832))
        for(let j=0;j<6;j++)line(-14+2*j,-44+15*j,14-2*j,-51+15*j,'#59342b',3)
        g.restore()
      }else{
        for(let j=0;j<3;j++){
          g.beginPath();g.strokeStyle='#352a27';g.lineWidth=2
          g.ellipse(x,y,15-j*4,41-j*11,0,0,Math.PI*2)
          g.stroke()
        }
      }
    }
    for(const [x,y,v] of [[105,137,'Shawerma'],[306,341,'Homemade'],[415,122,'Plus']]){
      box(x-68,y-48,136,96,'#f6e9ce')
      text(v,x,y,71,127,'#9a261e','"Brush Script MT"')
    }
  }else if(title==='Good Vibes Only'){
    bg('#213222')
    g.save()
    g.shadowColor='#ff1e9b';g.shadowBlur=21
    text(title,256,248,271,421,'#ff53b4','"Brush Script MT"')
    text(title,256,248,234,417,'#ffe0f7','"Brush Script MT"')
    g.restore()
  }else if(title==='Zaika skyline'){
    bg('#39233b')
    circle(211,244,206,'#e6a72f')
    for(let i=0;i<18;i++){
      const x=i*29,y=368-i*29%134
      box(x,y,28,412-y,['#da6639','#b44e3b','#c07d46'][i%3])
      line(x,414,x+14,184,'#f7ac4a',2)
    }
    box(94,237,185,184,'#e0c6aa')
    for(const x of [101,277]){box(x-11,118,22,303,'#e0bb91');circle(x,118,11,'#f3eadc')}
    oval(185,216,54,68,'#f3eadc');box(131,208,108,213,'#f3eadc')
    oval(185,333,23,64,'#64364c');box(162,327,46,94,'#64364c')
    box(0,421,512,92,'#96573c')
  }else return false
  return true
}
