/* ============================================================
   AIRTECH - ATMOSPHERIC MIST & PARTICLE SCATTER
   Delicate, organic mist motes that gently disperse on mouse interaction
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const canvas = document.getElementById('scatterCanvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let particles = [];
  const PARTICLE_COUNT = 90;

  const mouse = {
    x: null,
    y: null,
    radius: 130,       // Scatter radius
    scatterStrength: 9 // Soft, natural air dispersion force
  };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  resize();

  window.addEventListener('resize', () => {
    resize();
    initParticles();
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Touch support for mobile devices
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class MistParticle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 10;
      this.originX = this.x;
      this.originY = this.y;
      this.vx = 0;
      this.vy = 0;
      this.baseSpeedX = (Math.random() - 0.5) * 0.35 + 0.12; // Gentle horizontal drift
      this.baseSpeedY = - (Math.random() * 0.35 + 0.15);    // Slow upward drift like mountain mist
      this.size = Math.random() * 2.5 + 1.0;
      this.isDark = Math.random() > 0.65;
      this.baseAlpha = Math.random() * 0.28 + 0.12;
      this.friction = 0.94;
    }

    update() {
      // Natural ambient drift
      this.originX += this.baseSpeedX;
      this.originY += this.baseSpeedY;

      // Mouse repulsion / scatter force
      if (mouse.x !== null && mouse.y !== null) {
        const dx = (this.originX + this.vx) - mouse.x;
        const dy = (this.originY + this.vy) - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          this.vx += Math.cos(angle) * force * mouse.scatterStrength;
          this.vy += Math.sin(angle) * force * mouse.scatterStrength;
        }
      }

      // Smooth dampening
      this.vx *= this.friction;
      this.vy *= this.friction;

      // Wrap around edges seamlessly
      if (this.originY < -20) {
        this.reset();
      }
      if (this.originX > width + 20) {
        this.originX = -20;
      } else if (this.originX < -20) {
        this.originX = width + 20;
      }
    }

    draw() {
      const renderX = this.originX + this.vx;
      const renderY = this.originY + this.vy;

      ctx.fillStyle = this.isDark 
        ? `rgba(70, 75, 85, ${this.baseAlpha})` 
        : `rgba(255, 255, 255, ${this.baseAlpha * 1.5})`;

      ctx.beginPath();
      ctx.arc(renderX, renderY, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new MistParticle());
    }
  }
  initParticles();

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    requestAnimationFrame(animate);
  }
  animate();

});
