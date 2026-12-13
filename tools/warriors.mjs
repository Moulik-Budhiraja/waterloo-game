// Artwork for the field and the athletic buildings, in a 500-unit square.
export function sportsArt(ctx,title){
  const g=ctx,white='#f6f5ec',dark='#191a1c',black='#17171b',yellow='#ffcf1c'
  function path(shape,color,outline,stroke){
    g.beginPath()
    for(const [f,...p] of shape){
      if(f==='M')g.moveTo(...p)
      if(f==='L')g.lineTo(...p)
      if(f==='Q')g.quadraticCurveTo(...p)
      if(f==='C')g.bezierCurveTo(...p)
    }
    g.closePath()
    if(outline){g.strokeStyle=outline;g.lineWidth=stroke;g.stroke()}
    g.fillStyle=color;g.fill()
  }
  const background=(c)=>{g.fillStyle=c;g.fillRect(-3,-3,506,506)}
  const letters=(s,x,y,w,h,font,fill,edge,weight)=>{
    g.save();g.font='bold 110px '+font;g.textAlign='center';g.textBaseline='middle'
    g.translate(x,y);g.scale(w/g.measureText(s).width,h/83)
    if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.strokeText(s,0,0)}
    g.fillStyle=fill;g.fillText(s,0,0);g.restore()
  }
  const helmet=(color,outline,w)=>{
    const shine=title==='Field House gold'?'#ffd116':white
    path([['M',121,481],['C',182,420,123,351,150,278],['C',172,210,248,159,351,189],['Q',389,199,412,228],['L',383,259],['C',312,199,207,241,190,320],['Q',181,360,181,397],['Q',171,467,121,481]],color,outline,w)
    path([['M',203,354],['C',195,309,236,245,301,243],['Q',381,245,390,333],['L',348,333],['Q',347,353,385,355],['Q',387,440,399,483],['Q',292,416,215,439],['L',208,420],['Q',236,426,233,392],['C',228,341,226,315,247,288],['Q',199,331,212,387],['Q',202,377,203,354]],color,outline,w)
    path([['M',269,379],['Q',242,344,253,294],['Q',232,323,250,409],['L',300,414],['Q',279,401,269,379]],shine)
    path([['M',305,259],['Q',369,270,374,316],['L',355,314],['Q',352,282,305,259]],shine)
  }
  if(title==='Warrior curtain'){
    background('#15171b')
    g.fillStyle=yellow;g.fillRect(-1,0,503,19)
    for(const dir of [-1,1]){
      const words='GO BLACK GO GOLD'
      for(let j=0;j<words.length;j++){
        const a=(j/(words.length-1)-.5)*2.988+(dir>0?Math.PI:0)
        g.save();g.translate(250,175);g.scale(1,.436);g.rotate(a)
        letters(words[j],0,-197,20,32,'"Barlow Condensed"',white);g.restore()
      }
    }
    g.save();g.translate(52,55);g.scale(.741,.336);helmet(yellow,white,5);g.restore()
    letters('WATERLOO',250,122,229,14,'"Barlow Condensed"',white)
    letters('UNIVERSITY OF',250,387,163,9,'Inter',white)
    letters('WATERLOO',250,404,216,16,'Inter',white)
    path([['M',208,426],['L',292,426],['Q',283,460,250,474],['Q',217,460,208,426]],yellow,white,3)
    for(let i=0;i<3;i++)letters('W',226+24*i,439,19,8,'"Barlow Condensed"',dark)
    for(let i=1;i<18;i++){g.fillStyle=i%4===1?'#0002':'#fff1';g.fillRect(i*28,0,1+.5*(i%3),500)}
    return true
  }
  if(title==='Field House gold'){
    background('#ffd116')
    g.save();g.translate(-230,-283);g.scale(1.754,1.731);helmet('#5f3b22');g.restore()
    for(let j=1;j<21;j++){
      g.fillStyle=j%3===0?'#0003':'#fff2';g.fillRect(j*24-1,0,1.6,500)
    }
    return true
  }
  if(title==='Field House banner'){
    background('#16191b')
    g.save();g.translate(57,7);g.scale(.823,.434);helmet('#ffffff');g.restore()
    g.lineWidth=5;g.strokeStyle='#ffca19';g.strokeRect(12,12,476,476)
    for(const [i,s] of ['FERIDUN','HAMDULLAHPUR','FIELD HOUSE'].entries())
      letters(s,250,282+i*63,i===0?215:i===1?414:381,39,'"Barlow Condensed"',i===2?yellow:white)
    return true
  }
  if(title.startsWith('Warriors crest')){
    background(title.endsWith('field')?'#fe00ff':title.endsWith('black')?'#14171d':'#e0dfdb')
    const shield=[['M',36,119],['Q',249,-21,464,119],['Q',406,349,250,484],['Q',98,357,36,119]]
    path(shield,yellow,white,25);path(shield,yellow,dark,12)
    g.save();g.translate(7,20);g.scale(.982,.974)
    helmet(dark,white,7);g.restore()
    const top='WATERLOO',words='WARRIORS'
    for(const [i,k] of Array.from(top).entries()){
      const a=i-3.5
      g.save();g.translate(250+a*33,20+a*a*2.29);g.rotate(a*.119)
      letters(k,0,0,18,23,'"Barlow Condensed"',dark,white,9)
      g.restore()
    }
    for(const [i,k] of Array.from(words).entries()){
      const a=i-3.5
      g.save();g.translate(250+a*60,103+a*a*5.41);g.rotate(a*.147)
      const w=i===0?74:i===4?26:i===7?66:53
      const h=Math.abs(a)>3?116:78
      letters(k,0,0,w,h,'"Georgia"',black,white,15)
      letters(k,0,0,w,h,'"Georgia"',black,dark,6)
      g.restore()
    }
    return true
  }
  if(title==='WARRIORS endzone'||title==='WATERLOO endzone'){
    background('#1a1d20')
    letters(title.split(' ')[0],250,258,478,431,'"Arial Black"', '#f6b821','#ebac12',3)
    return true
  }
  if(title==='PAC pennant'){
    background(white)
    letters('WATERLOO',250,56,474,48,'"Barlow Condensed"',black)
    g.fillStyle=yellow;g.fillRect(0,104,500,27)
    g.save();g.scale(.74,.277);g.translate(155,342);helmet(dark);g.restore()
    letters('VARSITY',250,275,377,54,'"Barlow Condensed"',dark)
    letters('WARRIORS',250,355,411,53,'"Barlow Condensed"',black)
    g.fillRect(9,420,482,14)
    return true
  }
  if(title==='Gaming Lounge'){
    background('#0f1418')
    for(let i=0;i<31;i++){
      g.fillStyle=['#1b252b','#263032','#1e2a33'][i%3]
      g.fillRect((i*779)%495,(i*367)%502,14+(i*178)%61,17+(i*194)%113)
    }
    g.save();g.translate(25,-46);g.scale(.851,.661);helmet(yellow,white,6);g.restore()
    letters('GAMING LOUNGE',250,359,439,76,'"Barlow Condensed"',white)
    letters('W A T E R L O O',250,436,247,32,'Inter',yellow)
    return true
  }
  if(title==='PAC swim records'){
    background('#22252b')
    letters('WARRIORS    /    SWIMMING',250,29,443,27,'"Barlow Condensed"',yellow)
    const races=['50 FREE','100 FREE','200 FREE','400 FREE','800 FREE','1500 FREE','100 BACK','200 BACK','100 BREAST','200 BREAST','100 FLY','200 FLY','200 IM','400 IM']
    for(let i=0;i<14;i++){
      const y=67+i*30
      g.fillStyle=i%2?'#111319':'#313238';g.fillRect(4,y-11,492,28)
      g.fillStyle='#e5bd35';g.fillRect(189,y-12,122,29)
      letters(races[i],250,y,84,13,'"Barlow Condensed"',dark)
      for(let j=0;j<2;j++)for(let k=0;k<3;k++){
        g.fillStyle=j===0?'#939391':'#c3bfb2'
        g.fillRect(11+311*j+59*k,y-3,32+(i*23+k*7)%21,4)
      }
    }
    return true
  }
  if(title==='PAC scoreboard'){
    background('#14151a')
    letters('WATERLOO   WARRIORS',250,48,451,48,'"Barlow Condensed"',yellow)
    for(const [j,n] of ['HOME','PERIOD','GUEST'].entries()){
      const x=91+j*159
      letters(n,x,126,92,31,'"Barlow Condensed"',white)
      g.fillStyle='#090b0d';g.fillRect(x-69,162,138,103)
      letters(j===1?'1':'00',x,217,88,81,'Courier',j===1?yellow:'#f07243')
    }
    for(const [j,n] of ['FOULS','T.O.L.','T.O.L.','FOULS'].entries()){
      letters(n,64+j*123,311,84,26,'"Barlow Condensed"',white)
      letters('0',64+j*123,388,32,68,'Courier','#f9ad37')
    }
    g.fillStyle=yellow;g.fillRect(9,462,482,9)
    return true
  }
  if(title==='Icefield clock'){
    background('#111416')
    letters('UNIVERSITY OF WATERLOO',250,51,453,46,'"Barlow Condensed"',yellow)
    g.fillStyle='#08090d';g.fillRect(28,102,444,298)
    letters('20:00',250,168,219,92,'"Barlow Condensed"','#ffb836')
    for(const [i,t] of ['HOME','PERIOD','GUEST'].entries()){
      letters(t,i*156+94,255,110,33,'"Barlow Condensed"',white)
      letters(i===1?'1':'0',i*156+94,337,53,80,'"Barlow Condensed"','#e84e37')
    }
    letters('WATERLOO   WARRIORS',250,453,329,37,'"Barlow Condensed"',white)
    return true
  }
  if(title==='Canadian flag'){
    background('#eeeae5')
    const dye='#d92b32'
    g.fillStyle=dye;g.fillRect(0,0,125,500);g.fillRect(375,0,125,500)
    const points=[[250,46],[269,125],[296,92],[284,216],[315,166],[319,187],[355,167],[343,235],[360,242],[298,323],[306,358],[254,347],[256,453],[244,453]]
    const shape=points.concat(points.slice(1,-2).reverse().map(([x,y])=>[500-x,y]))
    path(shape.map(([x,y],i)=>[i?'L':'M',x,y]),dye)
    return true
  }
  if(title==='OUA on ice'){
    const dye='#254469'
    background('#fe00ff')
    g.strokeStyle=dye;g.lineWidth=13
    g.beginPath();g.ellipse(249,250,147,229,-.93,0,Math.PI*2);g.stroke()
    g.fillStyle='#fe00ff';g.fillRect(0,142,500,221)
    g.save();g.transform(1,0,-.18,1,45,0)
    letters('OUA',250,248,462,184,'Arial',dye)
    g.restore()
    return true
  }
  if(title==='Warrior Field scoreboard'){
    background('#1c2324')
    letters('WATERLOO   WARRIORS',250,51,462,54,'"Barlow Condensed"',yellow)
    for(let i=0;i<3;i++){
      const x=i*167+83
      letters(['HOME','TIME','GUEST'][i],x,133,113,36,'"Barlow Condensed"',white)
      g.fillStyle='#0e0f11';g.fillRect(x-75,176,150,125)
      letters(['00','15:00','00'][i],x,246,126,79,'"Barlow Condensed"','#773a21')
    }
    for(let i=0;i<4;i++){
      const x=i*125+62
      letters(['DOWN','TO GO','BALL ON','QTR'][i],x,358,96,31,'"Barlow Condensed"',white)
      g.fillStyle='#101113';g.fillRect(x-41,391,82,80)
    }
    return true
  }
  return false
}
