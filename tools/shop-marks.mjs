import {dishBoards} from '../src/shops-menu.ts'

const snow='#fff5df',black='#211e1e',gold='#f7ce46',scarlet='#d32e2e'
const block='"Barlow Condensed"',round='"Arial Rounded MT Bold"',brush='"Brush Script MT"'

export function shopMark(g,t,w,{fitted,text,rect,ring,disk,line,ink,base}){
  const fit=(v,x,y,h,width,c=ink,font=block)=>fitted(v,w*x,y,'bold '+h+'px '+font,w*width,c)
  const path=(steps,col)=>{
    g.beginPath()
    for(const p of steps)g.lineTo(...p)
    g.fillStyle=col
    g.closePath();g.fill()
  }
  const raised=(x,y)=>{g.shadowOffsetX=x;g.shadowOffsetY=y;g.shadowBlur=2;g.shadowColor='#100c08'}
  if(t==='Slap Burgers'){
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
  }else return false
  return true
}

export function shopPrint(g,title,p){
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
    }else plate(x,y,r,k%3)
  }
  bg(paper)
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
