import {engOrigin,engYaw} from '../../../src/eng-plan.ts'

// The image names are timestamps in the original walking tour. The approach
// and curtain wall are surveyed in distinct grids. Use their common CAD frame.
export const engineeringSite={origin:[engOrigin[0],10.493,engOrigin[1]],yaw:engYaw}
export const south=(()=>{
  const measured={
   leftTop:[-52.438,22.437,64.061],rightTop:[34.355,22.437,64.061],
   seam:[34.355,8.545,64.205],leftDoor:[-5.977,.008,61.887],rightDoor:[4.193,.008,61.887],
   highW:[-6.413,-.085,67.44],highE:[1.242,-.085,67.508],lowW:[-6.516,-4.87,79.201],lowE:[1.138,-4.87,79.268],
   railOne:[-4.052,-4.87,79.222],railTwo:[-1.329,-4.87,79.246]
  };
  const obs={
   156523:{leftTop:[63,79],rightTop:[1263,39],leftDoor:[671,371],rightDoor:[801,371],highW:[655,371],highE:[786,372],lowW:[625,465],lowE:[808,466],railOne:[687,466],railTwo:[751,466],nw:[667,143],ne:[810,140],sw:[666,249],se:[813,248],l:[666,329],r:[813,329],leftEdge:[27,331],column:[766,148],pillar:[766,372]},
   154755:{rightTop:[1115,96],seam:[1127,274],leftDoor:[594,372],rightDoor:[710,376],highW:[573,373],highE:[694,375],lowW:[540,460],lowE:[714,462],railOne:[602,461],railTwo:[658,462],nw:[594,157],ne:[725,161],sw:[589,257],se:[725,261],l:[586,332],r:[726,337],column:[684,166],pillar:[681,375]},
   153754:{rightTop:[940,116],seam:[949,273],leftDoor:[465,368],rightDoor:[591,369],highW:[445,367],highE:[569,369],lowW:[415,456],lowE:[589,453],railOne:[476,455],railTwo:[534,454],nw:[467,149],ne:[600,159],sw:[463,251],se:[600,257],l:[462,327],r:[599,331],column:[560,162],pillar:[558,369]},
   151518:{rightTop:[617,143],seam:[616,282],highE:[198,345],lowE:[216,438],railTwo:[142,439],railOne:[57,441],nw:[70,64],ne:[258,112],sw:[54,189],se:[248,220],l:[44,283],r:[243,303],column:[204,105],pillar:[183,344]}
  }
  const pixels=name=>Object.entries(obs).filter(([id,o])=>name in o).map(([id,o])=>[+id,...o[name]])
  const entries=Object.entries(measured).flatMap(([key,xyz])=>pixels(key).map(([id,u,v])=>[id,...xyz,u,v,key]))
  const controls=entries.filter(a=>a[0]!==154755&&['rightTop','leftTop','lowW','highW','seam','highE'].includes(a[6])),held=entries.filter(a=>!controls.includes(a))
  const ledges=[
   [156523,22.44,274,70,530,61,944,46,1150,41],
   [156523,18.215,135,127,354,120,571,113,1012,102],
   [156523,13.91,71,183,325,178,565,174,1064,164],
   [156523,9.611,100,239,402,237,613,234,1066,229],
   [156523,5.3,121,298,357,297,558,297],[156523,3.103,110,330,442,330,580,330,1112,328],
   [153754,22.44,88,27,276,42,687,88],
   [153754,18.215,53,85,345,110,675,140],
   [153754,13.91,63,151,349,170,790,201],
   [153754,9.611,48,216,301,228,767,252],
   [153754,3.103,76,318,431,327,880,336]]
  const lines=ledges.flatMap(([id,y,...p])=>Array.from({length:p.length/2},(_,k)=>[id,[0,y,64.04],[1,0,0],p[k*2],p[k*2+1]]))
  return {
    ...engineeringSite,tag:'south',ref:'E5',source:'PS1OtkkLoSc',start:156523,noise:2.21,
    obs,controls,held,lines,frames:[151518,153754,154755,156523],
    // Compare the unchanged geometry with an independent camera position.
    // Some stair ends are occluded by bikes. Keep them in the audit.
    test:154755,
    comparisons:{
      154755:{mask:[[11,37],[1119,82],[1143,368],[873,373],[584,385],[7,365]],tolerance:6},
      156523:{mask:[[48,69],[1279,24],[1279,382],[811,375],[436,373],[24,378]],tolerance:6}
    },
    checks:{rms:4.1,heldRms:11.5}
  }
})()

export const courtyard=(()=>{
  const measured={
    a:[-46.08,31.231,-7.465],b:[-46.08,31.231,22.368],c:[-46.08,3.181,-7.465],d:[-46.08,3.181,22.368],
    e:[-43.01,32.851,22.368],f:[-43.01,32.851,34.775],
    g:[-52.438,26.95,34.775],h:[-52.438,26.95,64.205],
    roof:[-68.069,9.79,34.775],end:[-68.069,9.79,52.043],
    j:[-68.069,-.014,34.775],k:[-68.069,-.014,52.043],
    shed:[-33.462,36.493,-1.312],r:[-33.462,36.493,22.301]
  }
  const obs={
  83000:{a:[282,201],b:[669,195],c:[282,566],d:[666,574],e:[669,177],f:[829,176],g:[835,244],roof:[850,535],end:[1185,540],j:[849,710],shed:[409,156],r:[680,151],
    nw:[914,340],se:[1209,391],sw:[914,390],ne:[1209,340],n2:[913,405],s2:[913,455],n3:[913,470],s3:[913,514],t2:[1209,405],t3:[1209,470],b3:[1209,521],glass:[670,560],sill:[663,617]},
  84126:{a:[268,197],b:[662,197],c:[268,568],d:[661,571],e:[662,180],f:[818,180],g:[836,246],h:[1263,248],roof:[877,527],end:[1190,529],j:[877,696],k:[1191,698],shed:[387,153],r:[661,153],
    nw:[910,339],se:[1186,387],sw:[910,387],ne:[1186,340],n2:[910,402],s2:[910,450],n3:[910,464],s3:[910,508],t2:[1185,402],t3:[1186,464],b3:[1186,513],glass:[662,556],sill:[690,625]},
  85127:{a:[254,194],b:[654,197],c:[254,571],d:[653,566],e:[650,181],f:[803,182],g:[830,247],h:[1227,252],roof:[893,519],end:[1183,517],j:[893,685],k:[1182,678],shed:[364,150],r:[640,154],
    nw:[901,338],se:[1157,384],sw:[901,385],ne:[1157,339],n2:[901,398],s2:[901,445],n3:[901,459],s3:[901,501],t2:[1157,398],t3:[1157,459],b3:[1157,502],glass:[654,554],sill:[708,623]}
  }
  const pixels=name=>Object.entries(obs).filter(([id,o])=>name in o).map(([id,o])=>[+id,...o[name]])
  const entries=Object.entries(measured).flatMap(([key,xyz])=>pixels(key).map(([id,u,v])=>[id,...xyz,u,v,key]))
  const controls=entries.filter(a=>a[0]!==84126&&!['j','k','r','shed'].includes(a[6])),held=entries.filter(a=>!controls.includes(a))
  return {
    ...engineeringSite,origin:[engOrigin[0],6.02,engOrigin[1]],tag:'sevenSouth',
    source:'fKA6ByU2Th0',ref:'PSE',start:85127,noise:2.41,
    obs,controls,held,frames:[83000,84126,85127],
    test:84126,checks:{rms:4.7,heldRms:5.5},
    comparisons:{
      84126:{mask:[[260,196],[386,198],[386,152],[802,148],[814,181],[1112,181],[1112,241],[1267,241],[1267,631],[821,636],[819,598],[260,598]],tolerance:6}
    }
  }
})()

export const engineering=[south,courtyard]
