# Waterloo Walk offline patches

These changes are based on e2c2e2fd. The repository's working files and public board have not been changed. No release was attempted. The working comparison folder is an existing offline source directory, not a second checkout.

## Pick one patch sequence

* For terrain only, use the terrain-handoff branch. It transfers textures and geometry to their consumers, disposes unclaimed resources on rollback and reuses one validated grid during the same staging operation. It keeps the original startup data format. It includes three source files and a regression suite.
* To investigate the rendering and transfer experiments after applying the terrain patch, use the changes from terrain-handoff to build-level-of-detail. This step remains experimental.
* For both steps at once, use the build-level-of-detail branch. Do not apply it on top of the terrain patch. The resulting Git trees were checked for equality using a temporary index.

## Verification

The four isolated files were compared byte for byte against the result of applying the terrain patch to the base in a private index. Tests loaded these changes over unchanged base modules. The isolated patch passed [37 focused tests](offline-terrain-only.log) and [TypeScript](offline-terrain-typecheck.log). The full patch passed 118 focused tests and TypeScript on a separate rerun. Both runs omitted two tests requiring asset copying or a full pack. The 37 tests overlap the full set.

The [investigation report](offline-report.md) and [measurements](offline-results.json) cover the cumulative patch. Retained texture counts came from the instrumented game. They are not measured GPU memory savings. Desktop and emulated touch still failed 28 and 29 of 60 flight frames respectively during overview and transitions. One alternate resource state missed the timing threshold. The transfer experiment adds 88 requests on cold load and roughly 28 MB of optional uncompressed build payloads. Review real network performance and the two desktop resource states before considering a release. The eight-floor library construction remains synchronous.
