// Roof coping and equipment curbs are distinguishable in the aerial survey.
// The fourth view is excluded from fitting, as are the courtyard reveals.
export const psychology=(()=>{
  const anchors={
    A:[6.508,22.19,24.571],B:[25.053,22.19,24.571],C:[25.053,22.19,16.514],D:[6.508,22.19,16.514],
    E:[42.506,22.21,-6.235],F:[50.445,22.21,-6.235],G:[50.445,22.21,-18.925],H:[42.506,22.21,-18.925],
    J:[2.523,22.194,-5.828],K:[13.961,22.194,-5.828],L:[20.108,22.194,-11.133],M:[20.108,22.194,-23.38],
    N:[6.241,18.083,29.773],O:[35.74,18.083,29.773],P:[55.415,18.083,10.098],
    T:[-58.91,10.793,8.92],U:[-58.91,10.793,-15.336],V:[-9.92,10.793,8.92],
    R:[30.379,18.027,17.269],S:[42.231,18.027,5.416]
  }
  const obs={
    292425:{A:[373,189],B:[546,214],C:[545,184],D:[389,163],E:[665,131],H:[649,107],J:[401,108],K:[469,114],L:[510,108],M:[512,90],N:[358,249],O:[663,300],T:[81,160],R:[591,222],S:[678,192]},
    297497:{A:[271,209],B:[429,253],C:[472,217],D:[313,183],E:[696,169],F:[774,181],G:[772,149],H:[695,138],J:[397,124],K:[466,134],L:[525,132],M:[550,111],N:[238.5,268],O:[528,370],P:[827,304],T:[78,164],V:[268,214],R:[523,269],S:[679,246]},
    302569:{A:[94,142],B:[171,178],C:[235,157],D:[155,123],E:[471,131],F:[535,144],G:[561,117],H:[497,107],J:[260,85],K:[307,95],L:[358,95],M:[399,78],N:[63,186],O:[199,277],P:[512,255],T:[55,111],R:[270,203],S:[422,194]},
    307641:{A:[31,99],B:[52,127],C:[124,115],D:[86,89],E:[351,106],F:[392,119],G:[454,100],H:[411,90],J:[214,63],K:[241,73],L:[288,73],M:[341,62],O:[33,204],P:[303,211],R:[144,158],S:[280,161]}
  }
  const frames=Object.keys(obs).map(Number)
  const start=297497,test=307641
  for(const at of frames)for(const p of Object.values(obs[at]))for(let i=0;i<2;i++)p[i]*=at===start?5/3:2
  const all=frames.flatMap(at=>Object.entries(obs[at]).map(([name,p])=>[at,...anchors[name],...p,name]))
  // At 297.497 s the penthouse masks the far junction of the low
  // annex. Its projected position is within ten pixels of A. Keep that
  // sightline as an occlusion test, never as a second visible corner.
  const hidden=all.filter(q=>q[6]==='V')
  const controls=all.filter(([at,,,,,,key])=>at!==test&&!['R','S','V'].includes(key))
  const held=all.filter(p=>!controls.includes(p)&&!hidden.includes(p))
  const regions={
    292425:[[74,156],[311,107],[396,83],[527,77],[707,101],[720,329],[458,361],[333,279],[99,282]],
    297497:[[77,166],[151,130],[286,155],[403,107],[546,87],[773,137],[829,306],[534,432],[223,351]],
    302569:[[55,109],[180,87],[254,73],[369,58],[593,142],[510,291],[198,345],[67,210]],
    307641:[[2,96],[126,60],[192,55],[320,41],[456,81],[481,140],[302,283],[34,264]]
  }
  const comparisons=Object.fromEntries(frames.map(at=>[at,{mask:regions[at].map(p=>p.map(v=>v*(at===start?5/3:2))),tolerance:7}]))
  return {obs,frames,controls,held,hidden,noise:5,ref:'PAS',tag:'pasFlight',source:'K0P2POrDTuc',start,test,
    origin:[-34.51703255,0,299.37224422],yaw:-1.096926365,
    surface:{width:150,depth:130,range:[1,28],minViews:4,maxError:1,weight:.135},
    replay:{spawn:[-57.94,245.35,0,0],minute:770,sky:'Overcast'},
    comparisons,checks:{rms:7.7,heldRms:8.9}}
})()
