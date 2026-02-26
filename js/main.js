/* ============================================
   Happy Eats & Acai Bar — Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Mobile Navigation ---------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
  }

  /* ---------- Navbar background on scroll ---------- */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) {
        navbar.style.background = 'rgba(255,250,205,.95)';
        navbar.style.borderBottomColor = 'rgba(205,92,92,.2)';
      } else {
        navbar.style.background = 'rgba(255,250,205,.9)';
        navbar.style.borderBottomColor = 'rgba(205,92,92,.12)';
      }
    });
  }

  /* ---------- Scroll-triggered fade-in animations ---------- */
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        entry.target.style.opacity = '1';
        fadeObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in').forEach(el => {
    // Pause animation until element is in view (except hero elements)
    if (!el.closest('.hero')) {
      el.style.animationPlayState = 'paused';
      el.style.opacity = '0';
      fadeObserver.observe(el);
    }
  });

  /* ---------- Contact form handling ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name    = contactForm.querySelector('#name').value.trim();
      const email   = contactForm.querySelector('#email').value.trim();
      const subject = contactForm.querySelector('#subject').value;
      const message = contactForm.querySelector('#message').value.trim();

      if (!name || !email || !message) {
        alert('Please fill out all required fields.');
        return;
      }

      // For now, show a success message.
      // Replace with actual form submission (e.g., Formspree, Netlify Forms, or custom backend).
      alert(`Thanks, ${name}! Your message has been received. We'll get back to you soon!`);
      contactForm.reset();
    });
  }

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
