/* ============================================
   ADMIN DASHBOARD - JAVASCRIPT
   Handles dynamic interactions and fetch calls
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------
    // Toast Notification System
    // ----------------------------------------
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-xmark';
        
        toast.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Trigger reflow for transition
        toast.offsetHeight;
        toast.classList.add('active');
        
        setTimeout(() => {
            toast.classList.remove('active');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Expose showToast globally
    window.showToast = showToast;

    // ----------------------------------------
    // Tab Navigation
    // ----------------------------------------
    const sidebarLinks = document.querySelectorAll('.sidebar-link[data-tab]');
    const tabContents = document.querySelectorAll('.admin-tab-content');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = link.getAttribute('data-tab');

            // Set active link
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Set active tab content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
        });
    });

    // ----------------------------------------
    // Handle Profile Form Submit
    // ----------------------------------------
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(profileForm);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('/admin/api/profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await response.json();
                if (result.success) {
                    showToast('Profil berhasil diperbarui!');
                } else {
                    showToast(result.error || 'Gagal memperbarui profil.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    // ----------------------------------------
    // Handle Profile Photo Upload
    // ----------------------------------------
    const photoInput = document.getElementById('photo-input');
    const photoForm = document.getElementById('photo-form');
    
    if (photoInput && photoForm) {
        photoInput.addEventListener('change', async () => {
            if (photoInput.files.length === 0) return;
            
            const formData = new FormData(photoForm);
            try {
                const response = await fetch('/admin/api/profile/photo', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (result.success) {
                    // Update preview images
                    const imgPreviews = document.querySelectorAll('.photo-preview-img');
                    imgPreviews.forEach(img => img.src = result.imagePath + '?t=' + Date.now());
                    showToast('Foto profil berhasil diunggah!');
                } else {
                    showToast(result.error || 'Gagal mengunggah foto.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi saat upload.', 'error');
            }
        });
    }

    // ----------------------------------------
    // Handle CV PDF Upload
    // ----------------------------------------
    const cvInput = document.getElementById('cv-input');
    const cvUploadForm = document.getElementById('cv-upload-form');
    const cvStatus = document.getElementById('cv-status');
    const chooseCvBtn = document.getElementById('choose-cv-btn');

    if (cvInput && cvUploadForm) {
        cvInput.addEventListener('change', async () => {
            if (cvInput.files.length === 0) return;
            
            const formData = new FormData(cvUploadForm);
            try {
                const response = await fetch('/admin/api/profile/cv', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (result.success) {
                    if (cvStatus) cvStatus.textContent = 'Tersedia';
                    if (chooseCvBtn) {
                        chooseCvBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Ganti CV';
                    }
                    showToast('CV PDF berhasil diunggah!');
                } else {
                    showToast(result.error || 'Gagal mengunggah CV.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi saat upload CV.', 'error');
            }
        });
    }

    // ----------------------------------------
    // Handle Stats Form Submit
    // ----------------------------------------
    const statsForm = document.getElementById('stats-form');
    if (statsForm) {
        statsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fields = statsForm.querySelectorAll('.stat-row');
            const stats = Array.from(fields).map(row => {
                return {
                    number: parseFloat(row.querySelector('.stat-number').value) || 0,
                    suffix: row.querySelector('.stat-suffix').value || '',
                    label: row.querySelector('.stat-label').value || '',
                    icon: row.querySelector('.stat-icon').value || ''
                };
            });

            try {
                const response = await fetch('/admin/api/stats', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ stats })
                });
                const result = await response.json();
                if (result.success) {
                    showToast('Statistik berhasil diperbarui!');
                } else {
                    showToast(result.error || 'Gagal.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    // ----------------------------------------
    // Helper to control modals
    // ----------------------------------------
    window.openModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('active');
    };

    window.closeModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            // Reset forms inside the modal
            const form = modal.querySelector('form');
            if (form) form.reset();
            
            // Clean up helper areas
            const highlightsContainer = modal.querySelector('.highlights-container');
            if (highlightsContainer) {
                highlightsContainer.innerHTML = '';
            }
        }
    };

    // ----------------------------------------
    // Dynamic Highlights Helper (Experiences/Organizations)
    // ----------------------------------------
    window.addHighlightInput = function(containerId, value = '') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'highlight-item';
        wrapper.innerHTML = `
            <input type="text" class="form-control highlight-input" value="${value.replace(/"/g, '&quot;')}" placeholder="Poin sorotan penting..." required>
            <button type="button" class="btn-icon btn-delete" onclick="this.parentElement.remove()">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        container.appendChild(wrapper);
    };

    window.addGalleryInput = function(containerId, imageData = null) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'gallery-input-item';
        wrapper.style.cssText = 'background: rgba(0,0,0,0.02); padding: 10px; border-radius: 8px; border: 1px dashed var(--admin-border); margin-bottom: 10px;';
        
        const imgUrl = imageData ? imageData.image : '';
        const caption = imageData ? imageData.caption : '';
        const fileInputId = 'gal-img-' + Date.now() + Math.floor(Math.random() * 1000);

        wrapper.innerHTML = `
            <div style="display:flex; gap:10px; align-items:flex-start; margin-bottom:8px;">
                <div style="flex:1;">
                    <label class="form-label" style="font-size:0.75rem;">URL Gambar / Path</label>
                    <input type="text" class="form-control gallery-image-url" value="${imgUrl}" placeholder="/images/gallery-1.jpg" required>
                </div>
                <div>
                    <label class="form-label" style="font-size:0.75rem;">Upload (Opsional)</label>
                    <input type="file" id="${fileInputId}" accept="image/*" style="display:none;" onchange="uploadGalleryImage(this)">
                    <button type="button" class="btn-primary" style="padding:8px 12px; font-size:0.75rem; margin-top:0;" onclick="document.getElementById('${fileInputId}').click()">
                        <i class="fa-solid fa-upload"></i>
                    </button>
                </div>
                <button type="button" class="btn-icon btn-delete" style="margin-top:22px;" onclick="this.parentElement.parentElement.remove()">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
            <div style="width:100%;">
                <label class="form-label" style="font-size:0.75rem;">Caption Gambar</label>
                <input type="text" class="form-control gallery-caption" value="${caption.replace(/"/g, '&quot;')}" placeholder="Caption (contoh: Tim sedang rapat)">
            </div>
            <div class="upload-status" style="font-size:0.75rem; color:var(--text-muted); margin-top:5px; display:none;">Mengunggah...</div>
        `;
        container.appendChild(wrapper);
    };

    window.uploadGalleryImage = async function(fileInput) {
        if (!fileInput.files || fileInput.files.length === 0) return;
        const wrapper = fileInput.closest('.gallery-input-item');
        const urlInput = wrapper.querySelector('.gallery-image-url');
        const statusDiv = wrapper.querySelector('.upload-status');
        
        const formData = new FormData();
        formData.append('galleryImage', fileInput.files[0]);
        
        statusDiv.style.display = 'block';
        statusDiv.textContent = 'Mengunggah...';
        
        try {
            const response = await fetch('/admin/api/experiences/gallery/upload', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (result.success) {
                urlInput.value = result.imagePath;
                statusDiv.innerHTML = '<span style="color:var(--emerald);"><i class="fa-solid fa-check"></i> Terunggah!</span>';
                showToast('Gambar galeri berhasil diunggah!');
            } else {
                statusDiv.innerHTML = '<span style="color:#ef4444;">Gagal mengunggah.</span>';
                showToast(result.error || 'Gagal mengunggah gambar.', 'error');
            }
        } catch (err) {
            console.error(err);
            statusDiv.innerHTML = '<span style="color:#ef4444;">Kesalahan koneksi.</span>';
            showToast('Kesalahan koneksi saat mengunggah gambar.', 'error');
        }
    };

    // ----------------------------------------
    // Experiences Admin (CRUD)
    // ----------------------------------------
    const expForm = document.getElementById('experience-form');
    if (expForm) {
        expForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const action = document.getElementById('exp-action').value;
            const index = document.getElementById('exp-index').value;
            
            // Fetch highlights list
            const highlightFields = expForm.querySelectorAll('.highlight-input');
            const highlights = Array.from(highlightFields).map(f => f.value.trim()).filter(Boolean);

            // Fetch gallery list
            const galleryWrappers = expForm.querySelectorAll('.gallery-input-item');
            const gallery = Array.from(galleryWrappers).map(w => {
                const img = w.querySelector('.gallery-image-url').value.trim();
                const cap = w.querySelector('.gallery-caption').value.trim();
                if (img) return { image: img, caption: cap };
                return null;
            }).filter(Boolean);

            const expData = {
                title: document.getElementById('exp-title').value,
                company: document.getElementById('exp-company').value,
                period: document.getElementById('exp-period').value,
                location: document.getElementById('exp-location').value,
                icon: document.getElementById('exp-icon').value,
                description: document.getElementById('exp-desc').value,
                highlights,
                gallery
            };

            try {
                const response = await fetch('/admin/api/experiences', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, index, experience: expData })
                });
                const result = await response.json();
                if (result.success) {
                    showToast('Pengalaman berhasil disimpan!');
                    closeModal('experience-modal');
                    location.reload(); // Reload to populate EJS table simply
                } else {
                    showToast(result.error || 'Gagal menyimpan.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    window.editExperience = function(index, dataStr) {
        const data = JSON.parse(decodeURIComponent(dataStr));
        
        document.getElementById('exp-modal-title').textContent = 'Edit Pengalaman Kerja';
        document.getElementById('exp-action').value = 'update';
        document.getElementById('exp-index').value = index;
        
        document.getElementById('exp-title').value = data.title;
        document.getElementById('exp-company').value = data.company;
        document.getElementById('exp-period').value = data.period;
        document.getElementById('exp-location').value = data.location || '';
        document.getElementById('exp-icon').value = data.icon || '';
        document.getElementById('exp-desc').value = data.description || '';
        
        const container = document.getElementById('exp-highlights-container');
        container.innerHTML = '';
        if (data.highlights && data.highlights.length > 0) {
            data.highlights.forEach(h => addHighlightInput('exp-highlights-container', h));
        }
        
        const galleryContainer = document.getElementById('exp-gallery-container');
        galleryContainer.innerHTML = '';
        if (data.gallery && data.gallery.length > 0) {
            data.gallery.forEach(img => addGalleryInput('exp-gallery-container', img));
        }
        
        openModal('experience-modal');
    };

    window.addExperienceClick = function() {
        if (expForm) expForm.reset();
        document.getElementById('exp-modal-title').textContent = 'Tambah Pengalaman Kerja';
        document.getElementById('exp-action').value = 'create';
        document.getElementById('exp-index').value = '';
        document.getElementById('exp-location').value = '';
        
        const container = document.getElementById('exp-highlights-container');
        container.innerHTML = '';
        addHighlightInput('exp-highlights-container', ''); // add one default empty input
        
        const galleryContainer = document.getElementById('exp-gallery-container');
        galleryContainer.innerHTML = '';
        
        openModal('experience-modal');
    };

    window.deleteExperience = async function(index) {
        if (!confirm('Apakah Anda yakin ingin menghapus pengalaman ini?')) return;

        try {
            const response = await fetch('/admin/api/experiences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', index })
            });
            const result = await response.json();
            if (result.success) {
                showToast('Pengalaman berhasil dihapus!');
                location.reload();
            } else {
                showToast(result.error || 'Gagal menghapus.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Kesalahan koneksi.', 'error');
        }
    };

    // ----------------------------------------
    // Projects Admin (CRUD)
    // ----------------------------------------
    const projImageFileInput = document.getElementById('proj-image-file');
    const projImageNameSpan = document.getElementById('proj-image-name');
    const projImagePathInput = document.getElementById('proj-image');

    if (projImageFileInput) {
        projImageFileInput.addEventListener('change', async () => {
            if (projImageFileInput.files.length === 0) return;
            
            const formData = new FormData();
            formData.append('projImageFile', projImageFileInput.files[0]);
            
            if (projImageNameSpan) projImageNameSpan.textContent = 'Mengunggah...';
            
            try {
                const response = await fetch('/admin/api/projects/upload', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (result.success) {
                    if (projImagePathInput) projImagePathInput.value = result.imagePath;
                    if (projImageNameSpan) {
                        projImageNameSpan.innerHTML = '<span style="color:var(--emerald); font-weight:600;"><i class="fa-solid fa-check"></i> Terunggah</span>';
                    }
                    showToast('Gambar proyek berhasil diunggah!');
                } else {
                    if (projImageNameSpan) projImageNameSpan.textContent = 'Gagal mengunggah';
                    showToast(result.error || 'Gagal mengunggah gambar proyek.', 'error');
                }
            } catch (err) {
                console.error(err);
                if (projImageNameSpan) projImageNameSpan.textContent = 'Kesalahan koneksi';
                showToast('Kesalahan koneksi saat mengunggah gambar.', 'error');
            }
        });
    }

    const projForm = document.getElementById('project-form');
    if (projForm) {
        projForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const action = document.getElementById('proj-action').value;
            const index = document.getElementById('proj-index').value;

            // Handle tags split by commas or parsed from a field
            const tagsVal = document.getElementById('proj-tags').value;
            const tags = tagsVal.split(',').map(t => t.trim()).filter(Boolean);

            const projData = {
                title: document.getElementById('proj-title').value,
                description: document.getElementById('proj-desc').value,
                category: document.getElementById('proj-category').value,
                tags,
                image: document.getElementById('proj-image').value,
                color: document.getElementById('proj-color').value,
                icon: document.getElementById('proj-icon').value,
                link: document.getElementById('proj-link').value,
                source: document.getElementById('proj-source').value
            };

            try {
                const response = await fetch('/admin/api/projects', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, index, project: projData })
                });
                const result = await response.json();
                if (result.success) {
                    showToast('Proyek berhasil disimpan!');
                    closeModal('project-modal');
                    location.reload();
                } else {
                    showToast(result.error || 'Gagal menyimpan.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    window.editProject = function(index, dataStr) {
        const data = JSON.parse(decodeURIComponent(dataStr));
        
        document.getElementById('proj-modal-title').textContent = 'Edit Proyek';
        document.getElementById('proj-action').value = 'update';
        document.getElementById('proj-index').value = index;
        
        document.getElementById('proj-title').value = data.title;
        document.getElementById('proj-desc').value = data.description;
        document.getElementById('proj-category').value = data.category;
        document.getElementById('proj-tags').value = data.tags ? data.tags.join(', ') : '';
        document.getElementById('proj-image').value = data.image || '';
        if (projImageNameSpan) projImageNameSpan.textContent = data.image ? 'Ada gambar tersimpan' : 'Belum ada gambar yang dipilih';
        document.getElementById('proj-color').value = data.color || 'linear-gradient(135deg, #7c3aed, #3b82f6)';
        document.getElementById('proj-icon').value = data.icon || 'fa-solid fa-code';
        document.getElementById('proj-link').value = data.link || '#';
        document.getElementById('proj-source').value = data.source || '#';
        
        openModal('project-modal');
    };

    window.addProjectClick = function() {
        if (projForm) projForm.reset();
        document.getElementById('proj-modal-title').textContent = 'Tambah Proyek Baru';
        document.getElementById('proj-action').value = 'create';
        document.getElementById('proj-index').value = '';
        document.getElementById('proj-image').value = '';
        if (projImageNameSpan) projImageNameSpan.textContent = 'Belum ada gambar yang dipilih';
        
        openModal('project-modal');
    };

    window.deleteProject = async function(index) {
        if (!confirm('Apakah Anda yakin ingin menghapus proyek ini?')) return;

        try {
            const response = await fetch('/admin/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', index })
            });
            const result = await response.json();
            if (result.success) {
                showToast('Proyek berhasil dihapus!');
                location.reload();
            } else {
                showToast(result.error || 'Gagal menghapus.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Kesalahan koneksi.', 'error');
        }
    };

    // ----------------------------------------
    // Skills Admin
    // ----------------------------------------
    const skillsForm = document.getElementById('skills-form');
    if (skillsForm) {
        skillsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Gather all dynamic inputs
            const categories = ['Frontend', 'Backend', 'Tools'];
            const skills = {};

            categories.forEach(cat => {
                const skillRows = skillsForm.querySelectorAll(`.skill-row-${cat}`);
                skills[cat] = Array.from(skillRows).map(row => {
                    return {
                        name: row.querySelector('.skill-name').value.trim(),
                        percent: parseInt(row.querySelector('.skill-percent').value) || 0,
                        icon: row.querySelector('.skill-icon').value.trim()
                    };
                }).filter(s => s.name);
            });

            try {
                const response = await fetch('/admin/api/skills', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ skills })
                });
                const result = await response.json();
                if (result.success) {
                    showToast('Keahlian berhasil diperbarui!');
                } else {
                    showToast(result.error || 'Gagal.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    window.addSkillRow = function(category) {
        const container = document.getElementById(`skills-${category}-container`);
        if (!container) return;

        const row = document.createElement('div');
        row.className = `form-row skill-row-${category}`;
        row.innerHTML = `
            <div style="grid-column: span 1;">
                <input type="text" class="form-control skill-name" placeholder="Nama Skill (cth: React)" required>
            </div>
            <div style="display: flex; gap: 10px;">
                <input type="number" class="form-control skill-percent" placeholder="%" min="0" max="100" required style="width: 80px;">
                <input type="text" class="form-control skill-icon" placeholder="Icon FontAwesome (cth: fa-brands fa-react)" required>
                <button type="button" class="btn-icon btn-delete" onclick="this.parentElement.parentElement.remove()">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(row);
    };

    // ----------------------------------------
    // Education Admin (CRUD)
    // ----------------------------------------
    const eduForm = document.getElementById('education-form');
    if (eduForm) {
        eduForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const action = document.getElementById('edu-action').value;
            const index = document.getElementById('edu-index').value;

            const eduData = {
                degree: document.getElementById('edu-degree').value,
                school: document.getElementById('edu-school').value,
                period: document.getElementById('edu-period').value,
                icon: document.getElementById('edu-icon').value
            };

            try {
                const response = await fetch('/admin/api/education', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, index, education: eduData })
                });
                const result = await response.json();
                if (result.success) {
                    showToast('Riwayat pendidikan berhasil disimpan!');
                    closeModal('education-modal');
                    location.reload();
                } else {
                    showToast(result.error || 'Gagal menyimpan.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    window.editEducation = function(index, dataStr) {
        const data = JSON.parse(decodeURIComponent(dataStr));
        
        document.getElementById('edu-modal-title').textContent = 'Edit Riwayat Pendidikan';
        document.getElementById('edu-action').value = 'update';
        document.getElementById('edu-index').value = index;
        
        document.getElementById('edu-degree').value = data.degree;
        document.getElementById('edu-school').value = data.school;
        document.getElementById('edu-period').value = data.period;
        document.getElementById('edu-icon').value = data.icon || 'fa-solid fa-graduation-cap';
        
        openModal('education-modal');
    };

    window.addEducationClick = function() {
        document.getElementById('edu-modal-title').textContent = 'Tambah Riwayat Pendidikan';
        document.getElementById('edu-action').value = 'create';
        document.getElementById('edu-index').value = '';
        
        openModal('education-modal');
    };

    window.deleteEducation = async function(index) {
        if (!confirm('Apakah Anda yakin ingin menghapus pendidikan ini?')) return;

        try {
            const response = await fetch('/admin/api/education', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', index })
            });
            const result = await response.json();
            if (result.success) {
                showToast('Pendidikan berhasil dihapus!');
                location.reload();
            } else {
                showToast(result.error || 'Gagal menghapus.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Kesalahan koneksi.', 'error');
        }
    };

    // ----------------------------------------
    // Organizations Admin (CRUD)
    // ----------------------------------------
    const orgForm = document.getElementById('organization-form');
    if (orgForm) {
        orgForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const action = document.getElementById('org-action').value;
            const index = document.getElementById('org-index').value;
            
            const highlightFields = orgForm.querySelectorAll('.highlight-input');
            const highlights = Array.from(highlightFields).map(f => f.value.trim()).filter(Boolean);

            const orgData = {
                title: document.getElementById('org-title').value,
                company: document.getElementById('org-company').value,
                period: document.getElementById('org-period').value,
                icon: document.getElementById('org-icon').value,
                description: document.getElementById('org-desc').value,
                highlights
            };

            try {
                const response = await fetch('/admin/api/organizations', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, index, organization: orgData })
                });
                const result = await response.json();
                if (result.success) {
                    showToast('Pengalaman organisasi berhasil disimpan!');
                    closeModal('organization-modal');
                    location.reload();
                } else {
                    showToast(result.error || 'Gagal menyimpan.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    window.editOrganization = function(index, dataStr) {
        const data = JSON.parse(decodeURIComponent(dataStr));
        
        document.getElementById('org-modal-title').textContent = 'Edit Riwayat Organisasi';
        document.getElementById('org-action').value = 'update';
        document.getElementById('org-index').value = index;
        
        document.getElementById('org-title').value = data.title;
        document.getElementById('org-company').value = data.company;
        document.getElementById('org-period').value = data.period;
        document.getElementById('org-icon').value = data.icon || 'fa-solid fa-users';
        document.getElementById('org-desc').value = data.description || '';
        
        const container = document.getElementById('org-highlights-container');
        container.innerHTML = '';
        if (data.highlights && data.highlights.length > 0) {
            data.highlights.forEach(h => addHighlightInput('org-highlights-container', h));
        }
        
        openModal('organization-modal');
    };

    window.addOrganizationClick = function() {
        document.getElementById('org-modal-title').textContent = 'Tambah Riwayat Organisasi';
        document.getElementById('org-action').value = 'create';
        document.getElementById('org-index').value = '';
        
        const container = document.getElementById('org-highlights-container');
        container.innerHTML = '';
        addHighlightInput('org-highlights-container', '');
        
        openModal('organization-modal');
    };

    window.deleteOrganization = async function(index) {
        if (!confirm('Apakah Anda yakin ingin menghapus organisasi ini?')) return;

        try {
            const response = await fetch('/admin/api/organizations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', index })
            });
            const result = await response.json();
            if (result.success) {
                showToast('Organisasi berhasil dihapus!');
                location.reload();
            } else {
                showToast(result.error || 'Gagal menghapus.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Kesalahan koneksi.', 'error');
        }
    };

    // ----------------------------------------
    // Contact Messages Admin
    // ----------------------------------------
    window.deleteMessage = async function(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus pesan ini?')) return;

        try {
            const response = await fetch(`/admin/api/messages/${id}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            if (result.success) {
                showToast('Pesan berhasil dihapus!');
                // Simply remove from DOM
                const row = document.getElementById(`msg-row-${id}`);
                if (row) row.remove();
                
                // Update total messages badge count if visible
                const msgBadge = document.getElementById('msg-badge-count');
                if (msgBadge) {
                    const current = parseInt(msgBadge.textContent) || 0;
                    if (current > 1) {
                        msgBadge.textContent = current - 1;
                    } else {
                        msgBadge.remove();
                    }
                }
            } else {
                showToast(result.error || 'Gagal menghapus pesan.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Kesalahan koneksi.', 'error');
        }
    };

    // ----------------------------------------
    // Certifications Admin CRUD
    // ----------------------------------------
    const certForm = document.getElementById('certification-form');
    const certImageFileInput = document.getElementById('cert-image-file');
    const certUploadStatusSpan = document.getElementById('cert-upload-status');
    const certImagePathInput = document.getElementById('cert-image-path');

    const certPdfAutofillInput = document.getElementById('cert-pdf-autofill-input');
    const certPdfAutofillStatus = document.getElementById('cert-pdf-autofill-status');
    const certPdfAutofillBtn = document.getElementById('cert-pdf-autofill-btn');

    if (certPdfAutofillInput) {
        certPdfAutofillInput.addEventListener('change', async () => {
            if (certPdfAutofillInput.files.length === 0) return;
            
            const formData = new FormData();
            formData.append('pdfFile', certPdfAutofillInput.files[0]);
            
            if (certPdfAutofillStatus) certPdfAutofillStatus.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memproses PDF...';
            if (certPdfAutofillBtn) certPdfAutofillBtn.disabled = true;
            
            try {
                const response = await fetch('/admin/api/certificates/parse-pdf', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                
                if (result.success && result.extracted) {
                    if (result.extracted.title) document.getElementById('cert-title-input').value = result.extracted.title;
                    if (result.extracted.issuer) document.getElementById('cert-issuer-input').value = result.extracted.issuer;
                    if (result.extracted.period) document.getElementById('cert-period-input').value = result.extracted.period;
                    if (result.extracted.description) document.getElementById('cert-desc-input').value = result.extracted.description;
                    
                    if (result.warning) {
                        if (certPdfAutofillStatus) certPdfAutofillStatus.innerHTML = `<span style="color:#F59E0B;"><i class="fa-solid fa-circle-exclamation"></i> ${result.warning}</span>`;
                        showToast(result.warning, 'warning');
                    } else {
                        if (certPdfAutofillStatus) certPdfAutofillStatus.innerHTML = '<span style="color:var(--emerald);"><i class="fa-solid fa-check"></i> Data berhasil diekstrak!</span>';
                        showToast('Data berhasil diekstrak dari PDF!');
                    }
                } else {
                    const errMsg = result.error || 'Gagal mengekstrak data dari PDF.';
                    if (certPdfAutofillStatus) certPdfAutofillStatus.innerHTML = `<span style="color:#F87171;"><i class="fa-solid fa-triangle-exclamation"></i> ${errMsg}</span>`;
                    showToast(errMsg, 'error');
                }
            } catch (err) {
                console.error(err);
                if (certPdfAutofillStatus) certPdfAutofillStatus.innerHTML = '<span style="color:#F87171;"><i class="fa-solid fa-triangle-exclamation"></i> Kesalahan koneksi</span>';
                showToast('Kesalahan koneksi saat memproses PDF.', 'error');
            } finally {
                if (certPdfAutofillBtn) certPdfAutofillBtn.disabled = false;
                certPdfAutofillInput.value = ''; // Reset input
            }
        });
    }

    if (certImageFileInput) {
        certImageFileInput.addEventListener('change', async () => {
            if (certImageFileInput.files.length === 0) return;
            
            const formData = new FormData();
            formData.append('certImageFile', certImageFileInput.files[0]);
            
            if (certUploadStatusSpan) certUploadStatusSpan.textContent = 'Mengunggah...';
            
            try {
                const response = await fetch('/admin/api/certificates/upload', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (result.success) {
                    if (certImagePathInput) certImagePathInput.value = result.imagePath;
                    if (certUploadStatusSpan) {
                        certUploadStatusSpan.innerHTML = '<span style="color:var(--emerald); font-weight:600;"><i class="fa-solid fa-check"></i> Terunggah</span>';
                    }
                    showToast('Gambar sertifikat berhasil diunggah!');
                } else {
                    if (certUploadStatusSpan) certUploadStatusSpan.textContent = 'Gagal mengunggah';
                    showToast(result.error || 'Gagal mengunggah gambar.', 'error');
                }
            } catch (err) {
                console.error(err);
                if (certUploadStatusSpan) certUploadStatusSpan.textContent = 'Kesalahan koneksi';
                showToast('Kesalahan koneksi saat mengunggah gambar.', 'error');
            }
        });
    }

    if (certForm) {
        certForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const action = document.getElementById('cert-action').value;
            const index = document.getElementById('cert-index').value;
            
            const certification = {
                title: document.getElementById('cert-title-input').value,
                issuer: document.getElementById('cert-issuer-input').value,
                period: document.getElementById('cert-period-input').value,
                image: certImagePathInput.value || '',
                description: document.getElementById('cert-desc-input').value
            };

            try {
                const response = await fetch('/admin/api/certifications', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, index, certification })
                });
                const result = await response.json();
                if (result.success) {
                    showToast(action === 'create' ? 'Sertifikat berhasil ditambahkan!' : 'Sertifikat berhasil diperbarui!');
                    location.reload();
                } else {
                    showToast(result.error || 'Gagal memproses sertifikat.', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Kesalahan koneksi.', 'error');
            }
        });
    }

    window.addCertificationClick = function() {
        if (certForm) certForm.reset();
        document.getElementById('cert-action').value = 'create';
        document.getElementById('cert-index').value = '';
        if (certImagePathInput) certImagePathInput.value = '';
        if (certUploadStatusSpan) certUploadStatusSpan.textContent = 'Belum ada berkas';
        document.getElementById('cert-modal-title').textContent = 'Tambah Sertifikat';
        openModal('certification-modal');
    };

    window.editCertification = function(index, certEncoded) {
        const cert = JSON.parse(decodeURIComponent(certEncoded));
        
        if (certForm) certForm.reset();
        document.getElementById('cert-action').value = 'update';
        document.getElementById('cert-index').value = index;
        
        document.getElementById('cert-title-input').value = cert.title || '';
        document.getElementById('cert-issuer-input').value = cert.issuer || '';
        document.getElementById('cert-period-input').value = cert.period || '';
        if (certImagePathInput) certImagePathInput.value = cert.image || '';
        document.getElementById('cert-desc-input').value = cert.description || '';
        
        if (certUploadStatusSpan) {
            if (cert.image) {
                certUploadStatusSpan.innerHTML = '<span style="color:var(--emerald); font-weight:600;"><i class="fa-solid fa-check"></i> Sudah ada</span>';
            } else {
                certUploadStatusSpan.textContent = 'Belum ada berkas';
            }
        }
        
        document.getElementById('cert-modal-title').textContent = 'Sunting Sertifikat';
        openModal('certification-modal');
    };

    window.deleteCertification = async function(index) {
        if (!confirm('Apakah Anda yakin ingin menghapus sertifikat ini?')) return;

        try {
            const response = await fetch('/admin/api/certifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', index })
            });
            const result = await response.json();
            if (result.success) {
                showToast('Sertifikat berhasil dihapus!');
                location.reload();
            } else {
                showToast(result.error || 'Gagal menghapus.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Kesalahan koneksi.', 'error');
        }
    };
});
