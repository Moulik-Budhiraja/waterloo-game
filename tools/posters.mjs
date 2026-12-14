import {earthPoster} from './eng-posters.mjs'
import {sportsArt} from './warriors.mjs'
// Dedicated print atlas for menu boards, restaurant graphics and notices.
// Keep the coordinates in the common index so artwork follows the same streaming path as text.
import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {street} from './shop-art.mjs'
import {shopPrint} from './shop-marks.mjs'
import {lazeezWordmark} from './shop-logos.mjs'
import {random,clamp} from '../src/geo.ts'

const size=4096,white='#fff8e8',red='#bf302a',black='#302b26',gold='#ecb04e'
const hex=n=>'#'+n.toString(16).padStart(6,'0')
export function drawPosters(entries,rects,out){
  function pack(scale) {
    for(const v of entries) {
      const aspect=clamp(v.w/v.h,.15,17)
      const w=scale*Math.min(1580,Math.max(310,v.w*337)),h=scale*Math.min(1030,Math.max(384,v.h*405))
      // The menu fills the inspection camera. Its two screens share this
      // one rectangle even though their physical sizes are under a metre.
      const min=v.title==='Nuri menu'?416:0
      v.width=4*Math.ceil(Math.max(min,Math.min(w,aspect*h))/4)
      v.height=4*Math.ceil(Math.max(min/aspect,Math.min(h,w/aspect))/4)
    }
    entries.sort((a,b)=>b.height-a.height||b.width-a.width)
    let x=0,y=0,max=0
    for(const v of entries) {
      if(x+v.width+16>size){y+=max;x=0;max=0}
      v.x=x+8;v.y=y+8;x+=v.width+16;max=Math.max(max,v.height+16)
    }
    return y+max
  }
  let scale=1.35
  while(pack(scale)>size) {
    scale-=.018
    if(scale<.27)throw Error('Poster atlas overflow')
  }
  console.log('Art',entries.length,'scale',scale.toFixed(3))
  const page=createCanvas(size,size),c=page.getContext('2d')
  for(const v of entries) {
    const {x,y,width:w,height:h}=v
    c.save()
    c.beginPath();c.rect(x-8,y-8,w+16,h+16);c.clip()
    c.translate(x,y);c.scale(w/500,h/500)
    draw(c,v)
    c.restore()
    // Extend the edge colours to the padding. This suppresses dark lines when mipmapped.
    c.drawImage(page,x,y,1,h,x-8,y,8,h);c.drawImage(page,x+w-1,y,1,h,x+w,y,8,h)
    c.drawImage(page,x-8,y,w+16,1,x-8,y-8,w+16,8);c.drawImage(page,x-8,y+h-1,w+16,1,x-8,y+h,w+16,8)
    rects[v.key]=[x,y,w,h]
  }
  writeFileSync(out+'posters.webp',page.toBuffer('image/webp',94))
}
function draw(g,v) {
  const {title,sub}=v
  if(sportsArt(g,title)||earthPoster(g,title))return
  const a=v.width/v.height
  const rng=random(5302+title.length)
  const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const bg=color=>box(-30,-30,560,560,color)
  const text=(s,x,y,h,w,col=black,font='"Barlow Condensed"',align='center',fit=true)=>{
    g.save();g.translate(x,y);g.font='bold '+h+'px '+(/[\u3000-\u9fff\uac00-\ud7af]/.test(s)?'"Arial Unicode MS"':font);g.textAlign=align;g.textBaseline='middle'
    const z=w/(g.measureText(s).width||1)
    g.scale(fit?z:Math.min(z,1/a),1)
    g.fillStyle=col;g.fillText(s,0,0);g.restore()
  }
  const oval=(x,y,w,h,color,angle=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);g.fillStyle=color;g.fill()
  }
  const line=(x,y,u,z,c,w=3)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,z);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  const circle=(x,y,r,c)=>oval(x,y,r/a,r,c)
  const plate=(cx,cy,R,kind=0)=>{
    g.save();g.translate(cx,cy);g.scale(R/(100*a),R/100)
    oval(2,7,103,99,'#41240c42');oval(0,1,99,99,'#eadac0');oval(0,-2,98,98,white);oval(0,1,86,86,'#946028')
    const rice=['#ffcd59','#ffd880','#d99927','#f7ecbd','#c27618','#fdeac8']
    const veg=['#4a6a18','#a2c444','#6b8f19','#adc552','#efeed9','#8ca03c','#e3f6d2','#7e9e27','#e45322']
    const curry=['#8b3d0f','#e66815','#b9450c','#6e3018','#af4c17','#b8410c','#ff8a12']
    const grill=['#562918','#be6c32','#834223','#682e1a','#daa35d','#854622','#ca7947','#975120']
    for(let k=0;k<2250;k++){
      const theta=rng()*Math.PI*2,r=Math.sqrt(rng())*83
      const x=Math.cos(theta)*r,y=Math.sin(theta)*r
      const set=kind===3?rice:kind===1&&x<9?curry:kind===2&&x<37||x>41?veg:kind===0&&x<36&&x>-46?grill:rice
      const f=set===rice?.59:1.08
      oval(x,y,(3+6*rng())*f,(2+3.5*rng())*f,set[Math.floor(rng()*set.length)],rng()*4)
    }
    if(kind===0||kind===2) {
      for(let j=-3;j<=3;j++) {
        const dx=j*21,half=Math.sqrt(64**2-dx**2)
        g.lineCap='round';line(dx-8,-half,dx+14,half,'#ffecd8',5.46)
        line(dx-4,-half,dx+18,half,'#a32611',2.45)
      }
      for(let i=0;i<65;i++)oval((rng()-.5)*80,(rng()-.5)*80,2.5,1,'#3d6210',rng()*6)
    }else{
      for(let j=0;j<3;j++){
        const x=19+32*Math.cos(2*j),y=-21+33*Math.sin(j*2)
        oval(x,y,20,17,'#8c3817');oval(x,y-2,19,16,'#cf5217');oval(x+3,y-6,12,8,'#ea7b28')
      }
      for(let i=0;i<8;i++){g.lineWidth=2;g.strokeStyle='#ffeff0';g.beginPath();g.arc(27+rng()*24,-47+rng()*31,10+rng()*6,0,Math.PI*2);g.stroke()}
    }
    g.restore()
  }
  const lazy=(x,y,w,h,col=red)=>lazeezWordmark(g,x,y,w,h,col)
  const badge=(x,y,r)=>{
    circle(x,y,r,black);circle(x,y,r*.954,white);circle(x,y,r*.761,'#293238')
    text('SHAWARMA',x,y-r*.27,r*.317,r*1.34/a,white)
    text('GRILL',x,y+r*.047,r*.37,r*.92/a,'#f6ad5e')
    text('LAZEEZ',x,y+r*.34,r*.257,r*.89/a,white)
  }
  const menu=(cols,x,y,w,h,c=black,hc=red)=>{
    const m=cols.length
    for(const [i,dishes] of cols.entries()){
      const u=x+i*w/m+5,ww=w/m-13
      text(dishes[0].toUpperCase(),u,y,49,ww*.93,hc,'"Barlow Condensed"','left')
      box(u,y+29,ww,2,hc)
      const step=(h-55)/(dishes.length-1)
      for(const [k,dish] of dishes.slice(1).entries()){
        const z=y+55+step*k
        text(dish,u,z,Math.min(19,step*.51),ww*.76,c,'Inter','left',false)
        for(let j=0;j<9;j++)box(u+j*ww*.071,z+step*.31,(.027+rng()*.036)*ww,2.72,c+'99')
        box(u+ww*.81,z-6,ww*.18,11,hc)
        box(u+ww*.83,z-2,ww*.143,2.38,white)
      }
    }
  }
  const platters=['Platters','Chicken shawarma','Beef shawarma','Mixed shawarma','Chicken souvlaki','Falafel','Shish tawook','Kofta','Chicken kebab']
  const wraps=['Wraps','Chicken shawarma','Mixed shawarma','Beef shawarma','Falafel','Gyro','Kofta','Chicken souvlaki','Chicken kebab']
  const sides=['Sides','Fries','Lentil rice','Hummus','Falafel','Greek salad','Garden salad','Fattoush','Garlic potato']
  const rocks=['Rocks & Sticks','Chicken on the Rocks','Beef on the Rocks','Mixed on the Rocks','Chicken on the Sticks','Beef on the Sticks','Mixed on the Sticks','Half & half']
  const paint={bg,box,circle,line,oval,text,menu,plate,rng,a}
  if(shopPrint(g,title,paint)||street(g,title,paint))return
  if(title==='Lazeez wallpaper'){
    bg('#ae312c')
    const words=['Delicious','Lazeez','Delicioso','맛있는','Délicieux','טעים','Delizioso','Lecker','美味的','لذيذ','स्वादिष्ट','Gott','Tasty','おいしい']
    let y=-7
    for(let j=0;j<15;j++){
      const h=31+rng()*24
      let x=-rng()*42
      for(let i=0;i<14;i++){
        const s=words[(j*8+i*3)%words.length],w=Math.min(142,19+s.length*(5+rng()*6.6))
        text(s,x,y+h*.49,h,w,i%3?'#772122':'#8e2726',i%4?'Inter':'Georgia','left')
        x+=w+6
        if(x>500)break
      }
      y+=h-.6
    }
    for(let i=0;i<2100;i++)box(rng()*500,rng()*500,.622,1.01,'#4207122f')
  }else if(title==='Delicious'){
    bg('#bccc96');lazy(250,87,217,86,'#c63e20')
    for(const [i,s] of ['HOWEVER','YOU SAY IT, IT’S','DELICIOUS'].entries())text(s,250,198+i*98,110,[277,442,332][i],red)
  }else if(title==='Proudly Canadian'){
    bg('#691827')
    for(const [i,s] of ['AUTHENTIC','MIDDLE EASTERN.','PROUDLY CANADIAN.'].entries())text(s,250,83+i*41,49,[234,335,383][i],i===2?gold:white)
    for(const [j,s] of ['Inspired by our roots and shared traditions,','our food is about the people around the table.','Fresh flavours and a warm welcome','in the heart of the community.'].entries())text(s,250,245+25*j,18,323,white,'Georgia')
    lazy(250,406,152,37,white)
  }else if(title==='Cola clock'){
    bg('#282627');circle(250,250,242,black);circle(250,250,233,'#4b6566');circle(250,250,216,'#242d32')
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6
      text(String(i||12),250+Math.sin(t)*182,250-Math.cos(t)*177,56,i===0||i>=10?60:30,white)
    }
    oval(250,288,135,65,red,-.32);text('Coca-Cola',250,278,48,207,white,'Georgia')
    line(250,250,227,93,white,11);line(250,250,340,161,white,13);line(250,250,126,355,red,4);circle(250,250,12,white)
  }else if(title==='Coca-Cola'||title==='Pepsi'){
    bg(title==='Pepsi'?'#2555a6':'#ba1522')
    g.beginPath();g.moveTo(-20,334);g.bezierCurveTo(74,138,141,585,323,386);g.bezierCurveTo(426,274,434,345,525,200)
    g.lineWidth=20;g.strokeStyle=white;g.stroke()
    g.transform(1,-.056,-.093,1,25,0)
    text(title,250,199,264,318,white,'Georgia')
  }else if(title==='Lazeez door'){
    bg('#efe4d3');box(0,421,500,93,red)
    lazy(250,151,429,151);text('Shawarma',250,258,87,423,'#352622','Inter')
    text('MEDITERRANEAN GRILL',250,338,44,418,red)
    text('APPLY A FRANCHISE',250,464,62,459,white)
  }else if(title==='Lazeez notice'){
    bg('#eeece2');box(13,14,474,176,'#202527')
    text('NOTICE',250,107,156,411,white,'Inter')
    for(const [i,w]of [370,419,293,376,252].entries())box(250-w/2,230+i*45,w,24,'#4d5558')
  }else if(title==='Lazeez hours'){
    bg('#fbf1d7');box(17,16,466,72,'#bf3934')
    text('HOURS',250,57,63,348,white,'Inter')
    for(const [i,s]of['MON','TUE','WED','THU','FRI','SAT','SUN'].entries()){
      text(s,104,137+i*47,31,126,black,'Inter')
      box(212,129+i*47,216,13,'#655f5a')
    }
  }else if(title==='Lazeez five'){
    bg('#b72035')
    oval(250,147,195,127,white);oval(250,147,169,115,'#a3162a')
    text('5',246,157,175,124,white,'Georgia')
    for(const s of [-1,1])text('★',250+125*s,151,59,53,white)
    box(0,319,500,209,'#f2ebdd')
    for(let j=0;j<4;j++)box(27,348+j*29,201,17,'#302928')
    for(let y=0;y<14;y++)for(let x=0;x<14;x++)if(rng()<.54)box(255+14*x,344+9*y,14,9,'#312a28')
  }else if(title==='Lazeez delivery'){
    bg('#f2ece5')
    for(const [i,col]of ['#d6292f','#0c864f','#e2681d'].entries()){
      const x=89+i*161
      oval(x,174,55,128,col)
      box(x-28,132,56,18,white);box(x-28,193,38,19,white)
      box(x-57,353,114,22,black);box(x-41,412,82,15,black)
    }
  }else if(title==='Lazeez drinks'){
    bg('#372e28')
    for(const x of [97,218]){
      box(x-24,53,48,302,'#211816');box(x-27,37,54,33,red)
      box(x-52,129,104,240,'#1e1310');box(x-51,175,102,127,red)
      line(x-46,263,x+43,212,white,15)
    }
    text('COLD',384,142,59,182,white)
    text('DRINKS',384,227,63,187,white)
    box(41,409,419,17,white);box(127,451,243,12,white)
  }else if(title==='We cater'||title==='Student Special'||title==='Lazeez Offers'||title==='Salads'){
    const green=title==='Student Special'||title==='Salads',live=green?'#a5be64':'#ab251e',accent=green?red:white
    bg(live)
    box(0,0,500,73,green?'#446b38':'#7d1919')
    text(title==='We cater'?'LAZEEZ':title==='Student Special'?'STUDENT':title==='Salads'?'LAZEEZ':'SHAWARMA',250,37,42,269,white,'Inter')
    text(({Salads:'Salads','We cater':'WE CATER','Lazeez Offers':'Specials','Student Special':'Special'})[title],250,103,79,411,accent,'Georgia')
    plate(185,270,108,title==='Salads'?2:0)
    if(green){
      box(351,213,68,119,'#046935');box(372,186,28,46,'#0e713d')
      box(358,233,54,61,'#248e3e');text('7UP',385,259,21,56,white)
    }else plate(344,306,82,1)
    text(green?'FRESHLY MADE':'LAZEEZ SHAWARMA',250,412,47,377,white)
    box(0,454,500,52,'#fff8df');lazy(250,476,158,37)
  }else if(title==='Lazeez Grill'){
    bg('#bd2727')
    box(0,66,500,351,'#e7e8d7');lazy(166,206,255,127)
    text('SHAWARMA',166,312,64,220,black,'Inter');badge(399,242,157)
    text('MEDITERRANEAN GRILL',250,458,37,329,white,'Inter')
  }else if(title==='Platters'||title==='Shawarma Wraps'||title==='On the Rocks'){
    bg('#eef2e4')
    const plat=title==='Platters'
    if(!plat&&title==='On the Rocks'){
      bg('#bb372c');menu([rocks,sides],17,69,325,396,white,'#f8cf7a')
      plate(410,207,117);plate(395,371,95,1)
    }else{
      menu(plat?[platters,sides]:[wraps,rocks],9,61,355,422)
      text(plat?'SALADS':'WRAPS',430,65,43,113,red)
      badge(423,168,71)
      plate(401,352,111,plat?2:1)
      box(0,474,500,29,red)
    }
  }else if(title.startsWith('Spud board')){
    const id=Number(title.at(-1))-1
    const types=[['Sandwiches','Beef doner','Chicken doner','Mixed doner','Falafel','Sausage'],['Plates','Beef rice plate','Chicken shawarma','Mixed plate','Kumpir','Potato platter'],['Poutine','Beef poutine','Chicken poutine','Mixed poutine','Fries','Onion rings']]
    bg('#efecde')
    text('i POTATO',132,51,51,196,'#bc2e1d','Georgia')
    menu([types[id]],19,118,246,360,black,'#8a4f17')
    plate(354,137,128,(id+1)%3);plate(376,336,151,id)
  }else if(title==='Spud wrap'){
    g.clearRect(-50,-50,600,600)
    for(let k=0;k<3;k++){
      box(0,144+k*136,500,125,['#bd9367','#d7b184','#ceb28c'][k])
      for(let j=0;j<1740;j++){
        const x=rng()*521-11,y=rng()*119+148+136*k
        line(x,y,x+rng()*19,y+Math.sin(x*.045),rng()<.5?'#401c0848':'#faebbb6b',rng()*3.7)
      }
    }
    for(let j=0;j<339;j++){
      const x=rng()*500,y=39+rng()*141
      for(let k=0;k<3;k++){
        line(x,157,x+4*(rng()-.5),y+.46*(157-y)*k,['#9b280c88','#f5a523b3','#ffe3a9'][k],1.31)
      }
    }
    for(let j=0;j<4;j++){
      const u=94+108*j
      text(['SANDWICHES','POUTINE','FRESH','BAKED'][j],u,208,78,88,'#78171c','Georgia')
      text(['WRAPS','PLATTERS','FRIES','POTATOES'][j],u,357,77,87,'#892124','Georgia')
    }
  }else if(title==='OPENING SPECIALS'||title==='Spud now open'){
    g.clearRect(-50,-50,600,600)
    g.save();g.translate(243,267);g.transform(1,-.582,.183,1,0,0)
    if(title==='OPENING SPECIALS'){
      text('OPENING',14,-63,123,315,white,'Georgia');text('SPECIALS',-13,55,121,352,white,'Georgia')
    }else text('NOW OPEN',0,0,139,435,white,'Georgia')
    g.restore()
  }else if(title.startsWith('Phở window ')){
    bg('#f0ecd9')
    const id=+title.at(-1)
    for(let j=0;j<4;j++){
      const x=68+122*j
      const k=(id*4+j)%6
      plate(x,207,178,k%3)
      box(x-50,394,101,77,['#548c60','#4d93a3','#548c60'][id%3])
      text(['Phở Đặc Biệt','Bún Bò Huế','Bún Chả Hà Nội','Cơm Gà','Bún Thịt Nướng','Phở Gà'][k],x,431,42,88,white,'Georgia')
    }
  }else if(title==='Saigon film'||title==='Saigon chalkboard'){
    bg('#831724')
    if(title==='Saigon film'){
      circle(115,193,101,white);circle(115,193,96,'#9a2031')
      text('BANH MI SAIGON',114,89,40,141,white,'Georgia')
      text('Saigon',115,190,73,83,white,'"Brush Script",Georgia')
      text('SANDWICHES',115,267,22,69,white,'Georgia')
      text('Waterloo',115,345,43,139,white,'Georgia')
      g.save();g.translate(215,70);g.scale(1.12,1)
      for(let j=0;j<5;j++){
        g.save();g.translate(j%2?155:68,98*j);g.transform(1,.129,-.174,1,0,0)
        oval(0,14,61,44,'#bb5c17');oval(0,2,61,33,'#dc8032')
        for(let i=0;i<98;i++)oval(rng()*103-52,22-rng()*24,3+rng()*9,4+rng()*5,['#7b3513','#a8cb41','#79a22e','#ed7532','#ffecb8','#774224'][i%6])
        oval(0,-11,62,22,'#ffc468')
        for(let k=-2;k<=2;k++)line(18*k-6,-26,18*k+4,-5,'#f0a73f',3.6)
        g.restore()
      }
      g.restore()
    }else{
      text('BÁNH MÌ',250,65,48,414,white,'Georgia')
      text('SAIGON',250,102,41,436,gold,'Georgia')
      for(let j=0;j<4;j++)plate(249,174+j*89,41,j%3)
    }
  }else if(title==='Saigon menu'){
    bg('#5e131f')
    text('BÁNH MÌ SAIGON',249,56,56,408,white,'Georgia')
    menu([['Bánh mì','Thập cẩm','Gà nướng','Thịt nướng','Xíu mại','Chả lụa','Đậu hủ'],['Drinks','Cà phê sữa đá','Cà phê đen','Trà tắc','Trà đào','Trà sữa','Nước ngọt']],19,148,467,342,white,'#f7c059')
  }else if(title==='Rani menu'){
    bg('#181214');text('Rani Chettinad',139,64,56,237,gold,'Georgia')
    menu([['The Indian Kitchen','Hyderabadi biryani','Masala dosa','Paneer tikka','Kadai chicken','Chana masala','Chettinad curry']],19,139,246,333,white,'#e48027')
    plate(375,239,151,1);plate(337,381,97,3)
  }else if(title==='Seoul screen'){
    bg('#143840')
    for(let i=0;i<25;i++)box(rng()*500,-10,6+rng()*91,97+rng()*340,['#204153','#25464d','#75313a','#482831'][i%4])
    oval(227,468,213,108,'#1b2d40');circle(220,232,142,'#b36845');circle(226,191,145,'#1a191e')
    box(0,429,500,62,'#0e1220');text('서울    •    음악',233,461,41,303,'#fafafa','Inter')
  }else if(title==='Seoul painting'){
    bg('#e6d2a7')
    circle(374,125,69,'#bb4239')
    for(let j=0;j<4;j++)for(let k=0;k<503;k++){
      let y=177+73*j+Math.cos(k*.044+j)*39+Math.sin(k*.072+j)*24+rng()*12
      box(k,y,2.5,500,['#b7ab86','#938968','#5f6951','#222927'][j])
    }
    for(let i=0;i<49;i++){
      const x=rng()*500,h=128*rng()+41
      line(x,523,x+.017*h,492-h,'#151c20',1.3)
      for(let j=0;j<5;j++)oval(x,511-h+j*12,2+j*2,7,'#141b1c')
    }
  }else if(['Gamjatang','Bulgogi','Bibimbap','Kimbap','Korean pork','Tteokbokki'].includes(title)){
    const id=['Gamjatang','Bulgogi','Bibimbap','Kimbap','Korean pork','Tteokbokki'].indexOf(title)
    bg(id%2?'#eee6d9':'#decbb0')
    text(title.toUpperCase(),250,39,46,371,black,'Inter')
    for(let i=0;i<2;i++)plate(247,160+i*205,107,(id+i)%4)
    box(0,462,500,41,'#a73328');text('SEOUL SOUL',250,480,28,236,white,'Inter')
  }else if(title.startsWith('Williams board')){
    const id=Number(title.at(-1))-1
    const types=[['Sandwiches','Turkey club','Chicken Caesar','Grilled cheese','BLT','Egg and cheddar','Grilled chicken'],['Espresso','Americano','Café latte','Cappuccino','Mocha','Caramel macchiato','Chai latte'],['Breakfast','Belgian waffle','Omelette','Breakfast bagel','French toast','Eggs & bacon','Avocado toast'],['Fresh Salads','Chicken Caesar','Cranberry feta','Garden salad','Rice bowl','Soup of the day','Small soup & side']]
    bg('#342e2e');menu([types[id],types[(id+1)%4]],11,75,338,398,white,'#edd890')
    if(id!==1){
      plate(410,179,153,id);plate(399,366,98,2)
    }else{
      oval(409,294,73,137,'#7b4c32');oval(406,283,68,128,'#f7eedb')
      oval(406,278,61,113,'#b16a35')
      for(let i=1;i<6;i++)oval(406,264,47-i*6,87-i*9,i%2?'#faebc1':'#cf885c')
    }
    text('Williams',423,461,57,103,white,'"Bradley Hand"')
  }else if(title.startsWith('Cafe print')){
    bg('#e0d8c6')
    const id=Number(title.at(-1))
    for(let i=0;i<7;i++){
      const x=-36+i*83,y=116+123*rng()
      box(x,y,75,350,i%3?'#928e7f':'#615c57')
      for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(x+k*23+8,y+13+j*56,12,30,'#393533')
      box(x-5,y,86,12,'#393335')
      if(i===id)for(let j=0;j<18;j++)box(x+34+j,y-j*4,43-j*2,4,'#413833')
    }
    box(0,392,500,125,'#b3ad9f')
    for(let j=0;j<6;j++){
      const x=rng()*500
      line(x,401,x,163,'#372e29',6);circle(x,145,15,'#49443d')
    }
    for(let i=0;i<9000;i++)box(rng()*500,rng()*500,3,5,'#201d1a21')
    box(0,481,500,19,'#efe2cd')
  }else if(title==='Biryani'){
    bg('#382320');text('DUM BIRYANI',250,75,64,414,gold,'Georgia')
    plate(236,239,127,3);text('Rani Chettinad',250,421,42,387,white,'Georgia');text('THE INDIAN KITCHEN',250,465,19,302,gold,'Inter')
  }else if(title==='Korean dining'||title==='Seoul menu'){
    bg('#eaddc7');text('SEOUL SOUL',250,44,47,394,'#7e2d1c','Inter')
    if(title==='Seoul menu'){
      for(let j=0;j<6;j++){
        plate(111,106+64*j,31,j%3)
        text(['Bulgogi','Bibimbap','Gamjatang','Dolsot','Tteokbokki','Kimbap'][j],217,105+64*j,22,234,black,'Inter','left')
      }
    }else{
      plate(255,226,139,1);text('KOREAN CUISINE',250,391,68,432,black)
      text('한국 요리',250,452,38,161,red,'Inter')
    }
  }else{
    bg(hex(v.bg));text(title,250,244,193,442,hex(v.fg))
    if(sub)text(sub,250,421,55,349,hex(v.fg))
  }
}
