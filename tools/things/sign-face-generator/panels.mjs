// All dimensions are mm. Helpers take horizontal centres and distances above
// the bottom of the assembly. The stored artwork uses the mount as origin.
import {profile,validateProfile,checkInk} from './profile.mjs'
import {elevation,index,pattern,palette} from './patterns.mjs'

const local=(url,date,page,sha256,observed='undated')=>({url,date,page,sha256,observed,accessed:'2026-12-19'})
const waterloo=page=>local('https://www.waterloo.ca/media/ohlgzmwi/600-signage.pdf','2023-05',page,
  '4096d948a63be1fd83926a2bbfd8ba01015f4636a960056a2eccd59c90385fcb')
const streets=local('https://www.kitchener.ca/media/33rljp1s/dsd_transport_complete_streets_guidelines_kitchener.pdf',
  '2019-10-28',26,'737bb6d19af0c3fa2e4dec1725bb450dbfecd3521541724bbae2cc432816bd1b')
const market=local('https://commons.wikimedia.org/wiki/File:King_St_and_Cedar_St_(16903840194).jpg',
  '2015-05-11',1,'349238fd9e61487d64413dc34e5dd4a872bc54520f97d1dec8a53cedae5e2453','2015-05-11')
const trail=local('https://www.kitchener.ca/media/425m1mah/ins_parks_parksstrategicplan-september2010.pdf',
  '2010-09',46,'3338eabe53dd4a9ba7395a453b3a544c700aa848fa493927c308e30085f49f98')
const route=local('https://www.kitchener.ca/news/posts/kitcheners-newest-active-transportation-route-connects-neighbourhoods/',
  '2026-06-07',1,'92a1af5aef7ed9149a0d2d26512bf86b81d56e7e3351c6d0c047b33dcd3889ee')
const uw=local('https://uwaterloo.ca/wayfinding/project-updates','2023-03',1,
  'c40f5c6c9fc723396e8f72da987526c7536a129658ca564484eb483bcf40332d')
const heading='inter',copy='inter-600',narrow='barlow-condensed'
const park='park-and-trail-signs',campus='campus-wayfinding-signs'
const check=(ok,why)=>{if(!ok)throw Error(why)}
const district='kitchener-district-and-heritage-street-signs'
function entry(id,family,width,height,source,owner,front,reverse=null,outline='rectangle'){
  const municipality=source===market||source===streets||source===trail||source===route||front.code==='PHR'?'kitchener':'waterloo'
  const authority=source===uw?'uw':municipality
  const dim=source.url.includes('waterloo.ca/media/')?'drawing':'inferred'
  return {version:1,id,revision:1,units:'mm',owner,municipality,authority,family,variant:id,source,
    mount:'rear-centre',fasteners:[],roadId:null,destinationId:null,ruleId:null,inventoryId:null,
    evidence:{mount:'chosen',fasteners:'chosen',thickness:'inferred',outline:dim,font:'chosen',colour:'chosen',
      text:front.qa?'owner':'observed',cap:'chosen',width:dim,height:dim,finish:'inferred',border:'inferred'},
    width,height,thickness:3,outline,finish:'sign-sheet',front,reverse}
}
function street(id,name,suffix,local=false){
  const side={name,suffix,language:'en',...(!local?{district:'market',districtName:'MARKET DISTRICT'}:{})}
  return entry(id,local?'edwin':'district',local?810:1000,local?200:335,local?streets:market,
    local?'street-name-signs':district,side,structuredClone(side),local?'rectangle':'crown')
}
export function ontario(code,size,language='en',value){
  const row=pattern(code,size,language),{book,revision,digest,source:path}=row
  const source={...local(index.sources.find(x=>x.book===book).url,revision,row.page,row.sourceDigest??digest),path}
  const [a,b=a]=size,art=elevation(row,size)
  const [l,y,r,t]=art.box,ratio=(r-l)/(t-y)
  const rotated=a===b&&art.outline.length>=8&&art.outline.slice(0,-1).every(s=>{
    const [x,y]=s.slice(-2).map(Math.abs)
    return Math.min(x,y)<1000&&Math.max(x,y)>3900
  })
  const flat=Math.min(a,b),long=Math.max(a,b)
  const theoretical=a*Math.SQRT2
  // The first tangent is on a 45-degree edge. Its L1 norm determines
  // the original point before rounding. The extrema of the Beziers set the cut.
  const tip=Math.max(...art.outline.map(s=>s.slice(-2).reduce((n,x)=>n+Math.abs(x),0)))
  const extreme=rotated?Math.max(...art.outline.slice(1).map((s,i)=>{
    if(s.length!==6)return 0
    return Math.max(...[0,1].map(k=>Math.abs(art.outline[i].at(k-2)+3*s[k]+3*s[k+2]+s[k+4])/8))
  })):5000
  const extent=rotated?theoretical*extreme/tip:null
  const crossbuck=code==='Ra-6TAC'?(a+b)/Math.SQRT2:null
  const width=extent??crossbuck??(ratio>=1?long:flat)
  const height=extent??crossbuck??(code==='Ra-2'?a*Math.sqrt(3)/2:ratio>=1?flat:long)
  const variant=code.toLowerCase().replace(/[()]/g,'-').replace(/-$/,'')
  const id=[variant,language,...size,value].filter(v=>v!==undefined).join('-')
  const owner=book===5?'regulatory-signs':book===6?'warning-signs':'construction-signs-and-flaggers'
  const side={code,size,language,...(value===undefined?{}:{value}),hand:row.hand,tab:row.tab}
  const e=entry(id,'ontario',width,height,source,owner,side,row.sides.length===2?{...side,paddle:'slow'}:null,
    rotated?'diamond':'pattern')
  return {...e,municipality:'ontario',authority:'ontario',variant,evidence:{...e.evidence,text:'drawing',
    width:'drawing',height:'drawing',outline:row.manual?'inferred':'drawing'},...(rotated?{theoretical,extreme}:{})}
}
const direction={name:'Iron Horse Trail',arrow:'left',qa:true}
const facts={length:'1 km',surface:'Asphalt',average:'3 m',minimum:'2 m',run:['1%','2%'],cross:['1%','2%'],amenities:'1 bench'}
export const panels=[
  street('edwin','EDWIN','ST',true),street('market-king','KING','ST.E'),street('market-cedar','CEDAR','ST.N'),
  ontario('Wb-1',[750,750]),...['TC-1','TC-1A','TC-1B'].map(code=>ontario(code,[900,900])),
  ...[40,50,60].map(speed=>ontario('Rb-1',[600,750],'en',speed)),
  ...['Rb-25L','Rb-25R'].map(code=>ontario(code,[600,900])),
  ontario('TC-22',[450,450]),ontario('Ra-1t',[300,600]),
  entry('waterloo-park','cw-602',450,290,waterloo(2),park,{name:'Waterloo Park',address:'TEST 1',qa:true},null,'park'),
  entry('park-stack','cw-602',450,753,waterloo(2),park,{name:'Waterloo Park',address:'TEST 1',facts,qa:true},null,'stack'),
  entry('rules','cw-602',140,610,waterloo(2),park,{closure:['11 p.m.','6 a.m.'],leash:true},null,'slotted'),
  entry('trail-stop','cw-602',250,250,waterloo(2),park,{name:'STOP'},null,'octagon'),
  entry('future-park','cw-601',600,600,waterloo(1),park,{name:'FUTURE',type:'COMMUNITY PARK',qa:true}),
  ...['city','developer'].map(owner=>entry('pond-'+owner,'cw-621',610,610,waterloo(4),'stormwater-pond-signs',
    {owner,number:'56',address:'312 Tealby Cres.',qa:true})),
  entry('park-entry','park',600,300,trail,park,{name:'Iron Horse Trail',address:'TEST 1',qa:true}),
  entry('iron-horse','historic',380,380,trail,park,{lines:['IRON','HORSE','TRAIL']},null,'circle'),
  entry('shared-path','historic',300,450,trail,park,{lines:['SHARED','PATHWAY']}),
  entry('route-one','route',450,600,route,'bicycle-route-signs',{...direction,number:'1',colour:'#175894',title:'Route 1'}),
  entry('destination','direction',600,240,trail,park,direction,{...direction,arrow:'right'}),
  ...['DC','PHR'].flatMap(code=>{
    const name=code==='DC'?['William G. Davis','Computer Research Centre']:['Pharmacy']
    return [entry('uw-'+code.toLowerCase(),'campus',900,360,uw,campus,{code,name}),
      entry('map-'+code.toLowerCase(),'campus-map',600,1800,uw,campus,{code,rows:[code],map:[1,1],qa:true})]
  })
]

function box(x,y,w,h,r=0){
  const a=x-w/2,b=x+w/2,t=y+h/2,u=y-h/2
  if(!r)return [[a,u],[b,u],[b,t],[a,t]]
  const k=.55228475*r
  return [[a+r,u],[b-r,u],[b-r+k,u,b,u+r-k,b,u+r],[b,t-r],[b,t-r+k,b-r+k,t,b-r,t],
    [a+r,t],[a+r-k,t,a,t-r+k,a,t-r],[a,u+r],[a,u+r-k,a+r-k,u,a+r,u]]
}
function crown(inset){
  const r=24-inset,top=260-inset,w=500-inset
  const points=box(0,130,w*2,top-inset,r)
  // Radius (225² + 75²) / 150 = 375. Intersect the inset with its shoulders.
  const rad=375-inset,angle=Math.acos((top+40)/rad)
  const arc=Array.from({length:33},(_,i)=>{
    const a=angle*(1-i/16)
    return [rad*Math.sin(a),rad*Math.cos(a)-40]
  })
  points.splice(5,0,...arc)
  return points
}
const shift=(path,dx,dy)=>path.map(s=>s.map((n,j)=>n+(j%2?dy:dx)))
const circle=(x,y,r)=>box(x,y,r*2,r*2,r).filter((_,i)=>i===0||i%2===0)
function arrow(x,y,dir){
  check(['left','right','up','down'].includes(dir),'missing-arrow')
  return [[-36,-7],[5,-7],[-9,-22],[0,-31],[33,0],[0,31],[-9,22],[5,7],[-36,7]].map(([a,b])=>
    [x+({left:-a,right:a,up:-b,down:b})[dir],y+({left:b,right:b,up:a,down:-a})[dir]])
}
function roadArt(e,side,api){
  const {code,size,language,value}=e.front
  const p=pattern(code,size,language),{plate,paint,write,report}=api
  check((p.sourceDigest??p.digest)===e.source.sha256&&p.sides.length===(e.reverse?2:1),'missing-side '+code)
  check(e.front.hand===p.hand&&e.front.tab===p.tab,'conflicting pattern '+code)
  if(side)check(e.reverse.code===code&&e.reverse.language===language&&e.reverse.paddle==='slow','invalid paddle')
  const art=elevation(p,size,side)
  const transform=path=>path.map(s=>s.map((v,j)=>(v/(2*(e.extreme??5000))+(j%2?.5:0))*(j%2?e.height:e.width)))
  const base=elevation(p,size),cut=transform(base.outline)
  const body=plate(cut,art.layers[0][0])
  const layers=art.layers.slice(1)
  if(code==='Rb-1'&&value!==undefined){
    check(Number.isInteger(value)&&value>=10&&value<=120,'invalid speed')
    layers.splice(-2)
    write(String(value),300,0,120,540,'black',value<100?heading:narrow)
  }
  for(const [i,[key,paths]] of layers.entries()){
    const rings=paths.map(transform)
    // The paddle's black diagonal corners extend to the edge of the
    // reverse. Keep its print inside the same cut as the front.
    if(code==='TC-22'&&side&&i===0&&key==='chartreuse'){
      const y=e.height/2,x=y-2
      paint(body,key,[[0,y+x],[x,y],[0,y-x],[-x,y]])
    }else paint(body,key,...rings)
  }
  Object.assign(report,{code,hand:p.hand,language,cut:size,side:p.sides[side],theoretical:e.theoretical??null,
    dimensions:[e.width,e.height],source:p.source,labels:art.labels})
}
function design(e,side){
  const specs=[],parts=[],report={},symbols=[]
  const {width:w,height:h}=e,msg=side?e.reverse:e.front
  const plate=(outline,colour,holes=[])=>{
    const part={outline,colour,holes,layers:[]}
    parts.push(part)
    return part
  }
  const paint=(part,key,...rings)=>part.layers.push({key,rings})
  const symbol=(part,key,id,ring)=>{symbols.push(id);paint(part,key,ring)}
  const write=(literal,cap,x,y,width,channel='white',font=copy,align='centre',height=cap*1.6)=>{
    check(typeof literal==='string'&&literal.trim()&&literal.length<=128,'missing-content '+e.id)
    specs.push({literal:literal.normalize('NFC'),cap,x,y,width,channel,font,align,height,language:msg.language??'en'})
  }
  const rect=(colour,r=6)=>plate(box(0,h/2,w,h,r),colour)
  if(e.family==='profile')profile(e,msg,side,{plate,paint,write,report,symbols})
  else if(e.family==='ontario')roadArt(e,side,{plate,paint,write,report})
  else if(e.family==='edwin'||e.family==='district'){
    const arch=e.family==='district'
    if(arch){
      check(['market','civic','city-centre','innovation'].includes(msg.district)&&
        msg.districtName===msg.district.toUpperCase().replaceAll('-',' ')+' DISTRICT','missing-observed-district')
      const p=plate(crown(0),'white')
      paint(p,'maroon',crown(10))
      const field=crown(20)
      field[0][1]=field[1][1]=65
      field[2]=[478,65,480,67,480,69];field[field.length-2]=[-480,69];field[field.length-1]=[-480,67,-478,65,-476,65]
      // Preserve the curved half of the inset above the name field.
      paint(p,'white',field)
      Object.assign(report,{shoulders:260,crown:75,band:[10,65],rim:10})
    }else rect('blue',2)
    const font=arch?heading:narrow,key=arch?'black':'white'
    write(msg.name,arch?105:90,0,arch?80:55,w-40,key,font)
    write(msg.suffix,arch?65:55,0,arch?80:55,w-40,key,font)
    if(arch){
      write(msg.districtName,30,0,22.5,930,'white')
      write('KITCHENER',16,0,251.5,180,'black',heading)
      write('DOWNTOWN',16,0,230.5,180,'black',heading)
    }
  }else if(e.family==='campus'){
    const p=rect('charcoal')
    paint(p,'gold',box(0,349,896,20,4))
    write(msg.code,100,0,190,860,'white',heading)
    check(msg.name.length>0&&msg.name.length<=2,'does-not-fit '+e.id)
    msg.name.forEach((t,i)=>write(t,40,0,[110,46][i],860))
    report.usable=860
  }else if(e.family==='campus-map'){
    const p=rect('charcoal')
    for(const y of [60.5,1739.5])paint(p,'gold',box(0,y,598,119,4))
    check(msg.map.every(v=>v>0&&Number.isFinite(v))&&msg.rows.length<=4,'invalid-map')
    const scale=Math.min(540/msg.map[0],800/msg.map[1]),[mw,mh]=msg.map.map(v=>v*scale)
    paint(p,'white',box(0,590,mw,mh))
    write(msg.code,68,0,556,mw-24,'charcoal',heading)
    report.viewport=[-270,190,540,800];report.map=[-mw/2,590-mh/2,mw,mh]
    msg.rows.forEach((t,i)=>{
      const y=1550-i*120
      if(i===0)symbol(p,'gold','up',arrow(-225,y,'up'))
      write(t,34,-170,y-14,440,'white',copy,'left')
    })
  }else if(e.outline==='park'||e.outline==='stack'){
    const top=h-290
    const p=plate(shift([[-225,0],[225,0],[225,249],[204,259,178,278,145,267],[113,288,90,273,59,277],
      [35,290],[8,280],[-14,290],[-43,270],[-77,282,-89,257,-114,268],[-141,278,-171,248,-196,260],[-225,245]],0,top),'park')
    paint(p,'white',box(0,top+104,396,2))
    write(msg.name,36,0,top+148,410,'white',heading)
    write(msg.address,17,0,top+58,410)
    if(msg.facts){
      const f=msg.facts,q=plate(box(0,225,270,450,7),'white')
      report.stack=[290,13,450]
      paint(q,'park',box(0,404,246,68,4))
      write(f.length,12,-105,412,204,'white',copy,'left')
      write(f.surface,12,-105,385,204,'white',copy,'left')
      const rows=['Width',f.average+' avg',f.minimum+' min','Running slope',f.run[0]+' avg   '+f.run[1]+' max',
        'Cross slope',f.cross[0]+' avg   '+f.cross[1]+' max',f.amenities]
      rows.forEach((t,i)=>write(t,12,-114,320-39*i,228,'park',copy,'left'))
    }
  }else if(e.outline==='slotted'){
    const slots=[16,305,594]
    const p=plate(box(0,305,140,610,8),'white',slots.map(y=>box(0,y,16,10,4)))
    report.slots=slots;report.clearance=5
    const lines=(rows,y,channel)=>rows.forEach((t,i)=>write(t,10,0,y-20*i,122,channel,copy))
    lines(['PARK','CLOSED','FROM',msg.closure[0],'to '+msg.closure[1]],555,'black')
    paint(p,'red',box(0,392,136,124,2))
    lines(['NO LITTERING','NO DUMPING','NO MOTORIZED','VEHICLES'],420,'white')
    paint(p,'green',circle(0,215,50),circle(0,215,45))
    symbol(p,'black','dog',[[-34,226],[-23,218],[13,218],[20,235],[30,231],[35,223],[25,221],[21,193],[15,193],[11,207],[-12,207],[-18,192],[-24,192],[-23,210]])
    lines(['KEEP YOUR DOG','ON A LEASH','AT ALL TIMES'],125,'black')
  }else if(e.outline==='octagon'){
    const oct=r=>Array.from({length:8},(_,j)=>[Math.cos((j+.5)*Math.PI/4)*r/.92387953,h/2+Math.sin((j+.5)*Math.PI/4)*r/.92387953])
    const p=plate(oct(125),'white')
    paint(p,'red',oct(118))
    write(msg.name,60,0,95,220,'white',narrow)
  }else if(e.family==='cw-601'){
    const p=rect('white')
    for(const y of [120,480])paint(p,'black',box(0,y,566,4))
    write(msg.name,46,0,334,560,'black',heading)
    write(msg.type,36,0,245,560,'black',heading)
    write('CLOSED UNTIL COMPLETION',18,0,53,560,'black')
  }else if(e.family==='cw-621'){
    const p=rect('white',18),city=msg.owner==='city'
    paint(p,city?'red':'black',box(0,305,590,590,14),box(0,305,572,572,10))
    write('FOR YOUR HEALTH AND SAFETY',24,0,518,552,'red',narrow)
    write('USE OF THIS POND IS PROHIBITED',20,0,478,550,'black',narrow)
    paint(p,'red',box(0,423,566,50))
    write('DANGEROUS WATER LEVELS',16,0,415,544,'white',narrow)
    write('NO TRESPASSING',42,0,280,548,'red',narrow)
    if(city)paint(p,'black',box(0,140,566,48))
    write('POND #'+msg.number,18,0,131,548,city?'white':'black',narrow)
    write(msg.address,20,0,64,540,'black',narrow)
  }else if(e.family==='park'){
    rect('park')
    write(msg.name,46,0,174,560,'white',heading)
    write(msg.address,20,0,62,560)
  }else if(e.family==='historic'){
    const round=e.outline==='circle'
    const p=round?plate(circle(0,190,190),'brown'):rect('white',18)
    if(round)paint(p,'white',box(0,268,90,2),box(0,108,90,2))
    else symbol(p,'green','up',arrow(0,300,'up'))
    msg.lines.forEach((t,i)=>write(t,round?24:14,0,(round?217:185)-i*(round?38.4:22.4),260,round?'white':'black',round?heading:copy))
  }else if(e.family==='route'||e.family==='direction'){
    const badge=e.family==='route'
    const p=rect(badge?'white':'route',10)
    if(badge){
      check(/^#[\da-f]{6}$/i.test(msg.colour??''),'missing-route-colour')
      paint(p,'route',circle(0,480,62.5))
      write(msg.number,65,0,447.5,116,'white',heading)
      write(msg.title,32,0,320,410,'black',heading)
    }
    symbol(p,badge?'route':'white',msg.arrow,arrow(-w/2+65,120,msg.arrow))
    write(msg.name,24,-w/2+120,108,w-140,badge?'black':'white',copy,'left')
  }else throw Error('unknown-pattern '+e.family)
  return {parts,specs,report,symbols}
}

const query=r=>[r.literal,r.font,r.language]
export function panelLayout(e,shape){
  const {width,height}=e
  const plans=[design(e,0),...(e.reverse?[design(e,1)]:[])]
  const colours={...palette}
  if(e.family==='profile'&&plans.some(p=>p.parts[0].layers.some(l=>l.key==='window'))){
    check(/^#[0-9a-f]{6}$/i.test(e.window?.colour)&&Number.isFinite(e.window?.intensity)&&
      e.window.intensity>=0&&e.window.intensity<=1,'invalid window')
    colours.window=[e.window.colour.slice(1),0,e.window.intensity]
  }
  if(e.family==='route')colours.route=[e.front.colour.slice(1),.08]
  const sides=plans.map(({parts,specs,report,symbols},i)=>{
    const curves=shape(specs.map(query))
    const runs=specs.map(({literal,x,y,align,width:available,cap,channel,font,language,height:limit},j)=>{
      const {bounds:[a,b,c,d],rings:paths,cap:units}=curves[j],scale=cap/units
      // Rb-1's Series D numerals are narrower than Inter at the same cap.
      const factor=e.front.code==='Rb-1'?.90:1
      const rings=factor===1?paths:paths.map(r=>r.map(s=>s.map((n,i)=>i%2?n:n*factor)))
      const w=(c-a)*scale*factor,l=align==='left'?x:x-w/2,baseline=y-height/2
      const bounds=[l,baseline+b*scale,l+w,baseline+d*scale]
      check(w<=available&&(d-b)*scale<=limit&&bounds[1]>-height/2&&bounds[3]<height/2,
        'does-not-fit '+e.id+' '+literal+' '+w+' > '+available)
      return {literal,font:font===copy?font:font+'-700',language,cap,units,scale,baseline,align,width:w,bounds,
        offset:l-a*scale*factor,factor,channel,rings}
    })
    if(e.family==='edwin'||e.family==='district'){
      const [a,b]=runs,arch=e.family==='district',gap=arch?35:20
      const length=a.width+b.width+gap
      check(length<=width-(arch?60:40),'does-not-fit '+e.id)
      for(const [run,x] of [[a,-length/2],[b,length/2-b.width]]){
        run.offset+=x-run.bounds[0];run.bounds[0]=x;run.bounds[2]=x+run.width
      }
      Object.assign(report,{gap,length})
    }
    if(e.family==='profile')checkInk(parts[0].outline,runs,height)
    for(const p of parts){
      const centre=r=>shift(r,0,-height/2)
      p.outline=centre(p.outline);p.holes=p.holes.map(centre)
      for(const layer of p.layers)layer.rings=layer.rings.map(centre)
    }
    const names=new Set([...parts.flatMap(p=>[p.colour,...p.layers.map(l=>l.key)]),...runs.map(r=>r.channel)])
    const regions=Array.from(names,key=>({key,colour:'#'+colours[key][0],film:colours[key][1],light:colours[key][2]??0}))
    return {side:i?'reverse':'front',right:i?-1:1,up:1,normal:i?-1:1,parts,regions,runs,symbols,
      report:{...report,ink:runs.map(r=>({literal:r.literal,bounds:r.bounds}))}}
  })
  return {width,height,field:height,border:e.family==='district'?10:0,sides,
    colours:Object.entries(colours).map(([key,[rgb,film,light]])=>({key,rgb,film,...(light?{light}:{})}))}
}
export function validatePanel(e){
  if(e.family==='profile')return validateProfile(e)
  const known=panels.find(p=>p.id===e.id)
  const source=known??(e.family==='ontario'&&ontario(e.front.code,e.front.size,e.front.language,e.front.value))
  check(source&&['width','height','family','outline','thickness','authority','municipality','owner'].every(k=>e[k]===source[k]),'invalid profile '+e.id)
  check(Object.entries(source.source).every(([k,v])=>v===e.source?.[k]),'missing-source '+e.id)
  check(Number.isFinite(e.width)&&Number.isFinite(e.height)&&e.width>0&&e.height>0,'invalid dimensions')
  check(e.front&&!!e.reverse===!!source.reverse,'missing-side '+e.id)
}
