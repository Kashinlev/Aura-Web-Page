(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const header = $('[data-header]');
  const navToggle = $('.nav-toggle');
  const mobileMenu = $('[data-mobile-menu]');
  const navLinks = $$('[data-nav-link]');
  const toast = $('[data-toast]');
  const overlay = $('[data-modal-overlay]');

  const modal = $('[data-product-modal]');
  const modalClose = $('[data-modal-close]');
  const modalKeepBrowsing = $('[data-modal-keep-browsing]');
  const modalImg = $('[data-modal-media] img');
  const modalTitle = $('[data-modal-title]');
  const modalDescription = $('[data-modal-description]');
  const modalBullets = $('[data-modal-bullets]');
  const modalContact = $('[data-modal-contact]');

  const contactForm = $('#contact-form');
  const fillDemoBtn = $('#fill-demo');
  const newsletterForm = $('#newsletter-form');
  const newsletterEmail = $('#newsletter-email');

  let modalInterest = null;

  function setToastVisible(visible, message) {
    if (!toast) return;
    if (typeof message === 'string') {
      const text = $('.toast-text', toast);
      if (text) text.textContent = message;
    }
    toast.hidden = !visible;
  }

  function showToast(message) {
    setToastVisible(true, message);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToastVisible(false), 3500);
  }

  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.dataset.open = 'false';
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  }

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.dataset.open = 'true';
    if (navToggle) navToggle.setAttribute('aria-expanded', 'true');
  }

  function closeModal() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    modalInterest = null;
    document.body.style.overflow = '';
  }

  function openModal(interest) {
    if (!overlay) return;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalInterest = interest;

    const content = {
      aurababy: {
        title: 'AuraBaby Diapers',
        description:
          'A comfort-first diaper line imported and verified for consistent everyday protection. Ideal for retailers looking for dependable batch quality and steady restock planning.',
        img: './assets/aurababy.png',
        bullets: [
          'Everyday comfort focus',
          'Breathable care concept',
          'Reliable distribution readiness',
          'Verified batch consistency workflow',
        ],
      },
      auralady: {
        title: 'AuraLady Sanitary Towels',
        description:
          'Comfort and protection designed for daily confidence. We support retailers with import-cycle planning and quality checks that help keep products consistent across deliveries.',
        img: './assets/auralady.png',
        bullets: [
          'Comfort padding and fit mindset',
          'Quality checks before distribution',
          'Consistent labeling verification',
          'Partner-focused delivery support',
        ],
      },
    };

    const data = content[interest];
    if (!data) return;

    modalTitle && (modalTitle.textContent = data.title);
    if (modalImg) modalImg.src = data.img;
    if (modalDescription) modalDescription.textContent = data.description;

    if (modalBullets) {
      modalBullets.innerHTML = '';
      for (const item of data.bullets) {
        const li = document.createElement('li');
        li.textContent = item;
        modalBullets.appendChild(li);
      }
    }

    const title = $('[data-modal-title]', modal);
    if (title) title.focus?.();
  }

  function scrollToSection(id) {
    const section = document.getElementById(id);
    if (!section) return;
    const headerH = header ? header.getBoundingClientRect().height : 0;
    const top = section.getBoundingClientRect().top + window.scrollY - headerH - 10;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  function handleNavClick(e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const id = href.replace('#', '');
    if (!document.getElementById(id)) return;
    e.preventDefault();
    closeMobileMenu();
    scrollToSection(id);
  }

  function setupScrollSpy() {
    const sectionIds = navLinks
      .map((a) => a.getAttribute('href')?.replace('#', ''))
      .filter(Boolean)
      .filter((id) => document.getElementById(id));

    if (!sectionIds.length) return;

    const targets = sectionIds.map((id) => document.getElementById(id));
    const map = new Map();
    for (const a of navLinks) map.set(a.getAttribute('href').replace('#', ''), a);

    const io = new IntersectionObserver(
      (entries) => {
        // Pick the entry that is most visible.
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];
        if (!visible) return;
        const id = visible.target.id;
        const active = map.get(id);
        if (!active) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a === active));
      },
      { root: null, threshold: [0.15, 0.25, 0.35], rootMargin: '-25% 0px -60% 0px' },
    );

    targets.forEach((t) => io.observe(t));
  }

  function setupReveal() {
    const els = $$('[data-reveal]');
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
  }

  function animateCounter(el, target) {
    const start = 0;
    const duration = 950;
    const startTime = performance.now();

    function tick(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(start + (target - start) * eased);
      el.textContent = String(val);
      if (t < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function setupCounters() {
    const counters = $$('[data-counter]');
    if (!counters.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          if (!Number.isFinite(target) || target <= 0) continue;
          el.dataset.animated = 'true';
          animateCounter(el, target);
          io.unobserve(el);
        }
      },
      { threshold: 0.25 },
    );

    counters.forEach((c) => {
      if (c.dataset.animated === 'true') return;
      io.observe(c);
    });
  }

  function setupFAQ() {
    const items = $$('[data-faq-toggle]');
    if (!items.length) return;
    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panel = btn.parentElement.querySelector('.faq-a');
        if (!panel) return;
        btn.setAttribute('aria-expanded', String(!expanded));
        panel.hidden = expanded;
        const icon = btn.querySelector('.faq-icon');
        if (icon) icon.textContent = expanded ? '+' : '–';
      });
    });
  }

  function setupTimeline() {
    const steps = $$('.timeline-step');
    const panels = $$('[data-timeline-panel] [data-panel]');
    if (!steps.length || !panels.length) return;

    steps.forEach((stepBtn) => {
      stepBtn.addEventListener('click', () => {
        const step = stepBtn.dataset.step;
        steps.forEach((b) => {
          const isActive = b === stepBtn;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });
        panels.forEach((p) => {
          p.classList.toggle('is-active', p.dataset.panel === step);
        });
      });
    });
  }

  function setupProductModal() {
    const openBtns = $$('[data-open-product-modal]');
    openBtns.forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.dataset.openProductModal));
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalKeepBrowsing) modalKeepBrowsing.addEventListener('click', closeModal);

    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
      });
    }

    // If user jumps to contact from the modal, preselect the interest.
    if (modalContact) {
      modalContact.addEventListener('click', (e) => {
        if (!modalInterest) return;
        const select = contactForm ? contactForm.querySelector('select[name="interest"]') : null;
        if (select) {
          select.value = modalInterest;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        closeModal();
        scrollToSection('contact');
        e.preventDefault();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay?.classList.contains('is-open')) closeModal();
    });
  }

  function validateEmail(email) {
    // Simple email check for front-end UX.
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function setFieldError(fieldName, message) {
    const err = contactForm ? contactForm.querySelector(`[data-error-for="${fieldName}"]`) : null;
    if (!err) return;
    err.textContent = message || '';
  }

  function clearFieldErrors() {
    const names = ['name', 'email', 'company', 'interest', 'message'];
    names.forEach((n) => setFieldError(n, ''));
  }

  function validateContactForm() {
    if (!contactForm) return false;
    clearFieldErrors();

    const fd = new FormData(contactForm);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const interest = String(fd.get('interest') || '').trim();
    const message = String(fd.get('message') || '').trim();

    let ok = true;

    if (!name) {
      ok = false;
      setFieldError('name', 'Please enter your full name.');
    }
    if (!email || !validateEmail(email)) {
      ok = false;
      setFieldError('email', 'Please enter a valid email address.');
    }
    if (!interest) {
      ok = false;
      setFieldError('interest', 'Please select what you’re interested in.');
    }
    if (!message || message.length < 10) {
      ok = false;
      setFieldError('message', 'Message is required (minimum 10 characters).');
    }

    return ok;
  }

  function setupContactForm() {
    if (!contactForm) return;
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = validateContactForm();
      if (!ok) return;
      contactForm.reset();
      clearFieldErrors();
      showToast('Message sent. We will reply soon.');
    });

    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => {
        const name = contactForm.querySelector('input[name="name"]');
        const email = contactForm.querySelector('input[name="email"]');
        const company = contactForm.querySelector('input[name="company"]');
        const interest = contactForm.querySelector('select[name="interest"]');
        const message = contactForm.querySelector('textarea[name="message"]');
        if (name) name.value = 'Amina Ndlovu';
        if (email) email.value = 'amina@example.com';
        if (company) company.value = 'Nelson Mandela Bay Retail';
        if (interest) interest.value = 'both';
        if (message)
          message.value =
            'Hi Aura, we would like to request stock for the next delivery window. Please advise availability and pricing for AuraBaby Diapers and AuraLady Sanitary Towels. Region: Nelson Mandela Bay.';
        showToast('Example filled. Review and send.');
        name?.focus?.();
      });
    }
  }

  function setNewsletterError(message) {
    if (!newsletterForm) return;
    const err = newsletterForm.querySelector('[data-error-for="newsletterEmail"]');
    if (!err) return;
    err.textContent = message || '';
  }

  function setupNewsletter() {
    if (!newsletterForm) return;
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      setNewsletterError('');
      const email = String(newsletterEmail?.value || '').trim();
      if (!email || !validateEmail(email)) {
        setNewsletterError('Please enter a valid email.');
        return;
      }
      newsletterForm.reset();
      showToast('Subscribed. Welcome to Aura updates.');
    });
  }

  async function copyToClipboard(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(text));
        return true;
      }
    } catch {
      // Fallback below.
    }

    // Fallback: temporary textarea.
    try {
      const ta = document.createElement('textarea');
      ta.value = String(text);
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function setupCopyButtons() {
    const copyButtons = $$('[data-copy-text]');
    if (!copyButtons.length) return;

    copyButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copyText;
        const ok = await copyToClipboard(text);
        showToast(ok ? 'Copied to clipboard.' : 'Copy failed. Please copy manually.');
      });
    });
  }

  function setupMobileNav() {
    if (!navToggle || !mobileMenu) return;
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMobileMenu();
      else openMobileMenu();
    });

    // Close when tapping a link.
    $$('a.nav-link', mobileMenu).forEach((a) => {
      a.addEventListener('click', () => closeMobileMenu());
    });

    // Close when clicking outside.
    document.addEventListener('click', (e) => {
      const isOpen = mobileMenu.dataset.open === 'true';
      if (!isOpen) return;
      if (e.target === navToggle || navToggle.contains(e.target)) return;
      if (mobileMenu.contains(e.target)) return;
      closeMobileMenu();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });
  }

  function setupSmoothNavClicks() {
    document.addEventListener('click', handleNavClick);
  }

  function setupYear() {
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    setupYear();
    setupReveal();
    setupCounters();
    setupFAQ();
    setupTimeline();
    setupProductModal();
    setupMobileNav();
    setupSmoothNavClicks();
    setupScrollSpy();
    setupContactForm();
    setupNewsletter();
    setupCopyButtons();
  });
})();

