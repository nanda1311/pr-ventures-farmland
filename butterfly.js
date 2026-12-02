(function () {
  const el = document.getElementById('butterfly');
  const wings = document.getElementById('wings');
  if (!el || !wings) return;

  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  let pos = { x: mouse.x - 200, y: mouse.y - 120 };
  let vel = { x: 0, y: 0 };
  let angle = 0;          // degrees, 0 = nose pointing up
  let flapPhase = 0;
  let flapFreq = 3;       // flaps per second (changes smoothly)
  let lastMove = performance.now();
  let t0 = performance.now();

  addEventListener('pointermove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    lastMove = performance.now();
  });

  // shortest rotation direction so it never spins the long way round
  function shortestAngle(from, to) {
    return ((to - from + 540) % 360) - 180;
  }

  function frame(now) {
    const dt = Math.min((now - t0) / 1000, 0.05);
    t0 = now;

    const dx = mouse.x - pos.x;
    const dy = mouse.y - pos.y;
    const dist = Math.hypot(dx, dy);
    const idle = (now - lastMove) > 500;     // cursor resting for 0.5s
    const landed = idle && dist < 6;

    if (landed) {
      // settle onto the cursor
      vel.x *= 0.8;
      vel.y *= 0.8;
      pos.x += (mouse.x - pos.x) * 0.15;
      pos.y += (mouse.y - pos.y) * 0.15;
    } else {
      // steer toward cursor (softer when close)
      const pull = Math.min(dist / 120, 1) * 2000;
      if (dist > 0.1) {
        vel.x += (dx / dist) * pull * dt;
        vel.y += (dy / dist) * pull * dt;
      }
      // fluttery wobble, fades out near the cursor
      const wob = Math.min(dist / 80, 1) * 140;
      vel.x += Math.sin(now / 130) * wob * dt;
      vel.y += Math.cos(now / 170) * wob * dt;
      // drag
      const drag = Math.pow(0.04, dt);
      vel.x *= drag;
      vel.y *= drag;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;
    }

    // turn toward direction of travel (or toward cursor when slow)
    const speed = Math.hypot(vel.x, vel.y);
    if (!landed && (speed > 25 || dist > 30)) {
      const target = Math.atan2(
        speed > 25 ? vel.y : dy,
        speed > 25 ? vel.x : dx
      ) * 180 / Math.PI + 90;
      angle += shortestAngle(angle, target) * Math.min(dt * 8, 1);
    }

    // wings: fast when flying, slow when landed (never stops)
    const targetFreq = landed ? 0.7 : 2 + Math.min(speed / 150, 1.5);
    flapFreq += (targetFreq - flapFreq) * Math.min(dt * 4, 1);
    flapPhase += flapFreq * dt * Math.PI * 2;

    const open = landed
      ? 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(flapPhase))
      : 0.15 + 0.85 * Math.abs(Math.cos(flapPhase));

    wings.setAttribute(
      'transform',
      'translate(50 0) scale(' + open.toFixed(3) + ' 1) translate(-50 0)'
    );

    el.style.transform =
      'translate(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px) rotate(' + angle.toFixed(1) + 'deg)';

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();