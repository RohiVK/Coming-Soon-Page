/* ============================================================
   AIRTECH - MINIMALIST EDITORIAL SCRIPT & PARTICLE SCATTER
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ------------------------------------------------------------
  // 1. ATMOSPHERIC MIST & PARTICLE SCATTER CANVAS
  // ------------------------------------------------------------
  const canvas = document.getElementById('scatterCanvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let particles = [];
  const PARTICLE_COUNT = 90;

  const mouse = {
    x: null,
    y: null,
    radius: 130,       // Radius of scatter
    scatterStrength: 10 // Soft dispersion force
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
      this.baseSpeedX = (Math.random() - 0.5) * 0.4 + 0.15; // Slow drift right
      this.baseSpeedY = - (Math.random() * 0.35 + 0.15);    // Slow drift upward like mist
      this.size = Math.random() * 2.5 + 1.0;
      // Soft monochromatic mist colors
      this.isDark = Math.random() > 0.6;
      this.baseAlpha = Math.random() * 0.28 + 0.12;
      this.friction = 0.93;
      this.spring = 0.035;
    }

    update() {
      // Natural ambient mist movement
      this.originX += this.baseSpeedX;
      this.originY += this.baseSpeedY;

      // Mouse scatter physics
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

      // Smooth dampening & return to airflow
      this.vx *= this.friction;
      this.vy *= this.friction;

      // Wrap around screen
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

  // ------------------------------------------------------------
  // 2. DAYS LEFT COUNTER
  // ------------------------------------------------------------
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 35); // 35 Days target as shown in reference

  function updateDaysLeft() {
    const now = new Date();
    const diffTime = targetDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const daysEl = document.getElementById('daysLeft');
    if (daysEl) {
      daysEl.textContent = `${Math.max(0, diffDays)} DAYS LEFT`;
    }
  }
  updateDaysLeft();

  // ------------------------------------------------------------
  // 3. NOTIFY ME FORM
  // ------------------------------------------------------------
  const notifyTriggerBtn = document.getElementById('notifyTriggerBtn');
  const notifyForm = document.getElementById('notifyForm');
  const emailInput = document.getElementById('emailInput');
  const notifySuccess = document.getElementById('notifySuccess');

  notifyTriggerBtn.addEventListener('click', () => {
    notifyTriggerBtn.classList.add('hidden');
    notifyForm.classList.remove('hidden');
    emailInput.focus();
  });

  notifyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (emailInput.value.trim()) {
      notifyForm.classList.add('hidden');
      notifySuccess.classList.remove('hidden');
    }
  });

  // ------------------------------------------------------------
  // 4. ABOUT & CONTACT MODALS
  // ------------------------------------------------------------
  const modalBackdrop = document.getElementById('modalBackdrop');
  const aboutModal = document.getElementById('aboutModal');
  const contactModal = document.getElementById('contactModal');

  const aboutBtn = document.getElementById('aboutBtn');
  const contactBtn = document.getElementById('contactBtn');
  const closeAbout = document.getElementById('closeAbout');
  const closeContact = document.getElementById('closeContact');

  function openModal(modal) {
    modalBackdrop.classList.remove('hidden');
    aboutModal.classList.add('hidden');
    contactModal.classList.add('hidden');
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modalBackdrop.classList.add('hidden');
    aboutModal.classList.add('hidden');
    contactModal.classList.add('hidden');
  }

  aboutBtn.addEventListener('click', () => openModal(aboutModal));
  contactBtn.addEventListener('click', () => openModal(contactModal));
  closeAbout.addEventListener('click', closeModal);
  closeContact.addEventListener('click', closeModal);

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

});
