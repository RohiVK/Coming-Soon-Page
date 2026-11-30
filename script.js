/* ============================================================
   AIRTECH - INTERACTIVE PARTICLE SCATTER ENGINE
   Cooling breeze particles that scatter dynamically on mouse hover & click
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const canvas = document.getElementById('scatterCanvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let particles = [];
  
  // Mouse state
  const mouse = {
    x: null,
    y: null,
    radius: 140,       // Distance of scatter influence
    scatterForce: 15   // Max repulsion strength
  };

  function initDimensions() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  initDimensions();

  window.addEventListener('resize', () => {
    initDimensions();
    initParticles();
  });

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Touch support for mobile particle scatter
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

  // Particle Class with Spring Return & Drift
  class ScatterParticle {
    constructor(x, y) {
      this.originX = x;
      this.originY = y;
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.size = Math.random() * 2.2 + 1;
      this.color = Math.random() > 0.3 ? 'rgba(56, 189, 248, ' : 'rgba(255, 255, 255, ';
      this.baseAlpha = Math.random() * 0.5 + 0.25;
      this.friction = 0.90;      // Deceleration
      this.spring = 0.045;        // Pull back to origin
      this.driftAngle = Math.random() * Math.PI * 2;
      this.driftSpeed = Math.random() * 0.4 + 0.2;
    }

    update() {
      // Gentle floating ambient breeze
      this.driftAngle += 0.015;
      const ambientX = this.originX + Math.cos(this.driftAngle) * 12;
      const ambientY = this.originY + Math.sin(this.driftAngle) * 8;

      // Mouse repulsion / scatter force
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          // Scatter outward like an air blast
          this.vx += Math.cos(angle) * force * mouse.scatterForce;
          this.vy += Math.sin(angle) * force * mouse.scatterForce;
        }
      }

      // Spring physics: pull particle back toward home
      const homeDx = ambientX - this.x;
      const homeDy = ambientY - this.y;
      this.vx += homeDx * this.spring;
      this.vy += homeDy * this.spring;

      // Apply friction
      this.vx *= this.friction;
      this.vy *= this.friction;

      // Update position
      this.x += this.vx;
      this.y += this.vy;
    }

    draw() {
      // Alpha slightly increases when agitated/scattered
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      const alpha = Math.min(0.9, this.baseAlpha + speed * 0.06);

      ctx.fillStyle = this.color + alpha + ')';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Generate particle grid across viewport
  function initParticles() {
    particles = [];
    const spacing = Math.max(38, Math.floor(Math.sqrt((width * height) / 380)));
    for (let x = 0; x < width; x += spacing) {
      for (let y = 0; y < height; y += spacing) {
        // Add subtle jitter to origin so it's not a rigid chessboard
        const jx = x + (Math.random() - 0.5) * spacing * 0.7;
        const jy = y + (Math.random() - 0.5) * spacing * 0.7;
        particles.push(new ScatterParticle(jx, jy));
      }
    }
  }
  initParticles();

  // Shockwave burst on click
  window.addEventListener('click', (e) => {
    particles.forEach(p => {
      const dx = p.x - e.clientX;
      const dy = p.y - e.clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 260 && dist > 0) {
        const force = (260 - dist) / 260;
        const angle = Math.atan2(dy, dx);
        p.vx += Math.cos(angle) * force * 24;
        p.vy += Math.sin(angle) * force * 24;
      }
    });
  });

  // Main animation loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw faint cool airflow connections between nearby scattered particles
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      // Connect with close neighbors
      for (let j = i + 1; j < Math.min(i + 5, particles.length); j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 45) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 45) * 0.15})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }
  animate();

  // ------------------------------------------------------------
  // COUNTDOWN TIMER (Days, Hours, Mins, Secs)
  // ------------------------------------------------------------
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 14); // 14 days target for site upgrade
  targetDate.setHours(9, 0, 0, 0);

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minsEl = document.getElementById('minutes');
  const secsEl = document.getElementById('seconds');

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate.getTime() - now;

    if (distance <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(minutes).padStart(2, '0');
    secsEl.textContent = String(seconds).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ------------------------------------------------------------
  // NOTIFY FORM HANDLER
  // ------------------------------------------------------------
  const notifyForm = document.getElementById('notifyForm');
  const emailInput = document.getElementById('emailInput');
  const notifySuccess = document.getElementById('notifySuccess');

  notifyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (emailInput.value.trim()) {
      notifyForm.style.display = 'none';
      notifySuccess.classList.remove('hidden');
    }
  });

});
