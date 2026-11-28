// Gobble Dash — keyboard and mouse input, read fresh every frame.
// Space / W / Up / click: jump (and confirm on menus). Shift: dash.
// S / Down: duck into a hay bale to hide. P or Esc: pause. M: mute.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_JUMP = 'jump';
export const ACTION_DASH = 'dash';
export const ACTION_HIDE = 'hide';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let mouse = { x: 0, y: 0, clicked: false };
  let clicked = false;

  const KEY_ACTIONS = {
    Space: ACTION_JUMP,
    KeyW: ACTION_JUMP,
    ArrowUp: ACTION_JUMP,
    ShiftLeft: ACTION_DASH,
    ShiftRight: ACTION_DASH,
    KeyS: ACTION_HIDE,
    ArrowDown: ACTION_HIDE,
    KeyP: ACTION_PAUSE,
    Escape: ACTION_PAUSE,
    KeyM: ACTION_MUTE,
    Enter: ACTION_CONFIRM,
    KeyR: ACTION_CONFIRM,
  };

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }

  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action) held.delete(action);
  }

  function onMouseDown(event) {
    const rect = canvas.getBoundingClientRect();
    mouse = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
      clicked: true,
    };
    clicked = true;
    pressed.add(ACTION_JUMP);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    /** True while the action's key is held down. */
    held(action) { return held.has(action); },
    /** True only on the frame the action was first pressed. */
    pressed(action) { return pressed.has(action); },
    /** The latest mouse click position (canvas pixels), or null. */
    mouseClick() {
      if (!clicked) return null;
      clicked = false;
      return { x: mouse.x, y: mouse.y };
    },
    /** The mouse position of the latest click, for button hover checks. */
    mouse() { return mouse; },
    /** Clear the one-frame presses; call once per frame after reading input. */
    endFrame() { pressed.clear(); },
  };
}
