(function registerControls(HP) {
  const LONG_PRESS_MS = 450;
  const TRIGGER_DURATION_MS = 2500;
  const DEFAULT_MODE = 'setup';

  function createHomePodControls({
    stage,
    interactButton,
    modeButtons,
    showRawInput,
    showLabelsInput,
  }) {
    const state = {
      mode: DEFAULT_MODE,
      modeStartedAt: performance.now(),
      showRaw: false,
      showLabels: false,
    };

    let pressTimer = null;
    let revertTimer = null;
    let isLongPressing = false;

    function clearInteractionTimers() {
      clearTimeout(pressTimer);
      clearTimeout(revertTimer);
      pressTimer = null;
      revertTimer = null;
      isLongPressing = false;
      interactButton.classList.remove('pressing');
    }

    function clearActiveButtons() {
      for (const button of [interactButton, ...modeButtons]) {
        button.classList.remove('active');
      }
    }

    function setMode(mode, activeButton) {
      state.mode = mode;
      state.modeStartedAt = performance.now();
      clearActiveButtons();
      if (activeButton) {
        activeButton.classList.add('active');
      }
    }

    function setDefaultMode() {
      setMode(DEFAULT_MODE, interactButton);
    }

    function scheduleRevert() {
      clearTimeout(revertTimer);
      revertTimer = setTimeout(() => {
        setDefaultMode();
      }, TRIGGER_DURATION_MS);
    }

    function triggerClick() {
      setMode('thinking', interactButton);
      scheduleRevert();
    }

    function triggerLongPress() {
      setMode('siri', interactButton);
      isLongPressing = true;
      interactButton.classList.add('pressing');
    }

    function endLongPress() {
      if (!isLongPressing) return;
      isLongPressing = false;
      interactButton.classList.remove('pressing');
      setDefaultMode();
    }

    for (const button of modeButtons) {
      button.addEventListener('click', () => {
        setMode(button.dataset.mode, button);
        clearInteractionTimers();
      });
    }

    showRawInput.addEventListener('change', (event) => {
      state.showRaw = event.target.checked;
      stage.classList.toggle('raw', state.showRaw);
    });

    showLabelsInput.addEventListener('change', (event) => {
      state.showLabels = event.target.checked;
    });

    interactButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      isLongPressing = false;
      clearTimeout(revertTimer);
      setDefaultMode();

      pressTimer = setTimeout(() => {
        triggerLongPress();
        pressTimer = null;
      }, LONG_PRESS_MS);
    });

    interactButton.addEventListener('pointerup', (event) => {
      event.preventDefault();

      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = null;
        triggerClick();
        return;
      }

      if (isLongPressing) {
        endLongPress();
        return;
      }

      triggerClick();
    });

    interactButton.addEventListener('pointerleave', () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = null;
        setDefaultMode();
      }

      if (isLongPressing) {
        endLongPress();
      }
    });

    interactButton.addEventListener('dblclick', (event) => {
      event.preventDefault();
    });

    setDefaultMode();

    return state;
  }

  HP.createHomePodControls = createHomePodControls;
})(window.HomePodLED);
