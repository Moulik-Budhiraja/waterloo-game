// Simultaneous resection of the westbound walk on platform 4. Independent
// references are the municipal roof outline across the driveway, the
// curb line, and two lamp shafts at opposite ends of the platform. Shaft
// observations constrain only horizontal position where the foot is hidden.
export const busTerminal=(()=>{
  const start=81798,test=59793,reserve=new Set([test,101785,75292,81798,98298])
  const seed={eye:[35.1,7.754,20.06],yaw:1.58,pitch:-.033,roll:-.012}
  const grade=(x,z)=>6.551+.00205*x-.01217*z
  const anchors={
    first:[63.163,0,21.642],last:[-2.637,0,21.962],
    east:[61.788,4.06,19.42],return:[61.788,4.06,24.244],
    bottom:[61.788,3.478,19.42],soffit:[61.788,3.478,24.244],
    inner:[21.846,4.386,3.253],outer:[-20.211,4.386,3.253]
  }
  const obs={
    59292:{first:[715,533],east:[991,105],return:[668,202],bottom:[998,168],soffit:[657,249]},
    59793:{first:[689,543],east:[985,78],return:[640,184],bottom:[994,151],soffit:[626,241]},
    60293:{first:[686,553],east:[1013,43],return:[634,168],bottom:[1027,119],soffit:[619,228]},
    60794:{first:[655,568]},61294:{first:[599,587]},61795:{first:[488,625]},
    62295:{first:[333,689],curb:[1052,700]},
    64798:{inner:[1059,334],outer:[891,365],curb:[865,700]},
    69286:{inner:[1097,288],outer:[876,331],curb:[894,700]},
    75292:{inner:[1196,258],outer:[861,326],curb:[811,700]},
    81798:{outer:[888,319],curb:[827,700]},
    89789:{outer:[943,302]},95295:{outer:[1038,285]},98298:{outer:[1140,270]},
    99799:{last:[587,461],outer:[1193,262]},101785:{last:[528,495]},103286:{last:[451,552]},104287:{last:[333,600]}
  }
  const controls=[],held=[],lines=[],checkLines=[]
  for(const [key,row] of Object.entries(obs)){
    const t=+key,check=reserve.has(t),ls=check?checkLines:lines
    for(const [name,[x,y]] of Object.entries(row)){
      if(name==='curb')ls.push([t,[0,grade(0,18.994),18.994],[1,.00205,0],x,y,name])
      else{
        const [u,h,v]=anchors[name],Y=grade(u,v)+h
        if(name==='first'||name==='last'&&t<104287)ls.push([t,[u,0,v],[0,1,0],x,y,name])
        else if(name==='return'||name==='soffit')ls.push([t,[u,Y,v],[0,0,1],x,y,name])
        else (check?held:controls).push([t,u,Y,v,x,y,name])
      }
    }
  }
  return {
    origin:[65.175,0,-438.66],yaw:.48830654,tag:'shopBusUW',ref:'University of Waterloo bus terminal',source:'9-C4h0HFZg0',offset:7341,
    obs,start,test,controls,held,lines,checkLines,seed,noise:6,checks:{rms:4.3,heldRms:5.4},
    frames:[59793,64798,65298,69286,75292,81798,86786,90790,91291,94794,97797,99799,104287],
    replay:{minute:813,sky:'Rain'},
    comparisons:{
      59793:{mask:[[603,153],[1002,63],[930,543],[659,572]],tolerance:8},
      64798:{mask:[[77,47],[757,47],[770,478],[575,501],[556,336],[480,340],[478,569],[213,601],[262,334],[114,209]],tolerance:8},
      69286:{mask:[[20,36],[785,31],[689,491],[336,590],[331,308],[35,253]],tolerance:8},
      81798:{mask:[[18,26],[705,37],[643,491],[472,561],[113,678],[19,644]],tolerance:8},
      99799:{mask:[[244,19],[788,14],[698,150],[516,163],[511,604],[294,584]],tolerance:8}
    }
  }
})()
