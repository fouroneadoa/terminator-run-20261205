// TERMINATOR RUN — keyboard input for live play.
// X crosses into the dark, L holds the light, D digs, S scans, B banks at a
// dawn gate, I de-ices. Arrow keys drive the rover along the terminator.

export function createInput() {
  const keys = new Set();
  const pressed = new Set();

  function onKeyDown(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
      e.preventDefault();
    }
    if (!e.repeat) pressed.add(k);
    keys.add(k);
  }

  function onKeyUp(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys.delete(k);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    held(k) { return keys.has(k); },
    /** True once per physical press; the game loop clears it after reading. */
    wasPressed(k) { return pressed.has(k); },
    endFrame() { pressed.clear(); },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
