// A spec that passes the curator check, with the given number of milestones.
export function spec(steps=1){
 const filler=Array.from({length:120},(_,i)=>'Measured value '+i+' is 1.2 m and comes from the city aerial.').join(' ')
 const list=Array.from({length:steps},(_,i)=>({title:'Step '+(i+1),goal:'Build and place every instance of part '+(i+1)+' in its district.'}))
 const checks=list.map((_,i)=>(i+1)+'. Milestone '+(i+1)+': stand at 10 m east and 20 m south at 10:00 and see the poles at 8 m spacing.').join('\n')
 return ['# Street lights','## Summary',filler,'## References','- https://example.org/photo.jpg, 2026, shows the pole and head.',
  '## Player experience','The player sees evenly spaced poles with warm light at night along every street they walk.',
  '## Behaviour and numbers','Poles are 8.5 m tall, chosen from the city standard drawing, with 30 m spacing on arterials.',
  '## States and edge cases','Lights switch on at civil dusk and off at civil dawn, and broken heads stay dark until repaired.',
  '## Interfaces','Provides a list of light positions to the night lighting item and reads placement data.',
  '## Coverage','Every public street in the playable area, about 4,000 poles, placed from city open data.',
  '## Art direction','Galvanised steel poles with cobra heads, rendered beside the approved street light reference asset.',
  '## Milestones','```json',JSON.stringify(list),'```','## Acceptance checks',checks+'\n'+(steps+1)+'. Milestone 1: frame time stays under 16 ms on the reference laptop.\n'+(steps+2)+'. Milestone 1: no pole stands in a walking path at 10 random sample points.',
  '## Out of scope','Traffic signals belong to the traffic signal item and are not part of this spec.'].join('\n')
}
