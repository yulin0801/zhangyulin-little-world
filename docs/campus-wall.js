const clamp = value => Math.max(0, Math.min(1, value));

function readLayout(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {}
  return {};
}

function mountWall(board) {
  const key = 'yulin.campus-wall.v1.' + board.dataset.campusWall;
  const reset = board.parentElement.querySelector('[data-wall-reset]');
  const layout = readLayout(key);
  let front = 0;
  let drag = null;
  let suppressClick = false;
  let animation = 0;

  function place(card, x, y, z) {
    card.style.setProperty('--wall-x', clamp(x));
    card.style.setProperty('--wall-y', clamp(y));
    card.style.zIndex = String(z);
    card.classList.add('is-placed');
  }
  for (const card of board.querySelectorAll('[data-wall-key]')) {
    const saved = layout[card.dataset.wallKey];
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      const z = Number.isSafeInteger(saved.z) && saved.z > 0 ? saved.z : 1;
      place(card, saved.x, saved.y, z);
      front = Math.max(front, z);
      reset.hidden = false;
    }
  }
  function save(card) {
    layout[card.dataset.wallKey] = {
      x: Number(card.style.getPropertyValue('--wall-x')),
      y: Number(card.style.getPropertyValue('--wall-y')),
      z: Number(card.style.zIndex)
    };
    reset.hidden = false;
    // Save only this card, so a different tab's last move stays intact.
    try {
      const stored = readLayout(key);
      stored[card.dataset.wallKey] = layout[card.dataset.wallKey];
      localStorage.setItem(key, JSON.stringify(stored));
    } catch {}
  }
  function geometry(card) {
    const boardRect = board.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    const style = getComputedStyle(board);
    const padX = parseFloat(style.paddingLeft);
    const padY = parseFloat(style.paddingTop);
    return {
      left: boardRect.left + board.clientLeft + padX,
      top: boardRect.top + board.clientTop + padY,
      roomX: Math.max(1, board.clientWidth - card.offsetWidth - 2 * padX),
      roomY: Math.max(1, board.clientHeight - card.offsetHeight - 2 * padY),
      cardLeft: rect.left + (rect.width - card.offsetWidth) / 2,
      cardTop: rect.top + (rect.height - card.offsetHeight) / 2
    };
  }
  function updateDrag() {
    if (!drag?.moved) return;
    const frame = geometry(drag.card);
    place(drag.card, (drag.x - drag.grabX - frame.left) / frame.roomX,
      (drag.y - drag.grabY - frame.top) / frame.roomY, front);
  }
  function scrollAtEdge() {
    animation = 0;
    if (!drag?.moved || !board.isConnected) return;
    const edge = Math.min(60, innerHeight * .1);
    const speed = drag.y < edge ? -Math.ceil((edge - drag.y) / 5)
      : drag.y > innerHeight - edge ? Math.ceil((drag.y - innerHeight + edge) / 5) : 0;
    if (!speed) return;
    const before = window.scrollY;
    window.scrollBy({top: Math.max(-16, Math.min(16, speed)), behavior:'instant'});
    if (window.scrollY !== before) { updateDrag(); animation = requestAnimationFrame(scrollAtEdge); }
  }
  board.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    suppressClick = false;
    const card = event.target.closest('.campus-wall-card');
    if (!card) return;
    const frame = geometry(card);
    drag = {card, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      startX:event.clientX, startY:event.clientY, grip:!!event.target.closest('[data-wall-grip]'),
      grabX:event.clientX - frame.cardLeft, grabY:event.clientY - frame.cardTop, moved:false};
    card.setPointerCapture(event.pointerId);
  });
  board.addEventListener('pointermove', event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.moved) {
      const dx = drag.x - drag.startX, dy = drag.y - drag.startY;
      if (Math.hypot(dx, dy) < 7) return;
      // Leave a vertical swipe on the print to the browser. The pin accepts movement in either direction.
      if (event.pointerType === 'touch' && !drag.grip && Math.abs(dy) >= Math.abs(dx)) return;
      drag.moved = true;
      front++;
      drag.card.classList.add('is-dragging');
    }
    updateDrag();
    if (!animation) animation = requestAnimationFrame(scrollAtEdge);
  });
  function finish(event) {
    if (!drag || drag.pointer !== event.pointerId) return;
    const {card, moved} = drag;
    if (moved) {
      suppressClick = true;
      save(card);
      card.classList.remove('is-dragging');
    }
    cancelAnimationFrame(animation);
    animation = 0;
    drag = null;
  }
  board.addEventListener('pointerup', finish);
  board.addEventListener('pointercancel', finish);
  board.addEventListener('lostpointercapture', finish);
  board.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }
  }, true);
  board.addEventListener('keydown', event => {
    const moves = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
    const move = moves[event.key];
    const card = event.target.closest('.campus-wall-card');
    if (!move || !card) return;
    event.preventDefault();
    const frame = geometry(card);
    const distance = event.shiftKey ? 40 : 12;
    place(card, (frame.cardLeft - frame.left + distance * move[0]) / frame.roomX,
      (frame.cardTop - frame.top + distance * move[1]) / frame.roomY, ++front);
    save(card);
  });
  reset.addEventListener('click', () => {
    for (const card of board.querySelectorAll('.is-placed')) {
      card.style.removeProperty('--wall-x');
      card.style.removeProperty('--wall-y');
      card.style.removeProperty('z-index');
      card.classList.remove('is-placed');
      delete layout[card.dataset.wallKey];
    }
    try { localStorage.removeItem(key); } catch {}
    front = 0;
    reset.hidden = true;
    board.querySelector('.campus-wall-card')?.focus({preventScroll:true});
  });
}

export function mountCampusWalls(root) {
  root.querySelectorAll('[data-campus-wall]').forEach(mountWall);
}
