import {minePoster} from './eng-mine-posters.mjs'
import {timePoster} from './eng-time-posters.mjs'
import {discoveryWall} from './stc-posters.mjs'
import {random} from '../src/geo.ts'

// Text and geometry are drawn at atlas resolution, rather than packaging
// a photograph of the entrance or any of the student artwork.
export function earthPoster(g,title){
  if(timePoster(g,title)||minePoster(g,title)||discoveryWall(g,title))return true
  if(!['Earth Sciences Museum','Amethyst return','Periodic Table Project','Mining at Cobalt','CEIT Menu','CEIT café','Great Lakes','Albertosaurus','CEIT Bulletin','Plates of time'].includes(title))return false
  const rng=random(1015+title.length)
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const bg=c=>box(-12,-12,524,524,c)
  const text=(s,x,y,w,h,c,font='bold 60px "Barlow Condensed"')=>{
    g.save()
    g.font=font;g.translate(x,y);g.textBaseline='middle';g.textAlign='center'
    g.scale(w/Math.max(g.measureText(s).width,.1),h/46)
    g.fillStyle=c;g.fillText(s,0,0)
    g.restore()
  }
  const shape=(c,...p)=>{
    g.beginPath()
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.closePath();g.fillStyle=c;g.fill()
  }
  const white='#fffaf0',ink='#232321'
  const blue=g.createLinearGradient(0,0,0,500)
  blue.addColorStop(0,'#124397');blue.addColorStop(1,'#087aba')
  if(title==='Earth Sciences Museum'||title==='Amethyst return'){
    bg(blue)
    const upright=title==='Amethyst return'
    if(upright)g.translate(0,500)
    if(upright)g.scale(3.55,-1)
    const crystals=['#9653bc','#58227c','#cf9de0','#b888d2','#f4ddef','#70358b','#381342']
    for(let i=0;i<82;i++){
      const x=rng()*263,y=rng()*(273-x*1.062),r=9+rng()*26
      const c=()=>crystals[Math.floor(rng()*crystals.length)]
      shape(c(),x-r,y-r,x+r,y-r*1.52,x+r*.6,y+r*.7,x-r*.58,y+r)
      shape(c(),x-r*.58,y+r,x+r*.6,y+r*.7,x,y+r*1.59)
      shape(c(),x-r,y-r,x-r*.58,y+r,x-r*1.41,y+.08*r)
    }
    if(!upright){
      text('Welcome to the',275,158,118,18,white,'bold 60px Inter')
      text('EARTH SCIENCES',257,237,255,59,white)
      text('museum',257,318,259,93,white,'56px "Arial"')
      text('UNIVERSITY OF WATERLOO',257,412,244,19,white,'bold 60px Inter')
    }
  }else if(title==='Periodic Table Project'){
    bg('#17191f')
    text('Periodic Table Project    Projet Tableau Périodique',250,23,375,20,white)
    const symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ')
    const palette=['#e6953f','#d7ca8b','#65ba8e','#dc6b6b','#4d83a8','#dcdfa5','#aa78ca','#c0ceb0','#f1d766']
    function tile(n,i,j){
      const x=13+i*26.46,y=42+j*48.6+(j>6?12:0)
      const c=()=>palette[Math.floor(rng()*palette.length)]
      box(x,y,25.7,45.7,'#aaaa9e')
      box(x+.8,y+1,24.1,35.3,c())
      for(let k=0;k<6;k++)shape(c(),x+1+rng()*23,y+1+rng()*34,x+1+rng()*23,y+1+rng()*34,x+1+rng()*23,y+1+rng()*34)
      box(x+.8,y+36,24,8.9,'#2b2620')
      text(String(n),x+5,y+40,5,4.9,white)
      text(symbols[n-1],x+13.1,y+19.3,14,17,ink)
      text(symbols[n-1],x+13.5,y+18.5,14,17,white)
    }
    const first=[1,3,11,19,37,55,87]
    for(let j=0;j<7;j++)for(let i=0;i<18;i++){
      if(j===0&&i!==0&&i!==17||j>0&&j<3&&i>1&&i<12||j>4&&i===2)continue
      tile(first[j]+i-(j===0&&i===17?16:j<3&&i>=12?10:j>4&&i>2?-14:0),i,j)
    }
    for(let i=0;i<15;i++)for(let j=0;j<2;j++)tile((j?89:57)+i,2+i,7+j)
  }else if(title==='Mining at Cobalt'){
    bg('#1d5363')
    text('Cobalt Discovery Mine',212,51,342,33,white)
    shape(white,405,48,445,48,445,34,471,52,445,72,445,57,405,57)
    box(119,97,258,302,white);box(125,103,246,290,'#463b30')
    for(let i=0;i<164;i++){
      const x=129+rng()*226,y=108+rng()*275
      shape(rng()<.45?'#756041':'#322d25',x,y,x+11,y+4,x+5,y-7)
    }
    shape('#ad9368',139,379,310,122,329,127,161,383)
    for(let i=0;i<6;i++)box(241+i*13,115,5,223,'#d8ad74')
    shape('#cdb990',217,179,247,154,292,176,301,293,213,295)
    box(219,142,65,19,'#d9c48e')
    text('EARTH SCIENCES MUSEUM',250,445,258,19,white)
  }else if(title==='CEIT café'){
    bg('#fffefa')
    text('CEIT',157,242,297,197,'#78df07','bold italic 61px "Trebuchet MS"')
    text('café',311,395,133,112,'#302511','bold italic 61px Georgia')
    const orange='#ff4723',grey='#b1afae'
    shape(orange,350,178,475,237,446,319,393,313,345,267)
    shape(white,366,177,371,180,359,249,364,276,354,253)
    shape(grey,415,392,451,329,476,309,484,351,467,361,427,405)
    shape('#372c18',387,168,412,116,449,90,431,144)
    shape(white,397,156,439,103,425,138)
    shape('#86d512',419,174,444,151,455,177,442,191)
    for(let i=0;i<4;i++){
      g.beginPath();g.fillStyle=grey;g.arc(369+12*Math.sin(i*3.91),148-38*i,13-i*2.6,0,Math.PI*2);g.fill()
    }
  }else if(title==='CEIT Menu'){
    bg('#29282a')
    for(const [i,[x,w,t,f]] of [
      [5,226,'CEIT Classics',['Panini sandwiches','Grilled cheese','Wraps','Soup of the day','Combos']],
      [236,129,'BREAKFAST',['Bagel with egg','Bacon and egg','Egg wrap','Bagel with cheese','Muffins']],
      [370,125,'HOT DRINKS',['Coffee','Tea','Cappuccino','Hot chocolate','Latte']]
    ].entries()){
      box(x,14,w,465,white)
      box(x+1.5,21,w-3,451,'#202125')
      text(t,x+w/2,96,w-18,83,white,i?'bold 60px "Barlow Condensed"':'italic bold 60px Georgia')
      box(x+5,157,w-10,6,'#efe4e0')
      for(let j=0;j<5;j++)text(f[j],x+w*.48,211+j*51,w*(.51+rng()*.21),34,'#fff8f1')
    }
  }else if(title==='Great Lakes'){
    bg('#dcc89f')
    shape('#498197',34,149,98,71,187,59,163,103,189,133,91,157)
    shape('#49728b',181,181,175,277,128,374,111,328,145,207)
    shape('#427c86',216,168,253,178,286,221,321,244,263,305,224,282,237,235,208,248)
    shape('#3a7683',240,381,283,349,387,312,299,377)
    shape('#417d89',362,266,391,238,466,220,443,264,404,291)
    text('THE GREAT LAKES',245,454,358,31,ink)
  }else if(title==='Albertosaurus'){
    bg('#f0dfb5')
    text('Albertosaurus',236,83,398,65,ink)
    text('LATE CRETACEOUS',181,169,272,29,'#926135')
    text('A meat-eating dinosaur from Alberta',248,281,420,40,ink)
    text('About 70 million years ago',223,369,366,41,ink)
    box(37,206,424,6,'#926135')
  }else if(title==='CEIT Bulletin'){
    bg('#8d683c')
    for(let i=0;i<9;i++){
      const x=12+(i%3)*155+rng()*24,y=9+Math.floor(i/3)*157+rng()*12
      box(x,y,141,151,['#dfab3e','#e1e5de','#9bd0cf'][Math.floor(rng()*3)])
      box(x+12,y+8,116,35,'#31383c')
      for(let j=0;j<8;j++)box(x+11,y+58+j*10,82+rng()*38,3,'#55504b')
    }
  }else{
    bg('#b8b194')
    for(let i=0;i<42;i++){
      const x=i*12-4
      const d=rng()*44-22
      const c=['#622f21','#212426','#704024','#bc5e40','#e4cfb7','#365654'][Math.floor(rng()*6)]
      shape(c,x,0,x+15,0,x+13+d,394,x+9+d,502,x+d,402)
    }
  }
  return true
}
