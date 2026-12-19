import type {Session} from './catalogue.ts'

// A programme owner follows its own series. Shared services span several programmes.
const filters:Record<string,(r:Session)=>boolean>={}
function share(names:string,test:(r:Session)=>boolean){
  for(const name of names.split(' '))filters[name]=test
}
share('news-outlets local-news-outlet events-listings-site poster-surfaces-and-flyers pole-banners-and-seasonal-decor church-and-school-letter-boards',r=>r.public)
share('event-structures',r=>Object.keys(r.inventory).length>0)
share('event-barricades',r=>!!r.inventory.barrier)
share('event-traffic-surges',r=>!!r.links.length||r.peak>=1000)
share('event-crowd-behaviour festival-and-party-costumes quest-lost-child',r=>r.peak>0)
share('comp-snow-sculpture',r=>r.series==='event-winter-carnival')
share('comp-cardboard-boat-race',r=>r.children.some(c=>c.key==='boat-race'))
share('job-event-staff',r=>r.workers>0&&r.category!=='gathering')
share('job-election-worker',r=>r.category==='election')
share('heist-festival-cash',r=>r.category==='festival'&&r.children.some(c=>c.key==='trading'))
share('waterloo-public-square',r=>r.site==='square'||r.site==='willis')
share('waterloo-cenotaph-and-memorials',r=>r.site==='waterloo-cenotaph')
share('oktoberfest-timeteller',r=>r.series.startsWith('event-oktoberfest-'))
share('kitchener-city-hall',r=>r.site==='city-hall')
share('major-event-operations',r=>r.category==='gathering'||r.peak>=1000)
share('emergency-alerts closures-and-snow-days',r=>r.cancellation.includes('storm'))
share('elections-and-council',r=>r.category==='election'||r.series==='event-council-meeting')
share('parks-operations',r=>['victoria','hilltop'].includes(r.site))
share('downtown-kitchener-flex-streetscape',r=>['king','city-hall'].includes(r.site))
share('stage-and-event-rigs',r=>!!r.inventory.stage)
share('market-stalls-and-vendor-tents',r=>!!r.inventory.stall)
share('recreation-registration-site',r=>r.admission==='registration'||r.category==='sports')
share('busker-and-live-music festival-and-holiday-sounds',r=>!!r.finale||!!r.cues?.length||r.children.some(c=>['music','concert','performance','dj'].includes(c.key)))
share('food-and-ice-cream-trucks',r=>r.children.some(c=>c.key==='food'))
share('limousines-party-buses-and-hearses',r=>r.category==='procession'||r.series==='event-convocation')
share('processions-and-convoys',r=>r.category==='procession')
export function serves(owner:string,r:Session){
  return r.series===owner||Object.hasOwn(filters,owner)&&filters[owner](r)
}
