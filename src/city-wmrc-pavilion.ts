import {local} from './geo.ts'
import type {Room} from './room.ts'
import {PANEL,WOOD,SLATS,STEEL,UPHOLSTERY,PLASTER,TILE,CARPET,LIGHT} from './mesh.ts'
import {cafeChair,softSeat,notice,vend,writingBoard} from './west-furnish.ts'
import {poolTable} from './west-pool.ts'
import {pingPong} from './eng-ping.ts'
import {stageKeyboard} from './west-music.ts'
import {cup} from './furniture.ts'
import {across,along,window,bench,closed,passage,meetingRoom,pi,half,lightGrid,ivory,ink,iron,white,alloy,birch,teal} from './city-wmrc-kit.ts'

function lounge(r:Room){
  const {m}=r
  r.zone('Community Pavilion',8.368,92.748,9.773,10.664)
  r.zone('Reception',6.238,86.374,10.289,5.014)
  m.horizontal(8.852,.019,81.225,1.267,26.504,0x958c7f,TILE)
  m.horizontal(12.28,.022,86.447,19.952,1.201,0x958c7f,TILE)
  m.horizontal(8.326,.021,95.926,5.648,3.215,0x665d50,SLATS)
  window(r,[5.169,94.657],[8.526,94.657],3.021,.052,2.702)
  window(r,[11.141,94.657],[11.808,94.657],3.021,.052,2.702)
  passage(r,9.833,94.657,2.614,0,'Pavilion')
  m.box(8.417,3.526,95.95,6.428,.184,3.596,white,STEEL)
  m.box(11.98,1.959,93.213,.229,3.99,8.912,0x3e3d3b,PLASTER)
  r.wall([11.98,89.062],[11.98,97.517],.109)
  r.label('Community Pavilion',11.834,2.216,91.991,2.157,.446,-half,ink,ivory)
  m.box(6.354,.545,87.157,3.685,1.054,.822,birch,WOOD)
  m.box(6.34,1.106,87.167,3.833,.096,.907,iron,STEEL)
  m.box(7.772,.544,86.062,.775,1.066,1.998,birch,WOOD)
  m.box(7.771,1.109,86.061,.873,.09,2.102,iron,STEEL)
  m.box(6.349,.157,87.566,3.691,.215,.07,alloy,STEEL)
  r.label('Reception',6.395,.681,87.59,2.098,.306,0,birch,ink)
  r.prop('display',5.918,87.147,pi,1.169)
  r.prop('display',7.744,86.022,-half,1.169)
  r.block(6.362,87.152,3.723,.932,0,1.17)
  r.block(7.79,86.017,.849,2.138,0,1.17)
  r.patron('counter',6.607,86.248,0)
  m.box(6.786,3.131,86.625,4.847,.277,3.229,birch,WOOD)
  m.box(6.761,2.961,86.646,4.829,.081,3.231,white,PANEL)
  for(const x of [5.019,6.665,8.045])m.post(x,2.881,87.271,.063,.098,0xffedbd,8,.099,LIGHT)
  across(r,3.74,6.086,88.93,0x464748)
  along(r,3.734,88.93,94.663,0x464748)
  notice(r,3.878,91.681,3.187,half,'Seniors activities')
  for(const s of [90.331,91.414,92.508])softSeat(r,4.695,s,half,0x514d49)
  softSeat(r,6.632,89.561,0,0x565150)
  r.plant(4.645,93.681)
  for(const z of [72.565,75.314]){
    softSeat(r,10.891,z,-half,0x565150,1.886)
    r.plant(10.944,z+1.367,false)
  }
  m.box(8.672,2.914,83.211,3.827,.457,.122,teal,STEEL)
  r.label('Community rooms     ↑',8.672,2.914,83.287,3.75,.426,0,teal,white)
  m.box(19.243,2.946,86.431,.114,.458,3.146,teal,STEEL)
  r.label('Elevator   ↑',19.166,2.948,86.431,3.071,.426,-half,teal,white)
  lightGrid(r,8.978,81.253,5.377,26.078,3.979,2,7)
}
function activities(r:Room){
  const m=r.m
  // The billiard and activity rooms face the north lawn, on either
  // side of the short exterior-door recess.
  along(r,6.147,67.479,69.849)
  along(r,6.147,71.926,77.249)
  passage(r,6.147,70.881,2.073,half,'Billiards')
  across(r,-8.162,6.149,72.563)
  along(r,-8.219,63.666,72.614)
  r.zone('Billiards',-1.176,68.027,14.238,8.921)
  m.horizontal(-1.029,.03,68.016,14.094,8.716,0xb3ab9a,TILE)
  poolTable(r,-4.565,67.916,0,false,0x25675e)
  poolTable(r,.572,67.916,0,true,0x25675e)
  bench(r,-7.598,68.113,half,4,true,birch)
  for(let i=0;i<5;i++){
    m.tube([3.329+i*.104,.163,72.291],[3.254+i*.141,1.639,72.164],.019,.009,0x9f6638,6,WOOD)
  }
  for(const x of [-4.565,.572]){
    m.box(x,2.304,67.93,.778,.175,1.958,iron,STEEL)
    m.box(x,2.197,67.93,.676,.047,1.793,0xffefcb,LIGHT)
    for(const dir of [-1,1])m.post(x,2.383,67.937+dir*.728,1.62,.03,iron,5,.03,STEEL)
  }
  lightGrid(r,-1.078,67.998,13.979,8.786,3.991,4,2)
  along(r,11.857,67.392,68.449)
  passage(r,11.857,69.384,1.869,-half,'Community room')
  along(r,11.857,70.32,77.709)
  across(r,11.87,22.633,70.617)
  meetingRoom(r,'Community room',17.247,66.915,10.671,7.143,0,5,2)
  lightGrid(r,17.25,66.927,10.531,7.064,3.979,3,2)
  along(r,11.857,79.629,84.99)
  passage(r,11.857,78.662,1.934,-half,'Games')
  across(r,11.854,22.614,74.498)
  across(r,11.86,22.571,81.399)
  along(r,16.362,81.406,85.213)
  across(r,11.851,22.632,85.203)
  for(const z of [72.031,73.633])closed(r,11.717,z,-half,'Washroom')
  for(const x of [13.987,19.922])closed(r,x,85.332,0,x<16?'Office':'Stairs')
  pingPong(r,17.643,77.928)
  r.zone('Games',17.362,77.948,10.732,6.801)
  lightGrid(r,17.362,78.015,10.438,6.568,3.999,3,2)
  bench(r,21.946,78.077,-half,4,true,birch)
}
function programKitchen(r:Room){
  const m=r.m
  across(r,-7.024,6.159,80.515)
  along(r,6.149,79.354,80.516)
  passage(r,6.149,78.305,2.095,half,'Kitchen')
  across(r,-7.029,-3.28,79.071)
  across(r,-1.365,6.126,79.071)
  along(r,-7.027,72.6,80.429)
  along(r,-2.993,72.616,79.011)
  closed(r,6.276,74.44,half,'Service')
  // The visitor hall runs past the catering servery before the washrooms.
  for(const v of [73.172,77.604]){
    const x=v<74?1.561:.712,w=v<74?8.752:6.652
    m.box(x,.492,v,w,.963,.722,0xb58751,WOOD)
    m.box(x,1.012,v,w+.1,.087,.786,alloy,STEEL)
    r.block(x,v,w+.126,.794,0,1.1)
  }
  for(let i=0;i<9;i++){
    const x=-2.465+.986*i
    m.box(x,1.991,72.921,.94,.648,.465,white,PLASTER)
    m.box(x+.348,1.933,73.184,.041,.219,.069,alloy,STEEL)
  }
  r.zone('Program kitchen',1.566,75.912,8.793,6.092)
  across(r,-7.688,6.178,85.215)
  along(r,6.164,82.451,85.239)
  passage(r,6.165,81.487,1.924,half,'Washrooms')
  along(r,-6.926,80.392,85.157)
  for(const u of [-5.29,-2.372,.226,3.673]){
    closed(r,u,80.651,0,'Washroom')
    closed(r,u,85.078,pi,'Washroom')
  }
  lightGrid(r,1.584,75.743,8.485,6.74,3.971,2,2)
  lightGrid(r,-.622,82.851,11.324,4.332,3.988,4,1)
  across(r,11.869,22.698,87.759)
  across(r,11.869,22.698,90.414)
  along(r,11.895,88.415,97.633)
  closed(r,18.16,87.614,pi,'Storage')
  closed(r,11.722,91.972,-half,'Staff area')
}
function upstairs(r:Room){
  const {m}=r
  r.zone('Pavilion upper lobby',10.563,85.182,22.637,6.072)
  r.zone('Promenade',20.163,86.978,5.072,3.469)
  m.horizontal(14.019,.021,86.974,17.119,3.871,0xb7a78c,TILE)
  across(r,16.323,22.623,84.916)
  across(r,16.314,22.706,89.088)
  along(r,16.33,81.489,84.938)
  along(r,16.33,89.019,91.491)
  across(r,10.943,22.699,81.483)
  closed(r,13.388,81.606,0,'Washroom')
  closed(r,20.275,85.055,0,'Stairs')
  for(const x of [9.109,12.76,16.435,20.154])m.box(x,3.503,87.108,1.921,.056,.149,0xfff2d7,LIGHT)
  m.box(17.637,2.968,86.98,.136,.456,2.621,teal,STEEL)
  r.label('WMRC    →',17.546,2.969,86.98,2.607,.448,-half,teal,ivory)
  r.label('Community Pavilion',17.717,2.97,86.98,2.606,.448,half,teal,ivory)
  for(const z of [83.225,90.548])r.plant(4.61,z)
  window(r,[5.816,67.811],[5.816,81.496],3.98,.18,3.188)
  // Keep the approach through the vestibule open from the promenade.
  across(r,5.834,7.374,81.483)
  passage(r,8.391,81.483,2.034,0,'Presentation room')
  across(r,9.408,10.943,81.483)
  along(r,5.782,63.736,67.815)
  window(r,[5.815,81.475],[5.815,85.153],4.022,.055,3.194)
  window(r,[5.815,87.614],[5.815,95.102],4.026,.055,3.194)
  passage(r,5.819,86.395,2.445,half,'Activity room')
  along(r,-7.997,72.204,95.124)
  across(r,-11.916,3.526,72.243)
  passage(r,4.655,72.229,2.276,pi,'Studio')
  r.zone('Activity room',-1.058,83.625,13.623,22.576)
  m.horizontal(-1.116,.024,83.724,13.357,22.479,0xc9ac83,WOOD)
  m.box(-1.179,1.171,72.574,5.681,2.252,.202,white,PLASTER)
  m.face(-1.178,1.402,72.69,5.463,1.458,0x303234,SLATS)
  for(const side of [-1,1]){
    m.box(-1.116+side*3.941,1.15,72.616,1.734,2.277,.213,white,PLASTER)
    for(let j=0;j<7;j++)m.box(-1.116+side*3.942,.416+j*.287,72.761,1.427,.041,.347,birch,WOOD)
  }
  for(let j=0;j<7;j++){
    const z=74.549+j*2.859
    m.box(-7.842,1.341,z,.036,2.26,2.766,0x9ca8a8,3)
    m.box(-7.756,1.083,z,.054,.065,2.898,alloy,STEEL)
  }
  stageKeyboard(r,-5.427,76.189,0)
  for(let j=0;j<3;j++){
    const x=-1.12+j*2.183
    for(let i=0;i<3;i++)m.horizontal(x,.044,78.048+i*2.643,.721,1.829,i===1?0x678f93:0x718291,CARPET)
  }
  r.patron('standing',1.526,76.086,0)
  lightGrid(r,-1.114,83.65,13.082,22.38,4.09,4,5)
  m.box(-1.117,4.144,83.646,13.862,.102,22.767,white,PANEL)
  for(const x of [-6.083,-3.562,-1.018,1.534])bench(r,x,94.382,pi,3,true,birch)
  // North presentation room and the quieter lounge looking south.
  along(r,10.803,70.665,79.201)
  passage(r,10.781,69.53,2.194,-half,'Presentation room')
  along(r,10.791,63.023,68.412)
  across(r,10.791,22.682,79.33)
  across(r,5.709,7.374,79.418)
  passage(r,8.391,79.418,2.034,pi,"Promenade")
  across(r,9.408,10.76,79.418)
  meetingRoom(r,'Presentation room',16.805,71.026,15.46,11.373,-half,6,4)
  m.box(22.485,2.084,71.024,.076,4.107,15.948,0x283d73,PLASTER)
  m.box(22.374,2.48,71.431,.112,2.432,4.218,ink,STEEL)
  m.face(22.309,2.496,71.427,4.03,2.299,0xa6aad1,3,-half)
  lightGrid(r,16.721,71.081,11.756,15.839,4.132,3,4)
  passage(r,14.908,91.555,2.221,pi,'Lounge')
  across(r,11.202,13.837,91.544)
  across(r,15.993,22.682,91.544)
  r.zone('Pavilion lounge',16.934,95.326,11.018,7.609)
  m.horizontal(16.978,.027,95.35,11.17,7.535,0xbbaf9d,CARPET)
  m.face(22.554,1.691,95.462,3.068,1.667,ink,3,-half)
  for(let i=0;i<3;i++){
    softSeat(r,13.051,93.209+1.491*i,half,0x3f535b)
    softSeat(r,19.389,93.209+1.491*i,-half,0x766350)
  }
  lightGrid(r,16.972,95.384,11.143,7.582,4.121,3,2)
}
export function communityPavilion(r:Room){
  if(r.ground){
    lounge(r)
    activities(r)
    programKitchen(r)
  }else upstairs(r)
  r.elevator(12.331,88.871,-half,false,[1,2],'Community Pavilion',1.41,0,r.level===1?{depth:.61}:undefined)
}
