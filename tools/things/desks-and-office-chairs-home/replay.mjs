import {chromium} from 'playwright-core'
// The local views runner uses installed Chrome on hosts without the bundled build.
export async function replay(out,n){
  const args=process.argv,launch=chromium.launch
  try{
    chromium.launch=options=>launch.call(chromium,{...options,...launchOptions(options.args)})
    process.argv=[args[0],args[1]??"replay",out]
    await import('../../world/findings/spec-desks-and-office-chairs-home/seat.mjs?case='+n)
  }finally{process.argv=args;chromium.launch=launch}
}

export function launchOptions(args){
  if(process.platform!=='linux')return {channel:'chrome',args}
  const flags=args.filter(a=>!a.includes('metal'))
  if(process.env.VK_ICD_FILENAMES)flags.push('--use-angle=vulkan','--enable-features=Vulkan')
  return {executablePath:chromium.executablePath(),args:flags}
}
