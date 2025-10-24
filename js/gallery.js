/* ===================================
   Bob Murphy - Gallery Functionality
   Image Modal & Navigation
   =================================== */

document.addEventListener('DOMContentLoaded', function() {

    // Get DOM elements
    const galleryItems = document.querySelectorAll('.gallery-item');
    const modal = document.getElementById('gallery-modal');
    const modalImg = document.getElementById('modal-image');
    const modalCounter = document.getElementById('modal-counter');
    const closeBtn = document.querySelector('.modal-close');
    const prevBtn = document.querySelector('.modal-prev');
    const nextBtn = document.querySelector('.modal-next');

    let currentImageIndex = 0;
    const totalImages = galleryItems.length;

    // ===================================
    // Open Modal
    // ===================================

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            currentImageIndex = index;
            openModal();
        });

        // Add keyboard support
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `View image ${index + 1} of ${totalImages}`);

        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                currentImageIndex = index;
                openModal();
            }
        });
    });

    function openModal() {
        const imgSrc = galleryItems[currentImageIndex].querySelector('img').src;
        const imgAlt = galleryItems[currentImageIndex].querySelector('img').alt;

        modalImg.src = imgSrc;
        modalImg.alt = imgAlt;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        updateCounter();

        // Add fade-in animation
        modalImg.style.opacity = '0';
        setTimeout(() => {
            modalImg.style.transition = 'opacity 0.3s ease';
            modalImg.style.opacity = '1';
        }, 10);

        // Focus management
        closeBtn.focus();
    }

    // ===================================
    // Close Modal
    // ===================================

    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = '';

        // Return focus to clicked gallery item
        if (galleryItems[currentImageIndex]) {
            galleryItems[currentImageIndex].focus();
        }
    }

    closeBtn.addEventListener('click', closeModal);

    // Close modal when clicking outside the image
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // ===================================
    // Navigate Images
    // ===================================

    function showImage(index) {
        // Ensure index is within bounds
        if (index < 0) {
            currentImageIndex = totalImages - 1;
        } else if (index >= totalImages) {
            currentImageIndex = 0;
        } else {
            currentImageIndex = index;
        }

        const imgSrc = galleryItems[currentImageIndex].querySelector('img').src;
        const imgAlt = galleryItems[currentImageIndex].querySelector('img').alt;

        // Fade out
        modalImg.style.opacity = '0';

        // Change image after fade
        setTimeout(() => {
            modalImg.src = imgSrc;
            modalImg.alt = imgAlt;
            updateCounter();

            // Fade in
            modalImg.style.opacity = '1';
        }, 150);
    }

    function nextImage() {
        showImage(currentImageIndex + 1);
    }

    function prevImage() {
        showImage(currentImageIndex - 1);
    }

    prevBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        prevImage();
    });

    nextBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        nextImage();
    });

    // ===================================
    // Update Counter
    // ===================================

    function updateCounter() {
        modalCounter.textContent = `${currentImageIndex + 1} / ${totalImages}`;
    }

    // ===================================
    // Keyboard Navigation
    // ===================================

    document.addEventListener('keydown', function(e) {
        if (modal.style.display === 'block') {
            switch(e.key) {
                case 'ArrowRight':
                case 'Right':
                    nextImage();
                    break;
                case 'ArrowLeft':
                case 'Left':
                    prevImage();
                    break;
                case 'Escape':
                case 'Esc':
                    closeModal();
                    break;
            }
        }
    });

    // ===================================
    // Touch Swipe Support
    // ===================================

    let touchStartX = 0;
    let touchEndX = 0;

    modalImg.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modalImg.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                nextImage();
            } else {
                // Swipe right - previous image
                prevImage();
            }
        }
    }

    // ===================================
    // Preload Adjacent Images
    // ===================================

    function preloadImages() {
        const preloadIndexes = [
            currentImageIndex - 1 < 0 ? totalImages - 1 : currentImageIndex - 1,
            currentImageIndex + 1 >= totalImages ? 0 : currentImageIndex + 1
        ];

        preloadIndexes.forEach(index => {
            const img = new Image();
            img.src = galleryItems[index].querySelector('img').src;
        });
    }

    // Preload on modal open and navigation
    modal.addEventListener('click', preloadImages);
    prevBtn.addEventListener('click', preloadImages);
    nextBtn.addEventListener('click', preloadImages);

    // ===================================
    // Image Loading State
    // ===================================

    modalImg.addEventListener('load', function() {
        this.classList.add('loaded');
    });

    modalImg.addEventListener('error', function() {
        console.error('Failed to load image:', this.src);
        this.alt = 'Bild konnte nicht geladen werden';
    });

    // ===================================
    // Accessibility Enhancements
    // ===================================

    // Set ARIA attributes
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Bildergalerie');

    closeBtn.setAttribute('aria-label', 'Galerie schließen');
    prevBtn.setAttribute('aria-label', 'Vorheriges Bild');
    nextBtn.setAttribute('aria-label', 'Nächstes Bild');

    // Focus trap in modal
    const focusableElements = [closeBtn, prevBtn, nextBtn];
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    modal.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                // Shift + Tab
                if (document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable.focus();
                }
            } else {
                // Tab
                if (document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        }
    });

    // ===================================
    // Lazy Load Gallery Images
    // ===================================

    const observerOptions = {
        root: null,
        rootMargin: '50px',
        threshold: 0.01
    };

    const imageObserver = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const galleryItem = entry.target;
                const img = galleryItem.querySelector('img');

                if (img && img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }

                galleryItem.classList.add('visible');
                observer.unobserve(galleryItem);
            }
        });
    }, observerOptions);

    galleryItems.forEach(item => {
        imageObserver.observe(item);
    });

    // ===================================
    // Gallery Statistics
    // ===================================

    console.log(`📸 Gallery initialized with ${totalImages} images`);

});
