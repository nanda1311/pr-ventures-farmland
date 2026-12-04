(function () {
  var bear = document.getElementById('bear');
  if (!bear) return;

  var STOP_DELAY = 200;   // ms without scrolling before the bear turns to look at you
  var START_X = 12;       // starting position from the left edge

  // How far the bear moves per pixel scrolled.
  // Based on screen width, so the bear crosses the screen at a similar
  // pace on phones and desktops.
  function speed() {
    return Math.max(0.25, Math.min(0.6, window.innerWidth / 1800));
  }

  var targetX = START_X;
  var currentX = START_X;
  var lastY = window.scrollY;
  var timer = null;

  function bearWidth() {
    return bear.offsetWidth;
  }

  function setWalking(on) {
    bear.classList.toggle('walking', on);
    bear.classList.toggle('standing', !on);
  }

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    var d = y - lastY;
    lastY = y;
    if (d === 0) return;

    // scroll down = walk right, scroll up = walk left (both poses flip)
    bear.classList.toggle('left', d < 0);

    targetX += d * speed();

    // wrap around: leave one side, come back from the other
    if (targetX > window.innerWidth) {
      targetX = -bearWidth();
      currentX = targetX;
    } else if (targetX < -bearWidth()) {
      targetX = window.innerWidth;
      currentX = targetX;
    }

    setWalking(true);
    clearTimeout(timer);
    timer = setTimeout(function () {
      setWalking(false);
    }, STOP_DELAY);
  }, { passive: true });

  // keep the bear on screen if the window is resized or the phone is rotated
  window.addEventListener('resize', function () {
    if (targetX > window.innerWidth) {
      targetX = window.innerWidth - bearWidth();
      currentX = targetX;
    }
  });

  function frame() {
    currentX += (targetX - currentX) * 0.2;
    bear.style.transform = 'translateX(' + currentX.toFixed(1) + 'px)';
    requestAnimationFrame(frame);
  }
  frame();
})();