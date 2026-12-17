import {connect} from './client.mjs'
import {pathToFileURL} from 'node:url'

const campus=['Campus',-50,-100], station=['University of Waterloo Station',44,-425], plaza=['University Shops Plaza',265,-240], park=['Waterloo Park',755,359], home=['Lester Street',449,-731]
const city='https://www.waterloo.ca/', uw='https://uwaterloo.ca/', grt='https://www.grt.ca/', stats='https://www.statcan.gc.ca/', region='https://www.regionofwaterloo.ca/'
const families=[
 ['fleet','Used cars and ownership',plaza,stats,'Group locally common makes, generations, body shapes and drivetrains by actual prevalence. Model a used purchase, key transfer, parking, wear, refuelling and resale with odometer fraud checks. Connect vehicle value and legal owner to theft reports and repair bills.'],
 ['bus-shift','Bus driver shifts',station,grt,'Drive an actual scheduled block. Board distinct waiting residents, handle capacity, doors, payment, mobility aids, late transfers and end-of-shift wages. A missed departure must change a passenger’s subsequent plans.'],
 ['rail-shift','ION operations',station,grt,'Operate on the existing track with signals, stops, dwell, headway and safe braking. Passengers transfer to buses or replan when service is delayed. Include both travel directions.'],
 ['cycles','Motorcycles and bicycles',plaza,city,'Distinguish rider geometry, steering, parking, road access, lighting and carrying capacity. Rent, mount, ride and return a bike. Contrast with a purchased motorcycle, helmet, pillion and fuel.'],
 ['retail','Walmart and retail stock',plaza,'https://www.walmart.ca/','Locate the nearest actual Waterloo branch with current primary evidence. This marker is a planning origin only. Establish extent and door before placement. Model shelf stock, baskets, checkout, receipts, returns, shrinkage and restocking shifts. Connect a household shopping list with budget and transport.'],
 ['people','Households and individual identity',home,stats,'Generate persistent linked households with distinct faces, builds, hairstyles, outfits, languages, resources, roles and relationships. Track who is at work, who shares a car, who handles a missed pickup, and who remembers help.'],
 ['animals','Pet ownership and care',park,city,'Build distinct anatomies, gaits, sizes, breed mixes, temperaments, ages and needs based on local evidence. A missed walk or lost animal should alter several household plans, permit a reunion and affect trust.'],
 ['response','Witnesses and dispatch',station,region,'Use line of sight, memory, severity, conflicting reports, dispatch from a reachable origin, travel in traffic, investigation, de-escalation, arrest, running away and loss of contact. No omniscient pursuit.'],
 ['custody','Custody and release',campus,region,'Create fictional game custody, calls, legal assistance, property storage, escape opportunities linked to inventory, release and repercussions for work or family. Abstract game checks only. No real bypass methods.'],
 ['devices','Phone and laptop services',campus,uw,'Make both devices access the same in-world accounts, jobs, messages, local search and listings. Support buying used equipment, meeting a seller and recovering access after loss.'],
 ['work','Employers and shifts',plaza,uw,'Integrate hiring, availability, training, schedules, breaks, lateness, pay, advancement and losing a job. Make one person’s absence generate a cover shift for another, with observable service effects.'],
 ['health','Injuries and recovery',campus,uw,'Connect falls, exhaustion and collisions to bystander assistance, clinic queues, transport home, reduced mobility and missed commitments. Model return to ordinary activity.'],
 ['repairs','Damage and repairs',home,city,'Give a destructible wall, glass and furnishings separate material, collision and damage states. Fire interrupts occupancy. Model evacuation, temporary closure and paid repair work through reopening.'],
 ['events','Clubs and public events',park,city,'Connect reservations, setup jobs, attendance, noise, closing, waste, rides home and next-day cleanup. Move or cancel for weather and conflicting commitments.'],
 ['learning','Courses and library loans',campus,uw,'Connect a timetable, room changes, borrowing a limited copy, study with another student, due dates, holds and graduation into paid work.'],
 ['supply','Food supply and waste',plaza,region,'Trace ingredient shipments to limited menu availability, cooking work, spoilage, donation, collection routes and interrupted restocking.']
]
export function systemJobs(existing=[]){
 const known=new Set(existing.map(t=>t.id))
 return families.flatMap(([key,title,[name,x,z],ref,goal])=>{
  const id='system-'+key
  const base={place:{name,x,z},pool:'host',refs:[ref,ref===stats?city:stats]}
  return [
   {...base,id,role:'research',title:title+' · Ground the simulation',instructions:goal+' Inspect shipped code and find recent local primary sources beyond these starting links. Quantify the real range and distribution, including uncommon cases. Separate estimated frequencies from observations. Deliver a machine-readable catalog and a concrete first playable sequence with named state owners, coordinates, dated links, constraints, failure and recovery. Include the integration contract in the summary.'},
   {...base,id:id+'-play',deps:[id],role:'build',title:title+' · Implement a playable sequence',instructions:goal+' Use the survey and current game APIs. Deliver runnable TypeScript, Blender source and GLB for new assets, integration patch and replay tests. Share resident, inventory, ownership, money and time state. Demonstrate consequences at two locations and after leaving and returning. Verify interruption, competing demand, a recovery path, touch and keyboard. Inspect real gameplay against dated references, submit close and context shots and report any gap. A standalone menu, recolors or a catalog cannot pass.'}
  ]
 }).filter(t=>!known.has(t.id))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const call=connect(undefined,process.env.WORLD_KEY_FILE)
 const tasks=systemJobs((await call('board')).tasks)
 if(tasks.length)await call('add',{tasks})
 console.log(tasks.length,'new simulation tasks')
}
