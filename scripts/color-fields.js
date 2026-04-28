(function registerColorFields(HP) {
  const { smoothstep, clamp01, valueNoise } = HP.math;

  function siriFlow(x, y, t, options = {}) {
    const speed = options.speed || 1;
    const brightness = options.brightness || 1;
    const alphaBoost = options.alphaBoost || 1;
    const localTime = t * speed;
    const radius = Math.hypot(x, y);
    const theta = Math.atan2(y, x);
    const swirlAmount = 0.9 * Math.sin(localTime * 0.7) + 0.5;
    const swirledTheta = theta + radius * swirlAmount + localTime * 0.5;
    let sx = Math.cos(swirledTheta) * radius;
    let sy = Math.sin(swirledTheta) * radius;

    const n1 = valueNoise(sx * 2 + localTime * 0.6, sy * 2 - localTime * 0.4);
    const n2 = valueNoise(sx * 1.5 - localTime * 0.4, sy * 1.5 + localTime * 0.7);
    sx += (n1 - 0.5) * 0.4;
    sy += (n2 - 0.5) * 0.4;

    const blobs = [
      { cx: Math.cos(localTime * 1.0) * 0.5, cy: Math.sin(localTime * 0.9) * 0.5, col: [0.2, 0.5, 1.0], rad: 0.45 },
      { cx: Math.cos(localTime * 1.25 + 2.0) * 0.45, cy: Math.sin(localTime * 1.15 + 1.0) * 0.45, col: [0.7, 0.2, 1.0], rad: 0.45 },
      { cx: Math.cos(localTime * 0.85 + 4.0) * 0.55, cy: Math.sin(localTime * 1.45 + 3.0) * 0.45, col: [1.0, 0.2, 0.55], rad: 0.42 },
      { cx: Math.cos(localTime * 1.1 + 5.5) * 0.45, cy: Math.sin(localTime * 0.75 + 2.5) * 0.45, col: [0.1, 0.95, 0.85], rad: 0.4 },
      { cx: Math.cos(localTime * 0.95 + 1.0) * 0.4, cy: Math.sin(localTime * 1.3 + 4.5) * 0.4, col: [1.0, 0.45, 0.1], rad: 0.4 },
    ];

    let r = 0;
    let g = 0;
    let b = 0;
    let weightSum = 0;

    for (const blob of blobs) {
      const distance = Math.hypot(sx - blob.cx, sy - blob.cy);
      const weight = Math.exp((-distance * distance) / (blob.rad * blob.rad));
      r += blob.col[0] * weight;
      g += blob.col[1] * weight;
      b += blob.col[2] * weight;
      weightSum += weight;
    }

    if (weightSum > 0) {
      r /= weightSum;
      g /= weightSum;
      b /= weightSum;
    }

    const gray = (r + g + b) / 3;
    const saturationBoost = 1.35;
    r = clamp01((gray + (r - gray) * saturationBoost) * brightness);
    g = clamp01((gray + (g - gray) * saturationBoost) * brightness);
    b = clamp01((gray + (b - gray) * saturationBoost) * brightness);

    const edge = smoothstep(1.0, 0.3, radius);
    const breath = 0.7 + 0.3 * Math.sin(localTime * 2.8);
    return [r, g, b, clamp01(edge * breath * alphaBoost)];
  }

  function fieldSiri(x, y, t) {
    return siriFlow(x, y, t);
  }

  function fieldThinking(x, y, t) {
    const radius = Math.hypot(x, y);
    const breath = 0.2 + 0.3 * (0.5 + 0.5 * Math.sin(t * 3.2));
    const value = breath * smoothstep(1.0, 0.0, radius);
    return [value, value, value, 1];
  }

  function fieldSpeaking(x, y, t) {
    return siriFlow(x, y, t, {
      speed: 1.75,
      brightness: 1.22,
      alphaBoost: 1.18,
    });
  }

  function fieldSetup(x, y, t) {
    const radius = Math.hypot(x, y);
    const theta = Math.atan2(y, x);
    const easedSweep = t * 2.925 + Math.sin(t * 1.35) * 0.22 + Math.sin(t * 2.7 + 0.7) * 0.05;
    const ring = smoothstep(0.28, 0.52, radius) * smoothstep(1.0, 0.66, radius);

    let delta = theta - easedSweep;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));

    const head = Math.exp(-delta * delta * 4.8);
    const tailDistance = (easedSweep - theta + Math.PI * 2) % (Math.PI * 2);
    const tailWindow = smoothstep(4.4, 0.0, tailDistance);
    const tail = Math.exp(-Math.pow(tailDistance, 1.25) * 0.72) * tailWindow;
    const ringFloor = ring * 0.09;
    const comet = clamp01(head * 0.9 + tail * 0.82);
    const softDisc = Math.exp(-radius * radius * 5.5) * 0.025;
    const value = clamp01((ringFloor + comet * ring * 0.82) + softDisc);
    return [value, value, value * 1.04, 1];
  }

  function fieldWhite(x, y, t) {
    const radius = Math.hypot(x, y);
    const beat = Math.pow(0.5 + 0.5 * Math.sin(t * 0.82), 2.2);
    const secondaryBeat = Math.pow(0.5 + 0.5 * Math.sin(t * 1.64 + 0.7), 6) * 0.08;
    const value = (0.24 + beat * 0.22 + secondaryBeat) * Math.exp(-radius * radius * 2.0);
    return [value, value, value, 1];
  }

  function fieldReset(x, y, t) {
    const radius = Math.hypot(x, y);
    const theta = Math.atan2(y, x);
    const sweep = (t * 2.2) % (Math.PI * 2);
    let delta = theta - sweep;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));

    let beam = Math.exp(-delta * delta * 4);
    if (delta < 0) {
      beam = Math.max(beam, Math.exp(delta * 2.5));
    }

    const ring = smoothstep(0.2, 0.5, radius) * smoothstep(1.0, 0.7, radius);
    const value = beam * ring * 0.9;
    return [value, value * 0.1, value * 0.1, 1];
  }

  function fieldOff() {
    return [0, 0, 0, 0];
  }

  HP.fields = {
    siri: fieldSiri,
    thinking: fieldThinking,
    speaking: fieldSpeaking,
    setup: fieldSetup,
    white: fieldWhite,
    reset: fieldReset,
    off: fieldOff,
  };
})(window.HomePodLED);
