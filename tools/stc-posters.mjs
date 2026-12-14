import {random} from '../src/geo.ts'

// The chemistry outreach project groups discoveries by decade, starting
// with the elements known in antiquity. The hexagons here use original
// facet patterns and labels rather than the students' individual artwork.
const symbols=('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr '+
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu '+
  'Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg '+
  'Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ')
export const timeline=[
  [29,82,47,79,26,6,50,16,80,30],[33,51,15,83],[27,28,78,12],[56,17,25,1,8,7],[42,74,52],[38,40,92,22,39],
  [24,4,23,41,73,46,58,76,77,45],[11,19,5,20,53],[3,34,48,14],[13,35,90],[57,65,68,44],[],[55,37,81,49],
  [2],[31,67,70,21,62,64,69],[59,60,32,66,18,9],[63,10,36,54,84,88,86,89],[71],[72,91],[75],[43,87,85,93,94,95,96],
  [61,97,98,99,100],[101,102,104],[105,106,103],[107,109,108],[110,111],[112,114,116,113],[117,118,115]
]
const white='#ece9e3'
const color=['#88bacc','#adbfcc','#f6cb78','#c1ad83','#b8d285','#b96957','#629da6','#bdb0cf','#f0e9d9','#936a62']
const dark=['#374045','#182f47','#22473b','#2a416b','#745654','#414944','#463959','#a13631']

export function discoveryWall(g,title){
  if(!title.startsWith('STC discovery wall '))return false
  const panel=Number(title.at(-1))
  const rand=random(2019)
  const label=(s,x,y,h,c=white,bold=true,align='center')=>{
    g.fillStyle=c;g.font=(bold?'bold ':'')+h+'px "Barlow Condensed"'
    g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y)
  }
  g.save()
  g.scale(.5,7.652/6.6)
  g.translate(-panel*1000,0)
  const bg=g.createLinearGradient(0,0,0,430)
  bg.addColorStop(0,'#272629');bg.addColorStop(.53,'#353337');bg.addColorStop(1,'#252328')
  g.fillStyle=bg;g.fillRect(-12,-12,2024,472)
  g.lineWidth=.6;g.strokeStyle='#504e52'
  for(let j=0;j<18;j++)for(let i=-1;i<39;i++)g.strokeRect(52*i+26*(j%2),j*26,52,26)
  g.fillStyle='#110f11';g.fillRect(0,0,2000,61)
  label('Discover the',21,14,17,white,false,'left')
  label('Timeline of Elements',45,41,39,white,true,'left')
  label('2019      INTERNATIONAL YEAR OF THE PERIODIC TABLE',1962,33,22,white,true,'right')
  g.strokeStyle='#afc7e7'
  g.beginPath();g.moveTo(19,71);g.lineTo(1979,71);g.stroke()
  for(const [j,col] of timeline.entries()){
    const x=43+j*70.85
    const year=j<3?['BCE','CE–1734','1735–1764'][j]:j===27?'2005–2019':(1765+(j-3)*10)+'–'+(1774+(j-3)*10)
    label(year,x,85,11.5)
    const w=17.5
    for(const [k,n] of col.entries()){
      const y=109+30.978*k
      const poly=Array.from({length:6},(_,i)=>[x+w*Math.cos(i*Math.PI/3),y+w*Math.sin(i*Math.PI/3)])
      const main=color[Math.floor(rand()*color.length)]
      for(let i=0;i<6;i++){
        g.beginPath();g.moveTo(x,y)
        g.lineTo(...poly[i]);g.lineTo(...poly[(i+1)%6]);g.closePath()
        g.fillStyle=i===0||i===5?dark[Math.floor(rand()*dark.length)]:main;g.fill()
      }
      g.beginPath()
      for(const p of poly)g.lineTo(...p)
      g.closePath();g.strokeStyle=white;g.stroke()
      label(symbols[n-1],x-1,y,16,'#11171f')
      label(String(n),x+23,y,9,white,false,'left')
    }
  }
  g.restore()
  return true
}
