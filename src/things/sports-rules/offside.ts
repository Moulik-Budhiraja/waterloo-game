/** Where people and the ball are along the pitch, in metres from the halfway line, when the ball is played. After a throw-in, a
 *  goal kick or a corner nobody is offside. */
export type Spots=Readonly<{ball:number,people:Readonly<Record<string,number>>,from?:'throw'|'goal'|'corner'}>
/** Metres by which somebody may be ahead and still count as level (chosen). */
export const tolerance=.05
/** Teammates who are in the other half and nearer its goal line than both the ball and the second-last opponent. */
export function offside({ball,people,from}:Spots,by:string,mates:readonly string[],opponents:readonly string[],way:1|-1){
  if(from||!Number.isFinite(ball)||!people||typeof people!=='object')return []
  const at=(p:string)=>Number.isFinite(people[p])?people[p]*way:undefined
  const line=opponents.map(at).filter(u=>u!==undefined).sort((a,b)=>b-a)
  // Without two opponents to compare with nobody can tell.
  if(line.length<2)return []
  const level=Math.max(0,ball*way,line[1])+tolerance+1e-9
  return mates.filter(p=>p!==by&&(at(p)??-Infinity)>level)
}
