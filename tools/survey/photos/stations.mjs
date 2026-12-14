// The Waterloo walk starts at 2:02:21 in the original film. All keys in
// this solve are milliseconds in that clip. Shafts and glass edges are
// line observations where the panel joint or foot is hidden in the rain.
export const ionWaterloo=(()=>{
  const start=141708,test=139706
  const seed={eye:[-38.9,7.103,-.916],yaw:-1.574,pitch:-.0077,roll:.01169}
  const g=6.102,m=-.00149
  const anchors={
    tip:[-31.058,7.495,0],beam:[-31.058,6.448,0],low:[-31.058,4.667,0],
    mast:[-31.058,0,0],stem:[-29.37,0,-.04],shaft:[-31.058,0,0],
    eave:[-29.509,3.168,-1.784],far:[0,3.16,-1.77]
  }
  const obs={
    135702:{mast:[472,412],tip:[470,51],beam:[470,100],low:[470,191],eave:[380,269]},
    137704:{mast:[534,423],beam:[530,50],low:[531,156],eave:[430,251]},
    139706:{mast:[622,438],low:[619,101],eave:[491,227]},
    141708:{shaft:[727,55],stem:[712,445],eave:[558,181]},
    143693:{shaft:[830,28],stem:[796,488],eave:[576,115]},
    145695:{stem:[906,576],eave:[575,8]},
    161694:{far:[711,260]},
    165698:{far:[679,227]},
    169702:{far:[532,169]},
    171704:{far:[531,162]}
  }
  const bands={
    145695:[[660,436,585],[690,411,576]],
    149699:[[660,505,644],[690,485,639]],
    151701:[[660,514,653],[690,492,649]],
    153703:[[660,487,630],[690,465,622]],
    158508:[[660,545,686],[690,525,682]],
    160493:[[660,575,720],[690,560,720]],
    161294:[[660,585,726],[690,570,727]],
    163696:[[660,527,671],[690,505,667]],
    165698:[[660,512,655],[690,491,649]],
    169702:[[660,375,512],[690,352,505]],
    171704:[[660,387,519],[690,364,513]],
  }
  const reserve=new Set([test,149699,160493,169702])
  const controls=[],held=[],lines=[],checkLines=[]
  for(const [key,row] of Object.entries(obs)){
    const t=+key,separate=reserve.has(t),dest=separate?checkLines:lines
    for(const [k,[x,y]] of Object.entries(row)){
      const [u,h,v]=anchors[k]
      if(k==='stem'||k==='shaft')dest.push([t,[u,0,v],[0,1,0],x,y,k])
      else if(k==='far'||k==='eave'&&t<141708)dest.push([t,[0,g+h,v],[1,m,0],x,y,k])
      else (separate?held:controls).push([t,u,g+m*u+h,v,x,y,k])
    }
  }
  for(const [key,row] of Object.entries(bands)){
    const t=+key,dest=reserve.has(t)?checkLines:lines
    for(const [y,a,b] of row){
      dest.push([t,[0,g,-2.287],[1,m,0],a,y,'yellow edge'],[t,[0,g,-1.654],[1,m,0],b,y,'inside edge'])
    }
  }
  return {
    origin:[67.509,0,-359.9315],yaw:-.9554304621,tag:'shopIonUW',ref:'University of Waterloo station',source:'9-C4h0HFZg0',offset:7341,
    obs,start,test,controls,held,lines,checkLines,seed,checks:{rms:3.1,heldRms:3.3},
    frames:[start,test,145695,155705,160493,169702],replay:{minute:790,sky:'Rain'},
    comparisons:{
      139706:{mask:[[314,637],[492,228],[700,226],[782,647]],tolerance:8},
      145695:{mask:[[274,703],[549,266],[566,59],[911,54],[961,592],[614,649]],tolerance:8},
      169702:{mask:[[368,688],[530,174],[937,127],[941,673]],tolerance:9}
    }
  }
})()

// The first pass along Laurier takes the observer from the south ramp
// to the anchor. Pair the feet of three lamp standards with the ends
// of their horizontal arms. Ground elevations follow the laser profile.
// Each [row, start, end] is one run of the yellow warning strip in the
// unscaled 1280 × 720 frame. It supplies two independent line distances.
export const ionPark=(()=>{
  const start=900000,test=910500
  const seed={eye:[25.06,1.629,1.12],yaw:1.536,pitch:-.045,roll:-.018}
  const g=.171,m=-.00993
  const anchors={
    a:[21.05,0,0],h:[21.503,3.47,.025],
    b:[11.94,0,0],j:[12.393,3.47,.025],
    c:[3.788,0,0],l:[4.241,3.47,.025]
  }
  const obs={
    895500:{h:[711,228],j:[676,300]},
    900000:{a:[780,640],h:[784,40],b:[654,456],j:[652,274],l:[633,315]},
    903000:{b:[695,500],j:[690,253],l:[660,316]},
    906000:{b:[762,576],j:[764,162],l:[686,297]},
    909500:{l:[675,249]},
    912500:{c:[756,551],l:[758,176]},
    914000:{c:[812,601],l:[820,78]}
  }
  const bands={
    900000:[[480,522,562],[480,786,828],[570,457,530],[570,935,1020],[660,392,499],[660,1089,1206]],
    902000:[[480,548,583],[570,482,550],[570,932,1003],[660,416,518],[660,1084,1197]],
    903000:[[480,551,584],[570,481,551],[570,937,1004],[660,416,516],[660,1081,1189]],
    906000:[[480,567,601],[480,788,825],[570,500,570],[570,944,1012],[660,437,538],[660,1098,1207]],
    909500:[[480,531,568],[480,768,808],[570,463,534],[570,920,984],[660,396,500],[660,1074,1185]],
    910500:[[480,534,571],[480,772,814],[570,467,536],[570,928,997],[660,399,502],[660,1079,1186]],
    912500:[[570,503,574],[570,959,1031],[660,442,547],[660,1121,1224]],
    916500:[[480,517,570],[570,464,552],[660,409,532]],
    919000:[[570,468,557],[660,407,533]],
    922500:[[480,552,610],[660,424,552]],
    927000:[[570,515,611],[660,426,562]],
    934500:[[480,636,697],[660,501,635]],
    941000:[[480,520,583],[570,467,566],[660,413,551]],
    944000:[[570,506,613],[660,455,597]],
    945000:[[480,578,641]],
    948500:[[480,538,597],[570,470,567],[660,402,535]],
    950500:[[480,555,607],[660,415,538]],
  }
  const controls=[],lines=[],held=[],checkLines=[]
  const train=new Set([895500,start,906000,912500,914000,927000,950500])
  for(const [i,row]of Object.entries(obs))for(const [k,p]of Object.entries(row)){
    const [x,h,z]=anchors[k]
    const dest=train.has(+i)?controls:held
    dest.push([+i,x,g+m*x+h,z,...p,k])
  }
  for(const [i,row]of Object.entries(bands))for(const [y,a,b]of row){
    const z=a<760?2.287:-1.658
    const dest=train.has(+i)?lines:checkLines
    dest.push([+i,[0,g,z],[1,m,0],a,y,'left'],[+i,[0,g,z-.629],[1,m,0],b,y,'right'])
  }
  return {
    origin:[615.643,0,127.9405],yaw:-.6698862946,tag:'shopIonPark',ref:'Laurier – Waterloo Park',source:'0iMZdJ1sqCo',
    obs,start,test,controls,held,lines,checkLines,seed,checks:{rms:1.95,heldRms:2.21},
    frames:[start,test,919000,934500,945000],replay:{minute:718,sky:'Overcast'},
    comparisons:{
      910500:{mask:[[412,686],[548,460],[593,408],[655,418],[681,453],[595,685]],tolerance:7},
      919000:{mask:[[402,677],[554,416],[644,391],[715,145],[920,104],[972,405],[912,671]],tolerance:9},
      945000:{mask:[[427,671],[641,372],[689,218],[934,198],[948,570],[619,682]],tolerance:10}
    }
  }
})()

export const ionStations=[ionWaterloo,ionPark]
