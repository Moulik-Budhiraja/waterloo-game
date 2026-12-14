import {random} from '../src/geo.ts'
export function storefront(g,t,sx,{fitted,text,rect,ring,disk,line,ink,base}){
  const mid=sx*.5,cream='#fff7e8',orange='#ef8713',red='#bc1820',brown='#4e291f',black='#19191e'
  const fill=(p,color=ink)=>{
    g.fillStyle=color;g.beginPath()
    for(const [x,y] of p)g.lineTo(x,y)
    g.closePath();g.fill()
  }
  const shade=(n=1)=>{
    g.shadowColor='#201817e5';g.shadowBlur=4*n;g.shadowOffsetX=2*n;g.shadowOffsetY=4*n
  }
  const slat=(col)=>{
    for(let j=8;j<101;j+=14.46){
      line(0,j,sx,j,col,1.38);line(0,j+1.96,sx,j+1.96,'#dbc6a964',.79)
    }
  }
  const bold=(s,x,y,h,w,col=ink)=>fitted(s,x,y,'bold '+h+'px "Arial Black",Inter',w,col)
  const hand=(s,x,y,h,w,col=ink)=>fitted(s,x,y,h+'px "Bradley Hand",Georgia',w,col)
  const deer=(x,y,f,colour)=>{
    g.save();g.translate(x,y);g.scale(f,f)
    for(let side of [-1,1]){
      g.save();g.scale(side,1)
      fill([[0,-8],[10,-6],[25,-11],[21,-3],[11,1],[5,22],[0,24]],colour)
      fill([[1,-4],[10,-16],[17,-19],[32,-33],[39,-56],[38,-39],[32,-26],[23,-16],[11,-10],[5,-4]],colour)
      for(const [x,y] of [[13,-14],[21,-18],[29,-25],[34,-35]])fill([[x,y],[x-5,y-16],[x-8,y-19],[x-5,y-6],[x-4,y+4]],colour)
      disk(6,1,1,base)
      g.restore()
    }
    g.restore()
  }
  g.save()
  if(t==='Fresh Cafe'){
    g.shadowColor='#110c0a';g.shadowBlur=4;g.shadowOffsetX=-4;g.shadowOffsetY=9
    fitted(t,sx*.592,49,'bold 87px "Arial",Inter',sx*.783)
    g.translate(sx*.095,51)
    g.beginPath();g.moveTo(-42,13)
    g.bezierCurveTo(-23,-19,-26,6,25,-48)
    g.bezierCurveTo(42,-3,42,30,-16,42)
    g.bezierCurveTo(-27,42,-43,24,-42,13)
    g.fillStyle=ink;g.fill()
    g.shadowColor='transparent'
    g.beginPath();g.moveTo(-57,28);g.quadraticCurveTo(-8,19,25,-28)
    g.strokeStyle='#112f29';g.lineWidth=5;g.stroke()
  }else if(t==='University Shops Plaza'){
    for(const [i,s]of ['PARKING FOR','UNIVERSITY','SHOPS PLAZA','ONLY'].entries())
      fitted(s,mid,8+i*12,'bold 10px Inter',sx*(i===3?.36:i===2?.902:.75))
    line(sx*.113,52,sx*.887,52,black,.91)
    for(const[i,s]of['NO OVERNIGHT','PARKING','RESERVED FOR','PLAZA CUSTOMERS'].entries())
      fitted(s,mid,60+i*9,'bold 6.7px Inter',sx*(i===1?.42:i===3?.89:.732))
  }else if(t==='RANI CHETTINAD'){
    shade(.83)
    fitted('Rani',sx*.124,55,'bold 61px "Arial Rounded MT Bold",Inter',sx*.225)
    fitted('hettinad',sx*.671,50,'bold 68px "Arial Rounded MT Bold",Inter',sx*.615)
    g.lineWidth=15;g.strokeStyle='#d52129'
    g.beginPath();g.arc(sx*.337,51,40,.338*Math.PI,1.524*Math.PI);g.stroke()
    fill([[sx*.33,5],[sx*.34,4],[sx*.352,11],[sx*.35,16]],'#2c9860')
    fitted('The Indian Kitchen',sx*.846,88,'bold 14px Inter',sx*.263,'#ef3432')
  }else if(t==='Sweet Dreams'){
    const rng=random(95132)
    const slots=['#c9b49a','#cfb9a6','#d8c5ad','#cdb89e','#d5c5ae','#c6b09c']
    for(let i=0;i<6;i++){
      rect(0,i*16.7,sx,16.81,slots[i])
      line(0,i*16.7,sx,i*16.7,'#946e5675',.76)
    }
    for(let i=0;i<1690;i++){
      const x=rng()*sx,y=rng()*101
      line(x,y,x+rng()*36,y+.44*Math.sin(x*.246),i%2?'#6e513c2a':'#fbf5df47',.84)
    }
    const c=sx*.175
    fill([[c,10],[c-21,51],[c-10,65],[c+4,52]],black)
    fill([[c+3,14],[c+15,36],[c+4,52]],black)
    fill([[c-12,68],[c-33,51],[c-34,35],[c-4,70],[c+14,79],[c-8,77]],black)
    fill([[c-6,68],[c+29,27],[c+22,65],[c+4,78]],black)
    fill([[c+25,69],[c+42,47],[c+33,69],[c+17,78]],black)
    shade(.45)
    hand('sweet dreams',sx*.634,37,47,sx*.645,black)
    hand('t · e · a · s · h · o · p',sx*.636,72,29,sx*.481,black)
  }else if(t==='PHARMASAVE'){
    rect(sx*.048,14,sx*.638,72,'#c32131')
    bold('PHARMASAVE',sx*.367,52,65,sx*.603,'#fffaf4')
    for(const [j,q] of ['Campus','Pharmacy'].entries())fitted(q,sx*.833,34+j*33,'bold 33px Inter',sx*(j?.231:.184),'#202627')
  }else if(t==='Walk-In Clinic'){
    const c=sx*.243
    line(sx*.044,14,c-6,14,red,2.3);line(c-7,14,c-13,29,red,2.45)
    line(sx*.009,31,c-27,31,red,2.1);line(c-31,31,c-36,45,red,2.52)
    line(c-36,45,c-29,45,red,2.51)
    g.save();g.translate(c,36);g.transform(1,0,-.225,1,0,0)
    rect(-22,-6,44,12,red);rect(-6,-22,12,44,red);g.restore()
    fitted('Waterloo',sx*.579,25,'italic bold 49px "Arial Black", Inter',sx*.545,'#1b2130')
    fitted('Walk-In Clinic',mid,72,'italic bold 51px "Arial Black", Inter',sx*.934,'#1a2029')
  }else if(t==='SOWON'){
    fitted('SOWON',sx*.149,39,'bold 44px Georgia',sx*.266,black)
    bold('KOREA DINING',sx*.14,76,16,sx*.188,black)
    disk(sx*.349,51,41,'#f8f7f0');ring(sx*.349,51,39,brown,1.64)
    const x=sx*.349
    disk(x,56,16,brown);disk(x-9,38,11,'#bb3f1a')
    fill([[x-15,38],[x-29,45],[x-9,48]],orange)
    fitted('Korean',sx*.564,33,'bold 39px Georgia',sx*.237,brown)
    fitted('Chicken',sx*.828,33,'bold 42px Georgia',sx*.262,red)
    fitted('CRISPY   FRIED   CHICKEN',sx*.694,73,'bold 24px Georgia',sx*.527,'#733623')
  }else if(t==="HARVEY'S"){
    slat('#644f3dbc');shade(.88)
    bold(t,mid+1.3,59,84,sx*.953,'#f8f7f0');bold(t,mid,53,84,sx*.953,'#e8671b')
  }else if(t==='KaBob HUT'){
    slat('#624331a8');shade(.6)
    fitted('kaBob',mid,33,'bold 42px Inter',sx*.96,red)
    fitted('H U T',mid,74,'bold 39px Inter',sx*.752,red)
    for(const y of [64,72,80])line(mid-8,y,mid+8,y,'#adabb0',3)
    fill([[mid-28,6],[mid-7,7],[mid+11,-1],[mid+18,3],[mid+6,13],[mid-15,10]],'#afb2b4')
  }else if(t==='ZHANGLIANG'){
    rect(3,2,sx-6,96,cream);rect(7,6,sx-14,88,'#c94623')
    bold('张亮麻辣烫',sx*.382,41,54,sx*.493,cream)
    bold('ZHANGLIANG',sx*.375,77,14,sx*.442,cream)
    fitted('SPICY HOTPOT',sx*.799,56,'bold 24px "Barlow Condensed"',sx*.255,cream)
  }else if(t==='THE ALLEY'){
    deer(sx*.163,59,1.129,black)
    ring(sx*.301,52,16,black,1.78)
    fitted('鹿',sx*.301,53,'bold 26px "STHeiti"',24,black)
    fitted('THE ALLEY',sx*.64,48,'bold 61px Georgia',sx*.566,black)
    fitted('It’s time for tea',sx*.802,84,'italic 15px Georgia',sx*.194,black)
  }else if(t==='IZNA POKE PLUS'){
    const x=sx*.179
    disk(x,51,31,red);rect(x-37,28,74,31,base)
    bold('IZNA POKÉ',x,37,13,72,red);bold('PLUS',x,51,12,42,red)
    line(x-32,89,x+32,89,black,3)
    fitted(t,sx*.65,42,'bold 30px Inter',sx*.61,red)
    fitted('POKÉ BOWLS AND KOREAN RICE BOWLS',sx*.645,70,'bold 11px Inter',sx*.57,black)
  }else if(t==='FARAH FOODS'){
    bold(t,mid,49,73,sx*.813,cream)
    for(const y of [6,94])line(0,y,sx,y,'#fff0ad',3)
  }else if(t==='Indian Sweet Master'){
    shade(.52)
    fitted('indian sweet master',mid,41,'bold 61px Georgia',sx*.981,'#d22427')
    rect(sx*.231,68,sx*.566,26,'#ad1b21')
    bold('AUTHENTIC INDIAN FLAVOUR',sx*.513,81,18,sx*.546,cream)
  }else if(t==='HAKKA + NATION'){
    shade(.59)
    hand('HAKKA',sx*.236,51,87,sx*.414)
    hand('NATION',sx*.743,51,87,sx*.455)
    const x=sx*.473
    line(x-7,90,x+4,7,'#e8b439',4);line(x+2,91,x+12,7,'#dfad47',4)
    line(x-17,50,x+22,50,'#dfad47',5)
  }else if(t==='CAMPUS PIZZA'){
    g.save();g.transform(1,-.05,-.101,1,6,10)
    for(const [j,c]of ['#9a3120','#fff7dc','#b31524'].entries()){
      fitted('Campus Pizza',sx*.329,38-j*.5,'bold italic '+[61,60,53][j]+'px "Brush Script MT",Georgia',sx*[.609,.603,.58][j],c)
    }
    g.restore()
    const x=sx*.259
    rect(x-9,72,18,18,cream)
    ring(x,81,6.2,red,2.1)
    line(x-6,78,x-4,74,red,3);line(x-4,74,x+4,74,red,3);line(x+4,74,x+6,78,red,3)
    for(const [i,c]of [cream,red].entries())bold('747-9888',sx*.46,81,23-i*4,sx*(.314-i*.013),c)
    text('Always Hot, Always Fresh',sx*.774,17,'bold italic 14px Georgia','#197061',sx*.371)
    rect(sx*.704,29,sx*.23,61,red)
    rect(sx*.71,30,sx*.218,59,cream)
    for(const [j,t] of ['OPEN','LATE'].entries())bold(t,sx*.819,44+j*16,15,sx*.155,red)
    line(sx*.726,71,sx*.91,71,red,.98)
    text('campuspizza.ca',sx*.819,79,'bold 7px Arial',red,sx*.171)
  }else if(t==='CHUNGCHUN'){
    shade(.611)
    bold('CHUNGCHUN',mid-9,49,35,sx*.592,black)
    bold('RICE HOTDOG',mid,75,23,sx*.384,red)
    disk(sx*.87,39,19,black);disk(sx*.87,39,16,'#e45b33')
    line(sx*.87,55,sx*.871,81,black,3.53)
    text('Z',sx*.87,39,'bold 23px Georgia',black,24)
  }else if(t==='SUBWAY'){
    shade(.8)
    bold('SUB',sx*.379,52,73,sx*.228,'#ffca22')
    bold('WAY',sx*.625,52,73,sx*.258,'#f8f7f0')
    const x=sx*.265,y=sx*.745
    fill([[x+21,66],[x+3,66],[x+3,53],[x-19,72],[x+3,91],[x+3,78],[x+22,78]],'#ffca22')
    fill([[y-24,24],[y-6,24],[y-6,10],[y+16,29],[y-6,48],[y-6,35],[y-24,35]],'#f8f7f0')
  }else if(t==='Shinwa Asian Cuisine'){
    const outline=(s,x,y,f,w)=>{
      for(const [dx,dy] of [[1.2,0],[-1.2,0],[0,-1.2],[0,1.2]])fitted(s,x+dx,y+dy,f,w,cream)
      fitted(s,x,y,f,w,'#241f1d')
    }
    for(const [i,t]of ['神','華'].entries()){
      outline(t,sx*.054,30+i*36,'bold 43px "Hiragino Sans GB","Arial Unicode MS"',sx*.059)
    }
    disk(sx*.104,52,16.4,cream);ring(sx*.104,52,14.2,'#35211c',1.4)
    fitted('記',sx*.104,52,'bold 22px "Hiragino Sans GB","Arial Unicode MS"',sx*.034,'#391a19')
    outline(t,sx*.55,40,'bold italic 56px "Trebuchet MS",Inter',sx*.789)
    outline('Tel: 519-588-7777',sx*.24,82,'bold 16px "Trebuchet MS",Inter',sx*.186)
    outline('L.L.B.O.',sx*.884,81,'bold 20px "Trebuchet MS",Inter',sx*.114)
  }else if(t==='Nuri Village'){
    const u=sx*.069
    for(let j=0;j<38;j++)rect(j*sx/38,0,sx/76,102,'#f9d91f')
    for(const [x,y,r,c]of [[-9,43,14,'#af659a'],[4,43,15,'#84599f'],[11,48,13,'#86b829'],[7,60,16,'#e35d38']]){
      disk(u+x,y,r+2,cream);disk(u+x,y,r,c)
    }
    for(const [x,y,h]of [[-9,30,45],[2,52,20],[13,55,18]]){
      disk(u+x,y+6,2.5,black)
      line(u+x-9,y,u+x+4,y+14,black,2.4)
      line(u+x-4,y+13,u+x+9,y-5,black,2.4)
      line(u+x-1,y+11,u+x-3,y+h,black,2.3)
    }
    const rng=random(55641)
    g.save()
    g.translate(sx*.918,39);g.scale(sx*.001842,1)
    disk(0,4,76,'#565786');disk(0,0,71,'#18171f');ring(0,0,67,'#596183',3)
    for(let j=0;j<69;j++){
      const a=rng()*Math.PI*2,d=rng()**.45*56
      const x=d*Math.cos(a),y=d*Math.sin(a),r=rng()*6+5
      disk(x,y,r,['#c88873','#88282a','#a34a37','#333345','#692021','#983f39','#e09786','#385b3f'][j%8])
      for(let i=0;i<19;i++)disk(x+r*(rng()*1.39-1),y+r*(rng()*1.39-1),rng()*1.4,i%2?'#f4c0a6':'#9d6853')
    }
    for(let j=0;j<30;j++){
      const x=rng()*101-54,y=rng()*76-31
      line(x,y,x+4+rng()*7,y-5-rng()*6,j%3?'#386756':'#218d80',j%3?2:5)
    }
    g.restore()
    const brush=(t,x,y,h,w)=>{
      const f=t.startsWith('N')?'bold '+h+'px "Brush Script MT"':'bold '+h+'px "Arial Unicode MS"'
      for(let j=0;j<8;j++)fitted(t,x+2.29*Math.sin(j*.785),y+2.29*Math.cos(j*.785),f,w,cream)
      for(const dx of [-.62,.62])fitted(t,x+dx,y,f,w,'#242434')
    }
    fitted('Korean',sx*.222,18,'10px Inter',sx*.066,black)
    fitted('Restaurant',sx*.233,28,'10px Inter',sx*.088,black)
    brush('Nuri Village',sx*.319,49,63,sx*.406)
    fitted('www.nurivillage.com',sx*.482,24,'9px Inter',sx*.121,black)
    fitted('Waterloo  519-885-3022',sx*.249,81,'13px Inter',sx*.218,black)
    brush('누리마을',sx*.633,33,28,sx*.148)
    brush('감자탕',sx*.722,63,35,sx*.168)
  }else if(t==='YUMMY CHONGQING'){
    fitted('重庆味道',sx*.324,52,'bold 69px "Hiragino Sans GB","Arial Unicode MS"',sx*.492,'#f8f7f0')
    fitted('Yummy',sx*.777,31,'italic 30px Georgia',sx*.249,'#f8f7f0')
    fitted('Chongqing',sx*.793,66,'italic 31px Georgia',sx*.327,'#f8f7f0')
  }else if(t==='D Spot Dessert Cafe'){
    disk(sx*.231,49,36,'#96e5eb')
    bold('d',sx*.231,49,63,51,'#46252b')
    bold('spot',sx*.557,39,76,sx*.419,cream)
    bold('D E S S E R T   C A F E',sx*.637,82,16,sx*.303,cream)
  }else if(t==='Home Garden'){
    const red='#98263b'
    for(let j=0;j<2;j++)fitted('家園'[j],sx*.126,28+j*43,'bold 36px "Arial Unicode MS"',sx*.093,red)
    fitted('Home',sx*.335,27,'bold 48px Georgia',sx*.281,red)
    fitted('Garden',sx*.371,72,'bold 52px Georgia',sx*.361,red)
    fitted('Taste of Taiwan',sx*.772,32,'20px Georgia',sx*.309,black)
    fitted('台灣小吃',sx*.752,65,'bold 26px "Arial Unicode MS"',sx*.278,red)
  }else if(t==='Akkila Dental Clinic'){
    const x=sx*.187
    g.beginPath();g.moveTo(x,23)
    g.bezierCurveTo(x-38,7,x-18,83,x-9,73)
    g.bezierCurveTo(x-5,69,x-6,46,x,46)
    g.bezierCurveTo(x+6,46,x+4,68,x+8,73)
    g.bezierCurveTo(x+17,81,x+36,7,x,23)
    g.strokeStyle=cream;g.lineWidth=3;g.stroke()
    line(x-41,32,x+3,39,red,4);line(x+2,39,x+14,28,red,4)
    for(let i=0;i<4;i++)line(x-35+6*i,27+i,x-36+6*i,32+i,cream,3)
    fitted('Dental Clinic',sx*.596,46,'bold 36px Arial',sx*.632,cream)
    fitted('519-888-9998',sx*.667,77,'bold 20px Arial',sx*.489,cream)
  }else {g.restore();return false}
  g.restore()
  return true
}
