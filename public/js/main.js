/* ============================================
   PORTFOLIO - MAIN JAVASCRIPT
   Cyber-Midnight Theme Logic
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ==================== NAVBAR ====================
    const navbar = document.getElementById('navbar');
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section, header');
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Active link highlighting
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
    
    // Mobile menu toggle
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = navToggle.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            } else {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            if (navToggle) {
                const icon = navToggle.querySelector('i');
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });
    });

    // ==================== THEME TOGGLE ====================
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const themeIcon = themeToggle.querySelector('i');
        
        // Check current theme
        if (document.documentElement.getAttribute('data-theme') === 'light') {
            themeIcon.className = 'fa-solid fa-moon';
        } else {
            themeIcon.className = 'fa-solid fa-sun';
        }
        
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'light') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'dark');
                themeIcon.className = 'fa-solid fa-sun';
            } else {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                themeIcon.className = 'fa-solid fa-moon';
            }
        });
    }

    // ==================== SKILLS TABS ====================
    const tabBtns = document.querySelectorAll('.skill-tab-btn');
    const tabContents = document.querySelectorAll('.skills-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked button
            btn.classList.add('active');
            
            // Show corresponding content
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // ==================== SCROLL REVEAL ANIMATION ====================
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };
    
    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);
    
    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // ==================== PAGINATION FOR CERTIFICATIONS ====================
    const certItems = document.querySelectorAll('.cert-item');
    const itemsPerPage = 6;
    let currentCertPage = 1;
    
    if (certItems.length > itemsPerPage) {
        const totalPages = Math.ceil(certItems.length / itemsPerPage);
        const certPagination = document.getElementById('cert-pagination');
        const certNumbers = document.getElementById('cert-numbers');
        const prevBtn = document.getElementById('cert-prev');
        const nextBtn = document.getElementById('cert-next');
        
        function showCertPage(page) {
            currentCertPage = page;
            const startIdx = (page - 1) * itemsPerPage;
            const endIdx = startIdx + itemsPerPage;
            
            certItems.forEach((item, idx) => {
                if (idx >= startIdx && idx < endIdx) {
                    item.style.display = ''; // revert to CSS default (e.g. block or flex)
                    setTimeout(() => item.classList.add('active'), 50); // smooth reveal
                } else {
                    item.style.display = 'none';
                    item.classList.remove('active');
                }
            });
            
            // Update buttons state
            if (prevBtn) prevBtn.disabled = page === 1;
            if (nextBtn) nextBtn.disabled = page === totalPages;
            
            // Update page numbers
            document.querySelectorAll('.page-num').forEach(btn => {
                btn.classList.remove('active');
                if (parseInt(btn.dataset.page) === page) {
                    btn.classList.add('active');
                }
            });
        }
        
        // Generate page numbers
        if (certNumbers) {
            for (let i = 1; i <= totalPages; i++) {
                const btn = document.createElement('button');
                btn.className = `page-num ${i === 1 ? 'active' : ''}`;
                btn.dataset.page = i;
                btn.innerText = i;
                btn.addEventListener('click', () => {
                    showCertPage(i);
                    document.getElementById('certifications').scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
                certNumbers.appendChild(btn);
            }
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentCertPage > 1) {
                    showCertPage(currentCertPage - 1);
                    document.getElementById('certifications').scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentCertPage < totalPages) {
                    showCertPage(currentCertPage + 1);
                    document.getElementById('certifications').scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        }
        
        // Initial setup
        showCertPage(1);
    }

});

// ==================== PDF MODAL ====================
window.openPdfModal = function(pdfUrl) {
    const modal = document.getElementById("pdf-modal");
    const iframe = document.getElementById("pdf-iframe");
    const downloadBtn = document.getElementById("pdf-download-btn");
    if (modal && iframe) {
        iframe.src = pdfUrl;
        if (downloadBtn) downloadBtn.href = pdfUrl;
        modal.classList.add("active");
        document.body.style.overflow = "hidden"; // Prevent scrolling
    }
};

window.closePdfModal = function() {
    const modal = document.getElementById("pdf-modal");
    const iframe = document.getElementById("pdf-iframe");
    if (modal && iframe) {
        modal.classList.remove("active");
        setTimeout(() => {
            iframe.src = ""; // Clear src after animation
        }, 300);
        document.body.style.overflow = ""; // Restore scrolling
    }
};

// Close modal on Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closePdfModal();
    }
});


// ==================== PDF PREVIEW RENDERER ====================
// Uses PDF.js to render the first page of the PDF into the canvas
document.addEventListener("DOMContentLoaded", function() {
    const canvases = document.querySelectorAll("canvas.pdf-preview");
    
    canvases.forEach(canvas => {
        const url = canvas.getAttribute("data-pdf-url");
        if (!url || typeof pdfjsLib === "undefined") return;
        
        // Fetch and render the PDF
        pdfjsLib.getDocument(url).promise.then(function(pdf) {
            // Fetch the first page
            return pdf.getPage(1);
        }).then(function(page) {
            const context = canvas.getContext("2d");
            
            // Render at a fixed scale suitable for a thumbnail
            const viewport = page.getViewport({ scale: 1.0 });
            
            // Set canvas dimensions to match viewport
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            
            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            
            // Render the page
            page.render(renderContext).promise.then(function() {
                // Add loaded class to fade it in
                canvas.classList.add("loaded");
                // Hide fallback icon
                if (canvas.parentElement) {
                    canvas.parentElement.classList.add("has-preview");
                }
            });
        }).catch(function(error) {
            console.error("Error rendering PDF preview:", error);
            // Fallback icon remains visible if error
        });
    });
});

// ==================== GALLERY MODAL ====================
let currentExpIdx = -1;
let currentImgIdx = -1;

window.openGalleryModal = function(expIdx, imgIdx) {
    if (typeof portfolioExperiences === 'undefined' || !portfolioExperiences[expIdx]) return;
    
    currentExpIdx = expIdx;
    currentImgIdx = imgIdx;
    
    const exp = portfolioExperiences[expIdx];
    const modal = document.getElementById("gallery-modal");
    
    // Update sidebar info
    document.getElementById("gallery-sidebar-title").innerText = exp.title || "Gallery";
    document.getElementById("gallery-sidebar-period").innerText = exp.period || "-";
    document.getElementById("gallery-sidebar-location").innerText = exp.location || "-";
    document.getElementById("gallery-modal-title").innerText = (exp.company || exp.title) + " Gallery";
    
    updateGalleryView();
    
    if (modal) {
        modal.classList.add("active");
        document.body.style.overflow = "hidden"; // Prevent background scroll
    }
};

window.updateGalleryView = function() {
    const exp = portfolioExperiences[currentExpIdx];
    if (!exp || !exp.gallery || exp.gallery.length === 0) return;
    
    const gallery = exp.gallery;
    
    // Safety check for index
    if (currentImgIdx < 0) currentImgIdx = gallery.length - 1;
    if (currentImgIdx >= gallery.length) currentImgIdx = 0;
    
    const currentImg = gallery[currentImgIdx];
    
    // Update main image
    const mainImgEl = document.getElementById("gallery-main-img");
    mainImgEl.style.opacity = 0.5; // simple fade effect
    setTimeout(() => {
        mainImgEl.src = currentImg.image;
        mainImgEl.alt = currentImg.caption || "Gallery Image";
        mainImgEl.style.opacity = 1;
    }, 150);
    
    // Generate thumbnails
    const thumbnailsContainer = document.getElementById("gallery-thumbnails");
    thumbnailsContainer.innerHTML = '';
    
    gallery.forEach((item, idx) => {
        const thumb = document.createElement('img');
        thumb.src = item.image;
        thumb.className = `gallery-thumb ${idx === currentImgIdx ? 'active' : ''}`;
        thumb.onclick = () => {
            currentImgIdx = idx;
            updateGalleryView();
        };
        thumbnailsContainer.appendChild(thumb);
    });
};

window.nextGalleryImage = function() {
    currentImgIdx++;
    updateGalleryView();
};

window.prevGalleryImage = function() {
    currentImgIdx--;
    updateGalleryView();
};

window.closeGalleryModal = function() {
    const modal = document.getElementById("gallery-modal");
    if (modal) {
        modal.classList.remove("active");
        document.body.style.overflow = ""; // Restore scroll
    }
};

// Keyboard navigation for gallery
document.addEventListener("keydown", function(event) {
    const modal = document.getElementById("gallery-modal");
    if (modal && modal.classList.contains("active")) {
        if (event.key === "Escape") {
            closeGalleryModal();
        } else if (event.key === "ArrowRight") {
            nextGalleryImage();
        } else if (event.key === "ArrowLeft") {
            prevGalleryImage();
        }
    } else {
        // Handle PDF modal escape if gallery is not active
        const pdfModal = document.getElementById("pdf-modal");
        if (pdfModal && pdfModal.classList.contains("active") && event.key === "Escape") {
            closePdfModal();
        }
    }
});


// ==================== LANGUAGE TOGGLE ====================
const langToggle = document.getElementById("lang-toggle");

if (langToggle) {
    // Check local storage for language preference
    const savedLang = localStorage.getItem("user_lang") || "id";
    
    // Update button UI
    if (savedLang === "en") {
        langToggle.innerText = "EN";
        langToggle.classList.add("active-en");
    } else {
        langToggle.innerText = "ID";
        langToggle.classList.remove("active-en");
    }
    
    langToggle.addEventListener("click", () => {
        const currentLang = langToggle.innerText.trim();
        const targetLang = currentLang === "ID" ? "en" : "id";
        
        // 1. Tampilkan animasi loading agar user tahu proses sedang berjalan (instant feedback)
        langToggle.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i>`;
        
        // 2. Simpan preferensi
        localStorage.setItem("user_lang", targetLang);
        
        // 3. Set cookie untuk Google Translate
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=" + location.hostname + "; path=/;";
        document.cookie = `googtrans=/id/${targetLang}; path=/;`;
        document.cookie = `googtrans=/id/${targetLang}; domain=${location.hostname}; path=/;`;
        
        // 4. Trigger widget Google Translate tanpa reload!
        const selectEl = document.querySelector(".goog-te-combo");
        if (selectEl) {
            selectEl.value = targetLang;
            selectEl.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
        }
        
        // 5. Kembalikan teks tombol setelah jeda (memberi waktu Google Translate bekerja)
        setTimeout(() => {
            if (targetLang === "en") {
                langToggle.innerText = "EN";
                langToggle.classList.add("active-en");
            } else {
                langToggle.innerText = "ID";
                langToggle.classList.remove("active-en");
            }
        }, 600);
    });
}


function scrollGallery(btn, direction) {
    const wrapper = btn.closest('.gallery-slider-wrapper');
    const grid = wrapper.querySelector('.gallery-grid');
    const scrollAmount = grid.clientWidth * 0.8;
    if (direction === 'left') {
        grid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
        grid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
}

