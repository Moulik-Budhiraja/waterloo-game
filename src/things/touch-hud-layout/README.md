# Adding a touch control

A new action near the player needs nothing here. Register it with `interaction-arbitration` and its button appears. Use this service for movement, vehicles and an extra action that must stay under the thumb.

Declare `touch-hud-layout` and `localized-text-system` in the feature's `requires`. Register once in setup, with the feature's own ID as the owner.

```ts
const touch = ctx.get<TouchLayout>('touch-hud-layout')
const text = ctx.get<TextService>('localized-text-system')
const bell = touch.register(ctx.id, {
  id: 'bell', role: 'auxiliary', mode: 'extension', mark: 'horn', binding: 'KeyV',
  name: text.ref('my-feature.bell.name'),
  input(e) { if (e.phase === 'down') ring() }
})
ctx.onCleanup(bell.remove)
bell.publish(0, {active: true, enabled: true})
```

| Role | Button | Notes |
|---|---|---|
| `vertical` | Jump | A body's own meaning, such as swimming up, or a handbrake. |
| `sprint` | Sprint | Replaces the run while it is active. |
| `steering` | The pad | `mode: 'transport'` only. `x` and `y` run from -1 to 1, right and forward. |
| `pedal` | Sprint (`throttle`), extra (`brake`) | `mode: 'transport'` only. Works while steering of the same owner is active. |
| `auxiliary` | Extra | Two or more share the button, and a list at the top chooses between them. |
| `annotation` | Interact or Primary | Gives a symbol and a short verb to a winner with the same `verb` and, if given, `provider`. No input. |

- `transport` controls take over every foot control while their steering is active. Then `body` comes before `extension`. Equal controls go by owner, then ID.
- Revisions are safe integers that rise from zero, also after `clear`. A refused publication returns false and leaves its revision free. After the largest one, remove the handle and register again. A removed handle does nothing.
- One press is one `serial`: `down`, `change` for the pad, then `up` or `cancel`. Never apply an effect on `cancel`. A new `target` or `terms`, `enabled: false`, a menu, travel or a turned screen cancels the press. A new name does not.
- Return a promise to keep the control busy until it settles. A rejection shows `reason` once. A client that throws loses its control.
- `read()` and `subscribe()` give the placed boxes, who has each cell and what is pressed. They are for drawing around the controls, not for input.

Marks come from `actions.ts`. Add an outline on the 24 px grid there when none fits.
