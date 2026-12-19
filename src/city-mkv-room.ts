import {BRICK,GLASS,LIGHT,PANEL,PLASTER,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {copier} from './office-print.ts'
export {copier}
import {pingPong} from './eng-ping.ts'
import {foosball} from './west-foosball.ts'
import {poolTable} from './west-pool.ts'
import {installCounter} from './fold.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {URL_BASE} from './graphics.ts'
import {dryer,washers} from './west-laundry.ts'
import {brick,cream,trim,iron,wood,pi,half,gold} from './west-shell.ts'
import {panelLights,cafeChair,cafeRow,commonRoom,softSeat,notice,vend,writingBoard,pendant} from './west-furnish.ts'
import {lockers} from './park-club-kit.ts'
import {book,cup} from './furniture.ts'
import type {Room} from './room.ts'

let shirt:ReturnType<GLTFLoader['loadAsync']>|undefined
function foldingTable(r:Room){
  if(typeof window==='undefined')return
  let disposed=false
  r.cleanup.push(()=>{disposed=true})
  shirt??=new GLTFLoader().loadAsync(URL_BASE+'shirt.glb')
  shirt.then(asset=>{
    if(disposed)return
    installCounter(r,asset.scene.clone())
  }).catch(error=>{shirt=undefined;console.warn('Shirt unavailable',error)})
}

const violet=0x655278,limestone=0xc8bbab,eucalyptus=0x558589

function eastLobby(r:Room){
  const {m}=r
  r.zone('MKV front desk',40.79,-.87,18.294,10.537)
  r.carpet(47.813,-.432,2.798,3.279,0x514e4b,-.11)
  // Long counter with coloured diagonal panels, a black transaction
  // frame and two round columns between the hall and the mail room.
  m.frame(40.714,0,.848,pi,()=>{
    m.box(0,.474,0,7.034,.948,.823,brick,BRICK)
    m.box(0,.999,0,7.128,.139,.959,0x746959,STONE)
    m.box(0,.093,.406,7.01,.165,.051,iron)
    const colors=[0x7c3458,0xdc436b,0xe77635,0xf1b636,0xafba32,0x5b9f45,0x237477,0x445189,0x623970]
    m.face(0,.642,.414,7.006,.489,colors[0])
    for(let i=0;i<colors.length;i++){
      const x=-3.492+i*.74
      m.quad([x,.392,.419],[x+.742,.392,.419],[x+1.052,.898,.419],[x+.31,.898,.419],colors[i])
    }
    for(const u of [-3.466,-1.736,0,1.736,3.466])m.box(u,2.238,.328,.085,2.379,.088,iron,STEEL)
    m.box(0,2.071,.327,6.998,.084,.089,iron)
    m.box(0,2.831,.293,7.031,.88,.281,iron)
    m.box(0,1.79,-.933,7.237,3.573,.142,0xdddbc9,PANEL)
    for(let i=0;i<4;i++)m.box(0,1.102+i*.267,-.692,6.863,.037,.426,wood,WOOD)
    for(let i=0;i<27;i++){
      const u=-3.406+i*.261
      m.box(u,1.511,-.692,.028,.882,.415,wood,WOOD)
      if(i%3===1)m.box(u+.13,i%2?1.156:1.423,-.643,.203,.071,.314,cream)
    }
    r.label('FRONT DESK',0,2.747,.447,2.44,.396,0,iron,cream)
  })
  r.block(40.714,1.138,7.113,1.641,0,3.24)
  for(const x of [38.663,41.879]){
    r.prop('display',x,.917,0,1.068)
    r.column(x-.934,.272,limestone,.227,true)
  }
  r.patron('counter',40.12,1.519,pi)
  r.m.box(40.719,3.106,-.253,8.347,.451,2.423,0xd6c6b1,PLASTER)
  for(let i=0;i<5;i++)m.post(37.477+i*1.57,2.857,-.732,.032,.128,0xffeed7,12,.128,LIGHT)
  notice(r,44.134,-5.371,3.615,0,'CAMPUS HOUSING')
  r.plant(48.241,-4.634,true,1.119)
  copier(r,38.573,-4.867)
  vend(r,34.606,-4.814,0)
  for(const x of [31.02,32.127])r.plant(x,-4.797,x>31.12)
  r.label('COMMUNITY CENTRE',31.865,2.367,-5.354,3.18,.409,0,iron,gold)
}

// Photos of the games room show birch frames, wood flooring, a violet
// return wall, and the wide openings to the study tables along the glazing.
function games(r:Room){
  const {m}=r
  r.zone('Games lounge',13.973,-.596,20.006,9.328)
  r.carpet(13.784,-.456,18.888,8.976,0xb78556,0,WOOD)
  m.box(13.589,1.69,-5.148,18.544,3.38,.196,violet,PLASTER)
  for(const x of [6.669,10.116,13.586,17.068,20.521]){
    const w=2.45
    m.frame(x,0,-5.047,0,()=>{
      m.box(0,1.759,.01,w,1.772,.119,wood,WOOD)
      m.face(0,1.736,.074,w-.142,1.593,0x38484c,GLASS)
      m.box(0,1.731,.079,.044,1.61,.082,iron,STEEL)
      m.box(0,1.026,.142,w+.144,.095,.309,0xbc946c,WOOD)
      m.box(0,2.512,.131,w+.078,.127,.213,cream)
    })
  }
  for(const x of [5.746,12.627,19.538]){
    r.column(x,3.476,0xbaaca2,.214,true)
    m.box(x,2.855,3.467,.744,.131,.704,cream)
  }
  for(const x of [8.776,15.178,21.41])pendant(m,x,-1.478,r.h,2.687,.284)
  poolTable(r,7.523,-1.768,half)
  poolTable(r,13.553,-1.768,half,true)
  pingPong(r,19.752,-1.768)
  foosball(r,28.553,3.331)
  for(const [x,z] of [[24.497,3.536],[32.184,3.494]])r.column(x,z,limestone,.218,true)
  cafeRow(r,9.326,5.773,0,3,cream,iron,true)
  cafeRow(r,15.937,5.842,0,3,cream,iron,true)
  cafeRow(r,22.16,4.988,0,2,cream,iron,true)
  for(const x of [13.636,20.34])r.plant(x,6.94,false,.834)
  r.zone('Window lounge',15.023,5.282,23.394,5.16)
  m.box(14.005,3.102,3.464,19.39,.477,.396,cream,PANEL)
  m.box(13.927,2.847,3.48,19.401,.047,.611,cream,STEEL)
  for(let i=0;i<12;i++)m.post(5.126+1.59*i,2.829,3.471,.02,.068,0xffedc0,12,.058,LIGHT)
  m.box(23.723,1.623,-3.315,.156,3.246,3.78,brick,BRICK)
  r.block(23.723,-3.315,.156,3.78,0,3.246)
  r.label('GAMES',23.823,2.162,-3.111,1.881,.428,half,violet,cream)
  lockers(r,27.307,-4.755,0,11,0x887e6b)
  for(const x of [33.987,35.084])softSeat(r,x,4.628,pi,eucalyptus)
}

function libraryWing(r:Room){
  r.zone('Study lounge',-23.776,2.314,17.147,7.739)
  const {m}=r
  for(const x of [-28.693,-23.573,-18.453]){
    cafeRow(r,x,3.826,0,3,0xc3a983,0x555158,true)
    pendant(m,x,3.829,r.h,2.725,.297)
  }
  for(const x of [-30.974,-26.222,-20.918,-16.113])r.column(x,5.387,limestone,.214,true)
  m.box(-22.385,1.624,-.576,14.042,3.249,.213,brick,BRICK)
  r.block(-22.385,-.576,14.042,.214,0,3.248)
  for(const [i,x] of [-28.091,-25.269,-22.443,-19.621,-16.826].entries()){
    const w=2.261
    m.box(x,1.768,-.411,w,1.956,.18,cream)
    m.face(x,1.779,-.315,w-.141,1.773,0x354446,GLASS)
    m.box(x,.861,-.291,w+.131,.077,.439,wood,WOOD)
    if(i%2===0){
      m.box(x,.892,-.205,w-.016,.049,.176,0x876141,WOOD)
      for(let j=0;j<6;j++)m.box(x-.446+j*.077,.995,-.195,.063,.277,.117,j%2?violet:0x629070)
    }
  }
  m.box(-22.58,3.106,-.103,14.426,.542,.831,cream)
  m.box(-15.39,1.672,-1.923,.202,3.358,2.625,brick,BRICK)
  r.block(-15.39,-1.923,.202,2.625,0,3.358)
  notice(r,-15.213,-1.899,2.125,half,'STUDY')
  for(const [x,z] of [[-4.887,3.128],[.476,3.446]])commonRoom(r,x,z,pi,0x526f77)
  r.zone('Common room',-2.524,2.359,11.665,6.408)
  r.carpet(-11.53,-1.716,2.988,1.887,0x54534d)
  notice(r,-6.306,-2.61,3.024,0,'RESIDENCE LIFE')
  writingBoard(r,.051,-2.536,3.286,0)
  r.plant(3.061,-2.004)
  for(const x of [-36.371,-34.593])softSeat(r,x,3.71,pi,0x706174)
  r.zone('West lobby',-41.01,2.553,13.854,4.167)
}

function westLobby(r:Room){
  const {m}=r
  r.zone('Community laundry',-47.924,9.758,14.706,9.314)
  r.carpet(-47.595,9.806,13.516,7.824,0xc6c0b1,0,TILE)
  r.carpet(-53.084,2.046,3.298,2.982,0x585354)
  for(const [a,b] of [[-54.807,-49.686],[-46.967,-40.654]]){
    m.box((a+b)/2,1.614,5.918,b-a,3.228,.22,brick,BRICK)
    r.wall([a,5.918],[b,5.918],.107)
  }
  m.box(-48.352,2.873,5.918,2.766,.689,.24,0x8f8271,STONE)
  r.label('LAUNDRY',-48.35,2.858,5.776,2.527,.371,pi,iron,cream)
  r.label('WEST ENTRANCE',-50.97,2.748,5.788,2.407,.319,pi,iron,cream)
  washers(r,-47.827,9.913,6)
  for(let i=0;i<6;i++){
    dryer(r,-53.861,7.135+i*.947,half,i===2)
    dryer(r,-41.42,7.191+i*.942,-half,i===3)
  }
  m.box(-48.347,.921,12.955,5.721,.09,.886,0xbb895e,WOOD)
  for(let i=0;i<4;i++){
    m.box(-51.025+i*1.798,.439,12.955,.105,.886,.781,cream,PANEL)
    m.box(-48.785,.995+i*.056,12.967,.426,.052,.451,i%2?violet:cream)
  }
  m.box(-50.457,1.12,12.938,.213,.301,.142,0x4a65a5)
  m.box(-50.435,1.296,12.938,.113,.065,.137,0xb94e43)
  r.block(-48.347,12.955,5.731,.922,0,1.073,false)
  foldingTable(r)
  notice(r,-43.803,6.121,2.167,0,'WATCARD')
  r.zone('Study room',-47.895,-2.787,11.695,5.985)
  writingBoard(r,-47.817,-5.908,3.788,0)
  cafeRow(r,-49.957,-2.732,0,4,cream,eucalyptus,true)
  cafeRow(r,-44.651,-2.756,half,3,cream,violet,true)
  r.plant(-52.918,-5.058)
  r.plant(-41.411,4.491,false)
  m.box(-43.979,.898,4.366,2.352,.074,.632,wood,WOOD)
  for(const k of [-1,1]){
    m.box(-43.979+k*1.07,.441,4.366,.111,.87,.624,wood,WOOD)
    book(m,-43.98+k*.518,.939,4.38,k*.2,k>0?violet:iron)
  }
  cup(m,-43.958,.942,4.479)
  r.block(-43.979,4.366,2.363,.643,0,.957,false)
  for(const x of [-44.422,-43.481])cafeChair(r,x,3.717,0,0x545365,true)
}

export function mkvInterior(r:Room){
  r.h=3.274
  r.m.slab(r.outer,0,0xb4ada0,TILE)
  r.m.slab(r.outer,r.h,0xe0ddcd,PANEL,[],true)
  panelLights(r,-.788,1.408,27,1,3.758,0)
  panelLights(r,-48.027,9.206,4,2,3.182,4.219)
  panelLights(r,-47.824,-3.026,4,1,3.144,0)
  panelLights(r,36.243,-3.288,7,1,3.517,0)
  panelLights(r,14.663,5.522,5,1,3.58,0)
  panelLights(r,-2.479,3.963,4,1,2.19,0)
  for(const x of [-37.216,-33.467,-14.651,-8.813,2.761,24.461,31.996]){
    r.m.box(x,3.114,1.763,.307,.318,4.841,0xd9d2bf,PANEL)
  }
  eastLobby(r)
  games(r)
  libraryWing(r)
  westLobby(r)
}
