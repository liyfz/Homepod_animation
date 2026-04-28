(function registerRenderer(HP) {
  const { clamp01 } = HP.math;

  class HomePodRenderer {
    constructor({ stage, fieldCanvas, ledCanvas, coreCanvas, fields }) {
      this.stage = stage;
      this.fieldCanvas = fieldCanvas;
      this.ledCanvas = ledCanvas;
      this.coreCanvas = coreCanvas;
      this.fields = fields;
      this.fieldContext = fieldCanvas.getContext('2d');
      this.ledContext = ledCanvas.getContext('2d');
      this.coreContext = coreCanvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.centerX = 0;
      this.centerY = 0;
      this.radius = 0;
      this.leds = [];
    }

    resize() {
      const rect = this.stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;

      for (const canvas of [this.fieldCanvas, this.ledCanvas, this.coreCanvas]) {
        canvas.width = this.width * dpr;
        canvas.height = this.height * dpr;
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
        canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      this.centerX = this.width / 2;
      this.centerY = this.height / 2;
      this.radius = Math.min(this.width, this.height) / 2;
      this.leds = HP.buildLEDs(this.radius);
    }

    render(time, mode, options) {
      const showRaw = options.showRaw;
      const showLabels = options.showLabels;
      const field = this.fields[mode] || this.fields.off;

      this.clear();
      this.drawFieldLayer(field, time, showRaw);
      this.drawLedLayer(field, time, showRaw, showLabels);
      this.drawCoreLayer(field, time, showRaw);
    }

    clear() {
      this.fieldContext.clearRect(0, 0, this.width, this.height);
      this.ledContext.clearRect(0, 0, this.width, this.height);
      this.coreContext.clearRect(0, 0, this.width, this.height);
    }

    clipDisc(context) {
      context.beginPath();
      context.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
      context.clip();
    }

    ledSample(led, field, time) {
      const nx = led.x / this.radius;
      const ny = led.y / this.radius;
      return field(nx, ny, time);
    }

    drawFieldLayer(field, time, showRaw) {
      if (showRaw) return;

      const ctx = this.fieldContext;
      ctx.save();
      this.clipDisc(ctx);
      ctx.globalCompositeOperation = 'lighter';

      const fieldHaloRadius = this.radius * 1.2;
      for (const led of this.leds) {
        const px = this.centerX + led.x;
        const py = this.centerY + led.y;
        const [r, g, b, a] = this.ledSample(led, field, time);
        const intensity = ((r + g + b) / 3) * a;
        if (intensity < 0.0001) continue;

        const alpha = clamp01(intensity * 0.22);
        const grad = ctx.createRadialGradient(px, py, 0, px, py, fieldHaloRadius);
        grad.addColorStop(0, this.rgba(r, g, b, alpha));
        grad.addColorStop(0.4, this.rgba(r, g, b, alpha * 0.5));
        grad.addColorStop(1, this.rgba(r, g, b, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(
          px - fieldHaloRadius,
          py - fieldHaloRadius,
          fieldHaloRadius * 2,
          fieldHaloRadius * 2,
        );
      }

      ctx.restore();
    }

    drawLedLayer(field, time, showRaw, showLabels) {
      const ctx = this.ledContext;
      ctx.save();
      this.clipDisc(ctx);

      if (showRaw) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, this.width, this.height);
      }

      ctx.globalCompositeOperation = 'lighter';
      const haloRadius = showRaw ? this.radius * 0.022 : this.radius * 0.45;

      for (const led of this.leds) {
        const px = this.centerX + led.x;
        const py = this.centerY + led.y;
        const [r, g, b, a] = this.ledSample(led, field, time);
        const luminance = (r + g + b) * a;
        if (luminance < 0.0001) continue;

        if (showRaw) {
          ctx.fillStyle = this.rgb(r, g, b);
          ctx.beginPath();
          ctx.arc(px, py, haloRadius, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        const alpha = clamp01(luminance * 0.28);
        const grad = ctx.createRadialGradient(px, py, 0, px, py, haloRadius);
        grad.addColorStop(0, this.rgba(r, g, b, alpha));
        grad.addColorStop(0.5, this.rgba(r, g, b, alpha * 0.3));
        grad.addColorStop(1, this.rgba(r, g, b, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(px - haloRadius, py - haloRadius, haloRadius * 2, haloRadius * 2);
      }

      if (showLabels) {
        this.drawLabels(ctx);
      }

      ctx.restore();
    }

    drawCoreLayer(field, time, showRaw) {
      if (showRaw) return;

      const ctx = this.coreContext;
      ctx.save();
      this.clipDisc(ctx);
      ctx.globalCompositeOperation = 'lighter';

      const coreRadius = this.radius * 0.12;
      for (const led of this.leds) {
        const px = this.centerX + led.x;
        const py = this.centerY + led.y;
        const [r, g, b, a] = this.ledSample(led, field, time);
        const luminance = (r + g + b) * a;
        if (luminance < 0.0001) continue;

        const alpha = clamp01(luminance * 0.18);
        const grad = ctx.createRadialGradient(px, py, 0, px, py, coreRadius);
        grad.addColorStop(0, this.rgba(r, g, b, alpha));
        grad.addColorStop(1, this.rgba(r, g, b, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(px - coreRadius, py - coreRadius, coreRadius * 2, coreRadius * 2);
      }

      ctx.restore();
    }

    drawLabels(ctx) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.lineWidth = 3;
      ctx.font = `${this.radius * 0.04}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const led of this.leds) {
        const px = this.centerX + led.x;
        const py = this.centerY + led.y;
        ctx.strokeText(led.id, px, py);
        ctx.fillText(led.id, px, py);
      }
    }

    rgb(r, g, b) {
      return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
    }

    rgba(r, g, b, a) {
      return `rgba(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0},${a})`;
    }
  }

  HP.HomePodRenderer = HomePodRenderer;
})(window.HomePodLED);
