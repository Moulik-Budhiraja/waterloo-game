// Published capacities and room uses, distinct from the number of
// physical chairs shown on the working plans.
// uwaterloo.ca/engineering-event-spaces/sites/default/files/uploads/documents/e7-space-booking-master_1.pdf
// uwaterloo.ca/engineering-ideas-clinic/ideas-clinic-room-bookings
// uwaterloo.ca/mechanical-mechatronics-engineering-information-technology/teaching-tools-and-facilities
const first=[
  [1327,26,'STC',[-32.64,8.37,-23.55,14.62],2,[[-32.82,13.73],[-23.36,9.08]],4],
  [1331,26,'STC',[-32.64,14.96,-23.55,21.94],0,[[-32.82,15.84],[-23.36,21.25]],4],
  [1427,200,'IDEAS',[14.69,.05,35.4,18.19],1,[[16.53,-.11],[16.49,22.02],[35.62,16.33]],5],
  [1437,60,'IDEAS',[35.63,.58,45.81,22.04],-1,[[35.62,16.33]],5]
]
const second=[
  [2317,65,'STC',[-32.2,.61,-19.81,8.89],1,[[-22.24,.44],[-19.73,8.62]],6],
  [2324,32,'STC',[-45.48,.14,-35.72,7.31],-1,[[-36.1,-1.5]],5],
  [2328,32,'STC',[-45.48,7.68,-35.72,14.91],-1,[[-36.17,16.47]],5],
  [2409,108,'IDEAS',[14.72,.13,27.23,15.05],1,[[15.26,.79],[26.08,14.21]],5]
]
const third=[
  [3343,123,'FTS',[-38.91,.12,-22.47,14.87],0,[[-39.03,1.19],[-39.03,6.73],[-23.6,10.83]],7,.826],
  [3353,123,'FTS',[-22.32,.12,-5.92,14.87],0,[[-12.65,-.15],[-7.91,-.15],[-21.18,10.83]],7,.826]
]
const fourth=[
  [4043,144,'FTS',[-40.33,1.4,-23.29,14.97],0,[[-39.36,.85],[-36.92,15.12],[-27.48,15.12]],7,.704],
  [4053,144,'FTS',[-23.04,1.4,-5.97,14.97],0,[[-7.57,.87],[-19.37,15.12],[-9.38,15.12]],7,.704],
  [4417,144,'FTS',[14.74,1.4,30.97,14.94],0,[[15.3,.85],[17.42,15.12],[26.18,15.12]],7,.704],
  [4433,57,'STC',[31.16,.1,42.81,7.32],-1,[[31.76,.76],[42.82,.84]],6],
  [4437,57,'STC',[31.16,7.63,42.81,14.94],-1,[[31.77,14.19],[42.82,14.14]],6]
]
const fifth=fourth.slice(0,2).map(([id,...p])=>[id+1300,...p])
const seventh=[
  [7303,60,'STC',[-18.03,1.12,-4.13,7.83],1,[[-7.01,1.07],[-4.04,6.29]],7],
  [7363,60,'STC',[-18.03,8.29,-4.13,14.84],1,[[-15.86,14.64],[-4.04,9.91]],7]
]
// https://uwaterloo.ca/sedra-student-design-centre/facilities
// 2004 opens directly off the glazed return at the end of 2812.
const design=[
  [2004,60,'STC',[-52.22,52.27,-43.594,63.936],0,[],6],
  [2103,12,'SEM',[4.389,35.774,9.68,39.827],1,[[8.66,39.91]],2]
]
const five=[
  [3101,114,'STC',[23.69,42.9,34.11,58.87],0,[[26.83,42.77],[32.34,59.02]],10],
  [3102,118,'STC',[11.92,43.11,22.72,58.01],0,[[18.03,42.77],[21.38,58.11]],10],
  [3052,20,'SEM',[-14.81,42.16,-5.96,48.68],-1,[[-13.63,42.85]],3]
]
export function engineeringRooms(seven,n,marks){
  const list=seven?[[],first,second,third,fourth,fifth,[],seventh][n]:n===2?design:n===3?five:[]
  return list.map(([id,capacity,layout,box,a,targets,rows,rise])=>{
    const [x,z,u,v]=box
    const doors=marks.filter(([x,z])=>targets.some(([u,v])=>Math.hypot(x-u,z-v)<.648))
      .map(([p,q,rev])=>[p,q,rev?p<(x+u)/2?-1:1:q<(z+v)/2?2:0])
    return {id:String(id),capacity,layout,box,a,rows,rise,doors}
  })
}
