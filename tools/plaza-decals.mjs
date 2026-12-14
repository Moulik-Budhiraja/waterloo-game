// Lettering mounted on the clapboards at 160 University W, and vinyl
// on the glass. The transparent background leaves the siding and its
// shadow lines visible. A physical circle is elliptical in poster space.
export function plazaDecal(g,title,{bg,box,circle,line,oval,text,plate,rng,a}){
  const ivory='#fff9ec',black='#14151d',ruby='#c62632',red='#eb3438'
  const deep='#23212c',cream='#f9e6c8',turquoise='#0aaba4',gold='#f2ad38'
  const cut=()=>g.clearRect(-60,-60,620,620)
  const raised=(word,x,y,h,w,colour,font,edge=black)=>{
    for(const [dx,dy]of [[-8,-6],[-8,9],[5,8],[6,-6],[-8,21],[4,23]]){
      text(word,x+dx/a,y+dy,h,w,edge,font)
    }
    text(word,x,y,h,w,colour,font)
  }
  const cook=(x,y,r)=>{
    circle(x,y,r,'#edb185')
    for(const s of [-1,1]){
      circle(x+s*r*.367/a,y-r*.192,r*.117,black)
      oval(x+s*r*.274/a,y+r*.156,r*.375/a,r*.126,black,-s*.214)
    }
    box(x-r*.811/a,y-.987*r,1.622*r/a,.533*r,ivory)
    for(let j=-1;j<=1;j++)circle(x+j*.527*r/a,y-r*(j?1.07:1.287),r*.491,ivory)
    oval(x,y+r*.437,r*.265/a,r*.066,ruby)
  }
  if(title==='AUNTY’S KITCHEN'){
    cut()
    raised('AUNTY’S',128,247,469,222,red)
    raised('KITCHEN',365,247,463,224,ivory)
  }else if(title==='Shawerma Plus'){
    cut()
    const x=43
    for(let j=0;j<6;j++){
      const y=89+j*53,w=(91-12*j)/a
      line(x-w,y-5,x+w,y+13,ivory,67)
      line(x-w,y-5,x+w,y+13,'#751a31',42)
      line(x-w,y-7,x+w,y+11,'#f3bcc3',19)
    }
    line(x,26,x,78,ivory,13)
    line(x,381,x,453,'#dbacb0',12)
    raised('Shawerma',227,247,465,321,ivory)
    raised('Plus',441,251,367,102,'#139965','"Brush Script MT"',ivory)
  }else if(title==='Cluck Clucks'){
    cut()
    raised('Cluck Clucks',249,163,347,457,'#fb4726','"Brush Script MT"',ivory)
    box(131,326,238,115,ivory)
    for(const x of [131,369])circle(x,383.5,57.5,ivory)
    text('CHICKEN & WAFFLES',250,391,73,237,'#e53a28','Inter')
  }else if(title==='SUBWAY'){
    cut()
    g.save()
    g.translate(1,0);g.transform(1,0,-.053,1,11,0)
    const font='"Arial Black",Inter'
    raised('SUB',136,254,349,219,ivory,font,'#103224')
    raised('WAY',358,254,349,228,'#e9ca26',font,'#103224')
    for(const sign of [-1,1]){
      const x=249+222*sign,y=241-90*sign,c=sign>0?'#e9ca26':ivory
      box(x-8,y-25,15,48,c)
      g.fillStyle=c
      g.beginPath();g.moveTo(x+22*sign,y);g.lineTo(x+2*sign,y-67)
      g.lineTo(x+2*sign,y+67);g.fill()
    }
    g.restore()
  }else if(title==='Aunty van'||title==='Aunty side'){
    bg('#cc2241')
    const side=title==='Aunty side'
    oval(251,side?232:174,288,side?241:171,ivory)
    for(let j=0;j<41;j++){
      const t=j*2*Math.PI/41
      const x=256+243*Math.cos(t),y=152+166*Math.sin(t)
      if(y>226)continue
      circle(x,y,22,'#efdcc8');circle(x,y,14,'#f59a85')
      circle(x,y,9,'#d64867');circle(x,y,5,'#ffc856')
    }
    text('AUNTY’S',239,side?119:99,side?153:113,283,'#a12630')
    text('KITCHEN',257,side?248:199,side?151:113,271,black)
    text('WATERLOO',245,side?327:257,28,107,black,'Inter')
    if(side){
      for(const x of [55,446]){
        oval(x,362,72,179,'#e53342')
        cook(x,282,45)
      }
      text('Catering',249,393,89,171,'#9b2236','"Brush Script MT"')
    }else{
      cook(34,194,28);cook(468,161,32)
      text('Catering',387,382,89,169,'#681e29','"Brush Script MT"')
      text('WATERLOO',81,441,24,121,ivory)
    }
  }else if(title==='Kitchen leaf'){
    cut()
    text('AUNTY’S',216,155,239,412,red)
    text('KITCHEN',285,354,233,407,ivory)
  }else if(title==='Catering leaf'){
    bg('#149b97')
    for(let k=0;k<131;k++)circle(rng()*500,rng()*500,1.5+rng()*7,'#399b967a')
    plate(243,135,82,1)
    box(113,141,274,56,'#eff1da')
    text('AUNTY’S',249,157,21,232,ruby)
    text('KITCHEN',251,178,21,226,deep)
    text('Catering',248,274,61,449,'#fdc649','"Brush Script MT"')
    text('WATERLOO',251,387,22,254,cream)
    for(let j=0;j<5;j++)line(97,408+10*j,405,408+10*j,'#86d8c6',2)
  }else if(title==='Aunty trim'){
    bg('#7f2034')
    for(let k=0;k<5;k++){
      const y=k*107+31
      for(let j=0;j<10;j++){
        const t=Math.PI*j/5
        circle(250+16*Math.sin(t)/a,y+16*Math.cos(t),6.6,'#d25157')
        circle(250+26*Math.sin(t)/a,y+26*Math.cos(t),3.1,gold)
      }
      circle(250,y,9.811,'#bd4658')
    }
  }else if(title==='Aunty pickup'){
    bg('#5e1934')
    plate(132,259,249,1)
    circle(382,445,143,'#008eaa')
    cook(375,252,91)
    line(352,407,322,315,ivory,32)
  }else if(title==='Aunty lunch'){
    bg(cream)
    text('AUNTY’S KITCHEN',250,56,62,353,ruby)
    text('LUNCH SPECIALS',250,131,64,336,black)
    for(let i=0;i<3;i++)plate(96+151*i,271,122,i)
    text('Order at the counter',250,436,44,342,black)
  }else if(title==='Aunty bell'){
    bg('#fae59f')
    text('AUNTY’S KITCHEN',247,72,46,357,black)
    text('RING BELL',249,187,115,406,'#97312a')
    text('& PICK UP',249,294,112,407,'#97312a')
    text('HERE',251,422,115,202,black)
  }else if(title==='Aunty catering'){
    bg('#bb243b')
    box(0,0,217,500,'#91233a')
    plate(363,74,98,2)
    plate(109,456,92,1)
    text('AVAILABLE',103,62,58,164,ivory)
    text('live',91,157,147,143,'#f9c277','"Brush Script MT"')
    text('ORDERING',112,267,60,143,'#2c1a32')
    text('ONLINE',105,318,63,146,'#2c1a32')
    text('AUNTY’S KITCHEN',104,377,48,184,gold)
    oval(364,465,69,128,'#3177a9')
    cook(352,316,77)
    line(348,409,290,345,ivory,25)
    circle(288,344,25,'#e0b883')
    plate(266,305,57,2)
  }else if(title==='Nuri takeout'){
    cut()
    circle(251,247,239,ivory)
    circle(251,247,227,'#a42d27')
    text('TAKE OUT',249,201,108,382,ivory)
    text('AVAILABLE',249,313,86,338,ivory)
  }else if(title==='Nuri orders'){
    bg(turquoise)
    circle(43,251,96,ivory)
    text('PICK UP',172,244,137,168,ivory,'Inter')
    text('ORDER ONLINE',365,249,88,217,deep,'Inter')
  }else if(title==='Nuri door'){
    bg('#f4c029')
    box(261,0,240,328,'#272a39')
    box(0,348,252,152,deep)
    text('NURI VILLAGE',133,48,59,226,deep)
    plate(351,145,133,0)
    plate(112,216,88,1)
    plate(392,410,101,2)
    text('KOREAN',124,400,68,197,ivory)
    text('RESTAURANT',123,457,53,213,ivory)
  }else if(title==='Plaza permit'){
    bg(ivory)
    circle(250,98,82,'#c82421')
    circle(250,98,68,ivory)
    text('P',249,100,136,104,black)
    line(115,36,387,154,'#b72020',14)
    box(118,198,264,146,'#155489')
    circle(228,229,17,ivory)
    line(224,250,233,291,ivory,12)
    line(220,282,312,282,ivory,10)
    line(309,282,341,317,ivory,9)
    for(let j=0;j<22;j++){
      const t=j*.244+.721
      circle(234+65*Math.cos(t),294+35*Math.sin(t),5,ivory)
    }
    text('BY PERMIT',249,395,61,399,black,'Inter')
    text('ONLY',250,455,53,226,black,'Inter')
  }else return false
  return true
}
