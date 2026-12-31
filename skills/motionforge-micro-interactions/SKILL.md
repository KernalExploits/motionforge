---
name: motionforge-micro-interactions
description: "Design and implement subtle button, field, feedback and pointer interactions with CSS or WAAPI. Use for responsive interaction polish that reinforces an actual UI state."
license: MIT
---
# Micro-interactions

1. List the state machine: idle, hover/focus, pressed, pending, success and error. Tie feedback to real actions rather than arbitrary timers.
2. Use native button controls for activation and CSS for simple transitions. Gate pointer-specific effects by pointer/hover capabilities; keyboard receives equivalent feedback.
3. Avoid pointer attraction moving hit targets, excessive bounce or relying on color alone. Keep layout stable while updating labels.
4. If JavaScript motion is necessary, cancel previous animations on re-entry and clean listeners on unmount. Under reduced motion preserve state feedback without movement.
5. Never simulate success before the operation resolves; expose status live region for asynchronous actions.

## Verify
- Use Tab, Enter, Space, touch and mouse.
- Check pending/error/success and rapid clicks; no duplicate operation.
- Toggle reduced motion; status remains visible and layout does not jump.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
