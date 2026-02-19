// ===== DATA DAN LOCAL STORAGE =====
let photos = [];
const STORAGE_KEY = 'biodata_photos_file_size';

// Load foto dari local storage
function loadPhotosFromStorage() {
    const storedPhotos = localStorage.getItem(STORAGE_KEY);
    
    if (storedPhotos) {
        photos = JSON.parse(storedPhotos);
    } else {
        // Foto default dengan informasi ukuran file
        photos = [
            {
                id: 1,
                name: "Foto Profil",
                description: "Foto profil dengan latar belakang alam yang menenangkan.",
                url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&auto=format&fit=crop",
                fileSize: "245 KB",
                originalSize: "2.1 MB"
            },
            {
                id: 2,
                name: "Kegiatan Belajar",
                description: "Sedang belajar di perpustakaan sekolah bersama teman-teman.",
                url: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&auto=format&fit=crop",
                fileSize: "189 KB",
                originalSize: "1.8 MB"
            },
            {
                id: 3,
                name: "Ekstrakurikuler",
                description: "Kegiatan ekstrakurikuler robotik setelah pulang sekolah.",
                url: "https://images.unsplash.com/photo-1561144257-e32e8efc6c4f?w=400&auto=format&fit=crop",
                fileSize: "312 KB",
                originalSize: "2.5 MB"
            }
        ];
        savePhotosToStorage();
    }
}

// Simpan foto ke local storage
function savePhotosToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
}

// ===== DOM ELEMENTS =====
const navMenu = document.getElementById('nav-menu');
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const galleryContainer = document.getElementById('gallery-container');
const photoForm = document.getElementById('photo-form');
const photoFile = document.getElementById('photo-file');
const photoName = document.getElementById('photo-name');
const photoDesc = document.getElementById('photo-desc');
const imagePreview = document.getElementById('image-preview');
const previewContainer = document.getElementById('image-preview-container');
const fileInfo = document.getElementById('file-info');
const sizeOptions = document.querySelectorAll('.size-option');
const modal = document.getElementById('photo-modal');
const modalImage = document.getElementById('modal-image');
const modalCaption = document.getElementById('modal-caption');
const modalClose = document.querySelector('.modal-close');
const deleteModal = document.getElementById('delete-modal');
const confirmDelete = document.getElementById('confirm-delete');
const cancelDelete = document.getElementById('cancel-delete');
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const editName = document.getElementById('edit-name');
const editDesc = document.getElementById('edit-desc');
const cancelEdit = document.getElementById('cancel-edit');

// Variables untuk menyimpan ID
let photoToDelete = null;
let photoToEdit = null;
let selectedQuality = 0.9;
let selectedMaxWidth = 1920;
let currentFile = null;

// ===== FUNGSI UTILITY =====
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// ===== MOBILE MENU =====
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        
        const targetId = link.getAttribute('href');
        showSection(targetId);
    });
});

// ===== SHOW SECTION =====
function showSection(targetId) {
    sections.forEach(section => {
        section.classList.remove('active-section');
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    const targetSection = document.querySelector(targetId);
    if (targetSection) {
        targetSection.classList.add('active-section');
        
        const activeLink = document.querySelector(`a[href="${targetId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }
}

// ===== FILE SIZE OPTIONS =====
sizeOptions.forEach(option => {
    option.addEventListener('click', function() {
        sizeOptions.forEach(opt => opt.classList.remove('selected'));
        this.classList.add('selected');
        
        selectedQuality = parseFloat(this.dataset.quality);
        selectedMaxWidth = parseInt(this.dataset.maxWidth);
        
        // Update preview if file already selected
        if (currentFile) {
            compressImage(currentFile, selectedQuality, selectedMaxWidth, (compressedDataUrl, compressedSize) => {
                updatePreviewWithInfo(compressedDataUrl, currentFile, compressedSize);
            });
        }
    });
});

// ===== COMPRESS IMAGE FUNCTION =====
function compressImage(file, quality, maxWidth, callback) {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            
            // Resize if width > maxWidth
            if (width > maxWidth) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // Compress
            canvas.toBlob((blob) => {
                const compressedSize = blob.size;
                const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                callback(compressedDataUrl, compressedSize);
            }, 'image/jpeg', quality);
        };
    };
}

// ===== UPDATE PREVIEW WITH FILE INFO =====
function updatePreviewWithInfo(dataUrl, originalFile, compressedSize) {
    imagePreview.src = dataUrl;
    
    const originalSize = originalFile.size;
    const compressionRatio = ((originalSize - compressedSize) / originalSize * 100).toFixed(1);
    
    fileInfo.innerHTML = `
        <span>Original:</span> ${formatBytes(originalSize)}<br>
        <span>Kompresi:</span> ${formatBytes(compressedSize)} (hemat ${compressionRatio}%)<br>
        <span>Dimensi:</span> ${imagePreview.naturalWidth} x ${imagePreview.naturalHeight} px
    `;
    
    previewContainer.style.display = 'block';
}

// ===== PREVIEW IMAGE =====
photoFile.addEventListener('change', function(e) {
    const file = e.target.files[0];
    currentFile = file;
    
    if (file) {
        if (file.size > 20 * 1024 * 1024) {
            alert('Ukuran file terlalu besar! Maksimal 20MB.');
            this.value = '';
            previewContainer.style.display = 'none';
            currentFile = null;
            return;
        }
        
        if (!file.type.match('image.*')) {
            alert('File harus berupa gambar!');
            this.value = '';
            previewContainer.style.display = 'none';
            currentFile = null;
            return;
        }
        
        // Compress dengan kualitas yang dipilih
        compressImage(file, selectedQuality, selectedMaxWidth, (compressedDataUrl, compressedSize) => {
            updatePreviewWithInfo(compressedDataUrl, file, compressedSize);
        });
    } else {
        previewContainer.style.display = 'none';
        currentFile = null;
    }
});

// ===== HANDLE FORM SUBMIT =====
photoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = photoName.value.trim();
    const description = photoDesc.value.trim();
    const file = photoFile.files[0];
    
    if (!file) {
        alert('Pilih file foto terlebih dahulu!');
        return;
    }
    
    // Compress dengan kualitas yang dipilih
    compressImage(file, selectedQuality, selectedMaxWidth, (compressedDataUrl, compressedSize) => {
        const newPhoto = {
            id: Date.now(),
            name: name,
            description: description,
            url: compressedDataUrl,
            fileSize: formatBytes(compressedSize),
            originalSize: formatBytes(file.size),
            quality: selectedQuality,
            dimensions: `${imagePreview.naturalWidth} x ${imagePreview.naturalHeight}`
        };
        
        photos.push(newPhoto);
        savePhotosToStorage();
        displayGallery();
        
        // Reset form
        photoForm.reset();
        previewContainer.style.display = 'none';
        currentFile = null;
        
        // Reset ke opsi original
        sizeOptions.forEach(opt => opt.classList.remove('selected'));
        sizeOptions[0].classList.add('selected');
        selectedQuality = 0.9;
        selectedMaxWidth = 1920;
        
        alert('Foto berhasil ditambahkan!');
        showSection('#gallery');
    });
});

// ===== DISPLAY GALLERY =====
function displayGallery() {
    if (!galleryContainer) return;
    
    galleryContainer.innerHTML = '';
    
    if (photos.length === 0) {
        galleryContainer.innerHTML = '<p class="empty-gallery">Belum ada foto. Tambahkan foto pertama Anda!</p>';
        return;
    }
    
    photos.forEach(photo => {
        const galleryItem = document.createElement('div');
        galleryItem.className = 'gallery-item';
        galleryItem.setAttribute('data-id', photo.id);
        
        galleryItem.innerHTML = `
            <img src="${photo.url}" alt="${photo.name}" class="gallery-image" loading="lazy">
            <div class="file-size-badge">${photo.fileSize || 'Unknown'}</div>
            <div class="action-buttons">
                <button class="edit-btn" onclick="event.stopPropagation(); showEditModal(${photo.id})">✏️</button>
                <button class="delete-btn" onclick="event.stopPropagation(); showDeleteModal(${photo.id})">×</button>
            </div>
            <div class="gallery-info">
                <h3 class="gallery-title">${photo.name}</h3>
                <p class="gallery-desc">${photo.description}</p>
            </div>
        `;
        
        const galleryImage = galleryItem.querySelector('.gallery-image');
        galleryImage.addEventListener('click', () => openModal(photo));
        
        galleryContainer.appendChild(galleryItem);
    });
}

// ===== OPEN MODAL =====
function openModal(photo) {
    modalImage.src = photo.url;
    modalImage.alt = photo.name;
    
    let caption = `${photo.name} - ${photo.description}`;
    if (photo.fileSize) {
        caption += ` (Ukuran: ${photo.fileSize}`;
        if (photo.originalSize) {
            caption += `, Original: ${photo.originalSize}`;
        }
        caption += ')';
    }
    
    modalCaption.textContent = caption;
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// ===== CLOSE MODAL =====
function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

modalClose.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// ===== SHOW DELETE MODAL =====
window.showDeleteModal = function(photoId) {
    photoToDelete = photoId;
    deleteModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
};

function closeDeleteModal() {
    deleteModal.style.display = 'none';
    photoToDelete = null;
    document.body.style.overflow = 'auto';
}

confirmDelete.addEventListener('click', () => {
    if (photoToDelete) {
        photos = photos.filter(photo => photo.id !== photoToDelete);
        savePhotosToStorage();
        displayGallery();
        closeDeleteModal();
        alert('Foto berhasil dihapus!');
    }
});

cancelDelete.addEventListener('click', closeDeleteModal);
window.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        closeDeleteModal();
    }
});

// ===== SHOW EDIT MODAL =====
window.showEditModal = function(photoId) {
    const photo = photos.find(p => p.id === photoId);
    
    if (photo) {
        photoToEdit = photoId;
        editName.value = photo.name;
        editDesc.value = photo.description;
        editModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
};

function closeEditModal() {
    editModal.style.display = 'none';
    photoToEdit = null;
    document.body.style.overflow = 'auto';
}

editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (photoToEdit) {
        const photoIndex = photos.findIndex(p => p.id === photoToEdit);
        
        if (photoIndex !== -1) {
            photos[photoIndex].name = editName.value.trim();
            photos[photoIndex].description = editDesc.value.trim();
            
            savePhotosToStorage();
            displayGallery();
            closeEditModal();
            alert('Foto berhasil diedit!');
        }
    }
});

cancelEdit.addEventListener('click', closeEditModal);
window.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// ===== RESET TO DEFAULT PHOTOS =====
window.resetToDefaultPhotos = function() {
    if (confirm('Kembalikan ke foto default? Semua foto yang Anda tambahkan akan hilang.')) {
        photos = [
            {
                id: 1,
                name: "Foto Profil",
                description: "Foto profil dengan latar belakang alam yang menenangkan.",
                url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&auto=format&fit=crop",
                fileSize: "245 KB",
                originalSize: "2.1 MB"
            },
            {
                id: 2,
                name: "Kegiatan Belajar",
                description: "Sedang belajar di perpustakaan sekolah bersama teman-teman.",
                url: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&auto=format&fit=crop",
                fileSize: "189 KB",
                originalSize: "1.8 MB"
            },
            {
                id: 3,
                name: "Ekstrakurikuler",
                description: "Kegiatan ekstrakurikuler robotik setelah pulang sekolah.",
                url: "https://images.unsplash.com/photo-1561144257-e32e8efc6c4f?w=400&auto=format&fit=crop",
                fileSize: "312 KB",
                originalSize: "2.5 MB"
            }
        ];
        savePhotosToStorage();
        displayGallery();
        alert('Foto dikembalikan ke default!');
    }
};

// ===== ESCAPE KEY =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (modal.style.display === 'block') closeModal();
        if (deleteModal.style.display === 'block') closeDeleteModal();
        if (editModal.style.display === 'block') closeEditModal();
    }
});

// ===== INITIAL LOAD =====
window.addEventListener('load', () => {
    loadPhotosFromStorage();
    displayGallery();
    
    const hash = window.location.hash || '#home';
    showSection(hash);
});

window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    if (hash) {
        showSection(hash);
    }
});