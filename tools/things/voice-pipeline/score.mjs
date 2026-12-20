// Original English rehearsal score, Waterloo Walk, 20 Dec 2026. Each token
// is a phone, not a grapheme. The number is the authored duration in ms.
// The four readings shift stress, phrasing and glottal contours independently.
import {ref,resolve} from '../../../src/things/localized-text-system/index.ts'

export const readings={
  hello:['h59 a100 ih73','n64 a85 ih49 s92','t54 ax49','s84 i118','y62 u162'],
  request:['a91 ih48 v65 o97','m69 ih82 s78 t41','a64 w38 er63','p68 ih80 k64 ah72 p64',
    'h54 i83 z56','s78 t49 ih73 l63','aw92 n55','ax55','k65 aw121 l61',
    'eh63 n47 d29','m71 a88 ih48 ax58 z49','ae52 t47','w62 er136 k76',
    'k57 uh57 d43','y46 u68','b60 r53 ih85 ng68','dh47 i82 z52','b62 uh98 k52 s72',
    't50 ax51','h42 ih67 z59','p73 aw93 r43 ch86','ah81 p59','l61 eh112 s81 t51 er147'],
  walk:['a100 ih62 v70 o120','w60 ih75 l56','w73 aw137 k77','o105 v71 er76','ae103 f73 t54 er81','w76 er164 k98']
}
const directions=[
  {tonic:[1,4,13,21],speed:1,high:209,low:163,pause:152},
  {tonic:[0,3,8,18,23],speed:.91,high:224,low:171,pause:114},
  {tonic:[0,4,8,10,15,21],speed:1.06,high:215,low:160,pause:204},
  {tonic:[1,3,5,13,18,23],speed:.98,high:203,low:156,pause:170}
]
// Resonances in Hz, relative drive and rig-independent mouth target.
// The rhotic has a low F3. Nasals and laterals suppress the upper poles.
const phones={
  a:[870,1330,2900,1,'open'],ae:[785,1890,2890,1,'open'],aw:[585,960,2830,1,'round'],
  ah:[680,1390,2850,.91,'open'],ax:[525,1570,2780,.74,'narrow'],eh:[600,2010,2880,.94,'spread'],
  er:[505,1430,1770,.95,'narrow'],i:[290,2500,3200,.93,'spread'],ih:[440,2110,3030,.9,'spread'],
  o:[460,900,2780,1,'round'],u:[315,940,2420,.93,'round'],uh:[490,1150,2500,.9,'round'],
  n:[270,1690,2740,.46,'narrow'],m:[250,1030,2500,.5,'closed'],ng:[300,2150,2680,.48,'narrow'],
  w:[280,780,2430,.66,'round'],l:[360,1060,2750,.64,'narrow'],r:[390,1410,1670,.77,'narrow'],
  y:[275,2500,3110,.7,'spread'],h:[655,1470,2970,0,'narrow'],s:[430,1770,4250,0,'narrow'],
  z:[390,1710,4240,.35,'narrow'],ch:[420,1770,2920,0,'narrow'],f:[370,1360,2490,0,'teeth'],
  v:[360,1340,2470,.46,'teeth'],dh:[390,1520,2610,.51,'tongue'],p:[280,900,2200,0,'closed'],
  b:[270,890,2200,.24,'closed'],g:[370,1850,2540,.26,'narrow'],k:[355,1990,2400,0,'narrow'],t:[355,1830,3410,0,'narrow'],
  d:[330,1810,3310,.24,'narrow'],td:[338,1720,3080,0,'tongue']
}
const friction={s:[6100,2200,.33],z:[5500,2400,.24],ch:[3130,1420,.4],f:[3550,2900,.22],
  v:[2980,1850,.13],dh:[3800,2100,.11],p:[1700,1400,.25],b:[1200,1300,.21],
  g:[2180,1080,.22],k:[2450,1300,.36],d:[3900,2200,.25],t:[4600,2250,.31],td:[3800,2140,.26]}
const stops=new Set(['p','b','t','d','k','ch','td','g'])
const map=Object.fromEntries(Object.entries(phones).map(([key,row])=>[key,row[4]]))
// Private performance directions for the nine English routes. Each has its
// own ordered phones, stress, pitch contour and pauses. These are inferred
// readings for individual roles, never rules inferred from a home language.
export const profiles={
  cmn:['Light onset, two clear pitch crests on nice and see, release you gently.',
    ['h46 a109 ih68','n60 a108 ih69 s98','t45 u70','s76 i153','y58 u120'],[1,3],197,154,104],
  ar:['Lean into the greeting, keep the vowel in to, slow down through the last glide.',
    ['h82 a119 ih80','n73 a90 ih57 s91','t57 u90','s70 i128','y69 u185'],[0,4],223,169,172],
  hi:['Even greeting, distinct dental release into to, land the emphasis on see.',
    ['h65 a102 ih92','n66 a98 ih70 s97','td52 u83','s75 i148','y55 u130'],[3],210,149,126],
  es:['Soft initial air, hold the first vowel, link the short to into a clear front vowel.',
    ['h38 a135 ih61','n54 a110 ih57 s85','t43 u63','s71 i131','y51 u148'],[0,3],193,153,152],
  pa:['Brief breath, open strongly on nice, hold the dental contact, finish low.',
    ['h58 a91 ih65','n78 a114 ih62 s80','td69 u82','s78 i139','y75 u181'],[1,4],221,158,146],
  sr:['Separate the two vowel targets in hi, use a short full to, lengthen the last you.',
    ['h54 a94 i78','n81 a87 ih72 s114','t64 u71','s90 i130','y63 u208'],[0,4],203,155,120],
  ro:['Taper hi quickly, sustain the first vowel in nice and give see a light second crest.',
    ['h42 a93 i51','n83 a128 ih66 s78','t45 ax64','s72 i150','y74 u155'],[1,3],216,166,138],
  fr:['Quiet onset, short central vowel in to, rounded final glide and phrase-final stress.',
    ['h26 a85 i60','n56 a85 ih55 s93','t56 ax68','s96 i138','y62 u196'],[4],213,172,100]
}
export function score(id,variant,profile){

  const line=ref('neighbours.speech.'+id),original=resolve(line,'en-CA').text
  const words=[],marks=[]
  const [brief,parts,tonic,high,low,pause]=profiles[profile]??[]
  const direction=parts?{tonic,high,low,pause,speed:1}:directions[variant]
  const script=original.split(' ')
  if(script.length!==readings[id].length)throw Error('Word count '+id)
  let at=0
  for(const [i,word] of script.entries()){
    const first=at,stress=direction.tonic.includes(i)
    for(const item of (parts??readings[id])[i].split(' ')){
      const [,phone,ms]=item.match(/^([a-z]+)(\d+)$/)
      const frames=Math.round(ms*48*direction.speed*(stress&&phones[phone][3]>.7?1.23:1))
      marks.push({phone,start:at,end:at+frames,stress})
      at+=frames
    }
    words.push({start:first,end:at,word})
    if(i<script.length-1)at+=48*(/[.,]$/.test(word)?direction.pause:i===(variant===1?15:18)?72:10)
  }
  // Author the final release on a whole MPEG frame in the last chunk.
  // Very short residual tails can otherwise leave ambiguous decoder padding.
  const base=Math.floor(at/192000)*192000
  at=base+Math.ceil((at-base)/1152)*1152
  words.at(-1).end=marks.at(-1).end=at
  return {frames:at,revision:1,method:'WW formants 1 / scored source samples',language:'en',map,...(parts?{brief,high,low}:{}),
    phrases:[{start:0,end:at,id,line,language:'en',original}],words,phones:marks}
}

// Parallel resonators driven by differentiated glottal flow, shaped air noise
// and consonant bursts. Continuous states carry formants across phone edges.
function resonator(){
  let a=0,b=0
  return (input,hz,width)=>{
    const r=Math.exp(-Math.PI*width/48000),angle=2*Math.PI*hz/48000
    const next=input*(1-r)*Math.sin(angle)+2*r*Math.cos(angle)*a-r*r*b
    b=a;a=next
    return a
  }
}
export function render(score,variant){
  const {high,low}=score.high?score:directions[variant],out=new Float32Array(score.frames)
  const [one,two,three,hiss]=Array.from({length:4},resonator)
  let phase=0,random=19973+variant,last=-1,flow=0,f0=low
  const poles=[...phones[score.phones[0].phone]]
  for(const [i,mark] of score.phones.entries()){
    const {phone,start,end,stress}=mark,row=phones[phone],fric=friction[phone]
    const breath=phone==='h',burst=stops.has(phone),nasal=['m','ng','n','l'].includes(phone)
    const target=breath?phones[score.phones[i+1].phone]:row
    const gap=start-last>1000
    const landing=score.phones[i+1]?.start-end>1000||end===score.frames
    const reset=gap?1:0
    for(let j=start;j<end;j++){
      const u=(j-start)/(end-start),fade=Math.min(1,(end-j)/330,(j-start+1)/148)
      const t=mark.tone
      const tone=t?t.contour[0]+(t.contour[1]-t.contour[0])*(j-t.first)/(t.last-t.first):low+(high-low)*(.48*(1-j/score.frames)+(stress?.56:0)+.18*reset-.24*landing*u)
      f0+=(tone+2.5*Math.sin(j*.00064)-f0)*.002
      phase=(phase+f0/48000)%1
      const current=phase<.42?.5-.5*Math.cos(Math.PI*phase/.42):phase<.65?Math.cos(Math.PI*(phase-.42)/.46):0
      const pulse=36*(current-flow)
      flow=current
      random=(Math.imul(1664525,random)+1013904223)>>>0
      const air=random/2147483648-1
      for(let k=0;k<3;k++)poles[k]+=(target[k]-poles[k])*(gap?.012:.0027)
      const voiced=pulse*row[3]*(stress?1.08:.94)
      const excitation=voiced+air*(breath?.54:burst&&u>.69?.25:.016)
      let v=one(excitation,poles[0],nasal?105:84)
        +(nasal?.14:.62)*two(excitation,poles[1],120)+(nasal?.08:.34)*three(excitation,poles[2],161)
      if(fric){
        const gate=burst?(u<.66?0:Math.exp(-(u-.66)*(phone==='ch'?2:9))):1
        v+=hiss(air,fric[0],fric[1])*fric[2]*gate
      }
      out[j]=Math.tanh(3.1*v)*fade
    }
    last=end
  }
  return out
}

// Private arrival announcements. Inferred syllable groups with
// level and falling F0 targets for the Mandarin syllables and a longer
// stressed vowel for the Arabic article/noun. No accent sign-off.
export function arrival(id){
  const line=ref('subtitles-and-captions.speech.arrival')
  const phrases=[],words=[],marks=[]
  function phrase(id,start,end,language,script,writtenLanguage){
    const original=script.map(([word])=>word).join(language==='cmn'?'':' ')
    phrases.push({id,start,end,line,language,original,...writtenLanguage&&{writtenLanguage}})
    let at=start
    for(const [word,part,contour] of script){
      const first=at
      for(const item of part.split(' ')){
        const [,phone,ms]=item.match(/^([a-z]+)(\d+)$/)
        marks.push({phone,start:at,end:at+=Number(ms)*48,stress:ms>=90})
      }
      if(contour)for(const m of marks.filter(m=>m.start>=first))m.tone={first,last:at,contour}
      words.push({start:first,end:at,word})
      at+=240
    }
    if(at>end)throw Error('Long arrival')
  }
  if(id==='pt'){
    phrase('P',0,96000,'pt',[['O','u65'],['ônibus','o155 n65 i77 b60 u103 s83'],['chegou.','ch94 eh63 g61 o183 w48']])
  }else if(id==='fr'){
    phrase('F',0,96000,'fr',[['L’autobus','l72 o108 t48 o93 b70 u120 s104'],['est','eh118'],['là.','l87 a211']])
  }else{
    if(id==='station')phrase('A',0,48000,'cmn',[
      ['公','k39 o78 ng56',[206,206]],['交','ch47 y30 a52 w45',[207,207]],
      ['车','ch67 ax84',[211,209]],['到','d47 a88 w61',[219,151]],['了。','l53 ax101',[166,150]]
    ],'zh-Hans')
    phrase('B',48000,96000,'ar',[['وصلت','w39 a59 s64 a52 l42 a54 t46'],['الحافلة.','i40 l43 h62 a118 f68 i50 l47 a84']])
  }
  return {frames:id==='gap'?144000:96000,revision:1,method:'WW formants 1 / authored arrival score',
    language:phrases[0].language,map,phrases,words,phones:marks}
}
