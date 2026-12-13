import {dish,wallPrint} from './shop-food.mjs'
import {dishBoards} from '../src/shops-menu.ts'
import {streetMark,albertArt} from './city-marks.mjs'

const snow='#fff5df',black='#211e1e',gold='#f7ce46',scarlet='#d32e2e'
const block='"Barlow Condensed"',round='"Arial Rounded MT Bold"',brush='"Brush Script MT"'

export function shopMark(g,t,w,{fitted,text,rect,ring,disk,line,ink,base}){
  if(streetMark(g,t,w,{fitted,text,rect,ring,disk,line,ink,base}))return true
  const fit=(v,x,y,h,width,c=ink,font=block)=>fitted(v,w*x,y,'bold '+h+'px '+font,w*width,c)
  const path=(steps,col)=>{
    g.beginPath()
    for(const p of steps)g.lineTo(...p)
    g.fillStyle=col
    g.closePath();g.fill()
  }
  const raised=(x,y)=>{g.shadowOffsetX=x;g.shadowOffsetY=y;g.shadowBlur=2;g.shadowColor='#100c08'}
  if(t==='大統華 T&T'||t==='大統華 T&T Supermarket'){
    const long=t.endsWith('Supermarket')
    g.save();raised(2,3)
    fit('大統華',long?.161:.27,55,54,long?.238:.418,snow)
    fit('T&T',long?.436:.715,53,66,long?.291:.429,snow,'Georgia')
    if(long){
      g.save();g.translate(w*.768,46);g.rotate(-.153)
      fitted('Supermarket',0,0,'bold 48px '+brush,w*.364,snow)
      g.restore()
    }
    g.restore()
  }else if(t==='DQ Grill & Chill'){
    const navy='#162b49'
    g.save();raised(3,4)
    path([[0,48],[w*.087,12],[w*.184,7],[w*.283,29],[w*.331,52],[w*.23,88],[w*.148,95],[w*.064,76]],snow)
    g.restore()
    path([[w*.015,48],[w*.117,14],[w*.206,19],[w*.309,52],[w*.205,81],[w*.117,78]],'#dc1e42')
    path([[w*.068,69],[w*.175,79],[w*.271,70],[w*.214,91],[w*.12,87]],'#186daa')
    path([[w*.121,15],[w*.207,8],[w*.294,24],[w*.278,34],[w*.196,18]],'#f4ad18')
    fit('DQ',.165,52,56,.196,snow,'Georgia')
    rect(w*.403,21,w*.589,64,navy)
    fit('Grill',.526,55,47,.208,snow,'Inter')
    fit('&',.677,55,43,.081,'#ff4766','Inter')
    fit('Chill',.842,55,47,.231,snow,'Inter')
  }else if(t==='Swan Pizza'){
    const blue='#1a4f95'
    g.save();raised(2,3)
    fit('RED',.056,21,17,.08,blue,brush)
    fit('Swan',.183,58,72,.338,blue,brush)
    fit('Pizza',.755,58,74,.446,blue,brush)
    g.restore()
    const c='#de3228',x=w*.433
    g.save();g.translate(x,49)
    for(let i=0;i<6;i++)line(-37+i*6,-4-i*6,-20+i*6,30,c,5)
    g.beginPath();g.moveTo(-26,37);g.bezierCurveTo(80,42,-33,-42,22,-36)
    g.lineWidth=9;g.strokeStyle=c;g.stroke()
    path([[20,-42],[46,-34],[19,-33]],c)
    g.restore()
  }else if(t==='SUBWAY'){
    fit('SUB',.282,50,75,.418,'#e8ab07',round)
    fit('WAY',.721,50,75,.452,'#087442',round)
    path([[.11*w,9],[.11*w,31],[.012*w,22]],'#e8ab07')
    path([[.903*w,68],[.903*w,91],[.993*w,79]],'#087442')
  }else if(t==='AGHA TURKISH CUISINE'){
    const x=w*.053
    disk(x,50,33,'#e1be77');disk(x,50,27,'#70201d')
    fit('A',.053,51,45,.047,snow,'Georgia')
    fit(t,.541,52,69,.87,snow,'Inter')
  }else if(t==='一芳'){
    fit(t,.249,52,83,.393,'#322622')
    rect(.45*w,47,12,26,'#be3528')
    fit('TAIWAN',.688,35,21,.309,'#211d1a','Georgia')
    fit('FRUIT TEA',.73,66,24,.392,'#211d1a','Georgia')
  }else if(t==='POPEYES'){
    g.save();raised(2,4)
    fit(t,.5,51,77,.931,'#db5624',round)
    g.restore()
  }else if(t==='Westmount PHARMASAVE'||t==='Westmount Place Pharmacy'){
    g.save();raised(2,3)
    fit(t.replace('Westmount PHARMASAVE','PHARMASAVE'),.5,51,t==='Westmount PHARMASAVE'?73:59,.944,ink,'Inter')
    g.restore()
  }else if(t==='Canada Post'){
    rect(0,3,w,22,'#244386')
    fit('CANADA POST',.5,15,12,.891,snow,'Inter')
    fit('Post Office',.5,55,16,.808,snow,'Inter')
    fit('Bureau de poste',.5,77,12,.864,snow,'Inter')
  }else if(t==='Shell'||t==='Shell crest'){
    const x=t==='Shell'?w*.172:w*.5
    g.save();g.translate(x,50)
    path([[-32,20],[-42,-4],[-34,-25],[-17,-38],[0,-41],[17,-38],[34,-25],[42,-4],[32,20],[21,32],[-21,32]],'#d92519')
    path([[-27,16],[-35,-4],[-28,-21],[-13,-31],[0,-35],[13,-31],[28,-21],[35,-4],[27,16],[19,24],[-19,24]],'#ffd521')
    for(let j=-3;j<=3;j++)line(j*2.49,22,Math.sin(j*.426)*34,-3-31*Math.cos(j*.426),'#d92519',2.6)
    g.restore()
    if(t==='Shell')fit(t,.652,55,69,.572,'#d92519','Inter')
  }else if(t==='Select'){
    fit(t,.5,50,67,.818,'#bc241f',brush)
  }else if(t==='Slap Burgers'){
    const f='bold 84px '+brush
    g.save()
    raised(3,4)
    fitted(t,w*.5,54,f,w*.788,'#074448')
    g.shadowColor='transparent'
    fitted(t,w*.5,50,f,w*.788,'#0d777c')
    g.globalAlpha=.95
    fitted(t,w*.5,47,f,w*.785,'#73edef')
    g.restore()
  }else if(t==='Baba Grill'){
    fit('DINE-IN     TAKE-OUT',.152,84,16,.228,'#efb047')
    fit('Baba',.394,58,64,.222,ink,brush)
    fit('Grill',.7,59,62,.214,ink,brush)
    fit('CHICKEN  GRILL',.901,88,11,.157,'#de9238')
    const cx=w*.553
    path([[cx-13,20],[cx-17,3],[cx,13],[cx+9,4],[cx+18,24]],ink)
    text('B',cx,57,'bold 87px '+brush,gold)
    disk(cx+8,65,12,gold);disk(cx+8,65,7,base)
  }else if(t==='UNIVERSITY CONVENIENCE'){
    rect(4,4,w-8,92,snow);rect(7,7,w-14,86,base)
    fit('UNIVERSITY',.095,26,27,.152,snow)
    rect(w*.028,43,w*.135,38,'#183882')
    fit('6/49',.098,65,32,.12,snow)
    fit('CONVENIENCE',.58,53,90,.797,snow)
    fit('CONVENIENCE',.58,50,85,.783,ink)
  }else if(t==='Mom’s Pan-Fried Bun'){
    fit('老娘水煎包',.281,49,75,.496)
    line(w*.56,16,w*.56,84,ink,3)
    fit('MOM’S  PAN-FRIED  BUN',.78,50,47,.398,snow,'Inter')
  }else if(t==='HERO TEA'){
    g.save();raised(2,3)
    fit('HERO TEA',.345,49,68,.605,snow,'Inter')
    fit('英歌魂',.827,49,67,.271)
    g.restore()
  }else if(t==='Fresh Burrito'){
    disk(w*.125,50,44,'#ba342c')
    ring(w*.125,50,43,'#9bc934',4)
    fit('FRESH',.125,50,30,.128,snow)
    fit('Fresh',.398,49,69,.297,'#bad43e',round)
    fit('Burrito',.759,52,69,.391,snow,round)
  }else if(t==='DINE STINATION'){
    fit('DINE',.282,52,81,.322,snow,'Inter')
    fit('STINATION',.703,52,81,.453,snow,'Inter')
    line(w*.464,13,w*.464,88,'#dc3037',6)
  }else if(t==='Yunshang Rice Noodle'){
    const cx=w*.115
    disk(cx,45,31,snow);disk(cx-26,58,23,snow);disk(cx+23,62,24,snow)
    rect(cx-32,43,61,37,snow)
    text('云',cx,54,'bold 55px "Arial Unicode MS"',base)
    g.save();raised(2,3)
    fit('云 尚 米 线',.606,37,67,.733,snow)
    fit('云 尚 米 线',.606,36,62,.727,ink)
    fit('YUNSHANG RICE NOODLE',.604,84,27,.716,snow,'Georgia')
    g.restore()
  }else if(t==='Yang’s Braised Chicken Rice'){
    disk(31,31,25,'#b5261a');disk(31,66,25,'#b5261a')
    rect(6,31,50,35,'#b5261a')
    for(const [i,k] of [...'杨铭宇'].entries())text(k,31,25+25*i,'bold 24px "Arial Unicode MS"',snow)
    fit('黄 焖 鸡 米 饭',.547,36,64,.856,'#f6c855')
    fit('YANG’S BRAISED CHICKEN RICE',.551,84,29,.841,'#f7d276')
  }else if(t==='HOU KEE'){
    fit('好记隆江猪脚饭',.498,41,66,.903)
    fit('HOU KEE CHINESE BISTRO',.5,83,19,.732)
  }else if(t==='Fantastic! WOK'){
    disk(41,32,19,ink);disk(41,65,19,ink);rect(22,32,38,34,ink)
    text('粤',41,33,'bold 26px "Arial Unicode MS"',snow)
    text('菜',41,64,'bold 26px "Arial Unicode MS"',snow)
    fit('知味餐厅',.378,51,69,.495)
    fit('Fantastic!',.809,37,43,.325,black,'Georgia')
    fit('WOK',.81,74,43,.219,black,'Georgia')
  }else if(t==='香满楼'){
    rect(1,2,w-2,96,'#341e19')
    g.beginPath()
    g.roundRect(5,6,w-10,88,41)
    g.fillStyle='#bd2929';g.fill()
    g.strokeStyle='#e6b874';g.lineWidth=2;g.stroke()
    const x=.123*w
    disk(x,45,29,'#451814');disk(x-22,29,12,'#411a11');disk(x+22,29,12,'#411a11')
    disk(x,49,22,'#ffdaaf')
    disk(x-9,48,3,black);disk(x+9,48,3,black)
    disk(x,54,3,'#bc3822')
    disk(x-16,55,4,'#db6946');disk(x+16,55,4,'#db6946')
    rect(x-19,66,38,7,'#66251c')
    fit('香  满  楼',.534,43,61,.584)
    fit('XIANG HOTPOT & SICHUAN CUISINE',.501,82,12,.519)
    for(let i=0;i<4;i++)fit('火锅川菜'[i],.852,21+i*18,16,.057)
    for(const k of [0,1,2])line(.916*w+8*k,26,.954*w-6*k,77,'#e4ac62',2)
  }else if(t==='Kismet'||t==='Kismet gable'){
    const side=t.endsWith('gable')
    g.save();raised(2,3)
    fit('Kismet',side?.5:.278,side?31:49,side?38:77,side?.884:.511,snow,'Georgia')
    g.restore()
    fit('MODERN INDIAN TASTE',side?.5:.752,side?75:73,side?19:22,side?.843:.454,'#e7804a','Inter')
  }else if(t==='QING SHU'){
    const c='#53526a'
    g.save();raised(2,3)
    fit('青 蔬',.119,53,61,.189,c)
    fit('麻 辣 烫',.382,53,61,.299,'#b12e2f')
    g.restore()
    rect(.573*w,26,.369*w,51,'#f5edea')
    fit('Q I N G  S H U',.757,41,27,.328,c,'Inter')
    fit('HOT  POT  [MALATANG]',.758,65,16,.329,'#a44035','Inter')
  }else if(t==='SOUPER'){
    fit('SOUPER',.5,25,54,.744,ink,round)
    fit('大  潮  锅',.5,64,32,.319,ink)
    fit('HOT POT & TEA',.5,89,17,.355,ink,'Inter')
    for(const s of [-1,1])line(w*(.5+s*.193),62,w*(.5+s*.384),62,ink,3)
  }else if(t==='AUNTY’S KITCHEN'){
    g.save();raised(3,4)
    fit('AUNTY’S',.252,53,88,.446,'#ee313c')
    fit('KITCHEN',.747,53,88,.459,snow)
    g.restore()
  }else if(t==='Cluck Clucks'){
    g.save();raised(3,5)
    fit('Cluck Clucks',.5,45,81,.874,'#f34525',brush)
    g.restore()
    fit('CHICKEN   &   WAFFLES',.511,88,14,.57,snow,'Inter')
  }else if(t==='Shawerma Plus'){
    const x=w*.091
    disk(x,34,26,'#bb241e')
    path([[x-25,38],[x+25,38],[x,91]],'#bc2a21')
    for(let i=0;i<5;i++)line(x-21+4*i,28+9*i,x+21-4*i,26+9*i,'#efb981',3)
    fit('Shawerma',.437,53,78,.551,snow)
    fit('Plus',.838,51,82,.22,'#b6cf40',brush)
  }else if(t==='Roosters'){
    g.save();raised(2,3)
    fit('ROOSTERS',.5,39,76,.729,snow,'Inter')
    g.restore()
    fit('FRIED CHICKEN  &  MORE',.501,84,24,.525,'#fbbe41','Inter')
  }else if(t==='Tandoori Zaika'){
    fit('Tandoori',.302,52,76,.414,ink,'Georgia')
    fit('Zaika',.711,49,86,.333,snow,'Georgia')
  }else if(t==='University Vision Centre'){
    const x=w*.11
    g.strokeStyle='#2b7185'
    g.lineWidth=4
    g.beginPath()
    g.ellipse(x,52,w*.076,22,0,0,Math.PI*2)
    g.stroke()
    disk(x,52,18,ink)
    disk(x+4,45,5,snow)
    fit('University',.583,34,47,.533,ink,'Inter')
    fit('VISION CENTRE',.588,74,28,.521,'#268997','Inter')
  }else if(t==='POPEYE’S'){
    rect(0,78,w,19,'#ab2620')
    fit(t,.5,37,75,.841,snow,'Inter')
    fit('S U P P L E M E N T S',.503,88,20,.644,snow)
  }else if(t==='Molly Bloom’s'){
    g.save();raised(1,3)
    fit(t,.5,33,56,.893,'#eee3cd','Georgia')
    fit('Irish Pub',.5,79,33,.453,'#eee3cd','Georgia')
    g.restore()
  }else if(t==='Molly’s shield'){
    const c=w*.5
    disk(c,50,47,black)
    ring(c,50,45,'#d1b152',2)
    ring(c,50,36,'#8c7135',4)
    for(let i=0;i<12;i++){
      const d=i*Math.PI/6
      disk(c+38*Math.cos(d),50+38*Math.sin(d),2,'#80a248')
    }
    fit('Molly',.5,39,18,.339,gold,'Georgia')
    fit('Bloom’s',.5,59,17,.415,gold,'Georgia')
  }else if(t==='Molly’s patio'){
    fit('GUINNESS',.271,51,35,.46,snow,'Georgia')
    fit('HARP',.759,53,61,.399,'#6ea1bb','Georgia')
  }else if(t==='Canada'){
    for(const f of [0,.74])rect(w*f,0,w*.26,100,'#df1c26')
    const x=w/2
    path([[x,9],[x+8,27],[x+14,21],[x+13,42],[x+25,36],[x+25,45],[x+34,47],[x+18,63],[x+20,72],[x+3,70],[x+2,89],[x-2,89],[x-3,70],[x-20,72],[x-18,63],[x-34,47],[x-25,45],[x-25,36],[x-13,42],[x-14,21],[x-8,27]],'#df1c26')
  }else return false
  return true
}

export function shopPrint(g,title,p){
  if(albertArt(g,title,p)||wallPrint(g,title,p))return true
  const match=title.match(/^(.+) (window|menu|wall) (\d+)$/)
  if(!match)return false
  const [,key,mode,index]=match
  const board=dishBoards[key]
  if(!board)return false
  const {bg,text,line,box,oval,circle,menu,plate,a}=p
  const {paper,colour,items,accent=scarlet}=board
  const n=+index,entry=items[n%items.length]
  const tea=(x,y,k)=>{
    const c=['#eeba5b','#eb9598','#90b66e','#fabe7e'][k%4]
    box(x-36/a,y-76,72/a,147,snow)
    box(x-31/a,y-66,62/a,131,c)
    oval(x,y+65,31/a,9,c)
    for(let i=0;i<18;i++)circle(x+(i%6-2.5)*9/a,y+62-Math.floor(i/6)*9,5,black)
    box(x-41/a,y-81,82/a,9,black)
    box(x-4/a,y-122,9/a,47,black)
    circle(x,y-14,21,accent)
  }
  const image=(x,y,r,k)=>{
    if(board.type==='tea')tea(x,y,k)
    else if(board.type==='burger'){
      const rx=r/a
      oval(x,y+r*.419,rx*.91,r*.374,'#bd722e')
      for(const [j,col] of ['#37201a','#f8aa1b','#462313','#62aa27','#cb2c1a'].entries())oval(x,y+(.266-j*.151)*r,rx*(.92+j*.019),r*.141,col)
      oval(x,y-r*.489,rx*.921,r*.341,'#e49c43')
      for(let j=0;j<14;j++)oval(x+Math.cos(j*1.273)*rx*.643,y-r*(.511+.17*Math.sin(j*2.822)),rx*.038,r*.019,snow,j*.761)
    }else if(!dish(g,p,x,y,r,k,board.type))plate(x,y,r,k%3)
  }
  bg(paper)
  if(mode==='window'&&key==='香满楼'){
    bg('#251a18')
    if(n===2){
      for(const [i,c] of [...'火锅川菜'].entries())text(c,256,73+i*121,98,302,snow)
    }else{
      image(238,141,Math.min(122,244*a),n)
      image(262,332,Math.min(109,223*a),n+1)
      box(0,428,512,84,'#c8ede2')
      text('香满楼火锅',256,463,28,411,black)
      text(entry[0],256,492,17,352,black)
    }
    return true
  }
  if(mode==='window'||mode==='wall'){
    box(0,0,512,86,accent)
    text(key,256,45,44,432,snow,'Inter')
    image(256,247,Math.min(153,217*a),n)
    text(entry[0],256,431,43,427,colour,'Inter')
    line(49,459,462,459,accent,5)
    text(entry.slice(1,3).join('    ·    '),256,483,21,383,colour)
  }else{
    const group=items[(n+1)%items.length]
    menu([entry,group],18,64,477,246,colour,accent)
    for(let k=0;k<3;k++)image(95+160*k,403,Math.min(86,66*a),n+k)
    box(0,499,512,12,accent)
  }
  return true
}
