/* ============================================
   PORTFOLIO - MAIN JAVASCRIPT
   Handles all interactivity and animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ==================== PRELOADER ====================
    const preloader = document.getElementById('preloader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.classList.add('hidden');
        }, 1800);
    });
    // Fallback: hide preloader after 3 seconds even if load event already fired
    setTimeout(() => {
        preloader.classList.add('hidden');
    }, 3000);

    // ==================== NAVBAR ====================
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const sections = document.querySelectorAll('section[id]');

    // Navbar scroll effect
    const handleNavScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };

    // Active link highlighting
    const highlightActiveLink = () => {
        const scrollPos = window.scrollY + 120;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', () => {
        handleNavScroll();
        highlightActiveLink();
    });

    // Mobile hamburger menu
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        navToggle.setAttribute('aria-expanded',
            navToggle.classList.contains('active'));
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });

    // ==================== SMOOTH SCROLL ====================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                const offset = navbar.offsetHeight + 20;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ==================== SCROLL ANIMATIONS ====================
    const scrollElements = document.querySelectorAll('[data-scroll]');

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.getAttribute('data-scroll-delay') || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, parseInt(delay));
                scrollObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    scrollElements.forEach(el => scrollObserver.observe(el));

    // ==================== TYPING EFFECT ====================
    const typedTextEl = document.getElementById('typed-text');
    if (typedTextEl) {
        const strings = [
            'IT Administrator',
            'Web Developer',
            'IT Support Specialist',
            'Database Manager',
            'Full Stack Developer'
        ];
        let stringIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 80;

        const typeEffect = () => {
            const currentString = strings[stringIndex];

            if (isDeleting) {
                typedTextEl.textContent = currentString.substring(0, charIndex - 1);
                charIndex--;
                typingSpeed = 40;
            } else {
                typedTextEl.textContent = currentString.substring(0, charIndex + 1);
                charIndex++;
                typingSpeed = 80;
            }

            if (!isDeleting && charIndex === currentString.length) {
                // Pause at end of word
                typingSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                stringIndex = (stringIndex + 1) % strings.length;
                typingSpeed = 500;
            }

            setTimeout(typeEffect, typingSpeed);
        };

        // Start typing after a short delay
        setTimeout(typeEffect, 1500);
    }

    // ==================== COUNTER ANIMATION ====================
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersStarted = false;

    const animateCounters = () => {
        statNumbers.forEach(stat => {
            const targetRaw = stat.getAttribute('data-target');
            const target = parseFloat(targetRaw);
            const isDecimal = targetRaw.includes('.');
            const suffix = stat.getAttribute('data-suffix') || '';
            const duration = 2000;
            const startTime = performance.now();

            const updateCounter = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Ease-out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = eased * target;

                if (isDecimal) {
                    stat.textContent = current.toFixed(2) + suffix;
                } else {
                    stat.textContent = Math.floor(current) + suffix;
                }

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    stat.textContent = (isDecimal ? target.toFixed(2) : target) + suffix;
                }
            };

            requestAnimationFrame(updateCounter);
        });
    };

    // Trigger counters when stats section is visible
    const statsGrid = document.querySelector('.stats-grid');
    if (statsGrid) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    animateCounters();
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        statsObserver.observe(statsGrid);
    }

    // ==================== SKILL BARS ANIMATION ====================
    const skillBars = document.querySelectorAll('.skill-progress');
    let skillsAnimated = false;

    const animateSkillBars = () => {
        skillBars.forEach((bar, index) => {
            const targetWidth = bar.getAttribute('data-width');
            setTimeout(() => {
                bar.style.width = targetWidth + '%';
            }, index * 100);
        });
    };

    const skillsSection = document.getElementById('skills');
    if (skillsSection) {
        const skillsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !skillsAnimated) {
                    skillsAnimated = true;
                    animateSkillBars();
                    skillsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        skillsObserver.observe(skillsSection);
    }

    // ==================== PROJECT FILTER ====================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');

                if (filter === 'all' || category === filter) {
                    card.classList.remove('hidden');
                    card.style.display = '';
                } else {
                    card.classList.add('hidden');
                    // Wait for animation then hide
                    setTimeout(() => {
                        if (card.classList.contains('hidden')) {
                            card.style.display = 'none';
                        }
                    }, 400);
                }
            });
        });
    });

    // ==================== CONTACT FORM ====================
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('form-submit');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get form values
            const name = document.getElementById('form-name').value.trim();
            const email = document.getElementById('form-email').value.trim();
            const subject = document.getElementById('form-subject').value.trim();
            const message = document.getElementById('form-message').value.trim();

            // Validation
            if (!name || !email || !subject || !message) {
                showToast('Silakan isi semua field yang diperlukan.', 'error');
                return;
            }

            // Email format validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showToast('Format email tidak valid.', 'error');
                return;
            }

            // Show loading state
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            // Send via contact API
            fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, subject, message })
            })
            .then(response => response.json().then(data => ({ status: response.status, body: data })))
            .then(({ status, body }) => {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;

                if (status === 200 && body.success) {
                    contactForm.reset();
                    showToast(body.message || 'Pesan berhasil dikirim! Terima kasih.', 'success');
                } else {
                    showToast(body.error || 'Gagal mengirim pesan.', 'error');
                }
            })
            .catch(err => {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                console.error('Error submitting form:', err);
                showToast('Terjadi kesalahan koneksi, silakan coba lagi.', 'error');
            });
        });
    }

    // ==================== TOAST NOTIFICATION ====================
    const toast = document.getElementById('toast');

    function showToast(message, type = 'success') {
        const toastIcon = toast.querySelector('.toast-icon');
        const toastMessage = toast.querySelector('.toast-message');

        toast.className = 'toast';
        toast.classList.add(type);

        toastIcon.className = 'toast-icon';
        if (type === 'success') {
            toastIcon.classList.add('fa-solid', 'fa-circle-check');
        } else {
            toastIcon.classList.add('fa-solid', 'fa-circle-exclamation');
        }

        toastMessage.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 4000);
    }

    // ==================== BACK TO TOP ====================
    const backToTop = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ==================== MOUSE PARALLAX (HERO) ====================
    const heroShapes = document.querySelector('.hero-shapes');
    const shapes = document.querySelectorAll('.shape');

    if (heroShapes) {
        document.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 2;
            const y = (e.clientY / window.innerHeight - 0.5) * 2;

            shapes.forEach((shape, index) => {
                const speed = (index + 1) * 8;
                const xMove = x * speed;
                const yMove = y * speed;
                shape.style.transform = `translate(${xMove}px, ${yMove}px)`;
            });
        });
    }

    // ==================== FLOATING PARTICLES ====================
    const particlesContainer = document.getElementById('hero-particles');

    if (particlesContainer) {
        const particleCount = 40;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('hero-particle');

            // Random position
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';

            // Random size
            const size = Math.random() * 3 + 1;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';

            // Random color from palette
            const colors = ['#7c3aed', '#06b6d4', '#ec4899', '#3b82f6'];
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];

            // Random animation
            const duration = Math.random() * 20 + 15;
            const delay = Math.random() * 20;
            particle.style.animationDuration = duration + 's';
            particle.style.animationDelay = delay + 's';
            particle.style.opacity = Math.random() * 0.4 + 0.1;

            particlesContainer.appendChild(particle);
        }
    }

});
