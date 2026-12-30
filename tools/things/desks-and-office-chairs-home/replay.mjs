import {chromium} from 'playwright-core'
// The local views runner uses installed Chrome on hosts without the bundled build.
export async function replay(out,n){
  const args=process.argv,launch=chromium.launch
  try{
    chromium.launch=options=>launch.call(chromium,{...options,channel:'chrome'})
    process.argv=[...args.slice(0,2),out]
    await import('../../world/findings/spec-desks-and-office-chairs-home/seat.mjs?case='+n)
  }finally{process.argv=args;chromium.launch=launch}
}
