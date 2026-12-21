# Publishing a HUD reading

Declare `hud-core-readouts` and `localized-text-system` in the consumer's `requires`. Attach once in setup. Use the feature's own ID as the owner and give each channel a stable local ID.

```ts
const hud = ctx.get<HudReadouts>('hud-core-readouts')
const text = ctx.get<TextService>('localized-text-system')
const score = hud.attach(ctx.id, 'score', 'balance')
ctx.onCleanup(score.remove)

function updateScore(revision: number, team: string, points: number) {
  return score.publish(revision, {
    name: text.ref('hud-core-readouts.extension.score', {team: {literal: team}}),
    value: text.ref('hud-core-readouts.extension.points', {points}),
    urgency: 'ordinary',
    lifetime: 'active'
  })
}
```

Call `score.clear(nextRevision)` when play ends. Revisions are strictly increasing safe integers starting at zero. Replace the handle after the maximum revision. A rejected publication returns false and leaves the revision available. A removed handle stays inert. Submit catalogue references for public text. Use literal parameters for names. The service accepts no icons, markup, controls or callback fields.

- Use `balance` for a score, turn, record or wanted warning and `status` for a body-related reading. An optional `fraction` ranges from 0 through 1. Each panel keeps core rows first, then up to two complete rows. Warnings precede ordinary readings. Ties use owner then local ID. Wallet and `review()` include overflow.
- Use `active` for an ongoing activity or warning. Use `change` for a result that clears after 3,200 ms. Repeating identical data never extends the deadline. Suppression discards transient results.
- Sprint and stamina publishes `{current, maximum}` to `stamina`. Wetness, weather responses and food effects own the boolean channels `wet`, `cold` and `drunk`. The held-item wheel can publish `{id, name}` to `hand` only for the current `read().hand.id`. The label never equips an item.
- Damage feedback, crosshair and visual sound indicators can use `read()` and `subscribe()` for fractions, low flags, hand identity, suppression and the protected aim rectangle. Touch layout reserves its own controls with `Ui.reserve` and reads `status` and `balance` after layout. Rectangles use CSS pixels. An absent rectangle means no visible panel.
- Arrest screens and photo mode acquire `const release = hud.suppress(ctx.id, reason)` before taking over the screen. Call `release()` in cleanup, including on cancellation. Each handle is independent. Account readings remain in cents and confer no spending authority.
