import {random} from '../src/geo.ts'

// Redraw the layout, map colours and labels visible along corridor 1820.
export function minePoster(g,title){
  const vintage=title==='The Cobalt camp'
  if(!['Ontario mining','Copper and nickel','The Cobalt camp','Mine silver','Cobalt Discovery Mine','Compressed air','Ore transportation'].includes(title))return false
  const rnd=random(1820+title.length)
  const ink='#202328',white='#faf9e9',yellow='#ecdc59',rose='#e7a0b4',mint='#acdcd4'
  const box=(x,y,w,d,c)=>{g.fillStyle=c;g.fillRect(x,y,w,d)}
  const label=(s,x,y,w,d,c=ink)=>{
    g.font='bold 42px "Barlow Condensed"'
    g.fillStyle=c;g.save();g.translate(x,y)
    g.scale(w/g.measureText(s).width,d/31)
    g.textBaseline='middle';g.fillText(s,0,0);g.restore()
  }
  const lines=(x,y,w,h,n)=>{
    for(let j=0;j<n;j++)box(x,y+j*h/n,w*(.45+.55*rnd()),1.8,ink)
  }
  const photo=(x,y,w,h,underground=false)=>{
    g.save();g.translate(x,y);g.scale(w/155,h/123)
    box(0,0,155,123,underground?'#493b2f':'#c3bca5')
    for(let i=0;i<220;i++)box(rnd()*148,rnd()*120,7,3,rnd()>.6?'#887e69':'#877866')
    box(34,65,98,56,'#433a32')
    for(const j of [14,31,65,98,114,129])box(j,14,5,109,j%2?'#695746':'#b5a68d')
    box(12,13,122,12,'#5d5346')
    box(51,87,53,21,'#a39783')
    for(const j of [56,93])box(j,107,8,9,'#272427')
    g.restore()
  }
  box(-15,-15,530,530,vintage?'#fcf7de':yellow)
  if(title==='Cobalt Discovery Mine'){
    box(-15,-15,530,530,'#fffef4')
    for(const [i,s] of ['COBALT','DISCOVERY','MINE'].entries()){
      const w=[242,363,148][i]
      box(34,32+i*74,w+24,76,'#182744');label(s,45,74+i*74,w,52,white)
    }
    label('SILVER MINING IN ONTARIO',41,291,312,19)
    lines(43,318,319,92,13)
    label('WATERLOO',312,454,133,16)
  }else if(title==='Mine silver'){
    label('Silver at Cobalt',22,37,327,34)
    lines(24,85,185,342,31);photo(234,198,235,251,true)
    box(234,62,235,131,white);box(352,82,3,91,'#536c99')
  }else if(title==='Compressed air'||title==='Ore transportation'){
    box(-14,-12,521,537,title==='Compressed air'?'#e6e0cd':mint)
    label(title==='Compressed air'?'Cobalt and compressed air':'Ore transportation',23,47,365,33)
    lines(27,92,426,147,14)
    photo(24,254,223,216,true);photo(255,254,223,216)
  }else if(title==='Ontario mining'){
    box(13,14,469,470,white)
    box(19,20,161,219,'#d6e6ed')
    label('ONTARIO',37,47,112,23)
    g.fillStyle='#aaab83'
    g.beginPath()
    for(const [x,y] of [[32,134],[88,67],[105,106],[153,127],[165,194],[141,217],[126,158],[108,177],[72,134]])g.lineTo(x,y)
    g.fill()
    box(20,246,164,229,mint)
    label('Ontario gold',26,262,129,16);photo(72,293,105,147,true);lines(27,292,39,142,19)
    label('Mining in Ontario',189,35,139,16);lines(189,53,134,103,16)
    box(187,163,144,158,mint);label('Ontario silver',194,185,124,17)
    lines(193,204,122,111,14)
    box(187,326,144,150,rose);lines(194,350,123,116,18)
    box(337,21,138,455,mint)
    label('Sudbury',344,48,105,24);label('Nickel',344,77,76,22)
    box(343,108,125,137,rose)
    for(const [s,c] of [[1,'#865c47'],[.94,'#d7c761'],[.745,'#a95a47'],[.682,'#9cb3bd'],[.489,'#7a5852'],[.423,'#db9a67']]){
      g.fillStyle=c;g.beginPath();g.ellipse(404,171,64*s,25*s,-.59,0,2*Math.PI);g.fill()
    }
    lines(343,266,120,80,13);label('Impact crater',343,379,123,17);lines(343,402,123,69,10)
  }else{
    for(const i of [0,1,2]){
      const x=16+157*i
      box(x,16,152,466,vintage?['#abe0c8','#faf6e0','#cfeacf'][i]:[rose,'#fcf7ce',mint][i])
      label(i===1?title:vintage?i?'Early railways':'Silver mines':i?'Ontario copper':'Nickel mines',x+4,38,139,19)
      const up=i!==1
      photo(x+5,up?61:217,141,155,i===0)
      lines(x+8,up?227:71,133,134,21)
      lines(x+8,385,129,87,14)
    }
  }
  return true
}
