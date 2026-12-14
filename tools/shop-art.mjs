import {plazaDecal} from './plaza-decals.mjs'

export function street(g,title,{bg,box,circle,line,oval,text,menu,plate,rng,a}) {
  if(plazaDecal(g,title,{bg,box,circle,line,oval,text,plate,rng,a}))return true
  const black='#161718',white='#f7f4e9',gold='#e6b947',red='#c6232a'
  const cut=()=>g.clearRect(-60,-60,620,620)
  const poly=(p,col)=>{
    g.beginPath();for(const q of p)g.lineTo(...q);g.closePath()
    g.fillStyle=col;g.fill()
  }
  if(title==='Grow local'){
    cut()
    for(let k=0;k<52;k++){
      const x=77+rng()*377,y=122+rng()*84-75*Math.cos((x-267)*.012)
      for(let i=0;i<6;i++){
        const arg=Math.PI*i/3
        circle(x+13*Math.cos(arg),y+14*Math.sin(arg),11,['#a34969','#d5ae55','#58a6aa','#db918a'][k%4])
      }
      circle(x,y,7,gold)
    }
    const crane=[[113,137],[166,153],[234,51],[276,105],[357,75],[338,172],[250,201],[148,183]]
    poly(crane,black)
    for(const p of crane)line(...p,232,177,'#b1b1ae',1.92)
    for(const [j,t] of ['GO LOCAL','GROW LOCAL'].entries()){
      text(t,256,241+71*j,58,427,white,'Chalkduster,Inter')
      text(t,256,241+71*j,52,407,'#222029','Chalkduster,Inter')
    }
    text('sweet dreams teashop hours',251,384,25,388,white,'Chalkduster,Georgia')
    line(41,403,478,395,white,3)
    for(let k=0;k<3;k++)for(let j=0;j<2;j++)text([['Sunday','Monday','Tuesday'],['Thursday','Friday','Saturday']][j][k],150+204*j,419+k*24,16,139,white,'Chalkduster,Georgia')
  }else if(title==='Boba waves'){
    cut()
    for(let j=-1;j<9;j++)for(let k=0;k<12;k++){
      const x=k*52+(j%2)*29,y=41+j*58
      if(Math.hypot((x-250)*.94,y-231)<168)continue
      for(let n=0;n<5;n++)oval(x+n*11+Math.sin(k)*7,y+n*9,47-4*n,42-n*4,n%2===1?'#161e23':['#add9ec','#aed9e8','#94ccdc','#78b4c8','#d1e3e4'][n])
    }
    for(let i=0;i<18;i++){
      const t=(i-8.5)*.126
      g.save();g.translate(262+182*Math.sin(t),242-159*Math.cos(t));g.rotate(t)
      text('BUBBLE TEA & CAFE'[i]||' ',0,0,29,20,black)
      g.restore()
    }
    poly([[359,281],[473,283],[453,432],[365,435]],black)
    poly([[365,292],[466,294],[448,425],[372,427]],'#91c7dc')
    for(let k=0;k<15;k++)circle(381+61*rng(),360+59*rng(),6,black)
    line(397,323,381,213,black,9)
    text('SINCE 1999',223,361,32,178,black)
    text('Waterloo',218,398,27,148,black,'Georgia')
  }else if(title==='Lottery'){
    bg('#b31c20');box(0,0,500,133,'#253765')
    for(const [j,s] of ['Lotto','Centre de Lotto','Lottery Tickets','Fast Cash ATM','Phone Cards','Stamps'].entries())text(s,251,39+68*j+(j>1?33:0),32,j===0?208:419,j>1?'#ffcf54':white)
  }else if(title.startsWith('Window plate ')){
    bg('#332b20');plate(235,249,192,+title.at(-1)%4)
    box(0,6,500,61,'#602216')
    text(['BIBIMBAP','BULGOGI','KOREAN FRIED CHICKEN','GAMJATANG'][+title.at(-1)],250,34,36,384,gold,'Inter')
    for(let i=0;i<23;i++)oval(245+226*Math.cos(i*1.96),249+191*Math.sin(i*1.96),9,5,'#58853c',i)
  }else if(title.startsWith('Dogs ')){
    bg('#ede2c8');const id=+title.at(-1)
    for(let k=0;k<2;k++){
      g.save();g.translate(179+k*147,244);g.rotate(k===0?-.32:.25)
      box(-6,14,12,185,'#af7941');oval(0,-39,59,137,'#b55412')
      for(let j=0;j<917;j++) {
        let u=rng()*2-1,v=rng()*2-1
        if(u*u+v*v>1)continue
        oval(u*57,v*126-39,6,5,['#d27716','#aa490e','#ecad34','#ffc946'][Math.floor(rng()*4)])
      }
      for(let i=0;i<9;i++)line(-43,-134+i*23,42,-114+i*23,(id+k)%2?'#e0c620':'#b8201a',9)
      g.restore()
    }
    text('CHUNGCHUN',250,439,45,393,'#201c16','Arial Black')
    text('RICE HOTDOG',250,478,21,177,red,'Inter')
  }else if(title==='Ink panels'||title.startsWith('Tea print ')){
    bg('#eae4db')
    const print=title.startsWith('Tea print ')
    const n=print?1:4,k=print?1:21,W=500/k,H=500/n
    for(let i=0;i<k;i++)for(let j=0;j<n;j++){
      const x=i*W,y=j*H
      g.save();g.beginPath();g.rect(x+1,y+3,W-1.3,H-5);g.clip();g.translate(x,y);g.scale(W/100,H/100)
      const paper=print?'#fffdfa':rng()<.52?'#c4c4c6':'#ded9d3',ink=print?'#14141a':rng()>.35?'#161719':'#434345'
      box(0,0,100,100,paper)
      const id=print?+title.at(-1):(i*7+j*13+Math.floor(rng()*6))%5
      if(id===0||id===4){
        for(let q=0;q<12;q++){
          const h=12+rng()*66
          box(q*9,100-h,9,h,ink)
          for(let p=0;p<7;p++)if(100-h+p*7<95)box(q*9+3,104-h+p*7,3,3,paper)
        }
        for(let q=0;q<15;q++)line(0,15+q,30+rng()*69,q*1.8,ink,.5)
      }else{
        for(let q=0;q<56;q++){
          const a=q*.112
          line(52+Math.cos(a)*31,54+Math.sin(a)*33,52+Math.cos(a)*(41+rng()*75),54+Math.sin(a)*(44+rng()*75),ink,rng()*1.8)
        }
        const x=id===3?65:45,lo=id===1?47:58
        oval(x,lo,25,28,ink);oval(x+1,lo+3,22,23,paper)
        if(id===1)for(const q of [-1,1]) {
          poly([[x+q*15,lo-20],[x+q*25,lo-39],[x+q*24,lo-9]],ink)
          for(let j=0;j<3;j++)line(x+q*16,lo+9+j*2,x+q*33,lo+7+j*4,ink,.99)
        }
        for(const q of [-1,1]){
          oval(x+q*9,lo,3,5,ink);oval(x+q*9+1,lo-2,.82,1.3,paper)
        }
        poly([[x-5,lo+7],[x+3,lo+7],[x-1,lo+10]],ink)
        for(let q=0;q<9;q++)line(x-21+q*5,lo-16,x-23+q*5,lo-25+rng()*15,ink,3)
        poly([[x-13,lo+22],[x-29,100],[x+26,100],[x+14,lo+21],[x,lo+29]],ink)
      }
      oval(19,19,16,11,'#fdf6ee')
      for(let q=0;q<3;q++)line(8,15+q*4,31,15+q*4,ink,.89)
      for(let q=0;q<165;q++)box(rng()*100,rng()*100,.5,.61,'#14151985')
      g.restore()
    }
  }else if(title.startsWith('Sweet chalk ')){
    bg('#262524')
    const groups=[['Prices','Regular tea','Fresh fruit','Classics','Smoothies','Toppings','Tapioca','Coconut jelly','Pudding','Rainbow jelly'],['Flavours','Taro','Honeydew','Matcha','Mango','Lychee','Strawberry','Jasmine','Coconut','Pineapple'],['BUBBLE TEA','Milk tea','Thai milk tea','Earl Grey','Wintermelon','Almond','Honey milk tea','Brown sugar','Passion fruit','Sesame'],['Specialty Drinks','Green tea','Mango slush','Taro slush','Matcha latte','Lemon tea','Mocha','Fresh strawberry','Banana milk','Fruit tea'],['Loose Leaf Tea','Black tea','Assam','Oolong','Sencha','Green tea','Jasmine','Genmaicha','Herbal tea','Rooibos'],['Food','Popcorn chicken','Fries','Waffles','Cookies','Bingsu','Sweets','Cake','Macarons','Snacks']]
    const q=groups[+title.at(-1)]
    text(q[0],249,28,27,414,white,'Chalkduster,Georgia')
    for(let i=1;i<q.length;i++){
      text(q[i],26,35+45*i,15,275,'#f0e8da','Chalkduster,Georgia','left',false)
      text('·   ·   ·   ·',406,34+45*i,14,106,'#dacebb','Georgia')
      for(let j=0;j<15;j++)line(22+j*18,53+45*i,26+j*18+rng()*12,53+45*i,'#d6cec5b0',1.71)
    }
  }else if(title==='Raspberry'){
    bg('#25292a')
    text('RASPBERRY',103,229,219,169,'#e09cac','Chalkduster,Georgia')
    text('GREEN APPLE',263,271,163,116,'#82be7e','Chalkduster,Georgia')
    text('ice cream',398,228,187,103,'#8dc5c6','Chalkduster,Georgia')
    text('4.15',472,206,146,39,'#efd996','Georgia')
  }else if(title==='Campus slice menu'||title==='Pizza deals'){
    const full=title==='Campus slice menu'
    bg('#f4ca31')
    if(full){
      box(16,56,97,393,'#bf3331')
      box(161,72,171,354,'#fff3ce')
      box(161,72,171,98,'#284d31')
      text('Pizza Menu',246,109,63,97,white)
      text('Small      Medium      Large      X-Large',244,156,22,141,white)
      for(let i=0;i<4;i++){
        text(['Cheese','Pepperoni','Vegetarian','Deluxe'][i],172,201+i*58,29,59,black,'Barlow Condensed','left')
        for(let j=0;j<3;j++)text('·  ·  ·',244+j*36,201+i*58,28,21,black)
      }
      box(404,8,53,481,'#136364')
      text('SLICE + POP',430,227,42,45,'#fde16b')
      text('COMBO',430,291,43,41,'#fde16b')
      for(let i=0;i<5;i++)text(['SLICE','Cheese','Pepperoni','Pizza + Pop','1 Slice'][i],67,102+i*67,37,72,white)
      circle(366,224,54,'#ce2b19')
      line(365,179,372,142,'#69942a',4)
      text('Campus Pizza',365,389,61,63,red,'"Brush Script",Georgia')
      box(466,196,19,126,'#24477a');box(466,236,19,35,'#e0352b')
      for(const x of [127,471]){
        poly([[x,65],[x+19,42],[x+11,173]],'#e29135')
        circle(x+8,89,14,'#ae2516');circle(x+13,109,11,'#ae2516')
      }
    }else{
      text('Campus Pizza',248,81,71,375,red,'"Brush Script",Georgia')
      for(let j=0;j<3;j++){
        box(0,138+113*j,500,32,red)
        text(['PIZZA + POP','DEALS','PICK UP'][j],253,154+j*113,23,306,white)
        for(let i=0;i<4;i++)line(79,181+15*i+j*113,399-rng()*111,181+i*15+j*113,'#603629',3)
      }
    }
  }else if(title==='Stag wall'||title==='Alley disc'){
    const disc=title==='Alley disc',ink=disc?'#252321':'#eee8e1',base=disc?'#ece8df':'#402e27'
    if(disc)cut()
    else bg(base)
    g.save()
    g.translate(disc?250:357,disc?314:272)
    g.scale((disc?1.076:1.2)/a,disc?1.086:1.19)
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      if(!disc){
        poly([[0,33],[49,-4],[56,41],[89,84],[118,173],[91,146],[116,220],[-2,223]],ink)
        for(let j=0;j<866;j++){
          const x=18+rng()*90,y=15+rng()*187
          if(x>27+y*.413)continue
          const h=4+rng()*27
          if(rng()>.378)line(x,y,x+.36*h,y+h,base,(rng()**3)*4+.61)
        }
      }
      poly([[-2,-94],[33,-101],[61,-79],[48,-11],[27,53],[7,65],[-1,62]],ink)
      poly([[33,-63],[57,-103],[132,-124],[104,-76],[57,-55]],ink)
      poly([[62,-69],[75,-95],[116,-114],[93,-83]],base)
      poly([[21,-78],[44,-116],[109,-153],[137,-182],[152,-216],[157,-254],[158,-191],[126,-156],[91,-125],[52,-103],[42,-70]],ink)
      for(const [x,y,j] of [[66,-125,0],[91,-136,1],[116,-156,2],[137,-179,3]]){
        g.save();g.translate(x,y);g.scale(.988-j*.131,.967)
        poly([[4,6],[-15,-12],[-14,-34],[-22,-69],[-4,-43],[-2,-20],[11,4]],ink)
        if(j===1||j===3)poly([[-11,-24],[-33,-42],[-45,-77],[-30,-54],[-4,-38]],ink)
        g.restore()
      }
      poly([[4,-36],[17,-49],[39,-52],[46,-41],[33,-30],[18,-34]],base)
      oval(27,-43,3.5,4,ink)
      poly([[21,-28],[27,-12],[22,13],[27,36],[16,6]],base)
      poly([[-2,24],[18,21],[21,31],[14,41],[0,43]],base)
      for(let j=0;j<263;j++){
        const x=rng()*52,y=rng()*121-103
        if((x>8&&x<18&&y<-11)||x>49-y*.17)continue
        line(x,y,x+rng()*4,y+3+rng()*8,base,rng()*1.7)
      }
      g.restore()
    }
    g.restore()
    if(disc)text('THE ALLEY',250,434,58,408,black,'Georgia')
    else {
      text('THE ALLEY',130,211,23,119,ink,'Inter')
      line(59,237,200,237,ink,2)
      text('It’s time for tea',130,268,27,152,ink,'Georgia')
    }
  }else if(title==='Alley cups'||title==='Alley menu'){
    const tall=title==='Alley cups'
    bg(tall?'#342546':'#1c1917')
    if(tall){
      text('THE ALLEY',250,61,41,354,white,'Georgia')
      text('MILK  TEA',250,132,36,321,'#ebbccf','Georgia')
    }else{
      text('THE ALLEY',49,68,30,77,white,'Georgia')
      text('PICKS',39,118,46,53,'#dbc6b2','Georgia')
    }
    const boba=(x,y,h,col)=>{
      const w=h*.346/a
      poly([[x-w,y],[x+w,y],[x+.79*w,y+h],[x-.79*w,y+h]],col)
      for(let j=0;j<30;j++)circle(x+1.33*w*(rng()-.5),y+h*(.72+.225*rng()),h*.028,black)
      box(x-w*1.12,y-.04*h,w*2.24,.063*h,'#fff7de')
      text('The Alley',x,y+h*.42,.223*h,1.12*w,black,'Georgia')
    }
    const tones=['#dbb995','#c69546','#b95e3f','#adcf8b','#f8e9cf','#bc9fd3']
    if(!tall){
      for(let j=0;j<6;j++)boba(129+j*62,32,118,tones[j])
      menu([['Original brew','Royal No. 9','Assam','Jasmine','Peach oolong'],['Milk tea','Black milk tea','Earl Grey','Jasmine latte','Taro'],['Brown sugar','Deerioca','Matcha','Cocoa','Creme brûlée'],['Fresh fruit','Lychee','Passion fruit','Mango','Lemon']],10,209,480,272,white,'#c19773')
    }else{
      boba(131,191,151,tones[5]);boba(338,209,151,tones[0])
      line(21,389,482,389,white,2)
      text('DEERIOCA',253,436,34,266,white)
    }
  }else if(title.startsWith('Zhangliang ')){
    const sign=title.endsWith('menu')
    bg(title.endsWith('1')?'#e95e21':'#202227')
    text('张亮麻辣烫',sign?76:247,58,60,sign?121:427,white)
    text('ZHANGLIANG',sign?76:251,108,24,sign?107:322,white,'Inter')
    if(!sign){
      plate(254,277,131,title.endsWith('1')?0:2)
      text('Spicy Hotpot',251,458,48,397,white,'Inter')
    }else{
      plate(69,301,107,2)
      menu([['Hotpot','Spicy broth','Tomato broth','Bone broth','Dry mix','Vegan'],['Noodles','Ramen','Rice noodles','Udon','Vermicelli','Sweet potato'],['Sides','Popcorn chicken','Seaweed salad','Fried tofu','Fish ball','Dumplings']],135,59,349,408,white,'#f48439')
    }
  }else if(title==='Izna chalk'){
    bg('#343231')
    for(let j=0;j<14;j++){
      const x=100+j*19.36
      line(x,2,x,61+(j%3)*6,'#c9c8bc',.932)
      oval(x,49+j%3*7,6.04,16,'#dddfdd')
      oval(x,49+j%3*7,4.44,12,black)
    }
    for(let i=0;i<202;i++){
      const t=rng()*Math.PI*2
      oval(51+34*Math.cos(t),141+71*Math.sin(t),rng()*6,rng()*15,['#a99126','#cf4c53','#f5bebb','#88904f'][i%4])
    }
    text('Eat',51,142,43,42,'#efeadc','Georgia')
    text('I Z N A',241,118,68,103,'#f7edda','Georgia')
    box(236,167,39,31,'#9b4534')
    text('POKÉ PLUS',237,181,19,78,white,'Georgia')
    box(405,59,82,141,'#d4b887');box(409,64,74,130,'#81735e')
    text('LIVE',446,112,19,27,white,'Georgia');text('SIMPLE',446,145,18,43,white,'Georgia')
    text('W E L C O M E',239,298,127,294,'#ded1b7','Chalkduster')
    text('Be our guest.',243,416,57,145,'#e4d8c4','"Brush Script",Georgia')
    for(let i=0;i<1808;i++)box(500*rng(),500*rng(),rng()*1.64,rng()*1.972,'#19191157')
  }else if(title==='Poké menu'){
    bg('#192833')
    text('IZNA POKÉ PLUS',252,50,55,249,white)
    for(let i=0;i<4;i++){
      plate(66+i*123,189,102,i%3)
      text(['SALMON','TUNA','TOFU','SPICY'][i],66+i*123,326,26,86,'#e9ad7a')
      for(let j=0;j<8;j++)line(23+i*123,356+15*j,81+21*rng()+i*123,356+15*j,'#ddddd6',3)
    }
  }else if(title==='Kabob grill'||title==='Kabob sides'){
    bg('#fcf4df')
    const list=title.endsWith('grill')?['Koobideh','Chicken breast','Vaziri','Lamb shank','Saffron rice']:['Shirazi salad','Hummus','Grilled tomato','Yogurt dip','Fries']
    text(title.endsWith('grill')?'From the grill':'Sides & salads',240,52,55,393,'#af2c27')
    line(25,94,467,94,'#936137',4)
    for(let j=0;j<5;j++){
      text(list[j],36,134+j*69,39,192,black,'Barlow Condensed','left',false)
      for(let k=0;k<8;k++)line(35+k*23,158+j*69,47+k*23+rng()*6,158+j*69,'#907550',3)
    }
    plate(356,264,171,title.endsWith('grill')?0:2)
  }else if(title.startsWith('Persia ')){
    const k=Number(title.at(-1))
    const col=[['#7c5b32','#c7a77e','#675038'],['#323441','#c4ad94','#5e7981'],['#393933','#777879','#a7a08f'],['#385365','#aeb082','#424533']][k]
    bg('#e1cfb5');box(20,22,460,456,col[k%2])
    for(let j=0;j<3;j++){
      const ridge=[[20,401],[20,316]]
      for(let k=0;k<15;k++)ridge.push([20+k*32,137+j*66+rng()*94])
      ridge.push([480,418]);poly(ridge,col[(j+1)%3])
    }
    box(20,342,460,136,col[2])
    for(let j=0;j<15;j++){
      const u=38+j*29,y=324-rng()*37
      box(u,y,29.2,136,col[1])
      oval(u+14,y+77,12,51,col[0]);box(u+2,y+74,24,63,col[0])
    }
    const u=k%2?302:188
    oval(u,241,47,91,col[0]);box(u-65,209,130,97,col[1])
    for(let s of [-1,1]){
      box(u+s*86,101,16,193,col[1])
      oval(u+s*86+8,101,12,23,col[0])
      box(u+s*86-6,121,29,15,col[0])
    }
    for(let j=0;j<2800;j++)box(24+450*rng(),26+450*rng(),6,3,j%2?'#ecbf7031':'#0e111633')
  }else if(title==='Forecast'){
    bg('#1d3476');text('LOCAL WEATHER',144,53,61,254,white)
    for(let j=0;j<6;j++){
      box(16+j*79,102,75,124,'#432359')
      circle(55+j*79,152,33,'#ffdf4a')
      if(j%2)oval(64+j*79,165,23,18,white)
      text(['MON','TUE','WED','THU','FRI','SAT'][j],55+j*79,206,21,41,white)
    }
    for(let j=0;j<1150;j++){
      const u=12+rng()*470,v=239+rng()*200
      box(u,v,12,12,['#85c7cd','#7294b6','#cee3c1','#5f7eaa','#33537c'][j%5])
    }
    text('WATERLOO  •  KITCHENER',232,472,31,362,white)
  }else if(title.startsWith('Harveys badge ')){
    cut()
    const j=+title.at(-1)
    circle(250,250,235,'#b15f30');circle(250,250,218,'#ce9461')
    if(j===0){
      oval(250,194,149,89,black);box(110,250,280,84,black)
      box(56,189,359,30,'#ce9461');box(62,238,371,26,'#ce9461')
    }else if(j===1)text('H',250,253,333,242,'#282022','Georgia')
    else text('1969',250,252,137,329,'#44281a','Georgia')
  }else if(title.startsWith('Harveys menu ')||title.startsWith('Harvey print ')){
    const sign=title.includes('menu')
    const burger=(x,y,s)=>{
      g.save();g.translate(x,y);g.scale(s/a,s)
      oval(0,125,175,27,'#44200644')
      oval(0,78,155,53,'#b46428')
      box(-156,46,310,48,'#eda94e')
      for(let j=0;j<3;j++){
        const z=32-j*42
        oval(0,z,163,39,'#552612')
        for(let k=0;k<313;k++){
          const t=rng()*6.284,r=Math.sqrt(rng())
          oval(Math.cos(t)*r*164,z+r*Math.sin(t)*34,3+rng()*6,3+rng()*5,['#8a4721','#492012','#702f13','#411b14'][k%4])
        }
        poly([[-168,z-29],[169,z-28],[125,z-6],[43,z+18],[-96,z-9]],'#ffac27')
      }
      for(let j=0;j<33;j++){
        oval(290*(rng()-.5),-83+12*rng(),34,19,j%2?'#547821':'#87ac35')
      }
      oval(0,-93,158,24,'#b02e12')
      oval(0,-129,151,68,'#dc8a35')
      box(-151,-132,302,32,'#e8a242')
      for(let j=0;j<75;j++){
        const t=rng()*6.284
        oval(Math.cos(t)*145*rng(),-148+rng()*46-21,5,2,'#fff1b1',rng()*2)
      }
      g.restore()
    }
    bg(sign?'#f9f4e6':'#dbab79')
    if(!sign){
      box(16,13,469,474,'#e2ca94')
      text('HARVEY’S',250,51,63,316,'#a14c29','Georgia')
      if(title.endsWith('1'))text('100%',250,215,196,436,'#9a3b19','Georgia')
      else burger(247,235,.74)
      text('CANADIAN',250,381,54,361,'#6d3015','Georgia')
      text('since 1969',250,444,41,198,'#933c19','Georgia')
    }else{
      const i=+title.at(-1)-1
      box(0,0,500,78,['#d75f2a','#242f39','#478046'][i])
      text(['BURGERS','CHICKEN','SIDES'][i],249,42,47,262,white)
      for(let j=0;j<2;j++){
        if(i!==2)burger(121+j*252,216,.56)
        else plate(122+j*248,207,116,j)
        text([['ORIGINAL','ANGUS'],['GRILLED','CRISPY'],['POUTINE','FRIES']][i][j],122+j*252,346,37,156,black)
        for(let k=0;k<6;k++)line(41+j*251,378+k*16,159+rng()*48+j*251,378+k*16,black,3)
      }
    }
  }else if(title==='Han River'||title==='Han night'){
    const night=title==='Han night',base=night?'#2b3258':'#879dc0'
    bg(base)
    for(let j=0;j<48;j++)oval(rng()*511,101+rng()*148,21+rng()*39,24+rng()*38,'#fff2d62a')
    box(0,370,501,146,night?'#313d61':'#bdcad3')
    for(let j=0;j<307;j++){
      const u=rng()*501,w=(5+21*rng())/a,h=19+rng()*rng()*157
      box(u,377-h,w,h,['#6f6566','#5b5250','#41475a','#3c4251','#8b878d','#a5a5ad'][j%6])
      for(let k=0;k<h/7;k++){
        if(rng()>.372)box(u+w*.074,377-h+k*7,w*.821,2.71,night?'#ffb676':'#bcc6cf')
        box(u+1,387+k*6,w*.32,3,night?'#ffb67649':'#6a729944')
      }
    }
    for(let j=0;j<1225;j++)box(rng()*499,rng()*120+374,rng()*3,1.195,'#fef3d346')
  }else if(title.startsWith('Sowon plate ')){
    const i=Number(title.at(-1))
    bg('#221c1a')
    oval(245,263,212,163,'#eedbc4')
    for(let k=0;k<96;k++){
      const t=rng()*6.28,r=Math.sqrt(rng())
      const x=250+Math.cos(t)*r*169,y=269+Math.sin(t)*r*119
      circle(x,y,48,'#5f210e')
      for(let j=0;j<19;j++)oval(x+rng()*57/a-31/a,y+rng()*57-31,17/a,12,['#bb621c','#9e4112','#e79128','#faac51','#9a2808'][j%5])
    }
    text(['Original chicken','Sweet & spicy','Honey garlic','Snow chicken','Boneless','Soy garlic'][i],251,61,51,336,'#fdce7d')
    text('S O W O N',251,458,29,204,white)
  }else if(title==='Nuri cooler'){
    bg('#16161a')
    for(let i=0;i<63;i++){
      const t=rng()*283,x=65+t,y=247+(rng()-.5)*(140+122*Math.sin(t/61))
      circle(x,y,34+rng()*24,['#903523','#6c5939','#bb6724','#bc3228'][i%4])
      circle(x+3,y-5,12,'#fcbb59')
    }
    text('Fresh',389,133,159,86,white,'Brush Script MT')
    text('Flowers',412,324,151,104,white,'Brush Script MT')
  }else if(title==='Nuri menu'){
    // Four dishes above five on the dining-room LCD. The selections use
    // the Waterloo menu, since the listing photo doesn't resolve each name.
    bg('#f7f5fc')
    const menu=[
      [['Bulgogi','Bibimbap'],['Spicy chicken','Bibimbap'],['Kimchi','Bibimbap'],['Vegetable','Bibimbap']],
      [['Japchae','Dupbap'],['Bulgogi','Dupbap'],['Kimchi','Fried rice'],['Shrimp','Fried rice'],['Soon tofu','Stew']]
    ]
    line(13,30,153,30,'#b5a4a2',2)
    line(347,30,487,30,'#b5a4a2',2)
    text('NURI VILLAGE    누리마을',250,29,27,173,'#403638')
    for(const [row,dishes] of menu.entries())for(const [i,[dish,kind]]of dishes.entries()){
      const x=250+(i-(dishes.length-1)/2)*(row?92:103),y=126+221*row
      circle(x+1,y+4,65,'#b6aeb3')
      circle(x,y,65,'#30262b')
      const foods=['#2b5823','#9c3010','#fbba45','#f2e4cb',row&&i===0?'#8a4823':'#9e4119','#863826']
      if(dish==='Vegetable')foods[4]='#819032'
      for(let j=0;j<115;j++){
        const t=j*2.399963,r=Math.sqrt(j/115)*49
        const k=Math.floor((t+.421*i)%(2*Math.PI)*foods.length/(2*Math.PI))
        oval(x+r*Math.cos(t)/a,y+r*Math.sin(t),8/a,13,rng()>.82?'#f0b065':foods[k],rng()*3.14)
      }
      if(!row){
        circle(x-4,y-4,22,'#fef4e0')
        circle(x-4,y-5,13,'#fcab0e')
      }
      text(dish,x,y+87,29,Math.min(dish.length*10,85),black)
      text(kind,x,y+117,26,Math.min(kind.length*9.5,81),'#664639')
    }
  }else if(title.startsWith('Nuri print ')){
    const j=+title.at(-1)
    bg(['#e1ccac','#fff3de','#efe4d3'][j])
    text('누리마을',251,73,58,268,black)
    plate(244,252,129,j)
    text(['갈비','비빔밥','불고기'][j],251,433,39,212,'#a1361f')
  }else if(title.startsWith('Nuri window ')){
    const j=+title.at(-1)
    bg('#342f34')
    if(j!==0){
      plate(246,237,265,j===1?2:j===3?1:0)
      for(let k=0;k<12;k++){
        const x=rng()*471,y=235+rng()*178
        if(k%3)oval(x,y,20,34,'#749015',rng()*2)
        else oval(x,y,14,23,'#942926',rng()*2)
      }
    }else{
      for(let k=0;k<8;k++){
        const x=51+k*57
        g.save();g.translate(x,243);g.rotate(-.416)
        box(-33,-224,69,440,'#f0c8ab')
        for(let j=0;j<22;j++)box(-31,rng()*373-212,rng()*51+14,rng()*69+11,'#c07568')
        g.restore()
      }
    }
    box(0,0,500,76,'#1c1e21')
    text(['삼겹살','비빔밥','불고기','감자탕'][j],251,36,46,185,'#ffd658')
  }else if(/^(toiletries|grocery|cold|wellness|snacks|books) [012]$/.test(title)){
    const [kind,variety]=title.split(' '),i=+variety
    const pale=['#e6d5ca','#dfe8ef','#f8f8ed','#fdf3dd','#c1dbeb','#e6edde','#d9e6e2']
    const bright=['#e6ad28','#2c7065','#b13340','#ff9c1d','#3473ae','#8e2856','#202147','#b9412d','#e8a831','#a6ce55']
    const wellness=kind==='wellness'||kind==='toiletries',cold=kind==='cold'
    const n=kind==='wellness'?9:cold?12:kind==='books'?14:6
    const tag=['Fresh','Pure','Zero','Vita','Original','Max','Plus','New','Daily','LIGHT','Berry','Crisp']
    const ww=500/n
    cut()
    for(let k=0;k<n;k++){
      const index=(i*7+Math.floor((k+i)/(i+1))*3+kind.length)%10
      const c=bright[index],q=(index+i)%7
      const muted=kind==='wellness'&&index%5!==0||kind==='toiletries'&&index%3===0
      const paper=muted?pale[q]:c,ink=muted?c:white
      const x=ww*(k+.5),y=500-(i+(index%3))%4*34
      const w=ww*.947,bottle=cold||kind==='toiletries'||kind==='wellness'&&index%3===1
      g.save();g.translate(x,499);g.scale(w/100,y/500)
      if(bottle){
        const body=cold?['#5d200f','#478b45','#ebba44','#add9e8','#e29725'][index%5]:paper
        box(-22,-481,44,92,body)
        box(-24,-495,48,42,cold?c:ink)
        oval(0,-366,47,55,body);box(-47,-366,94,366,body)
        box(-47,-318,94,212,cold?c:paper)
        box(-42,-298,84,19,ink)
        oval(0,-205,33,64,ink)
        box(-24,-125,48,9,ink)
        text(tag[index],0,-204,52,59,paper,'Inter')
        box(-37,-391,8,368,'#ffffff4e');box(35,-391,11,389,'#211d2429')
      }else{
        box(-49,-493,98,493,paper)
        box(-49,-485,98,32,ink);box(-49,-69,98,21,ink)
        if(muted){
          box(-44,-376,90,106,c)
          text(tag[index],0,-313,73,81,white)
          for(let j=0;j<5;j++)box(-39,-235+j*21,78-j*3,10,'#33435c86')
          box(-39,-109,42,21,c)
        }else{
          oval(0,-248,44,109,gold)
          oval(1,-229,38,71,red)
          text(tag[index],0,-234,79,72,white,'Inter')
          for(let j=0;j<11;j++)oval(-32+rng()*66,-144+rng()*76,7,25,['#ffe89b','#ffc451','#f5d171'][j%3],.11)
        }
        box(34,-486,13,486,'#2619242f')
      }
      g.restore()
    }
  }else if(title.startsWith('Wall letters ')){
    cut()
    const word=title.slice(13),col=word==='live well'?'#554435':'#fffcf7'
    text(word,252,272,474,484,'#443e36','Arial')
    text(word,249,243,474,484,col,'Arial')
  }else if(title==='Clinic display'){
    bg('#e4edf8')
    box(0,0,500,72,'#324168')
    text('WATERLOO WALK-IN CLINIC',250,36,48,363,white,'Inter')
    for(let k=0;k<6;k++){
      const y=89+k*55
      box(31,y,437,38,k%2?'#fef9f4':'#d9e2ed')
      text(['Welcome','Reception','Waiting area','Clinic hours','Health updates','Information'][k],55,y+18,24,203,'#1f365d','Inter','left',false)
      box(355,y+13,79,10,k<3?'#318782':'#536185')
    }
    box(0,445,500,55,'#bd3357')
  }else if(title.startsWith('Waiting notice')){
    const i=+title.slice(-1),colour=['#76999f','#675392','#d76859'][i]
    bg(white);box(0,0,500,27,colour)
    text(['Welcome','Clinic hours','Our services'][i],250,81,52,409,colour,'Inter')
    circle(337,225,76,colour)
    box(329,179,16,92,white);box(291,217,92,16,white)
    for(let j=0;j<9;j++)box(31,142+j*34,j<6?136+rng()*61:343+rng()*79,11,'#74777b')
    box(29,449,443,29,colour)
  }else if(title==='Mithai glass'){
    cut()
    const ink='#4a3a32'
    oval(250,157,60,150,ink);oval(250,157,55,138,white)
    oval(250,153,39,103,ink)
    text('indian sweet master',250,354,97,486,ink,'Georgia')
    text('AUTHENTIC INDIAN FLAVOUR',250,448,33,263,ink,'Inter')
  }else if(title.startsWith('Sweet Master ')){
    const k=+title.slice(-1)
    bg(k===1?'#5f2d20':'#292020')
    text('indian sweet master',250,54,67,377,'#fcda84','Georgia')
    line(22,104,478,104,'#ffb04f')
    const rows=[['BREAKFAST','Aloo paratha','Chole bhature','Paneer paratha','Masala chai'],['MEALS','Thali','Dal makhani','Butter chicken','Chana masala'],['SWEETS','Gulab jamun','Pista barfi','Rasmalai','Kaju katli']][k]
    menu([rows],18,166,255,311,white,'#f6ce8d')
    plate(375,285,175,k===0?3:1)
  }else if(title==='Market snacks'||title==='Market drinks'){
    const c=title==='Market snacks'?'#c03928':'#327fa4'
    bg(c)
    for(let i=0;i<12;i++)line(251,273,240+411*Math.cos(i*.524),230+420*Math.sin(i*.524),'#ffffff1c',34)
    text(title==='Market snacks'?'SNACKS':'COLD DRINKS',250,87,118,421,white,'Inter')
    for(let j=0;j<4;j++){
      const x=85+j*107
      box(x-43,235,87,208,black);box(x-34,218,69,23,'#e9e7d9')
      box(x-43,268,87,127,[gold,'#348762',red,'#2f4c8d'][j])
      circle(x,332,31,white)
    }
  }else if(title==='D Spot mural'||title==='D Spot sprinkles'||title==='D Spot badge'||title.startsWith('D menu ')){
    const choc='#391e20',ice='#9de8f3'
    const logo=(x,y,r,col=choc)=>{
      circle(x,y,r,choc);circle(x,y,r*.846,ice)
      text('d',x,y-r*.017,r*1.438,r*.904/a,choc,'Inter')
      text('spot',x+r*2.582/a,y-r*.014,r*1.387,r*2.965/a,col,'Inter')
      text('D E S S E R T',x+r*3.011/a,y+r*.768,r*.192,r*1.83/a,col,'Inter')
    }
    const sundae=(x,y,r,n)=>{
      g.save();g.translate(x,y);g.scale(1/a,1)
      const sauce=['#623532','#c63e4e','#a36024','#f1bf77'][n%4]
      oval(3,5,r,r,'#5f313785')
      oval(0,0,r,r,'#e6dfd8');oval(0,0,r*.915,r*.915,'#fafaf3')
      oval(0,0,r*.753,r*.753,'#c9853e')
      for(let j=-5;j<=5;j++){
        const q=j*.134*r,f=Math.sqrt(.745**2*r*r-q*q)
        line(q,-f,q,f,'#e9b969',.046*r);line(-f,q,f,q,'#e9b969',.046*r)
      }
      for(let j=-5;j<=5;j++){
        const q=j*.111*r,f=.76*r*Math.sqrt(1-(j/6)**2)
        line(q-f*.721,-f*.625-q*.77,q+f*.721,f*.625-q*.77,sauce,r*.036)
      }
      for(let j=0;j<220;j++){
        const q=rng()*6.28,f=r*Math.sqrt(rng())*.701
        oval(Math.cos(q)*f,Math.sin(q)*f,r*.026,r*.031,[sauce,'#d6a96d','#fff9dd','#ebc595'][j%4],q)
      }
      oval(r*.222,-r*.151,r*.298,r*.3,'#c7a890')
      oval(r*.232,-r*.21,r*.29,r*.285,'#f4e3c2')
      for(let j=0;j<61;j++){
        const q=rng()*6.28,f=r*Math.sqrt(rng())*.262
        oval(Math.cos(q)*f+r*.232,Math.sin(q)*f-r*.21,r*.019,r*.014,j%2?'#ccaf89':'#fffbed',q)
      }
      g.restore()
    }
    if(title==='D Spot badge'){
      cut()
      box(10,64,480,313,choc)
      for(let j=0;j<25;j++){const h=35+rng()*79;oval(21+j*19,370,10,h,choc)}
      logo(117,204,124,white)
    }else if(title==='D Spot sprinkles'){
      bg('#efdba4')
      for(let j=0;j<565;j++){const x=rng()*500,y=rng()*500;oval(x,y,2.1,8,[ice,'#eb7463','#593630','#fcfbde'][j%4],rng()*6)}
      sundae(208,261,139,1)
      text('sweet',264,224,73,240,white,'Georgia')
    }else if(title==='D Spot mural'){
      bg('#b7ce4c')
      oval(265,255,167,440,'#ae94ce')
      oval(526,94,61,703,'#f5d9a2')
      for(let k=0;k<55;k++){
        const x=rng()*478,y=rng()*500
        if(x>201&&x<406&&y<328)continue
        const c=[white,'#724332','#5e343d','#dda66f','#f1d1b2'][k%5]
        g.save();g.translate(x,y);g.scale(1/a,1);g.rotate(rng()*6)
        box(-15,-13,30,26,c);box(-15,8,30,6,'#32171830')
        for(let j=0;j<17;j++)oval(rng()*24-12,rng()*16-8,1.2,1.4,'#efc8a380')
        g.restore()
      }
      sundae(13,38,130,0);sundae(139,113,61,2);sundae(102,468,116,3);sundae(401,16,95,1)
      sundae(386,401,81,0);sundae(273,421,58,2)
      logo(242,177,98)
      text('chocolate',154,238,43,55,white,'Georgia')
      text('UNITE!',157,301,83,91,'#a6e9ff')
      text('TANGO',201,47,24,39,'#ffe671','Inter')
    }else{
      const k=+title.slice(-1)
      bg(['#a5dddf','#bfa3de','#e7d097','#c4d682'][k])
      text(['WAFFLES','CREPES','SUNDAES','MILKSHAKES'][k],250,62,48,434,choc,'Inter')
      sundae(259,167,75,k)
      for(let j=0;j<7;j++){
        text(['Classic','Strawberry','Chocolate','Caramel','Cookie','Banana','Brownie'][j],36,263+j*33,20,226,choc,'Inter','left',false)
        box(397,262+j*33,62,6,choc)
        box(36,278+j*33,183+rng()*124,3,'#57464785')
      }
    }
  }else if(title==='Candy tiles'){
    bg('#f2ece8')
    const w=50/a,palette=['#1d2527','#fae5c5','#f24d4b','#af2754','#69c4bf','#c28853','#ece9d2','#b57f36','#dabc3d','#573c2a']
    for(let x=0;x<500;x+=w)for(let y=0;y<500;y+=50)box(x,y,w*.89,44,palette[Math.floor(rng()*palette.length)])
  }else if(title==='Chocolate drips'){
    cut();box(0,-5,500,152,'#422025')
    const w=414/a
    for(let x=0;x<500;x+=w*.2)oval(x,122,w*.104,49+rng()*267,'#422025')
  }else if(title==='Shinwa characters'){
    cut()
    text('神',156,188,376,212,black)
    text('斗',237,337,260,156,red)
    circle(370,226,168,red);circle(370,226,151,white)
    text('店',370,215,196,87,black)
    text('Shinwa',365,443,75,129,black,'Inter')
  }else if(title==='Shinwa curtain'){
    bg('#17295a')
    for(let k=0;k<34;k++)box(k*15,0,4,500,'#16161641')
    box(247,101,7,411,'#231916');text('福',250,209,137,217,gold)
    for(let j=0;j<2;j++)circle(166+174*j,265,13,red)
    for(let x=3;x<500;x+=28)box(x,8,17,7,gold)
  }else if(title==='Shinwa menu'){
    bg('#f9f2e8')
    box(0,0,500,82,'#a23837')
    text('Shinwa Asian Cuisine',251,39,72,332,white)
    for(let i=0;i<4;i++)plate(68+i*122,166,72,i)
    menu([['Lunch','Chilli chicken','General Tao chicken','Fried rice','Hakka noodles'],['Dinner','Chicken Manchurian','Szechuan shrimp','Crispy beef','Vegetable stir fry']],13,273,488,202,black,red)
  }else if(title.startsWith('Taiwan ')){
    const i=+title.slice(-1)
    bg(['#bcc3c6','#8b816d','#ebddb1'][i])
    oval(255,274,231,276,white)
    oval(255,268,208,229,'#674333')
    plate(257,252,232,[1,2,0][i])
    box(21,16,56,311,'#a82b22')
    for(let k=0;k<4;k++)text(['台灣美食','家園餐廳','台灣小吃'][i][k],49,55+k*74,55,43,white)
  }else if(title.startsWith('Chungchun')){
    const orange='#ea6c26',choc='#783919'
    bg(white)
    if(title.endsWith('box')){
      bg(orange);text('Chung Chun',250,225,143,452,white,'Georgia')
      text('RICE HOTDOG',250,369,75,346,white,'Inter')
    }else{
      const drinks=title.endsWith('drinks')
      const list=drinks?['DRINKS','Pop','Bottled water','Lemonade','Iced tea','Juice']:title.endsWith('choices')?['CHUNGCHUN','Original','Ramen','Squid ink','Double cheese','Veggie']:['RICE HOTDOGS','Potato','Gamsung','Mozzarella','Cheddar','Half and half']
      box(0,0,500,66,orange)
      text(list[0],250,35,65,433,white)
      if(drinks){
        for(let i=0;i<3;i++){
          const x=90+i*164
          box(x-47,201,89,164,[red,'#edb134','#29856d'][i]);box(x-53,182,104,21,'#bcafa6')
          line(x,192,x+11,97,orange,9);circle(x,261,36,white)
          text(list[i+1],x,421,38,141,black,'Inter')
        }
      }else{
        menu([list],207,128,284,351,black,orange)
        for(let j=0;j<2;j++){
          const x=64+j*83
          box(x-4,386,9,96,'#936736')
          oval(x,261,37,148,choc);box(x-35,176,71,188,'#eaa440')
          for(let i=0;i<213;i++)circle(x+rng()*62-31,rng()*196+164,rng()*5+2,rng()<.4?'#f7bc4e':'#c9842e')
          for(let i=0;i<9;i++)line(x-29,151+27*i,x+32,178+i*27,j?white:red,9)
        }
      }
    }
  }else if(title.startsWith('Fresh print ')||title.startsWith('Sandwiches ')){
    const k=+title.at(-1),print=title.startsWith('Fresh'),green='#116b48'
    bg(print?['#1a8555','#f0ba0b','#e9bc1d'][k]:white)
    const sub=(x,y,w,h)=>{
      oval(x,y,w*.48,h*.41,'#a66a29')
      box(x-w*.45,y-h*.29,w*.9,h*.6,'#d8a457')
      for(let i=0;i<132;i++){
        const px=x+w*(rng()-.5)*.87
        oval(px,y+h*(rng()-.5)*.28,rng()*12+7,h*(rng()*.09+.131),['#619329','#92b14c','#cd3c21','#934127','#f0e6ab','#ae3925'][i%6])
      }
      oval(x,y-h*.224,w*.462,h*.27,'#d69142')
      for(let i=0;i<74;i++)oval(x+w*(rng()-.5)*.838,y-h*.231+h*(rng()-.5)*.248,1.37,2.5,'#f2d095')
    }
    if(print){
      text(['SUBWAY','EAT FRESH','SERIES'][k],250,112,115,435,k?green:white,'Inter')
      sub(250,313,459,231)
    }else{
      const dishes=['CLASSICS','SERIES','CHICKEN','DELI','SIGNATURES']
      box(0,0,500,71,green)
      text(dishes[k],251,37,64,357,white,'Inter')
      sub(250,156,284,113)
      menu([['Subs','Steak and cheese','Turkey breast','Tuna','Veggie Delite'],['Sides','Cookies','Drinks','Chips','Salad']],11,258,493,242,black,green)
    }
  }else if(title.startsWith('Chongqing ')){
    const i=+title.at(-1)
    bg('#9c1e17')
    box(17,13,466,116,'#68130d')
    text(['重庆小面','重庆味道','家常菜'][i],250,64,77,279,'#ffdb76')
    text(['CHONGQING NOODLES','YUMMY CHONGQING','HOUSE SPECIALS'][i],250,110,17,274,'#fbd388','Inter')
    for(let j=0;j<6;j++){
      const x=93+j%3*159,y=212+Math.floor(j/3)*164
      plate(x,y,Math.min(68,66*a),(j+i)%4)
      text(['Noodles','Spicy beef','Hot pot','Dumplings','Chongqing','Rice combo'][j],x,y+79,18,95,'#ffe4a1','Inter')
    }
  }else if(title.startsWith('Great Hall relief')){
    bg('#a29e8f')
    const c=['#595346','#312f33','#bbb5a3','#515055','#9b836f','#786c5b','#cebda8']
    for(let i=0;i<14;i++){
      g.save();g.translate(41*i,265);if((i+Number(title.at(-1)))%2)g.scale(1,-1)
      const col=c[(i*3+Number(title.at(-1))*2)%c.length]
      g.beginPath();g.moveTo(-23,214);g.lineTo(-23,92);g.bezierCurveTo(-23,-41,1,18,2,-67)
      g.bezierCurveTo(4,-123,-20,-86,-18,-162);g.bezierCurveTo(-16,-229,12,-226,14,-155)
      g.lineTo(23,83);g.lineTo(23,214);g.closePath();g.strokeStyle='#49443f';g.lineWidth=5;g.stroke();g.fillStyle=col;g.fill()
      oval(-11,134,13,55,c[(i+1)%7]);g.restore()
    }
  }else if(title.startsWith('Campus posters')){
    const col=['#274576','#317571','#e26c55','#f1a4ac','#70a3c8','#4a344b','#e8bf54','#529f84','#a73b40']
    const edge=Number(title.at(-1))
    bg(['#9d7441','#2d3431','#976d43'][edge]||'#9e753c')
    const n=Math.ceil(3.11*a)
    for(let j=0;j<2;j++)for(let i=0;i<n;i++){
      const width=458/n
      g.save();g.translate(500*(i+.525)/n+6*rng(),128+235*j+rng()*23);g.scale(width/158,1);g.rotate((rng()-.5)*.134)
      const main=col[(i*2+j+edge*3)%9],light=(i+j*2+edge)%4===0
      box(-74,-109,151,213,'#241c155b');box(-77,-114,151,213,light?white:main)
      const dark=light?main:white
      text(['WUSA','CLUBS','VOLUME','WARRIORS','UW','ARTS','CAMPUS'][((i+j)*3+edge)%7],0,-86,33,137,dark)
      oval(1,-12,52,48,dark);oval(17,-25,29,29,light?gold:main)
      for(let k=0;k<4;k++)box(-59,52+k*8,118-rng()*38,3,dark)
      box(-5,-109,12,8,red);g.restore()
    }
  }else if(title==='SLC flock'){
    bg('#c6cfcc')
    const shades=['#383e3e','#313234','#412f23','#687d87','#945747','#387175','#344759']
    for(let i=0;i<14;i++)for(let j=0;j<7;j++){
      g.save();g.translate(17+i*35.6+3*rng(),35+j*70+6*rng());g.scale(rng()<.5?-1:1,1)
      g.rotate(.91*(rng()-.5));let color=shades[Math.floor(rng()*7)]
      const c=rng()<.85?'#30363b':color
      if(rng()<.89){
        g.beginPath();g.moveTo(-7,28);g.bezierCurveTo(-10,11,-10,-11,-3,-18)
        g.bezierCurveTo(1,-25,8,-21,10,-10);g.lineTo(3,3);g.bezierCurveTo(-4,5,-1,14,-1,27)
        g.closePath();g.fillStyle=c;g.fill()
        oval(2,-11,7.61,12.88,c)
        poly([[7,-16],[16,-4],[8,-6],[4,-4]],c)
        oval(4.71,-15,1.171,2.831,white)
        g.beginPath();g.moveTo(-4,-11);g.quadraticCurveTo(-1,1,6,-5);g.strokeStyle='#dfdbcb';g.lineWidth=2.111;g.stroke()
        if(rng()<.28)oval(-5,11,9.776,8.353,color,-.461)
        if(rng()<.23)box(-6,-27,13.868,7.66,color)
      }else{
        box(-12,-8,24,29,color)
        oval(-5,7,5,8,white);box(6,-14,3,17,'#303539')
      }
      g.restore()
    }
  }else if(title==='Math Coffee + Donuts'){
    // Single-stroke tubes bent into the four lines on the C&D window.
    bg('#200b13')
    const texts=[
      'M91 105 C66 161 114 57 175 31 L142 112 Q163 79 231 25 L208 103 Q205 125 235 99 M287 66 C273 50 219 102 238 111 C249 121 276 80 290 62 Q270 109 278 111 Q282 117 305 99 M339 31 Q299 102 303 112 Q310 117 323 105 M301 65 L352 58 M357 106 L395 19 Q373 65 356 110 C392 60 407 49 406 65 L391 103 Q386 122 420 97',
      'M141 175 C171 112 72 154 39 227 C11 290 122 242 142 214 M192 190 C171 174 112 245 145 252 C173 256 217 186 189 189 M178 196 Q210 205 235 185 M208 275 C227 184 274 115 291 148 Q303 161 233 201 M211 216 L268 205 M267 275 C278 178 332 120 347 150 Q356 163 290 198 M268 209 L321 204 M332 227 C405 197 382 143 345 202 C297 270 381 244 407 211 M414 224 C482 193 464 151 417 203 C381 255 434 255 463 223',
      'M226 310 L279 304 M256 281 L253 338',
      'M43 460 L82 369 M45 384 C111 315 198 400 101 446 Q54 468 40 426 M192 408 C156 393 129 470 158 461 C193 451 211 400 184 404 M177 408 Q194 424 222 409 M226 406 L203 462 Q235 411 257 407 Q277 403 257 447 Q246 469 279 446 M311 403 C261 477 318 469 351 405 Q314 480 372 442 M412 369 Q342 511 420 442 M367 410 L434 400 M466 390 Q450 424 446 439 C434 455 403 463 413 448 Q422 442 447 450 Q467 454 482 435']
    for(const [co,size] of [['#ba0020',32],['#ff1247',20],['#ff4656',13],['#fff5ed',6.5]]){
      g.lineCap='round';g.lineJoin='round';g.lineWidth=size;g.strokeStyle=co
      g.globalAlpha=size>27?.32:size>15?.55:1
      for(const q of texts){
        const parts=q.match(/[A-Z]|-?[.0-9]+/g),point=()=>Number(parts.shift())
        g.beginPath()
        while(parts.length){
          const op=parts.shift()
          if(op==='M')g.moveTo(point(),point())
          if(op==='L')g.lineTo(point(),point())
          if(op==='Q')g.quadraticCurveTo(point(),point(),point(),point())
          if(op==='C')g.bezierCurveTo(point(),point(),point(),point(),point(),point())
        }
        g.stroke()
      }
    }
    g.globalAlpha=1
  }else if(title==='Coffee counter'){
    bg('#262529')
    text('MATH COFFEE & DONUTS',250,70,60,424,'#ff6389')
    for(const [i,v] of ['Brewed coffee      •      Tea','Hot chocolate       •       Chai','Donuts     Muffins     Bagels','Samosas     •     Patties','Sandwiches    •    Sushi','Soup of the day'].entries()){
      line(44,116+i*61,456,116+i*61,'#766364',1.5)
      text(v,249,148+61*i,30,Math.min(363,14*v.length),white,'Avenir Next')
    }
  }else if(title==='mathNEWS'){
    bg('#eeeae1')
    text('mathNEWS',250,61,83,463,black,'Times New Roman')
    line(29,109,466,109,black,8)
    text('VOLUME 158',93,134,19,125,black)
    text('University of Waterloo',359,134,23,204,black)
    box(32,169,433,214,'#e7497d')
    for(let j=0;j<23;j++)line(39+j*17,176,453-j*17,370,'#181820',2.6)
    text('the mathematics newspaper',233,431,40,401,black,'Times New Roman')
  }else if(title==='mathsoc window'){
    bg('#282328')
    for(let j=-1;j<13;j++){
      line(j*42,0,j*42+187,499,'#452e3d',2.9)
      line(j*42,0,j*42+238,499,'#372a36',3)
    }
    text('MathSoc',247,147,142,415,white,'Avenir Next')
    box(41,226,406,7,'#ec4c84')
    text('MATHEMATICS SOCIETY',246,274,33,391,'#f598bd','Avenir Next')
    for(const [i,caption] of ['Board games    •    Exam bank','Office hours    •    Events'].entries())text(caption,250,376+52*i,36,345,white,'Avenir Next')
  }else if(title==='W store tech'){
    bg('#171719')
    poly([[35,51],[219,51],[205,245],[127,337],[48,245]],'#f5ca4f')
    text('W',126,168,155,172,'#141216','Georgia')
    text('Store',342,197,130,219,white,'Avenir Next')
    text('ESSENTIALS',252,419,58,426,'#ffdf6a','Avenir Next')
  }else if(title==='Trading Floor'){
    bg('#131616')
    text('Bloomberg',153,39,48,260,'#ffab39','Arial')
    for(let c=0;c<4;c++)for(let j=0;j<17;j++){
      let y=76+j*24.35,x=67+c*122
      if(!j)box(x-55,y-13,111,21,'#8c1f10')
      text(!j?['INDEX','PRICE','CHANGE','VOLUME'][c]:c?(rng()*2392).toFixed(2):['SPX','TSX','FTSE','N225','DJI','DAX','HSI','SSEC'][j%8],x,y,19,88,j&&c>0?rng()>.62?'#ff7733':'#76e34b':white,'Menlo')
    }
  }else return false
  return true
}
