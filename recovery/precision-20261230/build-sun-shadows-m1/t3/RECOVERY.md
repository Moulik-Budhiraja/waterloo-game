BLOCKED — design/specs/sun-shadows.md milestone 1. Offline only. Before ANY future apply/test/upload/submit verify nobody else completed it and obtain a fresh eligible claim for build-sun-shadows-m1. Never reuse this extraction as a claim. No board action taken.

See patch-verify.log: independent binary/full-index patches verified byte-for-byte against 94a53869 and e2c2e2fd in private storage. 01-patio-localization.patch already present on e2c2e2fd; skip there. 02-windows-three.patch shared Windows prerequisite, not part of task. 03-sun-shadows-m1.patch task only. After authorization from fresh source PowerShell:
```
$r="$HOME\.waterloo-walk\work\runs\build-sun-shadows-m1\t3"
git apply --check "$r\03-sun-shadows-m1.patch"
git apply "$r\03-sun-shadows-m1.patch"
cmd.exe /d /c 'call %USERPROFILE%\.waterloo-tools\activate.cmd && set WORLD_SLOTS=2&& node %USERPROFILE%\.waterloo-walk\work\runs\build-sun-shadows-m1\t3\precision-heavy.cjs cmd.exe /d /c npm run check'
```
Use same wrapper replacing `cmd.exe /d /c npm run check` with `node tools/things/sun-shadows/check.mjs --case all --out ../fresh` and `node tools/things/sun-shadows/compare.mjs ../fresh`. Resolve prerequisites separately first. No upload until all checks pass.

120 tests recovery-tests.log, typecheck recovery-ts.log, audit-final.log, stock.log passed. diagnose.log unbound Paving UBO Windows separators fixed; real-d1.log and settled.log now pass both warm gates but Chrome109 SwiftShader Vulkan finishToSerial timeout GL1282 at C, inspected black evidence/d1C.png INVALID, no W. Cases 1-4 NOT certified. See report.txt for implementation, references and limitations. Retry on Metal. No valid demo/context.