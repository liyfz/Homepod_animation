(function registerLedLayout(HP) {
  function buildLEDs(radius) {
    const leds = [];
    const innerRingRadius = radius * 0.27;
    const outerRingRadius = radius * 0.55;

    leds.push({ id: 0, x: 0, y: 0, ring: 0, angle: 0 });

    for (let i = 0; i < 6; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 3;
      leds.push({
        id: i + 1,
        x: Math.cos(angle) * innerRingRadius,
        y: Math.sin(angle) * innerRingRadius,
        ring: 1,
        angle,
      });
    }

    for (let i = 0; i < 12; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 6;
      leds.push({
        id: i + 7,
        x: Math.cos(angle) * outerRingRadius,
        y: Math.sin(angle) * outerRingRadius,
        ring: 2,
        angle,
      });
    }

    return leds;
  }

  HP.buildLEDs = buildLEDs;
})(window.HomePodLED);
