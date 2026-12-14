import {galleryService} from './city-gallery-service.ts'
import {galleryShop} from './city-gallery-shop.ts'
import {studio,drawingTable} from './city-gallery-studio.ts'
import {collection} from './city-gallery-art.ts'
import {neonExhibition} from './city-gallery-neon.ts'
import {hallFrame} from './city-gallery-frame.ts'
import {LIGHT,PLASTER,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {type Pt} from './geo.ts'
import type {Room} from './room.ts'
import {plate,U,V} from './city-gallery-plan.ts'

const pi=Math.PI,half=pi/2,iron=0x373634,oak=0x9e5f34,linen=0xe2ded2,cmu=0xcac6b9

function structure(r:Room){
  const m=r.m
  const partition=(a:Pt,b:Pt,top=3.893,col=cmu,style=STONE,d=.19,bottom=0)=>{
    const [p,q]=plate([a,b])
    const w=Math.hypot(p[0]-q[0],p[1]-q[1]),angle=Math.atan2(p[1]-q[1],q[0]-p[0])
    m.frame((p[0]+q[0])/2,0,(p[1]+q[1])/2,angle,()=>{
      const start=m.uvs.length
      m.box(0,(top+bottom)*.5,0,w+.008,top-bottom,d,col,style===STONE?37:style)
      if(style===STONE)for(let i=start+1;i<m.uvs.length;i+=2)m.uvs[i]*=.591
      if(bottom>1.87)return
      m.box(0,.072,0,w,.144,d+.029,0x817a70,STEEL)
    })
    if(bottom<1.782)r.wall(p,q,d/2,top)
  }
  const across=(a:number,b:number,z:number,top=3.893,col=cmu,style=STONE,d=.19,bottom=0)=>partition([a,z],[b,z],top,col,style,d,bottom)
  const along=(x:number,a:number,b:number,top=3.893,col=cmu,style=STONE,d=.19)=>partition([x,a],[x,b],top,col,style,d)
  // The workshop and education room share the west light. A shallow
  // teaching store occupies the north-west corner of the studio.
  along(1534,399,756,7.5)
  along(1534,808,844,7.5)
  partition([1534,756],[1534,808],7.5,cmu,STONE,.19,2.445)
  along(1377,366,527,7.859)
  across(1377,1534,527,7.519,linen,PLASTER)
  across(1534,1682,465,7.991,linen,PLASTER)
  along(1682,465,502,7.6,linen,PLASTER)
  across(1682,1788,502,7.56,linen,PLASTER)
  // Kiln, enclosed stair and office doors on the service side.
  across(1192,2018,843,7.435)
  along(1192,905,1195)
  across(1192,1794,905)
  across(1794,1876,905)
  across(1876,1913,905)
  along(1913,889,905,3.949)
  along(2018,815,860,6.371)
  across(2107,2320,905)
  across(2378,2820,905)
  across(2107,2212,843,7.435)
  across(2395,2966,843,7.435)
  along(2378,869,905)
  along(2320,889,905)
  // Shop and the short glazed connecting hall toward the entrance.
  along(1643,905,944)
  along(1643,996,1194)
  across(1192,1355,1043)
  across(1486,1643,1043)
  along(1355,1043,1129)
  along(1486,1043,1129)
  along(1355,905,1043)
  // Close the service passage leading to the enclosed stair core.
  along(1913,843,889,6.324,linen,PLASTER)
  for(const x of [1841,2042])along(x,1164,1194,2.974)
  for(const x of [1874,1938,2002])m.box(U(x),2.586,V(1162),.093,.635,.177,oak,WOOD)
  m.box(U(1941),2.299,V(1162),5.635,.124,.209,oak,WOOD)
  m.box(U(1941),2.961,V(1162),5.635,.104,.209,oak,WOOD)
  r.glass.face(U(1941),2.613,V(1162),5.54,.558,0x987053)
  for(const [x,w] of [[1848,17],[2026,34]]){
    m.box(U(x),1.16,V(1162),.111,2.297,.162,oak,WOOD)
    r.wall([U(x),V(1162)],[U(x+w),V(1162)],.064,2.548)
  }
  for(const x of [1891,1985]){
    m.box(U(x),.012,V(1209),2.109,.024,3.211,0x514e48,TILE)
    for(let j=-15;j<=15;j++)m.box(U(x)+j*.064,.027,V(1209),.023,.009,3.21,0x69665f)
  }
  for(const x of [1841,1938,2041])m.box(U(x),1.18,V(1162),.133,2.274,.159,oak,WOOD)
  // Only the high north bay exposes the tower. All the other public
  // spaces beneath the offices have the timber soffit at 3.89 m.
  m.slab(plate([[1187,900],[2822,900],[2822,1193],[1187,1193]]),3.886,0xbc9169,WOOD,[],true)
  m.slab(plate([[2822,905],[2910,905],[2910,1193],[2822,1193]]),6.608,0xbb946b,WOOD,[],true)
  m.slab(plate([[1192,839],[2220,839],[2220,905],[1192,905]]),6.765,linen,PLASTER,[],true)
  m.box(U(1953),3.795,V(905),7.271,.185,.339,iron,STEEL)
  for(const x of [1358,1518,1640,1843,2042,2259,2519,2773]){
    m.box(U(x),3.736,V(1047),.162,.329,7.875,iron,STEEL)
    for(const z of [954,1044,1134])m.post(U(x),3.481,V(z),.115,.085,0xffe7bd,11,.082,LIGHT)
  }
  // Plan's curved gallery openings wrap toward the lobby and north.
  const p=(i:number):Pt=>[U(2308)+3.326*Math.sin(i*pi/24),V(772)+3.326*Math.cos(i*pi/24)]
  for(let i=0;i<48;i++)if(!(i>=16&&i<=21||i>=43&&i<=47))r.wall(p(i),p(i+1),.105,7.163)
  r.wall([U(2288),V(676)],[U(2364),V(676)],.086,3.2)
  r.wall([U(2304),V(862)],[U(2304),V(891)],.086,3.2)
  r.wall([U(1938),V(1162)-.046],[U(1938),V(1162)+.046],.075,2.281)
  r.wall([U(3012),V(718)],[U(3041),V(818)],.153,6.51)
  for(let i=0;i<6;i++){
    const x=U(2407+125*i)
    r.wall([x,V(366)],[x,V(399)],.217,3.22)
  }
}

function wayfinding(r:Room){
  const m=r.m
  for(const [x,name] of [[1508,'Staff only'],[1761,'Offices'],[1845,'Library & Archives'],[2684,'Staff only']] as const){
    const y=V(905)+.114
    m.box(U(x),1.215,y,1.24,2.433,.117,oak,WOOD)
    m.box(U(x),1.16,y+.083,.77,1.99,.052,0x765236,WOOD)
    if(x!==1845)m.box(U(x),1.503,y+.108,.186,.826,.053,0x354343)
    if(x===1845){
      m.box(U(x),1.193,y+.089,1.105,2.387,.11,0x998f7f,STEEL)
      m.box(U(x),1.193,y+.155,.028,2.387,.033,iron)
    }
    m.box(U(x)+.516,1.052,y+.122,.059,.475,.063,iron,STEEL)
    r.label(name,U(x),2.625,y+.048,1.364,.199,0,0x514a43,linen)
  }
  for(const [x,z,text,a] of [
    [1534,715,'Studio Classroom',half],[1643,1034,'Washrooms',half],
    [1676,906,'Cloak Room',0],[1643,1144,'Family Centre',half],
    [2150,906,'Gallery Shop',0],[1971,843,'Education Gallery',0],
    [2188,843,'Galleries',pi],[2473,843,'Tower Gallery',pi]
  ] as const){
    const u=U(x)+.116*Math.sin(a),v=V(z)+.116*Math.cos(a)
    m.box(u,2.327,v,1.677,.322,.036,0x443b36,STEEL,a)
    r.label(text,u+.021*Math.sin(a),2.328,v+.021*Math.cos(a),1.585,.272,a,0x443b36,linen)
  }
  // Current visitor route. Upstairs offices, the kiln and the courtyard
  // are separated from this public circuit by the actual doors.
  for(const [text,a,b,c,d] of [
    ['Family Centre',1643,1063,1842,1194],['Washrooms',1192,1043,1643,1194],
    ['Cloak Room & Workshop Pickup',1355,905,1643,1043],['Gallery Shop',2098,902,2910,1194],
    ['Gordon Barnes Gallery',1643,901,2098,1194],['Studio Classroom',1161,367,1534,844],
    ['Dr. Douglas Wright Education Gallery',1534,400,2018,846],['Tower Gallery',3014,705,3322,984],
    ['Donald & Pamela Bierstock Round Gallery',2188,652,2429,892],['Keith & Winifred Shantz Gallery',2018,367,3158,845]
  ] as const)r.zone(text,U((a+c)/2),V((b+d)/2),(c-a)*.027708,(d-b)*.027708)
}

export function galleryInterior(r:Room){
  r.h=6.067
  r.headroom=(x,z)=>z>V(1194)?2.793:z>V(903)&&x<U(2820)?3.483:6.101
  r.m.slab(r.outer,0,0xb5aa9c,TILE)
  structure(r)
  hallFrame(r)
  wayfinding(r)
  collection(r)
  neonExhibition(r)
  studio(r)
  drawingTable(r)
  galleryShop(r)
  galleryService(r)
}
