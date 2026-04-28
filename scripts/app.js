(function startHomePodApp(HP) {
  const stage = document.getElementById('stage');
  const renderer = new HP.HomePodRenderer({
    stage,
    fieldCanvas: document.getElementById('fieldLayer'),
    ledCanvas: document.getElementById('ledLayer'),
    coreCanvas: document.getElementById('coreLayer'),
    fields: HP.fields,
  });

  const controls = HP.createHomePodControls({
    stage,
    interactButton: document.getElementById('interactBtn'),
    modeButtons: Array.from(document.querySelectorAll('button[data-mode]')),
    showRawInput: document.getElementById('showRaw'),
    showLabelsInput: document.getElementById('showLabels'),
  });

  function resize() {
    renderer.resize();
  }

  function loop() {
    const modeTime = (performance.now() - controls.modeStartedAt) / 1000;
    renderer.render(modeTime, controls.mode, {
      showRaw: controls.showRaw,
      showLabels: controls.showLabels,
    });
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  loop();
})(window.HomePodLED);
