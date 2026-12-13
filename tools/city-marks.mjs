// Street-facing tenant lettering in the shared, precomputed atlas.
export function streetMark(g,t,w,{fitted,base,ink,rect,disk,ring,line}){
  const fit=(text,x,y,size,width,color,font='Inter')=>
    fitted(text,x*w,y,'bold '+size+'px "'+font+'"',width*w,color)
  if(t==='Tim Hortons'){
    g.save()
    g.translate(0,-1)
    g.shadowColor='#29130e66'
    g.shadowOffsetX=1
    g.shadowOffsetY=3
    g.shadowBlur=1.3
    fit(t,.5,55,91,.948,ink,'Brush Script MT')
    g.restore()
  }else if(t==='PETRO-CANADA'){
    g.save()
    g.translate(w*.5,40)
    g.scale(Math.min(1,w/90),1)
    const leaf=[[0,-35],[7,-23],[13,-25],[11,-6],[20,-16],[22,-11],[33,-12],
      [29,-2],[34,0],[17,14],[20,20],[1,18],[1,28],[0,28]]
    g.beginPath()
    for(const [x,y] of leaf)g.lineTo(x,y)
    for(const [x,y] of leaf.reverse())g.lineTo(-x,y)
    g.closePath()
    g.fillStyle='#d5292f'
    g.fill()
    g.restore()
    rect(0,68,w,32,'#d5292f')
    fit(t,.5,84,17,.91,'#fff','Barlow Condensed')
  }else if(t==='Convenience Store'){
    rect(0,0,w,100,base)
    fit('Convenience',.5,36,56,.91,ink,'Georgia')
    fit('STORE',.5,77,31,.484,ink)
  }else if(t==='Gong cha'){
    fit(t,.436,54,63,.704,ink,'Georgia')
    rect(w*.838,16,w*.094,69,'#ae1d28')
    fit('貢',.886,34,25,.083,'#f5eed9')
    fit('茶',.886,66,25,.083,'#f5eed9')
  }else if(t==='Premier Optical'){
    for(const x of [.077,.178])ring(w*x,50,26,'#ce2432',7)
    line(w*.108,41,w*.14,41,'#ce2432',7)
    fit('PREMIER OPTICAL',.611,53,61,.719,ink,'Barlow Condensed')
  }else if(t==='TSUJIRI'){
    fit('T S U J I R I',.5,39,51,.883,ink,'Barlow Condensed')
    fit('SINCE  1860',.5,77,17,.524,ink)
  }else if(t==='POPULAR PIZZA'){
    g.save()
    g.shadowColor='#1b090b';g.shadowOffsetY=4;g.shadowOffsetX=3;g.shadowBlur=2
    fit(t,.583,34,58,.778,ink,'Barlow Condensed')
    disk(w*.107,36,28,'#68a933')
    fit('popular',.108,32,20,.167,'#fff6e7','Arial Rounded MT Bold')
    fit('pizza',.117,47,16,.103,'#fff6e7','Arial Rounded MT Bold')
    g.restore()
    rect(w*.333,69,w*.498,26,'#6ba62a')
    fit('PIZZA   •   WINGS',.582,82,24,.469,'#fbffe9')
  }else if(t==='Poketopia'){
    fit(t,.5,49,68,.88,ink,'Arial Rounded MT Bold')
    fit('POKÉ BOWLS',.5,83,16,.418,'#415f55')
  }else if(t==='ICON DENTAL'){
    fit('ICON',.249,49,74,.351,ink)
    rect(w*.451,19,3,62,'#75bbb7')
    fit('DENTAL',.714,52,62,.443,'#a7d9d8')
  }else if(t==='KUROKI'){
    fit('黑木火锅',.209,53,51,.302,ink)
    fit('K U R O K I',.661,44,53,.49,ink,'Georgia')
    fit('S H A B U    S H A B U',.658,79,19,.42,ink)
  }else if(t==='CITY STYLE'){
    fit(t,.5,39,54,.834,ink,'Georgia')
    fit('SALON & BARBER SHOP',.5,77,23,.64,'#ebe4d3')
    for(const x of [.069,.789])rect(w*x,75,w*.144,2,ink)
  }else if(t==='O.Hime'){
    fit(t,.5,42,65,.716,ink,'Georgia')
    fit('D E S S E R T    &    D R I N K',.498,82,16,.724,ink)
  }else if(t==='KEN'){
    g.save()
    g.scale(w/100,1)
    disk(50,50,49,'#181921')
    ring(50,50,46,'#373b41',1)
    g.restore()
    fit('P H I L L I P',.5,16,7,.55,'#eae4df')
    fit('s u s h i',.5,31,9,.51,ink,'Georgia')
    fit('KEN',.5,48,25,.714,ink)
    fit('h o u s e',.5,68,9,.51,ink,'Georgia')
    fit('S Q U A R E',.5,84,7,.51,'#eae4df')
  }else if(t==='The UPS Store'){
    const cx=w*.159
    g.fillStyle='#3c2519'
    g.beginPath();g.moveTo(cx-35,16);g.lineTo(cx+35,16);g.lineTo(cx+35,53)
    g.quadraticCurveTo(cx+33,81,cx,93);g.quadraticCurveTo(cx-33,81,cx-35,53);g.closePath()
    g.strokeStyle='#f3b740';g.lineWidth=5;g.fill();g.stroke()
    fit('ups',.159,48,33,.23,'#ffbc3c')
    fit(t,.633,52,36,.662,ink)
  }else if(t==='MYUNG GA'){
    fit('명가',.152,48,64,.218,'#f0ac4c')
    fit(t,.606,37,57,.639,ink,'Barlow Condensed')
    fit('K O R E A N   R E S T A U R A N T',.609,79,19,.648,ink)
  }else if(t==='HOOLAND'){
    fit('好來冰室',.262,51,46,.414,'#f7dfaf')
    fit(t,.727,38,43,.457,'#f4d386','Barlow Condensed')
    fit('H O N G  K O N G    C A F E',.729,72,12,.45,'#f8f2dc')
  }else if(t==='Hooland Wall'||t==='Hooland Neon'||t==='Hooland Counter'){
    const counter=t==='Hooland Counter',neon=t==='Hooland Neon'
    const words=['香港','奶茶','好來冰室','檸檬茶','咖啡','茶餐廳','紅茶','菠蘿包','雲吞麵','好味','大排檔','西多士']
    const cols=['#9c3627','#617369','#eaad5c','#614337','#eddea8','#2f5d5d']
    const n=counter?10:4,rows=counter?3:5
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const k=(i*11+j*7+(neon?3:0))%words.length
      const u=(i+.5)/n,v=100*(j+.5)/rows
      const a=w/n-2,b=100/rows-2
      rect(w*u-a*.5,v-b*.5,a,b,cols[k%cols.length])
      fit(words[k],u,v,Math.round(b*.631),.864/n,[2,4].includes(k%6)?'#762517':'#ffe8b5')
    }
    if(!counter){
      const x=w*(neon?.562:.332),y=neon?51:32
      g.save()
      g.shadowBlur=10;g.shadowColor='#ff3f00'
      if(neon){
        disk(x,y,27,'#a73515')
        ring(x,y,25,'#ff4d16',4)
        ring(x,y,25,'#ffce45',1)
        fit('發',x/w,y,38,.26,'#ffec59')
      }else{
        rect(x-31,y-10,62,20,'#db6424')
        fit('香港',x/w,y,17,.31,'#fff1a1')
      }
      g.restore()
    }
  }else if(t==='HK Tram'||t==='HK Street'){
    // Painted streetscape behind the long green banquette.
    rect(0,0,w,100,'#83422f')
    for(let i=0;i<15;i++){
      const d=w/15,x=d*i,r=i%5
      rect(x,0,d-.75,78,['#253533','#c16b35','#144b4e','#c3ab61','#834332'][r])
      for(let j=0;j<6;j++)rect(x+1,3+j*11,d*.54,7,['#442c24','#827a50','#bba26e'][(i+j)%3])
      if(i%3===1){
        rect(x+d*.48,7+r,d*.5,38,'#932a1d')
        for(const [j,ch] of [...'茶餐廳'].entries())fit(ch,(i+.74)/15,14+r+j*11,9,.031,'#ffc975')
      }
    }
    rect(0,70,w,30,'#68574a')
    const x=t==='HK Tram'?w*.313:w*.623
    rect(x,32,35,64,'#286854')
    for(const y of [37,62])rect(x+2,y,31,16,'#243538')
    rect(x+1,54,33,7,'#e2dcb5')
    for(const s of [x+6,x+28])disk(s,88,3,'#ffc354')
    for(let i=0;i<7;i++)rect(i*w/7,0,2,100,'#331e1b')
    rect(0,38,w,2,'#331e1b')
  }else if(t==='HEYTEA'){
    fit('喜茶',.24,50,61,.298,ink)
    fit(t,.668,50,48,.475,ink)
  }else if(t==='TAHINI’S'){
    g.save()
    g.shadowColor='#100e19';g.shadowOffsetX=3;g.shadowOffsetY=4;g.shadowBlur=2
    fit(t,.417,53,85,.786,ink,'Barlow Condensed')
    g.restore()
    disk(w*.893,51,32,'#b20030')
    for(let i=0;i<7;i++)rect(w*.893-16+i*1.34,32+i*5,32-i*2.68,3,'#f6f1eb')
    line(w*.893,31,w*.893,18,ink,3)
    line(w*.893,69,w*.893,81,ink,3)
  }else return false
  return true
}
