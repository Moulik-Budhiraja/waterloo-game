// Original woodland vignette, lake cross section and the period labels
// of the museum's timeline. Canvas coordinates span 500 by 500 per tile.
import {random} from '../src/geo.ts'

const examples={
  Precambrian:'First life',Cambrian:'Trilobites',Ordovician:'Corals',Silurian:'Sea scorpions',
  Devonian:'Fishes',Carboniferous:'Coal forests',Permian:'Dimetrodon',Triassic:'First dinosaurs',
  Jurassic:'Sauropods',Cretaceous:'Flowering plants',Tertiary:'Age of mammals',Quaternary:'Mammoths'
}

export function timePoster(g,title){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const rng=random(1554)
  const fill=(a,b)=>{
    const c=g.createLinearGradient(0,0,0,500)
    c.addColorStop(0,a);c.addColorStop(1,b);box(-2,-2,504,504,c)
  }
  const stroke=(style,width,...p)=>{
    g.beginPath();g.moveTo(...p[0])
    for(const q of p.slice(1)){
      if(q.length===2)g.lineTo(...q)
      else if(q.length===4)g.quadraticCurveTo(...q)
      else g.bezierCurveTo(...q)
    }
    if(width){g.strokeStyle=style;g.lineWidth=width;g.stroke()}
    else{g.closePath();g.fillStyle=style;g.fill()}
  }
  const oval=(x,y,w,h,c,a=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,a,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  const text=(s,x,y,w,h,c,type='bold 64px Arial')=>{
    g.save();g.font=type;g.textAlign='center';g.textBaseline='middle'
    g.translate(x,y);g.scale(w/g.measureText(s).width,h/48)
    g.fillStyle=c;g.fillText(s,0,0);g.restore()
  }
  const beast=(x,y,f,c,d)=>{
    g.save();g.translate(x,y);g.scale(f,f)
    // Rounded American mastodon shoulder and drooping trunk. Long,
    // mostly straight tusks flare outside the cheek in three-quarter view.
    stroke(c,0,[8,20],[43,40],[38,113],[22,117],[19,110])
    stroke(c,0,[-19,34],[-6,47],[-10,121],[-25,121],[-30,108])
    stroke(c,0,[-33,-18],[-35,-67,22,-79,44,-34],[71,-26,54,49,34,61],[-27,74,-42,46,-33,-18])
    stroke(d,0,[32,27],[53,17],[57,111],[40,115],[38,89])
    stroke(d,0,[-16,35],[9,27],[10,120],[-13,123],[-12,111])
    oval(-28,-8,26,45,c,-.161)
    oval(-14,-6,13,29,d,.146)
    stroke(c,0,[-52,-7],[-34,-5],[-46,44,-47,86,-44,105],[-32,96,-30,115,-48,116],[-62,107,-59,52,-52,-7])
    stroke('#ceb993',4,[-51,12],[-62,26,-83,20,-88,-6])
    stroke('#ead7b7',5,[-32,17],[-58,34,-74,16,-75,0])
    oval(-43,-4,2.9,3.3,'#140f0b')
    oval(-44,-4,1,1,'#fcf3df')
    g.restore()
  }
  if(Object.hasOwn(examples,title)){
    const gold='#d7b780'
    fill('#281714','#100b0e')
    box(0,0,500,3,gold);box(0,496,500,4,gold);box(0,0,14,500,gold);box(486,0,14,500,gold)
    const dy=342/title.length
    for(let i=0;i<title.length;i++)text(title[i].toUpperCase(),250,9+(i+.5)*dy,
      title[i]==='i'?45:143,dy*.688,gold)
    text(examples[title],250,372,357,14,gold)
    g.save();g.translate(250,432);g.scale(4.93,1)
    if(/Quaternary|Tertiary/.test(title))beast(-3,-12,.353,gold,'#bea675')
    else if(['Carboniferous','Precambrian','Cretaceous'].includes(title)){
      for(let j=0;j<18;j++){
        const a=2*Math.PI*j/18
        oval(Math.cos(a)*15,Math.sin(a)*15,15,3,gold,a)
      }
      oval(0,0,7,7,'#6b4621')
    }else{
      for(let j=0;j<10;j++){
        const b=.31*j
        stroke(gold,2,[27-5*j,0],[27-6*j,-27*Math.sin(b)],[25-6*j,-22*Math.sin(b)])
        stroke(gold,2,[27-5*j,0],[27-6*j,24*Math.sin(b)],[25-6*j,21*Math.sin(b)])
      }
      stroke(gold,3,[-40,4],[-26,-4,-7,1,22,0])
      oval(27,0,8,8,gold);oval(28,-3,3,3,'#281714')
    }
    g.restore()
    return true
  }
  if(title==='Beneath the lake'){
    fill('#147bb7','#021043')
    for(let j=0;j<130;j++){
      const x=rng()*700-100,w=4+rng()*36
      stroke('#6bd6f217',0,[x,0],[x+w,0],[x+1.56*w+165,290+rng()*190])
    }
    for(let i=0;i<480;i++)oval(rng()*500,rng()**3*133,rng()*57,rng()*2,'#bde7f542')
    for(let i=0;i<32;i++){
      const x=rng()*500,y=158+rng()*255,k=3+rng()*12
      oval(x,y,k,k*.311,'#001f49bb')
      stroke('#001f49bb',0,[x-k*.63,y],[x-1.37*k,y-.43*k],[x-1.37*k,y+.43*k])
    }
    return true
  }
  if(title==='Mastodon discovery'){
    fill('#dee0dc','#faf7e9')
    box(0,0,500,53,'#302a27');text('Mastodon',250,26,292,26,'#faf9eb')
    text('DISCOVER THE ICE AGE',250,86,330,17,'#25282a')
    box(75,123,350,234,'#8d9f8c')
    beast(251,201,1.027,'#463a30','#382d26')
    text('Explore fossilization',250,394,351,22,'#262a25')
    for(let j=0;j<5;j++)box(61,428+j*9,321+64*rng(),3,'#555652')
    return true
  }
  if(title!=='Mastodon forest')return false
  fill('#92b7d0','#eae1d0')
  for(let i=0;i<234;i++)oval(rng()*500,rng()**2*130,12+rng()*51,1+rng()*12,'#f4f4f51a')
  const trees=['#445b59','#2e4841','#21342c']
  for(let i=0;i<3;i++)for(let j=0;j<80;j++){
    const x=rng()*500,y=184+i*33+38*rng()-x*.108
    const h=42+rng()*(46+42*i)*(Math.abs(253-x)/255+.375)
    const c=trees[i]
    stroke(c,1.74,[x,y],[x+1,y-h])
    for(let k=0;k<42;k++){
      const f=k/42,r=h*.106*(1-f)*(.64+.58*rng()),v=y-h*f
      stroke(c,1.87,[x-r,v+1],[x,v-h*.064],[x+r,v+4])
    }
  }
  stroke('#3c4431',0,[0,201],[143,266,368,141,500,131],[500,501],[0,501])
  for(let j=0;j<4200;j++){
    const x=rng()*500,y=268+rng()*301-.192*x
    oval(x,y,1+rng()*15,.5+rng()*8,['#1c2a21','#727b58','#595e3e','#676650','#26352e'][j%5],rng()-.5)
  }
  stroke('#708589',0,[0,235],[48,248,202,228,207,296],[214,352,126,364,180,388],[285,419,402,390,500,475],
    [500,504],[199,504],[0,439,71,354,123,328],[173,292,156,279,0,265])
  for(let j=0;j<1430;j++){
    const y=rng()*277+228,x=rng()*496
    oval(x,y,.5+18*rng(),.5+rng(),j%3===0?'#fbf7ed2c':'#080d1421',.027)
  }
  for(let j=0;j<200;j++){
    const x=275+rng()*220,y=180+167*rng()
    stroke(j%2===0?'#7f7b51b0':'#c5b99270',1,[x,y],[x+rng()*5,y-14*rng()])
  }
  oval(276,297,76,12,'#14231a9a')
  beast(259,153,1.193,'#392e28','#443730')
  for(let i=0;i<1400;i++){
    const a=rng()*pi2,r=Math.sqrt(rng()),x=274+46*Math.sin(a)*r,y=154+66*Math.cos(a)*r
    stroke(i%3===0?'#180b072b':'#d3b89a1e',1,[x,y],[x+1,y+5+rng()*13])
  }
  for(let i=0;i<17600;i++)oval(500*rng(),500*rng(),rng()*2,rng()*2,i%2?'#07150e26':'#f6f7cb17')
  return true
}
const pi2=Math.PI*2
