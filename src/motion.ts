// One answer to whether movement on screen should be reduced. The player's
// choice wins. Without one the device decides, even when it changes in play.
export type Motion='device'|'on'|'off'
let choice:Motion='device',query:MediaQueryList|undefined,shown:boolean|undefined
const listeners=new Set<()=>void>()
function answer(){
  if(choice!=='device')return choice==='on'
  query??=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  return !!query?.matches
}
// Styles follow a class, because a media query cannot know the choice. The
// browser reports a change on the device a frame late, so every reader checks.
export function reduced(){
  const now=answer()
  if(now!==shown){
    shown=now
    globalThis.document?.documentElement?.classList?.toggle('reduce-motion',now)
    for(const fn of [...listeners])try{fn()}catch(error){console.error('motion',error)}
  }
  return now
}
export function setMotion(value:Motion){choice=value;reduced()}
export const motion=()=>choice
// Called when the answer changes, whoever changed it.
export function onMotion(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}}
reduced()
query?.addEventListener?.('change',reduced)
