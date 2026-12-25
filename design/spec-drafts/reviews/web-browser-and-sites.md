The checker passes ("Spec ready: 5 milestones") on `design\specs\web-browser-and-sites.md`. It is 9,904 words. I only traced code; nothing was run.

**Serious**
- Form event names repeated after a reload, but the carrier saves them forever, so sends would be free and real orders dropped. A random part is now required. (`src/things/phone-network-and-numbers/carrier.ts`)
- An `update` error releases this feature alone, without saving, and cleanup is too late to save. The draft said features stop only together. (`src/things/feature-modules/index.ts`)
- The milestone 1 probe used a service delivered in milestone 3. It is now split by milestone.
- Check 12 switched back to the first phone, which the game cannot do. (`src/device-market.ts`)
- Check 19 replaced a site held by another owner, which is refused. (`design/specs/in-game-web.md`)
- Check 9 shared one save between setups at 17:03 and 13:00, but the clock only moves forward. (`src/things/game-clock/index.ts`)
- The draft now says the web service, both shells and business sites are unbuilt, and which checks need a shell.

**Medium**
- Save limit raised from 96,000 to 120,000 characters; escaped titles can reach 112,784. (`src/things/feature-modules/storage.ts`)
- Tab skips a `textarea` without `tabindex`; form buttons could take the digit keys; `show` moves focus to the panel. (`src/things/ui-framework/panels.ts`, `thing.ts`)
- `closed` reports can arrive late because frames stop under the map, so layout cleanup now stops sound. (`src/main.ts`)
- Live rows now also pause for airplane mode and suspension. (`carrier.ts`)
- Page timing must include the carrier's save, measured with 1,000 charges. (`carrier.ts`)
- Check 13 must write its damaged save before the page loads. (`feature-modules/index.ts`)

**Low**
- The wide bar had no place for Go.
- The address field cut pasted `https://www.` addresses.
- The row order after the reload in check 10 was wrong.
- Device list keys are defined, and public computer lists stay in memory. (`src/things/phone-network-and-numbers/live.ts`)
- Without its shell, the laptop gets the narrow bar at 334 px. (`src/main.css`)

**NEEDS A RUNNING GAME**
- Page-open, Previous page and live-row times, including with 1,000 charges and 400 history rows.
- Bar layout, address wrapping and the estimated 6.5 px per character, including French at 200%.
- Views and signal at poses L, D and T, and the wide cameras.
- Focus order, screen-reader names and the on-screen keyboard.
- GTA V page timing, from watched footage.
