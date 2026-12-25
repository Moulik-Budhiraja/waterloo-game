import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
const launch=chromium.launch.bind(chromium)
if(process.env.CHROME_PATH||!existsSync(chromium.executablePath())){
  chromium.launch=opts=>launch({...opts,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
}
await import('../../world/findings/spec-bedrooms-generator/baseline.mjs')
