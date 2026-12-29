document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    const THEME_KEY = 'portfolio-theme';
    const reducedMotionQuery = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    const prefersReducedMotion = reducedMotionQuery ? reducedMotionQuery.matches : false;

    const colorSchemeQuery = window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: light)')
        : null;

    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(THEME_KEY);
            return (saved === 'light' || saved === 'dark') ? saved : null;
        } catch (e) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (e) {
            // Ignore storage access errors in restricted contexts
        }
    }

    function getEffectiveTheme() {
        const saved = getSavedTheme();
        if (saved) return saved;
        return (colorSchemeQuery && colorSchemeQuery.matches) ? 'light' : 'dark';
    }

    const themeToggleBtn = document.getElementById('themeToggle');

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (themeToggleBtn) {
            const nextLabel = theme === 'light' ? 'Switch to night theme' : 'Switch to day theme';
            themeToggleBtn.setAttribute('aria-label', nextLabel);
            themeToggleBtn.setAttribute('title', nextLabel);
        }
    }

    applyTheme(getEffectiveTheme());

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', function () {
            const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'light' ? 'dark' : 'light';
            saveTheme(next);
            applyTheme(next);
        });
    }

    if (colorSchemeQuery) {
        const handleSystemThemeChange = function (e) {
            if (!getSavedTheme()) {
                applyTheme(e.matches ? 'light' : 'dark');
            }
        };
        if (typeof colorSchemeQuery.addEventListener === 'function') {
            colorSchemeQuery.addEventListener('change', handleSystemThemeChange);
        } else if (typeof colorSchemeQuery.addListener === 'function') {
            colorSchemeQuery.addListener(handleSystemThemeChange);
        }
    }

    const loader = document.getElementById('loader');
    let loaderHidden = false;

    function hideLoader() {
        if (loaderHidden) return;
        loaderHidden = true;

        if (!loader) {
            checkScroll();
            return;
        }

        if (prefersReducedMotion) {
            loader.style.display = 'none';
            checkScroll();
            return;
        }

        setTimeout(function () {
            loader.style.opacity = '0';
            setTimeout(function () {
                loader.style.display = 'none';
                checkScroll();
            }, 300);
        }, 180);
    }

    if (document.readyState === 'complete') {
        hideLoader();
    } else {
        window.addEventListener('load', hideLoader);
        // Ensure slow third-party resources never trap visitors on the loader screen
        setTimeout(hideLoader, 700);
    }

    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');

    function updateScrollUI() {
        const scrollY = window.scrollY || window.pageYOffset || 0;
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 50);
        }
        if (backToTop) {
            backToTop.classList.toggle('show', scrollY > 500);
        }
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    const navCollapse = document.getElementById('navbarNav');
    const navLinks = document.querySelectorAll('a.nav-link');
    const smoothLinks = document.querySelectorAll('a.nav-link, .hero-btns a');

    smoothLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            if (!this.hash) return;
            const target = document.querySelector(this.hash);
            if (!target) return;

            e.preventDefault();

            if (navCollapse && navCollapse.classList.contains('show')) {
                if (window.bootstrap && window.bootstrap.Collapse) {
                    const collapseInstance = window.bootstrap.Collapse.getOrCreateInstance(navCollapse);
                    collapseInstance.hide();
                } else {
                    navCollapse.classList.remove('show');
                }
            }

            const top = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 80;
            window.scrollTo({
                top: top,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });

            navLinks.forEach(function (navLink) {
                navLink.classList.remove('active');
            });
            if (this.classList.contains('nav-link')) {
                this.classList.add('active');
            }
        });
    });

    if (backToTop) {
        backToTop.addEventListener('click', function (e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        });
    }

    const typingEl = document.querySelector('.typing-text');
    const roles = ['MERN Stack Developer', 'Frontend Developer', 'Web Enthusiast'];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;

    function typeEffect() {
        if (!typingEl) return;
        const currentRole = roles[roleIndex];

        if (isDeleting) {
            typingEl.textContent = currentRole.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 50;
        } else {
            typingEl.textContent = currentRole.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 130;
        }

        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            typeSpeed = 2000;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typeSpeed = 450;
        }

        setTimeout(typeEffect, typeSpeed);
    }

    if (typingEl) {
        if (prefersReducedMotion) {
            typingEl.textContent = roles[0];
        } else {
            setTimeout(typeEffect, 500);
        }
    }

    const revealElements = document.querySelectorAll(
        '.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-blur'
    );

    function startCounters(container) {
        const counters = container.querySelectorAll('.counter');
        const speed = 120;

        counters.forEach(function (counter) {
            const target = +counter.getAttribute('data-target');
            if (prefersReducedMotion) {
                counter.innerText = target;
                counter.classList.remove('counter');
                return;
            }

            const inc = Math.max(target / speed, 0.25);
            let current = 0;
            const updateCount = function () {
                current += inc;
                if (current < target) {
                    counter.innerText = Math.ceil(current);
                    setTimeout(updateCount, 14);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
            counter.classList.remove('counter');
        });
    }

    function activateElement(el) {
        el.classList.add('active');

        if (el.classList.contains('skill-category')) {
            const progressBars = el.querySelectorAll('.progress-bar');
            progressBars.forEach(function (bar) {
                bar.style.width = bar.getAttribute('data-width');
            });
        }

        if (el.querySelector('.counter')) {
            startCounters(el);
        }
    }

    function checkScroll() {
        const windowHeight = window.innerHeight;
        revealElements.forEach(function (el) {
            if (prefersReducedMotion || el.getBoundingClientRect().top < windowHeight - 30) {
                activateElement(el);
            }
        });
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealElements.forEach(activateElement);
    } else {
        const revealOnScroll = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                activateElement(entry.target);
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -30px 0px'
        });

        revealElements.forEach(function (el) {
            revealOnScroll.observe(el);
        });
        checkScroll();
    }

    const form = document.getElementById('contactForm');

    if (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            event.stopPropagation();

            if (!form.checkValidity()) {
                form.classList.add('was-validated');
                return;
            }

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;

            submitBtn.innerHTML = '<span>Sending...</span> <i class="fas fa-spinner fa-spin ms-2"></i>';
            submitBtn.disabled = true;

            fetch('https://formsubmit.co/ajax/harikarank31@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: document.getElementById('name').value,
                    email: document.getElementById('email').value,
                    _subject: document.getElementById('subject').value || 'New submission from Portfolio!',
                    message: document.getElementById('message').value,
                    _captcha: 'false'
                })
            })
                .then(function (response) {
                    return response.json();
                })
                .then(function () {
                    submitBtn.innerHTML = '<span>Message Sent!</span> <i class="fas fa-check ms-2"></i>';
                    submitBtn.classList.remove('btn-primary-glass');
                    submitBtn.classList.add('btn-success');

                    form.reset();
                    form.classList.remove('was-validated');

                    setTimeout(function () {
                        submitBtn.innerHTML = originalText;
                        submitBtn.classList.add('btn-primary-glass');
                        submitBtn.classList.remove('btn-success');
                        submitBtn.disabled = false;
                    }, 3000);
                })
                .catch(function () {
                    submitBtn.innerHTML = '<span>Error! Try Again</span> <i class="fas fa-times ms-2"></i>';
                    submitBtn.classList.remove('btn-primary-glass');
                    submitBtn.classList.add('btn-danger');

                    setTimeout(function () {
                        submitBtn.innerHTML = originalText;
                        submitBtn.classList.add('btn-primary-glass');
                        submitBtn.classList.remove('btn-danger');
                        submitBtn.disabled = false;
                    }, 3000);
                });
        }, false);
    }

    const currentYearEl = document.getElementById('currentYear');
    if (currentYearEl) {
        currentYearEl.textContent = new Date().getFullYear();
    }
});
