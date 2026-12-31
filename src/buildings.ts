import {rigidContents} from './things/level-of-detail/occlusion.ts'
import {Display} from './things/storefront-kit/coverage.ts'
import * as storefront from './things/storefront-kit/index.ts'
import {transfer} from './things/door-handling/mounts.ts'
import {buildings} from './things/night-light-rendering/anchors.ts'
import {receiver} from './things/night-light-rendering/material.ts'
import {sampleSky} from './things/sky-and-atmosphere/shader.ts'
import {layoutLabel} from './things/campus-building-registry/presentation.ts'
import {graduateSteps} from './graduate-steps.ts'
import {isCage} from './bike-cage.ts'
import {surrounded} from './door-surround.ts'
import {craftsId} from './west-crafts-plan.ts'
import {craftsExterior} from './west-crafts.ts'
import {ecThree} from './ec-three-plan.ts'
import {ecThreeSkin} from './ec-three-skin.ts'
import {clinicPublic} from './eye-clinic-plan.ts'
import {clinicSkin} from './eye-clinic-skin.ts'
import {m3Place} from './m3-plan.ts'
import {mathThreeSkin} from './m3-skin.ts'
import {optometry} from './optometry-plan.ts'
import {optSkin} from './optometry-skin.ts'
import {wmrcPublic} from './city-wmrc-plan.ts'
import {wmrcSkin} from './city-wmrc-shell.ts'
import {galleryPublic,galleryDoor} from './city-gallery-plan.ts'
import {gallerySkin} from './city-gallery-shell.ts'
import {CameraMesh} from './camera-mesh.ts'
import {citySkin} from './city-skin.ts'
import {revPublic} from './city-rev-plan.ts'
import {revSkin} from './city-rev-shell.ts'
import {mkvCentre} from './city-mkv-plan.ts'
import {instituteSkin} from './perimeter-shell.ts'
import {mkvSkin} from './city-mkv-shell.ts'
import {CitySkyline} from './city-skyline.ts'
import {parkSkin} from './park-facilities.ts'
import {visitorId,visitorOpening} from './park-lake-plan.ts'
import {visitorLeaf} from './park-visitor.ts'
import {westSkin} from './west-campus.ts'
import {westPlace} from './west-plan.ts'
import {clubPlace,clubSkin} from './park-clubs.ts'
import {healthPlace} from './health-plan.ts'
import {environment} from './environment-plan.ts'
import {psychologySkin} from './psychology-skin.ts'
import {envSkin} from './environment-skin.ts'
import {languagesSkin} from './languages-skin.ts'
import {porterSkin} from './porter-skin.ts'
import {couttsSkin} from './coutts-skin.ts'
import {artsSkin,artsApron} from './arts-skin.ts'
import {healthSkin} from './health-skin.ts'
import {quantumSkin} from './quantum-skin.ts'
import {mathSkin} from './math-skin.ts'
import {isHall,hallEdges,hallRoof,hallBay,hallSide,brick as hallBrick,white as hallWhite} from './south-campus-hall.ts'
import {mathematics4} from './construction.ts'
import {districtPlant} from './district.ts'
import {davisSkin} from './davis-skin.ts'
import {dcPlace} from './davis-plan.ts'
import {unionSkin} from './union-skin.ts'
import {slcPublic} from './union-plan.ts'
import {iceFacade} from './icefield.ts'
import {fieldHouseFacade} from './field-house.ts'
import {terminal} from './rail-line.ts'
import {aperture} from './aperture.ts'
import {storyHeight} from './levels.ts'
import {engineeringMapped} from './eng-plan.ts'
import {sciencesSkin} from './eng-sciences-shell.ts'
import {scienceSkin} from './science-shell.ts'
import {scienceSection} from './science-plan.ts'
import {eastSection,museum,earthChem,physics} from './eng-east-plan.ts'
import {engineeringTwoSteps} from './eng-two-shell.ts'
import {engineeringSouthSkin} from './eng-south-shell.ts'
import {engineeringThreeSkin} from './eng-three-shell.ts'
import {cimSkin} from './eng-cim-shell.ts'
import {lobbyRise} from './eng-physics-canopy.ts'
import {physicsSkin} from './eng-physics-shell.ts'
import {museumSkin} from './eng-earth-shell.ts'
import {sixMapped} from './eng-six-plan.ts'
import {sixSkin} from './eng-six-shell.ts'
import {enterpriseShell,eastOfficeRoof} from './eng-enterprise-shell.ts'
import {artsLeaf,artsRed,artsWarehouse} from './eng-fine-arts.ts'
import {engineeringSkin} from './eng-shell.ts'
import {engEntry,engGround,fiveFace,fiveRoof} from './eng-court.ts'
import * as T from 'three'
import {engineeringFrame,engineeringRoof} from './engineering.ts'
import {universityFront,marketPosts} from './city-university-front.ts'
import {universityRoof} from './city-university-roof.ts'
import {streetReturn,streetReturnGlass} from './city-lester-front.ts'
import {cornerFacade,cornerRoof,isCornerWindow} from './vietnam.ts'
import {arcadeFacade,returnWindow,hakkaBay} from './arcade.ts'
import {onRow,cornerShop,covered,frontage,SWEET,HAKKA,plazaYaw,eastYaw} from './plaza.ts'
import {eastRoof} from './plaza-east-roof.ts'
import {lowerRoof} from './plaza-lower-roof.ts'
import {northRoof} from './plaza-roof.ts'
import {shopNotices,northFacade,northReturn} from './storefront.ts'
import {AUNTY,SHAW,ROOSTER} from './shops-east-plan.ts'
import {currentTenant} from './shops-plan.ts'
import {surveyedFront} from './shops-front.ts'
import {Batch, BRICK, CARPET, GLASS, LIGHT, OFFICE, PLASTER, ROOF, SLATS, STEEL, STONE, TILE, WOOD, buildNow, buildSlice, clearGroup, tint} from './mesh.ts'
import {clamp, local, midpoint, random, segments, type Pt,type Ring} from './geo.ts'
import {Plan,strips,exteriorRange,type Edge,type Layout,type Entrance} from './layout.ts'
import type {Block} from './data.ts'
import type {Signs,Graphics} from './graphics.ts'
import type {Walker} from './physics.ts'
import {footprint} from './layout.ts'
const tau=Math.PI*2,pi=Math.PI
const dark=0x20282c,white=0xece8db,aluminum=0xb7bfc0, glass=0x527181
const campusGlass=new Set(['STC','HLTH','PSE','E5','QNC','DC','EIT','M3','EV3','SLC','PAC','TC','E6','SJ2','LHI'])
const redBricks=[0xb95735,0xb56952,0x985444,0xb28164,0xb36845,0x915a42,0x9d6250,0x784936]
function style(b:Block) {
  const ref=b.ref||'',seed=random(b.id)
  const family=['detached','residential','semidetached_house','house','terrace','yes','garage','shed'].includes(b.kind)&&b.h<11&&!ref
  const crystal=campusGlass.has(ref)||b.cladding==='glass'
  const concrete=b.cladding==='concrete'||['MC','RCH','C2','E2','E3','B1','B2','PHY','PAS','AL','LIB','NH','ESC','ML'].includes(ref)
  const brick=!concrete&&!crystal&&b.cladding!=='metal'
  let wall=concrete?[0xb7ae9c,0xc2bbae,0xd3cbbb,0xafa697][b.id%4]:redBricks[Math.abs(b.id)%redBricks.length]
  if(b.cladding==='metal')wall=0xabaea9
  if(crystal)wall=0xc5caca
  if(ref==='TC'||ref==='M3')wall=0xd26945
  if(ref==='DC')wall=0xc8d4d1
  if(isHall(b))wall=hallBrick
  if(ref==='QNC')wall=0x485157
  if(b.kind==='apartments')wall=[0xaa6d58,0x9e9586,0xcfc5ad,0xafa49b,0x777879][b.id%5]
  if(b.shop)wall=0x9c795a
  if(typeof b.colour==='string'&&/^#[0-9a-f]{6}$/i.test(b.colour))wall=parseInt(b.colour.substring(1),16)
  const roof=[0x514b46,0x494a4a,0x403e3a,0x605a50][Math.floor(seed()*4)]
  if(ref==='GH')return {wall:0xe7ddce,kind:PLASTER,family,crystal,concrete,roof}
  return {wall,kind:brick||ref==='TC'||ref==='M3'?BRICK:STONE,family,crystal,concrete,roof}
}
export {storyHeight} from './levels.ts'
export const frontFinish=(b:Block)=>{
  const presets:Record<string,[number,number,string,string?,string?]>={
    'iPotato':[0xf4f0d9,0xb1800d,'deli','i POTATO'],
    'Rani Chettinad':[0x181d20,0xffecdf,'shop','Rani Chettinad','THE INDIAN KITCHEN'],
    'Seoul Soul':[0x16171b,0xf0edf0,'shop','S E O U L  S O U L','KOREAN RESTAURANT'],
    'Lazeez Shawarma':[0xc7281e,0xfff8ed,'grill','Lazeez','MEDITERRANEAN GRILL'],
    'Williams Fresh Cafe':[0x792a2a,0xffeecd,'coffee','Williams','FRESH CAFE'],
    'Phở Anh Vũ':[0xf9f1df,0xb78728,'coffee'],
    'Subway':[0x16854c,0xffe655,'shop','SUBWAY'],
    "Harvey's":[0x1c4676,0xff9a31,'grill'],
    'Campus Pizza':[0xffd820,0xe73725,'deli','CAMPUS PIZZA'],
    'Pharmasave':[0x254d9b,0xffffff,'shop','PHARMASAVE'],
    'Starbucks':[0x095d3c,0xffffff,'coffee'],
    'Sweet Dreams Teashop':[0xd3c1a1,0x241e1e,'coffee','Sweet Dreams','TEASHOP'],
    'The Alley':[0x24211e,0xeadfc9,'coffee','THE ALLEY'],
    'Gol\'s Lanzhou Noodle':[0xd32f1c,0xffdf8b,'deli'],
    'Fresh Burrito':[0x238456,0xffecb2,'grill'],
    'Chungchun':[0xf4c65a,0x291d12,'shop','CHUNGCHUN','RICE HOT DOG'],
    'Shinwa Asian Cuisine':[0x7a1919,0xf8eada,'deli','SHINWA','ASIAN CUISINE'],
    'Yunshang Rice Noodle':[0x15665d,0xffefd4,'deli'],
  }
  const bg=[0x1f292f,0xaf3121,0x1e5748,0x251e1d,0xe7bc6f,0xe9d2aa,0xf2ecdf,0xb3282a][Math.abs(b.id)%8]
  const name=b.shop||b.name||'Waterloo'
  const [back,fg,type,title,sub]=presets[name]||[bg,(b.id%8>=4&&b.id%8<=6)?0x272624:0xfff2d5,['shop','grill','coffee','deli'][b.id%4],name.replace('青蔬麻辣烫 ',''),'']
  return {back,fg,type,title:title||name,sub:sub||''}
}

function shop(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs) {
  const store=currentTenant(l.b)
  if(store)return surveyedFront(m,windows,l,e,signs,store)
  if(covered(l.b.id))return arcadeFacade(m,windows,l,e,signs)
  if(onRow(l.b.id))return northFacade(m,windows,l,e,signs)
  const {b}=l,w=e.length,door=e.door!,h=storyHeight(b),left=-w/2
  const {back,fg,type,title,sub}=frontFinish(b)
  m.box(0,4.13,.21,w,1.36,.5,0xab8565,SLATS)
  m.box(0,3.42,.53,w,.23,1.28,0x8a6d50,WOOD)
  m.box(0,3.54,.98,w,.21,.25,0x372c22)
  m.box(0,4.82,.27,w,.14,.69,0x382f29)
  m.box(0,4.134,.55,w-.2,1.08,.24,0x251f1b)
  signs.sign(m,title,0,4.134,.681,w-.34,1,0,back,fg,type,sub)
  m.quad([left,4.91,.83],[-left,4.91,.83],[-left,6.15,-3.7],[left,6.15,-3.7],0x574638,ROOF)
  m.box(0,4.9,.79,w,.105,.15,0x403b33)
  m.box(0,6.15,-3.76,w,.11,.35,0x746554)
  m.face(0,5.35,-3.71,w,1.6,0x655549,SLATS)
  for(const [a,c] of strips(e)){
    const u=left+(a+c)/2,d=c-a
    if(d<.02)continue
    m.box(u,.158,.02,d,.32,.31,0x5d5141,BRICK)
    m.box(u,3.03,.024,d,.09,.15,dark)
    m.box(u,3.31,.024,d,.14,.17,dark)
    const n=Math.max(1,Math.round(d/1.57))
    for(let i=0;i<=n;i++)m.box(left+a+i*d/n,1.77,.08,.067,3.26,.144,dark)
    windows.face(u,1.86,.045,d,2.97,0xb7c8c8)
    if(d>1.24){
      m.box(u,2.94,-.092,d,.29,.1,back)
      const tx=u+(a===0?-.21:.18)
      m.box(tx,1.08,.095,Math.min(1.28,d-.12),1,.02,0xf8eed1)
      signs.sign(m,title,tx,1.30,.112,Math.min(1.14,d-.2),.245,0,0xf9eed8,back,'deli')
      signs.sign(m,'OPEN  DAILY',tx,.87,.111,Math.min(1.04,d-.2),.21,0,back,fg)
    }
  }
  for(const x of [-w/2+.105,w/2-.105]){
    m.box(x,1.72,.72,.21,3.54,.28,0xc2a179,STONE)
    m.box(x,.44,.72,.282,.88,.37,0x544535,BRICK)
  }
  for(let j=1;j<=Math.floor(w/2);j++)m.post(-w/2+w/(Math.floor(w/2)+1)*j,3.281,.84,.043,.094,0xffe6aa,10,.094,LIGHT)
  const x=left+door.t
  m.box(x,3.16,.05,door.w,.57,.15,0x42372b)
  signs.sign(m,'OPEN',x,3.17,.135,.88,.338,0,0x311819,0xff7059)
  if(w>5.3) {
    m.post(-.216*w,5.56,-3.12,1.62,.243,0x94938f,14,.263,STEEL)
    m.post(-.216*w,7.14,-3.12,.16,.34,0x4d5554,14,.36,STEEL)
    m.post(-.216*w,7.27,-3.12,.16,.37,0xc1c1b9,14,.3,STEEL)
  }
  m.horizontal(0,.015,1.27,w,2.56,0xbdb9af,TILE)
  m.box(0,-.03,2.49,w,.19,.16,0xaca594,STONE)
}
function portal(m:Batch,signs:Signs,l:Layout,e:Edge,door:Entrance,panels:Panel[]){
  const b=l.b,x=-e.length/2+door.t,timber=b.id===visitorId
  const lower=b.id===AUNTY||b.id===SHAW||b.id===ROOSTER
  const h=door.height??(timber?visitorOpening.h:galleryPublic(b)?galleryDoor.h:revPublic(b)?2.331:lower?2.143:frontage(b.id)||currentTenant(b)?2.284:2.74),w=door.w
  const [dx,y,dz]=m.world(x,0,.0)
  const health=healthPlace(b.ref),trim=b.ref==='ECH'?artsRed:health?0xcacbcc:dark
  const flush=eastSection(b)===physics&&(w>3.15||door.x<0)
  // AL tracks start at the rail underside, 5 mm above the 26 mm sill.
  // Allow 37 mm at the head for the header lip (30.5 mm) and running clearance.
  const telescoping=b.ref==='AL'&&door.edge===4
  // Generic Physics leaves extend 13 mm below their origin.
  const lift=telescoping?.031:b.ref==='GH'?.044:flush?lobbyRise+.001+.013+.005:0
  panels.push({storefront:storefront.fits(l)&&e===l.edges[0]||b.id===39606058&&Math.abs(w-.944)<.001,telescoping,graduate:b.ref==='GH',center:[dx,dz],y:y+lift,yaw:door.yaw,width:w,open:0,height:h-lift-(telescoping?.037:0),single:w<1.5,timber,arts:b.ref==='ECH',
    sliding:wmrcPublic(b)||w>3.15, leftSwingWidth:clinicPublic(b)?.798:undefined,rightHinge:b.id===39606058,notice:shopNotices(l,e),
    light:health||m3Place(b)||optometry(b)||b.ref==='PI'||galleryPublic(b)||wmrcPublic(b)||revPublic(b)||b.ref==='AL'||b.ref==='LIB'||b.ref==='ML'||b.ref==='PAS'||environment(b)||!!eastSection(b)})
  // The modelled portal brings its own jambs and head.
  const fitted=storefront.fits(l)&&e===l.edges[0]||surrounded(b.ref,l.edges.indexOf(e))
  if(!fitted)for(const j of [-1,1]){
    m.box(x+j*(w/2+.052),h*.5,.014,.12,h,.24,trim)
    if(!timber)m.box(x+j*(w/2+.055),Math.min(1.32,h*.5),.15,.035,Math.min(2.46,h-.156),.025,aluminum)
  }
  if(fitted){/* Head comes with the portal. */}
  else if(clinicPublic(b))m.box(x,h+.051,0,w+.132,.102,.119,0x242c30,STEEL)
  else m.box(x,h+.057,.045,w+.32,.175,.38,health?trim:0x242c30)
  if(b.ref==='GH'){
    m.box(x,-.0065,.035,w+.12,.065,.4,0x858583,STEEL)
    return
  }
  if(b.ref==='AL'&&(door.edge===4||door.edge===18)){
    // Clear the finished tile by one millimetre.
    m.box(x,.026-.0325,.035,w+.12,.065,.4,0x858583,STEEL)
    return
  }
  // The south and west Physics doors meet level aprons. Keep the steel
  // one millimetre above the paving so the two surfaces do not flicker.
  m.box(x,flush?lobbyRise-.0315:.027,.035,w+.12,.065,.4,0x858583,STEEL)
  if(ecThree(b)||clinicPublic(b)||b.shop||b.ref==='ECH'||b.ref==='EC5'||m3Place(b)||optometry(b)||b.ref==='PI'||galleryPublic(b)||wmrcPublic(b)||revPublic(b)||b.id===mkvCentre||eastSection(b)||westPlace(b.id)||clubPlace(b.id)||b.ref==='FH'||b.ref==='CIF'||slcPublic(b.ref)||dcPlace(b.ref)||b.ref==='MC'||healthPlace(b.ref)||b.ref==='QNC'||b.ref==='AL'||b.ref==='RCH'||b.ref==='LIB'||b.ref==='ML'||b.ref==='PAS'||environment(b))return
  if(b.ref==='PSE'||b.ref==='E5')return engEntry(m,l,e,signs)
  const face=layoutLabel(b.ref)
  const text=b.ref?(face?.code??b.ref)+'   '+(face?.short??b.name??''):b.name||'University of Waterloo'
  const width=Math.min(5.9,Math.max(2.65,e.length-.32))
  m.box(x,h+.46,.105,width,.645,.28,0x1f2625)
  signs.sign(m,text,x,h+.46,.265,width-.08,.595,0,0x171e20,0xfffaf0,'uw')
  signs.sign(m,'EXIT',x,2.952,-.152,1.08,.32,pi,0x176e50,0xffffff)
  if(b.ref!=='LIB'){
    m.box(x,h+.931,1,width+.68,.17,2.18,0x556066,STEEL)
    for(const s of [-1,1])m.tube([x+s*width*.383,h+1.66,.1],[x+s*width*.38,h+.95,1.89],.032,.032,aluminum,6)
  }
}
function school(m:Batch,e:Edge,l:Layout,near:boolean){
  const {b}=l,k=style(b),ref=b.ref||'',w=e.length,h=storyHeight(b)
  const left=-w/2, tall=b.ref==='LIB'?8.5:b.h
  if(w<.3){m.face(0,tall*.5,0,w,tall,k.wall,k.kind);return}
  const floors=Math.max(1,(ref==='LIB'?2:b.levels)-1)
  const fh=(tall-h)/floors
  const ribbon=ref==='C2'||ref==='NH'||ref==='B2'||ref==='CPH'||ref==='E2'||ref==='E3'||ref==='ESC'
  if(['E5','PSE','E6'].includes(ref)&&tall>10){
    engineeringFrame(m,l,e,near,h)
    return
  }else if(k.crystal&&ref!=='TC'&&ref!=='M3'){
    const glassTint=ref==='DC'?0x559a9e:ref==='QNC'?0x2a444d:ref==='E5'?0x60869a:0x6c929a
    m.face(0,(tall+h)/2,0,w,tall-h,glassTint,GLASS,0,[0,0,w,(tall-h)*.91])
    const span=w/Math.max(1,Math.round(w/(near?1.56:5.4)))
    for(let a=left;a<w/2-.1;a+=span)m.box(a+.04,(tall+h)/2,.08,.085,tall-h,.16,ref==='DC'?0x258796:ref==='QNC'?dark:aluminum,0)
    for(let j=0;j<floors;j++){
      const y=h+j*fh
      m.box(0,y+.12,.13,w,fh*.12,.23,ref==='QNC'?0x2a3438:ref==='DC'?0x327e86:aluminum)
      if(near&&fh>2)m.box(0,y+fh*.765,.095,w,.057,.14,0x424c4b)
    }
    if(ref==='QNC'&&w>4){
      for(let col=0;col<Math.floor(w/4);col++)for(let j=0;j<floors;j++){
        const x=left+2.3+col*4,y=h+fh*(j+.47)
        const f=1.5
        for(let n=0;n<6;n++)m.tube([x+cos(n)*f,y+sin(n)*f,.28],[x+cos(n+1)*f,y+sin(n+1)*f,.28],.06,.06,0x30383b,5)
      }
    }
    if(ref==='DC'&&near&&w>5){
      for(const [q,col] of [0xd4b449,0x226270,0x974441].entries())m.tube([left,tall-.5+q*.31,.53],[w/2,tall-.5+q*.31,.53],.109,.109,col,8)
    }
  }else if(tall-h>.4){
    m.face(0,(tall+h)/2,-.01,w,tall-h,k.wall,k.kind,0,undefined,.84)
    for(let f=0;f<floors;f++){
      const y=h+f*fh
      const n=Math.max(1,Math.round(w/(ref==='TC'?4.4:3.02)))
      const span=w/n
      if(w>1.36&&fh>1.5){
        const winH=fh*(ribbon?.56:ref==='TC'?.29:.51)
        if(ribbon||n>7&&!near){
          m.face(0,y+fh*.48,.019,w-.25,winH,0x3d5662,GLASS)
          m.box(0,y+fh*.47-winH*.5,.105,w,.14,.36,0xb8b3a9,STONE)
          m.box(0,y+fh*.50+winH*.5,.153,w,.18,.38,0xc2beb2,STONE)
          for(let j=0;j<n;j++)m.box(left+(j+.24)*span,y+fh*.5,.12,.126,winH+.15,.24,0x5d6262)
        }else for(let j=0;j<n;j++){
          const x=left+(j+.5)*span,ww=span*(ref==='TC'?.64:.61),yy=y+fh*.52
          m.face(x,yy,.034,ww+.14,winH+.1,dark)
          m.face(x,yy,.052,ww,winH,0x557585,GLASS)
          if(near){
            m.box(x,yy-winH*.5-.05,.064,ww+.2,.107,.21,0xc6c1b9,STONE)
            m.box(x,yy,.073,.052,winH,.055,aluminum)
          }
        }
      }
    }
    if(ref==='TC'||ref==='M3'){
      if(w>10&&!e.door){
        const wide=Math.min(w*.52,21),at=left+w*.40
        m.box(at,tall*.52,.27,wide,tall*.75,.52,0x6491a1,GLASS)
        for(let i=0;i<=Math.floor(wide/1.48);i++)m.box(at-wide/2+i*1.48,tall*.485,.574,.112,tall*.849,.21,aluminum)
        for(let i=1;i<3;i++)m.box(at,tall*i/3,.552,wide,.16,.22,aluminum)
      }
    }
  }
  if(isHall(b))m.box(0,tall-.3,.03,w+.05,.74,.16,hallWhite,PLASTER)
  else m.box(0,tall-.056,.044,w+.052,.28,.38,k.crystal?0x909995:0xaaa594)
}
const cos=(i:number)=>Math.cos(i*pi/3),sin=(i:number)=>Math.sin(i*pi/3)
function academicGround(m:Batch,l:Layout,e:Edge,near:boolean,windows:Batch){
  const {b}=l,st=style(b),h=storyHeight(b)
  if(b.ref==='PSE'||b.ref==='E5')return engGround(m,windows,l,e,near,h)
  const lib=b.ref==='LIB',glazed=lib||st.crystal
  const col=lib?0xaaa392:st.wall
  for(const [from,to] of strips(e)) {
    const w=to-from,x=-e.length/2+(from+to)*.5
    if(w<.012)continue
    if(w<1.15||e.party){m.face(x,h*.5,0,w,h,col,st.kind);continue}
    const n=Math.max(1,Math.round(w/(glazed?4.53:4.2))),step=w/n
    m.face(x,h*.5,0,w,h,col,st.kind,0,undefined,.63)
    const wh=glazed?h*.74:h*.48
    for(let j=0;j<n;j++){
      const cx=x-w*.5+(j+.5)*step,ww=step*(glazed?.919:.6)
      m.face(cx,h*.48,.042,ww+.08,wh+.12,dark)
      m.face(cx,h*.48,.067,ww,wh,lib?0x455459:glass,GLASS)
      if(near){
        m.box(cx,h*.48-wh/2-.06,.096,ww+.132,.124,.256,0xada89b,STONE)
        for(let k=1;k<(glazed?3:2);k++)m.box(cx-ww/2+ww*k/(glazed?3:2),h*.48,.102,.054,wh,.086,aluminum)
        m.box(cx,h*.48+wh*.284,.097,ww,.051,.07,dark)
      }
      if(glazed)m.box(cx-step/2+.06,h*.5,.112,.16,h,.33,lib?0xccc5b0:0xc2c4bf,STONE)
    }
  }
  if(e.door)m.face(-e.length/2+e.door.t,(2.79+h)/2,.013,e.door.w,h-2.79,col,st.kind)
  if(!lib)m.box(0,h-.035,.065,e.length-(isHall(b)?.02:0),.218,.38,isHall(b)?hallWhite:st.concrete?0xc4bdb0:0x797a70,isHall(b)?PLASTER:STONE)
}

function houses(m:Batch,l:Layout,e:Edge,near:boolean){
  const {b}=l,s=style(b),h=b.h,base=b.lifted||0,w=e.length
  const fh=(h-base)/b.levels
  m.face(0,(h+base)/2,0,w,h-base,s.wall,s.kind,0,undefined,.63)
  if(w<1.7||b.lifted||['garage','shed'].includes(b.kind))return
  const n=Math.max(1,Math.round(w/3.38))
  for(let i=0;i<b.levels;i++){
    const y=base+fh*(i+.55)
    if(!near||n*b.levels>110||!s.family){
      m.face(0,y,.05,w-.34,fh*.57,0x506375,GLASS)
      m.box(0,y-fh*.295,.106,w,.157,.28,0xb4b1ab)
      if(near&&b.h>13&&i>0&&i%2===0)m.box(0,y-fh*.35,.35,w,.11,.84,0xb8b6ad)
    }else for(let j=0;j<n;j++){
      const door=j===0&&i===0&&!e.door
      const x=w*((j+.5)/n-.5)
      if(door){
        m.box(x,1.11,.08,1.15,2.22,.14,dark)
        m.face(x,1.49,.16,.78,.87,glass,GLASS)
        m.box(x,2.38,.34,1.6,.16,1.1,0xddd4c2)
      }else{
        m.box(x,y,.04,1.45,1.49,.079,0xe5e0d7)
        m.face(x,y,.087,1.27,1.3,glass,GLASS)
        m.box(x,y,.10,.052,1.32,.038,white)
        m.box(x,y-.14,.10,1.31,.054,.038,white)
      }
    }
  }
  m.box(0,h,.045,w+.025,.2,.35,s.roof)
}
function roof(m:Batch,l:Layout,near:boolean){
  const {b,origin:[x,z],yaw,size:[w,d]}=l,s=style(b)
  if(b.ref==='LIB')return
  const y=b.base+b.h
  if(b.ref==='E5')fiveRoof(m,l)
  else m.slab(isHall(b)?hallRoof(b.p):b.p,y,0x817f77,ROOF,b.holes)
  if(b.id===39606026)m.frame(345,0,-253,eastYaw,()=>eastRoof(m,near))
  if(b.id===39606010)m.frame(345,0,-253,eastYaw,()=>lowerRoof(m,near))
  if(b.id===39606058)m.frame(262,b.base,-255,plazaYaw,()=>northRoof(m,near))
  if(eastOfficeRoof(m,l,near))return
  if(b.ref==='EV2'||b.kind==='service')return
  if(['E5','PSE','E6'].includes(b.ref||''))return engineeringRoof(m,l)
  if(!b.lifted&&s.family&&w>2&&d>2&&w*d<625&&b.roof!=='flat'){
    m.frame(x,y,z,yaw,()=>{
      const W=w/2+.27,D=d/2+.28,H=Math.min(2.72,Math.min(d,w)*.33)
      const r=Math.max(.04,W-D*.84)
      m.quad([-W,0,D],[W,0,D],[r,H,0],[-r,H,0],s.roof,ROOF)
      m.quad([W,0,-D],[-W,0,-D],[-r,H,0],[r,H,0],s.roof,ROOF)
      m.tri([W,0,D],[W,0,-D],[r,H,0],s.roof,ROOF)
      m.tri([-W,0,-D],[-W,0,D],[-r,H,0],s.roof,ROOF)
      if(near)m.box(W*.57,H*.65,D*.35,.73,H+.87,.8,0x874c38,BRICK)
    })
  }else if(!s.family&&!b.lifted&&!b.shop&&near){
    const r=random(b.id*37)
    for(let j=0;j<clamp(w*d/262,1,8);j++){
      const [u,v]=local(x,z,yaw,(r()-.5)*w*.75,(r()-.5)*d*.75)
      if(!footprint(b,u,v))continue
      m.box(u,y+.84,v,3+r()*2.4,1.66,2.6,0xa7aaa6,SLATS,yaw)
      m.post(u,y+1.6,v,.42,.88,0x555c5c,10)
    }
  }
}
// AL north has only 1.20 m between the jamb and the lobby column.
// Stack two quarter-width panels behind each sidelight, clear of its
// 119 mm skirting. Both the static and moving frames start at rail bottom.
// A 24 mm overlap closes the sightline between the offset stiles.
export const northLeafWidth=(width:number)=>width/4+.012
export function northTrack(width:number,i:number,open:number):Pt{
  const half=northLeafWidth(width)/2,outer=i>=2
  const closed=outer?width/2-half:half,parked=width/2+half+.012
  return [(i%2?1:-1)*(closed+(parked-closed)*open),outer?-.136:-.170]
}
function northFrame(m:Batch,w:number,h:number){
  const frame=0xe4dfd4
  for(const side of [-1,1])m.box(side*(w-.056)/2,h/2,0,.056,h,.026,frame,STEEL)
  for(const [y,height] of [[.132,.264],[1.012,.143],[2.465,.101],[h-.037,.074]])
    m.box(0,y,0,w-.112,height,.026,frame,STEEL)
}
export type Panel={storefront?:boolean,telescoping?:boolean,graduate?:boolean,sliding?:boolean,arts?:boolean,center:Pt,y:number,yaw:number,width:number,open:number,height:number,single:boolean,light?:boolean,timber?:boolean,
  leftSwingWidth?:number,rightHinge?:boolean,notice?:(m:Batch,signs:Signs,scale?:number)=>void,parts?:T.Group[]}
export type Model={group:T.Group,panels:Panel[],near:boolean,bank?:T.Group,recess?:T.Mesh}
import {Envelope,exterior,type Drawn} from './things/audio-system/panes.ts'
// Draw the same indices twice in the usual transparent order. Each side
// keeps its own shader instead of changing one material twice per window.
function windowMesh(windows:Batch,glazing:Architecture['glazing']){
  const g=windows.geometry()
  g.addGroup(0,windows.indices.length,0)
  g.addGroup(0,windows.indices.length,1)
  const mesh=new T.Mesh(g,glazing)
  mesh.receiveShadow=true
  return mesh
}

export class Architecture {
  plan:Plan;gfx:Graphics
  skyline:CitySkyline
  group=new T.Group()
  live=new Map<Layout,Model>()
  private preparedModels=new Map<Layout,Model>()
  private staging?:{l:Layout,steps:Generator<void,Model>}
  glazing:[T.MeshPhongMaterial,T.MeshPhongMaterial]
  operate?:(l:Layout,item:Model,d:Panel,forced?:boolean)=>boolean
  telescope?:(d:Panel)=>boolean
  displayGlass=storefront.glass().material
  shopGlass=storefront.glass()
  coatShopGlass:ReturnType<typeof storefront.weather>
  // Each leaf has one flat pane. Only one side can face the camera.
  doorGlass=new T.MeshPhongMaterial({color:0x658b99,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
  constructor(plan:Plan,gfx:Graphics,mobile=false){
    this.plan=plan;this.gfx=gfx
    this.skyline=new CitySkyline(plan,gfx,this.group)
    const front=new T.MeshPhongMaterial({color:0x7395a1,transparent:true,opacity:.23,shininess:95,specular:0xc1d3d4,depthWrite:false})
    front.onBeforeCompile=s=>{
      s.uniforms.skyTex=gfx.air.reflectionMap
      s.uniforms.physicalSky=gfx.air.physicalSky
      s.uniforms.airFold=gfx.air.airFold
      s.uniforms.airBasis=gfx.air.airBasis
      s.uniforms.night=gfx.air.twilight
      s.uniforms.cloud=gfx.air.cloudiness
      s.uniforms.haze=gfx.air.lowSky
      s.vertexShader='attribute float surface; varying vec3 glassPoint; varying vec3 glassNormal; varying float glassKind; varying vec2 frameOrigin;\n'+s.vertexShader
        .replace('#include <project_vertex>', `
          glassKind=surface;glassPoint=(modelMatrix*vec4(transformed,1.)).xyz;
          glassNormal=mat3(modelMatrix)*normal;
          frameOrigin=vec2(dot(glassPoint.xz,normalize(vec2(glassNormal.z,-glassNormal.x)+.00001)),glassPoint.y)-uv;
          #include <project_vertex>`)
      s.fragmentShader=sampleSky+'varying vec3 glassPoint; varying vec3 glassNormal; varying float glassKind; varying vec2 frameOrigin; uniform float night,cloud; uniform vec3 haze; uniform sampler2D skyTex;\n'+s.fragmentShader
        .replace('#include <opaque_fragment>',`
          if(abs(glassKind-44.)<.1||abs(glassKind-64.)<.1||abs(glassKind-165.)<1.1){
            bool atrium=glassKind>60.;
            vec3 d=normalize(glassPoint-cameraPosition),n=normalize(glassNormal);
            vec3 dir=reflect(d,n);
            vec2 uv=vec2(atan(dir.z,dir.x)*.15915494+.5,asin(clamp(dir.y,-1.,1.))*.31831+.5);
            vec3 sky=physicalSky>.5?texture2D(skyTex,atmosphereUV(dir)).rgb:mix(texture2D(skyTex,uv).rgb,haze,max(night,cloud*.85));
            float fade=atrium?smoothstep(12.,${mobile?51:64}.,distance(glassPoint,cameraPosition)):smoothstep(6.,${mobile?25:34}.,distance(glassPoint,cameraPosition));
            float fr=pow(1.-abs(dot(d,n)),3.);
            vec3 reflection=mix(vec3(.071,.091,.099),sky*vec3(.446,.574,.635),smoothstep(-.22,.084,dir.y));
            outgoingLight=reflection*(.758+.29*fr)*(atrium?vec3(.84,1.116,1.031):vec3(1.));
            diffuseColor.a=gl_FrontFacing?mix(.264+.569*fr,.997,fade):.104;
            if(glassKind>160.&&gl_FrontFacing){
              float skyFraction=smoothstep(-.17,.19,dir.y);
              float light=fract(sin(dot(floor(frameOrigin*.77),vec2(163.429,93.541)))*31621.17);
              vec3 metallic=mix(vec3(.011,.014,.017),sky*vec3(.15,.26,.371),skyFraction);
              outgoingLight=metallic*(.842+.69*fr+.108*light);
              float tint=mix(.856,.33,night);
              if(glassKind>164.5){
                float key=light*.19+.83;
                float glazing=smoothstep(-.26,.2,dir.y);
                vec3 dark=mix(vec3(.005,.009,.013),sky*vec3(.062,.113,.189),glazing);
                outgoingLight=dark*(key+.8*fr);
                tint=mix(.933,.417,night);
              }
              if(glassKind>165.5){
                // A broad soffit shades the windows. From inside and near
                // the door keep a clear view of the customer area.
                float approach=smoothstep(2.,38.,distance(glassPoint,cameraPosition));
                float daylight=mix(.301,.84,approach);
                tint=mix(daylight,.216+.11*approach,night);
                outgoingLight=mix(outgoingLight,vec3(.006,.011,.012),.36);
              }
              diffuseColor.a=mix(tint+.067*fr,.984,fade);
            }
          }
          #ifdef NIGHT_LIGHTS
          if(all(greaterThanEqual(glassPoint.xz,nightArea.xy))&&all(lessThanEqual(glassPoint.xz,nightArea.zw))){
            if(gl_FrontFacing){
              vec4 light=nightLens(glassPoint,2,4.);
              float coverage=smoothstep(16.,42.,distance(glassPoint,cameraPosition));
              outgoingLight+=light.rgb*coverage;
              diffuseColor.a=max(diffuseColor.a,light.a*coverage*.64);
            }
          }else
          #endif
          if(gl_FrontFacing&&night>.001){
            float dist=distance(glassPoint,cameraPosition);
            vec3 window=floor(vec3(frameOrigin.x*.51,frameOrigin.y*.431,dot(glassPoint.xz,glassNormal.xz)*.192)+.217);
            float band=fract(sin(dot(window,vec3(126.74,74.5,94.13)))*4381.198);
            float mask=step(.422,band);
            vec3 fluorescent=mix(vec3(1.,.607,.272),vec3(.868,.854,.785),band);
            float u=night*mask*smoothstep(16.,42.,dist);
            outgoingLight=mix(outgoingLight,fluorescent*(.26+band*.263),u);
            diffuseColor.a=max(diffuseColor.a,u*.64);
          }
          #include <opaque_fragment>`)
    }
    const back=front.clone()
    back.side=T.BackSide
    back.onBeforeCompile=front.onBeforeCompile
    this.glazing=[back,front]
    gfx.finishes?.track(this.glazing,'pane')
    gfx.finishes?.track(this.displayGlass,'pane')
    gfx.finishes?.track(this.shopGlass.material,'pane')
    // Display cases use the same finish as the shopfront, with a dry film.
    storefront.weather(this.displayGlass)
    this.coatShopGlass=storefront.weather(this.shopGlass.material,gfx.air?.wetness)
    gfx.finishes?.track(this.doorGlass,'door')
    if(gfx.air)for(const side of this.glazing)receiver(gfx.air,side,'glazing')
  }
  private obstruction=new WeakMap<T.BufferGeometry,CameraMesh>();
  *cameraMeshes(l:Layout){
    const item=this.live.get(l)
    if(!item)return
    for(const panel of item.group.children){
      if(!(panel instanceof T.Mesh)||!panel.visible||!panel.geometry.index)continue
      if(panel.material!==this.gfx.walls&&panel.material!==this.glazing&&panel.material!==this.displayGlass&&panel.material!==this.shopGlass.material)continue
      const g=panel.geometry
      let lens=this.obstruction.get(g)
      if(!lens)this.obstruction.set(g,lens=new CameraMesh(g.getAttribute('position').array,g.index.array))
      yield lens
    }
  }
  viewCast(l:Layout,x:number,y:number,z:number,u:number,v:number,w:number){
    const item=this.live.get(l)
    if(!item)return 1
    let t=1
    for(const lens of this.cameraMeshes(l))t=lens.cast(x,y,z,u,v,w,t)
    for(const d of item.panels)if(d.storefront)t=storefront.leafCast(d,x,y,z,u,v,w,t)
    return t
  }
  make(l:Layout,near:boolean):Model{
    const job=near&&this.staging?.l===l?this.staging:undefined
    if(job)this.staging=undefined
    // Offline geometry surveys also call make with just the plan and
    // finishes. They do not own a live Architecture or a streaming queue.
    return buildNow(job?.steps??Architecture.prototype.model.call(this,l,near))
  }
  private *model(l:Layout,near:boolean):Generator<void,Model>{
    const group=new T.Group(),panels:Panel[]=[]
    if(terminal(l.b.id)||isCage(l.b))return {group,panels,near}
    const panes:Drawn[]=[]
    exterior.set(group,panes)
    const b=l.b,m=new Envelope(panes,false,true),windows=new Display(panes,true),st=style(b)
    windows.glazing=true
    const H=storyHeight(b)
    // Only the wall batch grows large. The mesh, panes and mounts own their
    // finished data before we release its temporary vertex columns.
    const finish=(glass?:T.Material|Architecture['glazing']):Model=>{
      group.add(m.mesh(this.gfx.walls))
      m.discardVertices()
      if(glass&&windows.indices.length){
        const panes=Array.isArray(glass)?windowMesh(windows,glass):windows.mesh(glass,false)
        rigidContents(panes)
        group.add(panes)
      }
      return {group,panels,near}
    }
    if(b.ref==='CSB'){
      districtPlant(m,l,near)
      return finish()
    }
    if(b.ref==='M4'){
      mathematics4(m,near)
      return finish()
    }
    if(eastSection(b)){
      const compose=eastSection(b)===museum?museumSkin:eastSection(b)===physics?physicsSkin:sciencesSkin
      if(scienceSection(b))scienceSkin(m,windows,l,this.plan,near,this.gfx.poster)
      else if(b.ref==='E3')engineeringThreeSkin(m,windows,l,this.plan,near)
      else if(b.ref==='CIM')cimSkin(m,windows,l,near)
      else if(b.ref==='E2')yield* engineeringTwoSteps(m,windows,l,this.plan,near)
      else if(b.ref==='CPH'||b.ref==='DWE')engineeringSouthSkin(m,windows,l,this.plan,near)
      else compose(m,windows,l,this.plan,near)
      for(const e of l.edges)if(e.door)m.frame(e.x,b.base+(e.door.rise||0),e.z,e.yaw,()=>portal(m,this.gfx.poster,l,e,e.door!,panels))
      for(const d of l.outlets||[]){
        if(d.label==='ROOF GARDEN')continue
        const e=l.edges[d.edge]
        m.frame(e.x,d.y,e.z,e.yaw,()=>portal(m,this.gfx.poster,l,e,d,panels))
      }
      return finish(this.glazing)
    }
    if(engineeringMapped(l)||sixMapped(l)||b.ref==='ECH'||b.ref==='EC5'){
      if(b.ref==='EC5')enterpriseShell(m,l,near)
      else if(b.ref==='ECH')artsWarehouse(m,l,near)
      else if(sixMapped(l))sixSkin(m,windows,l,this.plan,near)
      else engineeringSkin(m,windows,l,near)
      for(const e of l.edges)if(e.door)m.frame(e.x,b.base,e.z,e.yaw,()=>portal(m,this.gfx.poster,l,e,e.door!,panels))
      return finish(this.glazing)
    }
    if(ecThree(b)||clinicPublic(b)||m3Place(b)||optometry(b)||b.ref==='PI'||galleryPublic(b)||wmrcPublic(b)||revPublic(b)||b.id===mkvCentre&&b.visit||westPlace(b.id)||clubPlace(b.id)||b.ref==='FH'||b.ref==='CIF'||slcPublic(b.ref)||dcPlace(b.ref)||b.ref==='MC'||healthPlace(b.ref)||b.ref==='QNC'||b.ref==='AL'||b.ref==='RCH'||b.ref==='LIB'||b.ref==='ML'||b.ref==='PAS'||environment(b)){
      const compose=ecThree(b)?ecThreeSkin:clinicPublic(b)?clinicSkin:m3Place(b)?mathThreeSkin:optometry(b)?optSkin:b.ref==='PI'?instituteSkin:galleryPublic(b)?gallerySkin:wmrcPublic(b)?wmrcSkin:revPublic(b)?revSkin:b.id===mkvCentre?mkvSkin:environment(b)?envSkin:b.ref==='ML'?languagesSkin:b.ref==='PAS'?psychologySkin:b.ref==='LIB'?porterSkin:westPlace(b.id)?westSkin:b.ref==='RCH'?couttsSkin:b.ref==='AL'?artsSkin:clubPlace(b.id)?clubSkin:healthPlace(b.ref)?healthSkin:b.ref==='QNC'?quantumSkin:b.ref==='MC'?mathSkin:dcPlace(b.ref)?davisSkin:slcPublic(b.ref)?unionSkin:b.ref==='FH'?fieldHouseFacade:iceFacade
      compose(m,windows,l,this.gfx,near)
      if(near&&b.ref==='AL')artsApron(m,l,this.plan.terrain)
      for(const e of l.edges)if(e.door)m.frame(e.x,b.base+(e.door.rise||0),e.z,e.yaw,()=>portal(m,this.gfx.poster,l,e,e.door!,panels))
      for(const p of l.outlets||[]){
        const e=l.edges[p.edge]
        m.frame(e.x,p.y,e.z,e.yaw,()=>portal(m,this.gfx.poster,l,e,p,panels))
      }
      return finish(this.glazing)
    }
    if(b.id===craftsId){
      windows.edge=l.doors[0]?.edge??-1
      craftsExterior(m,windows,l,this.gfx,near)
      for(const e of l.edges)if(e.door)m.frame(e.x,b.base,e.z,e.yaw,()=>portal(m,this.gfx.poster,l,e,e.door!,panels))
      return finish(this.displayGlass)
    }
    if(parkSkin(m,windows,l,this.gfx,near)){
      return finish(this.glazing)
    }
    if(b.city){
      citySkin(m,l,this.plan,this.gfx,near)
      transfer(m,group)
      return finish()
    }

    const hall=isHall(b)
    for(const e of hall?hallEdges(l):l.edges){
      const low='low' in e&&e.low
      const w=e.length,wallIndex=m.indices.length,glassIndex=windows.indices.length
      m.frame(e.x,b.base,e.z,e.yaw,()=>{
        if(b.ref==='E5'&&fiveFace(m,l,e,near))return
        if(e.common&&l.adjoins){
          const roof=l.adjoins.b.h+l.adjoins.b.base-b.base
          if(b.h>roof)m.face(0,(b.h+roof)/2,0,w,b.h-roof,0x57616a,SLATS)
          for(const [u,v] of strips(e)){
            const mid=(u+v-w)*.5
            m.face(mid,-2.7,0,v-u,5.43,0x576472,SLATS)
            m.face(mid,b.h*.5,0,v-u,b.h,0x34383d,SLATS)
          }
          return
        }
        if(!b.lifted){
          m.face(0,-4.6,-.007,w,9.2,0x858077,STONE,0,undefined,.48)
          if(b.ref==='E5'){
            m.face(0,-2.41,.003,w,4.62,0x537180,GLASS)
            const n=Math.max(1,Math.round(w/1.57))
            for(let j=0;j<=n;j++)m.box(-w/2+j*w/n,-2.345,.073,.095,4.691,.136,aluminum,STEEL)
            m.box(0,-.135,.076,w,.31,.186,aluminum,STEEL)
          }
        }
        if(b.kind==='service'&&b.name?.endsWith('Interlocking')){
          m.face(0,b.h/2,.006,w,b.h,0xaeb1ab,STEEL)
          m.box(0,b.h,.031,w+.116,.106,.225,0x919490,STEEL)
          m.box(0,.091,.014,w,.19,.162,0xa09f94,STONE)
          if(near)for(let i=-w*.5+.011;i<w/2;i+=.238)m.box(i,b.h*.5,.037,.023,b.h,.05,0xa8afaf,STEEL)
          if(w>4.6){
            m.box(-1.94,1.083,.074,.988,2.164,.113,0x858987,STEEL)
            m.box(2.073,1.496,.074,.817,.69,.114,0x565d5e,SLATS)
          }
          return
        }
        if(!near&&!(b.shop&&b.visit)&&b.ref!=='LIB'&&!['E5','PSE','E6'].includes(b.ref||'')){
          const base=b.lifted||0
          const top=low?H:b.h
          m.face(0,(top+base)/2,0,w,top-base,st.wall,w>2.25&&b.h>4?OFFICE:st.kind,0,[0,0,w,top-base],.6)
          return
        }
        if(!b.visit){
          houses(m,l,e,near)
          return
        }
        if(b.shop){
          // Retail glazing uses the same local shopfront coordinates as
          // the facade. Batch transforms are independent for each material.
          windows.edge=l.edges.indexOf(e)
          windows.frame(e.x,b.base,e.z,e.yaw,()=>{
            if(universityFront(m,windows,l,e,this.gfx.poster))return
            if(cornerShop(b.id)&&isCornerWindow(l,e))cornerFacade(m,windows,l,e,this.gfx.poster)
            else if(streetReturn(b.id,l.edges.indexOf(e)))streetReturnGlass(m,windows,l,e,this.gfx.poster)
            else if(b.id===HAKKA&&l.edges.indexOf(e)>=4&&l.edges.indexOf(e)<7)hakkaBay(m,windows,e)
            else if(b.id===SWEET&&e===l.edges[1])returnWindow(m,windows,e,l)
            else if(b.id===39606057&&e===l.edges.at(-1)||b.id===39606059&&e===l.edges[1])northReturn(m,windows,l,e,this.gfx.poster)
            else if(e.door)shop(m,windows,l,e,this.gfx.poster)
            else m.face(0,b.h/2,0,w,b.h,st.wall,BRICK,0,undefined,.71)
            if(e.door&&b.h>5.59&&!b.publicLevels)m.face(0,(b.h+4.82)/2,0,w,b.h-4.82,st.wall,OFFICE)
          })
        }else{
          if('blank' in e&&e.blank){
            m.face(0,b.h/2,0,w,b.h,st.wall,st.kind)
            m.box(0,b.h-.3,.03,w+.05,.74,.16,hallWhite,PLASTER)
          }else{
            academicGround(m,l,e,near,windows)
            if(!low)school(m,e,l,near)
          }
        }
        if(e.door){
          if(near||b.shop)portal(m,this.gfx.poster,l,e,e.door,panels)
          else m.face(-w/2+e.door.t,H/2,0,e.door.w,H,dark,GLASS)
        }
      })
      if(e.link){
        aperture(m,wallIndex,e.link)
        aperture(windows,glassIndex,e.link)
        const port=e.link
        if(near&&l.outlets?.includes(port))m.frame(e.x,port.y,e.z,e.yaw,()=>portal(m,this.gfx.poster,l,e,port,panels))
      }
    }
    if(b.ref==='GH')graduateSteps(m,near)
    if(cornerShop(b.id))cornerRoof(m,l,this.gfx.poster,near)
    else if(universityRoof(m,l,this.gfx.poster,near)){if(near)marketPosts(b.id,this.plan,m)}
    else roof(m,l,near)
    if(b.lifted)m.slab(b.p,b.base+b.lifted,0x64635e,STONE,b.holes,true)
    if(b.holes)for(const hole of b.holes)for(const [a,c,len,yaw] of segments(hole,true)){
      m.face((a[0]+c[0])/2,b.base+b.h/2,(a[1]+c[1])/2,len,b.h,st.wall,OFFICE,yaw+pi)
    }
    const model=finish(windows.indices.length&&storefront.fits(l)?this.shopGlass.material:b.shop?this.displayGlass:this.glazing)
    if(!hall)return model
    const open=new Batch(),shut=new Batch()
    hallBay(open,l,near);hallSide(shut,l,near)
    const recess=open.mesh(this.gfx.walls)
    group.add(recess,shut.mesh(this.gfx.walls))
    model.recess=recess
    return model
  }
  // The walls around a low roof cut through the plan of the floors above it.
  // Hide them while the player stands on one of those floors.
  upstairs(l?:Layout,level=1){
    for(const [at,item] of this.live)if(item.recess)item.recess.visible=at!==l||level<2
  }
  // Outside the streamed interior radius a transparent leaf reveals sky
  // through the unloaded lobby. Keep a single, inexpensive closed bank per
  // building and swap it atomically with the real doors and their glazing.
  private bank(item:Model){
    const m=new Batch(),group=new T.Group()
    for(const d of item.panels)m.frame(d.center[0],d.y,d.center[1],d.yaw,()=>{
      if(d.storefront){
        const leaf=storefront.leaf(this.gfx.walls,this.shopGlass.material,d.notice?()=>d.notice!(m,this.gfx.poster):undefined)
        leaf.rotation.y=d.yaw
        leaf.position.set(...m.world(0,0,.011))
        group.add(leaf)
        return
      }
      if(d.telescoping){
        for(let i=0;i<4;i++){
          const [x,z]=northTrack(d.width,i,0),w=northLeafWidth(d.width),h=d.height
          m.frame(x,0,z,0,()=>{
            northFrame(m,w,h)
            m.face(0,h/2,0,w-.06,h-.08,0x31424a,159)
          })
        }
        return
      }
      const n=d.single?1:2,h=d.height,edge=d.light?0xc5c2b8:d.timber?0x5b4034:0x313c40
      for(let i=0;i<n;i++){
        const w=d.leftSwingWidth?(i?d.width-d.leftSwingWidth:d.leftSwingWidth):d.width/n
        const x=(i?1:-1)*(d.width-w)/2
        if(d.arts){
          m.frame(x,0,0,0,()=>artsLeaf(m,w,i?-1:1))
          continue
        }
        m.face(x,h*.5,.006,w+.01,h+.008,d.timber?0x77563d:0x31424a,d.timber?7:159,0,[i,.1,i+1,h])
        for(const s of [-1,1])m.face(x+s*(w*.5-.031),h*.5,.021,.069,h,edge,STEEL)
        m.face(x,.11,.027,w,.207,edge,STEEL)
        m.face(x,h-.046,.027,w,.105,edge,STEEL)
        m.face(x,1.047,.027,w,d.light?.134:.06,edge,STEEL)
        m.face(x+(i||d.rightHinge?-1:1)*(w*.5-.132),1.092,.032,.042,.613,aluminum,STEEL)
        d.notice?.(m,this.gfx.poster)
      }
    })
    if(m.indices.length)group.add(m.mesh(this.gfx.walls,false))
    item.group.add(group)
    item.bank=group
    return group
  }
  doors(p:Walker,dt:number,furnished?:(l:Layout)=>boolean,override?:(l:Layout)=>boolean|undefined){
    for(const [l,item] of this.live){
      if(!item.panels.length)continue
      const bank=item.bank??this.bank(item)
      const near=furnished?.(l)||item.panels.some(d=>
        Math.abs(p.y-d.y)<3&&Math.hypot(p.x-d.center[0],p.z-d.center[1])<(furnished?7.5:18.4))
      if(!near&&!item.panels.some(d=>d.storefront&&d.open>0)){
        if(!bank.visible){
          bank.visible=true
          for(const d of item.panels)for(const part of d.parts??[])part.visible=false
        }
        continue
      }
      if(bank.visible){
        for(const d of item.panels)for(const part of d.parts??[])part.visible=true
        bank.visible=false
      }
      for(const d of item.panels)this.moveDoor(d,item,p,dt,override?.(l),l)
      // A departing shopper can finish the closing stroke in this frame.
      if(!near&&item.panels.every(d=>d.open===0)){
        bank.visible=true
        for(const d of item.panels)for(const part of d.parts??[])part.visible=false
      }
    }
  }
  // The light map can need the closed leaves before anyone has seen
  // this doorway. Keep them off the scene and out of door handling until
  // the normal detail switch. Reuse the same meshes and their identities.
  private prepared?:WeakMap<Panel,T.Group[]>
  closedLeaves(d:Panel){
    if(d.open!==0||d.parts)return
    const cache=this.prepared??=new WeakMap<Panel,T.Group[]>()
    let parts=cache.get(d)
    if(!parts){
      parts=this.makeLeaves(d)
      this.positionLeaves(d,parts,Infinity)
      cache.set(d,parts)
    }
    return parts
  }
  private makeLeaves(d:Panel){
    const parts:T.Group[]=[]
    for(let j=0;j<(d.telescoping?4:d.single?1:2);j++){
      const half=d.leftSwingWidth?(j?d.width-d.leftSwingWidth:d.leftSwingWidth):d.width/(d.single?1:2),m=new Batch(),leaf=new T.Group(),frame=d.light?0xe4dfd4:dark
      if(d.storefront){
        const fitted=storefront.leaf(this.gfx.walls,this.shopGlass.material,d.notice?m=>d.notice!(m,this.gfx.poster):undefined)
        fitted.rotation.y=d.yaw
        parts.push(fitted)
        continue
      }
      if(d.telescoping){
        const w=northLeafWidth(d.width),h=d.height
        northFrame(m,w,h)
        const glass=new T.Mesh(new T.PlaneGeometry(w-.06,h-.08),this.doorGlass)
        rigidContents(glass)
        glass.position.y=h/2
        leaf.add(m.mesh(this.gfx.walls),glass)
        leaf.rotation.y=d.yaw
        parts.push(leaf)
        continue
      }
      if(d.timber||d.arts){
        if(d.arts)artsLeaf(m,half,j===0?1:-1)
        else visitorLeaf(m,half,j===0?1:-1)
        leaf.add(m.mesh(this.gfx.walls))
        leaf.rotation.y=d.yaw
        parts.push(leaf)
        continue
      }
      if(d.graduate){
        m.box(0,.526,0,half-.03,1.032,.084,0x44332d,WOOD)
        for(const side of [-1,1]){
          m.box(0,.53,.045*side,half-.22,.76,.021,0x59443a,WOOD)
          m.box(0,2.44,.045*side,half-.03,.49,.021,0x44332d,WOOD)
        }
      }
      if(d.light){
        m.box(0,1.341,0,.087,2.69,.095,frame,STEEL)
        m.box(0,1.037,0,half,.143,.068,frame,STEEL)
        m.box(0,2.49,0,half,.101,.082,frame,STEEL)
        m.box(0,.144,0,half,.263,.069,frame,STEEL)
        m.post((j===0?1:-1)*.129,.916,-.071,.51,.022,aluminum,8,.023,STEEL)
      }
      for(let k of [-1,1]){
        m.box(k*(half/2-.026),1.345,0,.057,2.69,.075,frame)
        m.box(0,1.34+k*1.316,0,half,.074,.081,frame)
        m.box(0,1.03,k*.041,half,.062,.021,0xb2b9b5)
      }
      const dir=j===0&&!d.rightHinge?1:-1
      d.notice?.(m,this.gfx.poster,2.74/d.height)
      if(d.leftSwingWidth&&j===0)this.gfx.poster.sign(m,'Unit C',0,2.246,.062,.59,.191,0,0x394140,0xffffff)
      m.post((half/2-.125)*dir,.82,.071,.63,.023,aluminum,8,.023,STEEL)
      m.box(0,.136,0,half,.183,.062,d.light?frame:0x424949)
      const glass=new T.Mesh(new T.PlaneGeometry(half,2.62),this.doorGlass)
      rigidContents(glass)
      glass.position.y=1.34
      leaf.add(m.mesh(this.gfx.walls),glass);leaf.rotation.y=d.yaw;leaf.scale.y=d.height/2.74
      parts.push(leaf)
    }
    return parts
  }
  private moveDoor(d:Panel,item:Model,p:Walker,dt:number,forced?:boolean,layout?:Layout){
    const dist=Math.abs(d.y-p.y)<2.321?Math.hypot(p.x-d.center[0],p.z-d.center[1]):Infinity
    const fresh=!d.parts
    if(!d.parts){
      d.parts=this.prepared?.get(d)??this.makeLeaves(d)
      this.prepared?.delete(d)
      item.group.add(...d.parts)
    }
    if(d.telescoping&&forced===undefined&&this.telescope?.(d))return
    if(!d.telescoping&&layout&&this.operate?.(layout,item,d,forced))return
    const step=dt*3.9,old=d.open
    d.open=clamp(d.open+((forced??dist<3.65)?step:-step),0,1)
    if(!fresh&&old===0&&d.open===0)return
    this.positionLeaves(d,d.parts,dist)
  }
  private positionLeaves(d:Panel,parts:T.Group[],dist:number){
    if(d.telescoping){
      for(const [i,part] of parts.entries()){
        const [x,z]=local(...d.center,d.yaw,...northTrack(d.width,i,d.open))
        part.position.set(x,d.y,z)
      }
      return
    }
    if(d.single){
      const side=d.rightHinge?-1:1
      const swing=-d.open*1.531*side
      const [x,z]=local(...d.center,d.yaw,(Math.cos(swing)-1)*d.width*.5*side,-Math.sin(swing)*d.width*.5*side+.011)
      parts[0].rotation.y=d.yaw+swing;parts[0].position.set(x,d.y,z)
      return
    }
    for(let i=0;i<2;i++){
      if(!d.sliding||d.timber||d.arts||d.leftSwingWidth){
        // Unit C has a narrow secondary leaf. The wider panel responds
        // first, then the narrow panel clears the complete opening.
        const wide=d.leftSwingWidth&&!i?clamp((2.316-dist)/1.092,0,1):1
        const side=i?1:-1,swing=d.open*1.554*wide
        const width=d.leftSwingWidth?(i?d.width-d.leftSwingWidth:d.leftSwingWidth):d.width*.5
        const [x,z]=local(...d.center,d.yaw,side*(d.width-width*Math.cos(swing))*.5,.5*width*Math.sin(swing)+.012)
        parts[i].rotation.y=d.yaw+side*swing
        parts[i].position.set(x,d.y,z)
        continue
      }
      const [x,z]=local(...d.center,d.yaw,(i?1:-1)*(.25+d.open*.51)*d.width,.024)
      parts[i].position.set(x,d.y,z)
    }
  }
  detailAt?:(x:number,z:number)=>boolean
  update(x:number,z:number,force=false) {
    const candidates=Array.from(new Set((this.plan.sceneBlocks??this.plan.blocks).around(x,z,490)))
    const queue:[Layout,number,boolean][]=[]
    const ahead:[Layout,number][]=[]
    let prepare:Layout|undefined
    for(const l of candidates){
      const r=exteriorRange(l,x,z)
      const obj=this.live.get(l)
      if(r>440)continue
      const near=!!this.detailAt?.(...l.origin)||r<(obj?.near?137:114)
      if(!obj||near!==obj.near)queue.push([l,r,near])
      if(!near&&r<137){
        if(force&&l.b.ref)ahead.push([l,r])
        if(!force&&l.b.ref==='E2'&&eastSection(l.b)&&!this.preparedModels.has(l))prepare=l
      }
    }
    queue.sort((a,b)=>a[1]-b[1])
    const now=performance.now()
    for(const [l,r,near] of queue){
      const old=this.live.get(l)
      if(old)clearGroup(old.group)
      const ready=near&&this.preparedModels.get(l)
      if(ready)this.preparedModels.delete(l)
      const obj=ready||this.make(l,near)
      buildings.set(obj.group,l.b.id)
      this.live.set(l,obj);this.group.add(obj.group)
      if(!force&&r>30&&performance.now()-now>3)break
    }
    for(const [l,a] of this.live){
      if(exteriorRange(l,x,z)>485){
        clearGroup(a.group);this.live.delete(l)
      }
    }
    // Complex facades can take most of a frame to assemble. On arrival
    // prepare up to three in the existing 114–137 m transition band. They
    // stay off the scene and out of collision, audio and GPU passes until
    // the normal distance test selects them.
    const keep=force?new Set(ahead.sort((a,b)=>a[1]-b[1]).slice(0,3).map(([l])=>l)):undefined
    for(const [l,a] of this.preparedModels){
      if(keep?keep.has(l):exteriorRange(l,x,z)<137)continue
      clearGroup(a.group);this.preparedModels.delete(l)
    }
    if(keep)for(const l of keep)if(!this.preparedModels.has(l))this.preparedModels.set(l,this.make(l,true))
    // Assemble the long E2 window bands inside the same transition zone.
    // Moving away drops only unrendered batches. Approaching the near limit
    // or arriving directly finishes the remaining work synchronously in make.
    if(this.staging?.l!==prepare)this.staging=undefined
    if(prepare&&performance.now()-now<3){
      const job=this.staging??={l:prepare,steps:this.model(prepare,true)}
      const next=buildSlice(job.steps,now+3)
      if(next.done){
        this.preparedModels.set(prepare,next.value)
        this.staging=undefined
      }
    }
    this.skyline.update(x,z,this.live)
  }
}
