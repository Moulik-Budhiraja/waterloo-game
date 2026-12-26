import {existsSync,readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'

// The release Mac updates Chrome independently of the reference profile.
// Prefer the matching Chrome for Testing when installed with
// npx @puppeteer/browsers install chrome@<version> --path ~/.cache/puppeteer
// The verifier still checks the running browser's own reported version.
export function chrome(){
  if(process.platform==='darwin'&&process.arch==='arm64'){
    const ledger=JSON.parse(readFileSync(new URL('../performance-budget/ledger.json',import.meta.url)))
    const versions=new Set(Object.values(ledger.profiles).map(p=>p.browser))
    const [version]=versions
    if(versions.size===1&&/^\d+\.\d+\.\d+\.\d+$/.test(version)){
      const executablePath=join(homedir(),'.cache/puppeteer/chrome','mac_arm-'+version,'chrome-mac-arm64',
        'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
      if(existsSync(executablePath))return {executablePath}
    }
  }
  return {channel:'chrome'}
}
