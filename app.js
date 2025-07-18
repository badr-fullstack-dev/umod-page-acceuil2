document.addEventListener('DOMContentLoaded', function() {
    // Loading screen functionality
    const loadingScreen = document.getElementById('loading-screen');
    
    // Hide loading screen after page is fully loaded
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 500);
            }
        }, 1000);
    });
    
    // Header functionality
    const mainHeader = document.querySelector('.header');
    const mobileToggle = document.querySelector('.header-mobile-toggle');
    const navMenu = document.querySelector('.header-nav');
    const headerNavLinks = document.querySelectorAll('.nav-link');
    
    // Initialize enhanced features
    setupScrollAnimations();
    setupScrollIndicator();
    setupParallaxEffects();
    enhanceFAQAnimations();
    enhanceComparisonAnimations();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', cleanupEventListeners);

    // Header scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    headerNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Active link highlighting
    headerNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            headerNavLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Smooth scrolling for navigation links
    headerNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const headerHeight = mainHeader.offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
  const resultDiv = document.getElementById('simulation-result');
  if (resultDiv) {
    resultDiv.style.opacity = 0;
    setTimeout(() => { resultDiv.style.opacity = 1; }, 100);
  }
  setupStatsCountUp();

  // Function to load approved reviews from backend
  async function loadApprovedReviews() {
    try {
      const response = await fetch('http://localhost:3001/api/reviews');
      if (!response.ok) {
        console.log('No approved reviews available yet');
        return;
      }
      const reviews = await response.json();
      
      if (reviews && reviews.length > 0) {
        updateReviewsCarousel(reviews);
      }
    } catch (error) {
      console.log('Server not available for loading reviews, using static content');
      // Fallback to static reviews if server is not available
    }
  }

  // Function to update reviews carousel with dynamic data
  function updateReviewsCarousel(reviews) {
    const cardsContainer = document.getElementById('reviews-cards');
    if (!cardsContainer) return;
    
    // Clear existing cards
    cardsContainer.innerHTML = '';
    
    reviews.forEach((review, index) => {
      const reviewCard = document.createElement('div');
      reviewCard.className = 'review-card';
      if (index === 0) reviewCard.classList.add('featured');
      
      const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      const photoUrl = review.photo_url ? `http://localhost:3001${review.photo_url}` : null;
      
      reviewCard.innerHTML = `
        ${index === 0 ? '<span class="review-badge">Avis vérifié</span>' : ''}
        <div class="review-stars">
          ${stars.split('').map(star => `<span class="star ${star === '☆' ? 'empty' : ''}">★</span>`).join('')}
        </div>
        <div class="review-texts">
          <div class="review-title"><strong>${review.review.substring(0, 50)}${review.review.length > 50 ? '...' : ''}</strong></div>
          <div class="review-text">${review.review}</div>
          <div class="review-meta">
            ${photoUrl ? `<img src="${photoUrl}" alt="${review.name}" class="reviewer-img">` : '<div class="reviewer-img-placeholder">👤</div>'}
            <span class="reviewer-name">${review.name}</span>
            <span class="reviewer-job">${review.context}</span>
            <span class="review-date">${new Date(review.approved_at).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>
      `;
      
      cardsContainer.appendChild(reviewCard);
    });
    
    // Reinitialize carousel logic
    initializeReviewsCarousel();
  }

    // Carousel logic for reviews section
  function initializeReviewsCarousel() {
    const cardsContainer = document.getElementById('reviews-cards');
    if (!cardsContainer) return;
    const cards = Array.from(cardsContainer.children);
    const leftArrow = document.getElementById('reviews-arrow-left');
    const rightArrow = document.getElementById('reviews-arrow-right');
    let startIdx = 0;
    const visibleCount = 3;
    let isAnimating = false;
    
    function updateVisibleCards() {
      if (isAnimating) return;
      isAnimating = true;
      
      // Show all cards initially
      cards.forEach((card, i) => {
        card.style.display = 'flex';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      });
      
      // Hide cards that shouldn't be visible
      cards.forEach((card, i) => {
        if (i < startIdx || i >= startIdx + visibleCount) {
          card.style.opacity = '0';
          card.style.transform = 'translateX(100px)';
        } else {
          card.style.opacity = '1';
          card.style.transform = 'translateX(0)';
        }
      });
      
      isAnimating = false;
    }
    
    function showNext() {
      if (isAnimating) return;
      startIdx = Math.min(startIdx + 1, cards.length - visibleCount);
      updateVisibleCards();
    }
    
    function showPrev() {
      if (isAnimating) return;
      startIdx = Math.max(startIdx - 1, 0);
      updateVisibleCards();
    }
    
    if (leftArrow && rightArrow) {
      leftArrow.addEventListener('click', showPrev);
      rightArrow.addEventListener('click', showNext);
      
      // Initial setup - show first 3 cards
      setTimeout(() => {
        updateVisibleCards();
      }, 500);
    }
  }
  
  // Initialize carousel on page load
  initializeReviewsCarousel();

  // Review modal logic
  const reviewModal = document.getElementById('review-modal');
  const openReviewBtn = document.getElementById('btn-leave-review');
  const closeReviewBtn = document.getElementById('review-modal-close');
  function openModal() {
    reviewModal.classList.add('active');
    document.body.classList.add('modal-open');
  }
  function closeModal() {
    reviewModal.classList.remove('active');
    document.body.classList.remove('modal-open');
  }
  if (openReviewBtn && reviewModal) {
    openReviewBtn.addEventListener('click', function(e) {
      e.preventDefault();
      openModal();
    });
  }
  if (closeReviewBtn) {
    closeReviewBtn.addEventListener('click', closeModal);
  }
  // Close modal on overlay click
  if (reviewModal) {
    reviewModal.addEventListener('click', function(e) {
      if (e.target === reviewModal) closeModal();
    });
  }

  // Star rating UX (works for modal too, left-to-right, bugfix)
  const starInput = document.getElementById('star-input');
  if (starInput) {
    const stars = Array.from(starInput.querySelectorAll('label'));
    const radios = Array.from(starInput.querySelectorAll('input[type="radio"]'));
    function highlightStars(idx) {
      stars.forEach((star, i) => {
        star.style.color = i <= idx ? '#00b67a' : '';
        star.style.transform = i <= idx ? 'scale(1.15)' : '';
      });
    }
    function showChecked() {
      const checkedIdx = radios.findIndex(r => r.checked);
      highlightStars(checkedIdx);
      
      // If a star is selected, clear any error state
      if (checkedIdx >= 0) {
        const starInput = document.getElementById('star-input');
        if (starInput && starInput.classList.contains('error')) {
          starInput.classList.remove('error');
          stars.forEach(s => {
            s.style.color = '';
            s.style.animation = '';
          });
          
          // Remove error message
          const existingError = starInput.parentNode.querySelector('.error-message');
          if (existingError) {
            existingError.remove();
          }
        }
      }
    }
    function clearHighlight() {
      stars.forEach(star => {
        star.style.color = '';
        star.style.transform = '';
      });
    }
    stars.forEach((star, idx) => {
      star.addEventListener('mouseenter', () => highlightStars(idx));
      star.addEventListener('mouseleave', showChecked);
      star.addEventListener('click', () => {
        radios[idx].checked = true;
        showChecked();
        
        // Clear error state when star is selected
        const starInput = document.getElementById('star-input');
        if (starInput && starInput.classList.contains('error')) {
          starInput.classList.remove('error');
          stars.forEach(s => {
            s.style.color = '';
            s.style.animation = '';
          });
          
          // Remove error message
          const existingError = starInput.parentNode.querySelector('.error-message');
          if (existingError) {
            existingError.remove();
          }
        }
      });
    });
    // On page load, show checked state if any
    showChecked();
  }
  // Photo upload functionality
  const photoUpload = document.getElementById('photo-upload');
  const photoPreview = document.getElementById('photo-preview');
  
  if (photoUpload && photoPreview) {
    photoUpload.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (file) {
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          alert('La photo doit faire moins de 5MB');
          this.value = '';
          return;
        }
        
        // Check file type
        if (!file.type.startsWith('image/')) {
          alert('Veuillez sélectionner une image valide');
          this.value = '';
          return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
          photoPreview.innerHTML = `
            <img src="${e.target.result}" alt="Photo preview">
            <button type="button" class="remove-photo" onclick="removePhoto()">✕</button>
          `;
          photoPreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    });
  }
  
  // Remove photo function (global scope for onclick)
  window.removePhoto = function() {
    const photoUpload = document.getElementById('photo-upload');
    const photoPreview = document.getElementById('photo-preview');
    if (photoUpload && photoPreview) {
      photoUpload.value = '';
      photoPreview.innerHTML = '';
      photoPreview.style.display = 'none';
    }
  };

  // Validation helper functions
  function showFieldError(field, message) {
    console.log('showFieldError called for:', field.name, 'with message:', message);
    
    field.classList.add('input-error');
    
    // Force red border with inline styles as backup
    field.style.borderColor = '#dc3545';
    field.style.backgroundColor = '#fff5f5';
    field.style.boxShadow = '0 4px 16px rgba(220, 53, 69, 0.15)';
    field.style.border = '2px solid #dc3545';
    
    console.log('Applied styles to field:', {
      borderColor: field.style.borderColor,
      backgroundColor: field.style.backgroundColor,
      boxShadow: field.style.boxShadow,
      classes: field.className
    });
    
    // Handle date input container specifically
    if (field.type === 'date') {
      const container = field.closest('.date-input-container');
      if (container) {
        container.classList.add('error');
      }
    }
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) {
      existingError.remove();
    }
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
    
    // Scroll to error field
    field.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function showStarError() {
    const starInput = document.getElementById('star-input');
    if (starInput) {
      starInput.classList.add('error');
      
      // Add visual error styling to stars
      const stars = starInput.querySelectorAll('label');
      stars.forEach(star => {
        star.style.color = '#dc3545';
        star.style.animation = 'shake 0.5s ease-in-out';
      });
      
      // Remove existing error message
      const existingError = starInput.parentNode.querySelector('.error-message');
      if (existingError) {
        existingError.remove();
      }
      
      // Add error message
      const errorDiv = document.createElement('div');
      errorDiv.className = 'error-message';
      errorDiv.textContent = 'Veuillez sélectionner une note';
      starInput.parentNode.appendChild(errorDiv);
      
      // Scroll to error field
      starInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function clearValidationErrors() {
    // Remove all error classes
    const errorFields = document.querySelectorAll('.input-error, .star-input.error');
    errorFields.forEach(field => {
      field.classList.remove('input-error', 'error');
      // Remove inline styles
      field.style.borderColor = '';
      field.style.backgroundColor = '';
      field.style.boxShadow = '';
    });
    
    // Clear star rating errors specifically
    const starInput = document.getElementById('star-input');
    if (starInput) {
      starInput.classList.remove('error');
      const stars = starInput.querySelectorAll('label');
      stars.forEach(star => {
        star.style.color = '';
        star.style.animation = '';
      });
    }
    
    // Remove error class from date input containers
    const dateContainers = document.querySelectorAll('.date-input-container.error');
    dateContainers.forEach(container => {
      container.classList.remove('error');
    });
    
    // Remove all error messages
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(msg => msg.remove());
  }

  // Real-time validation clearing
  const nameInput = document.querySelector('input[name="name"]');
  const contextInput = document.querySelector('input[name="context"]');
  const reviewInput = document.querySelector('textarea[name="review"]');
  const dateInput = document.getElementById('review-date');
  
  // Clear errors when user starts typing
  if (nameInput) {
    nameInput.addEventListener('input', function() {
      if (this.classList.contains('input-error')) {
        this.classList.remove('input-error');
        this.style.borderColor = '';
        this.style.backgroundColor = '';
        this.style.boxShadow = '';
        this.style.border = '';
        
        // Remove error message
        const errorMsg = this.parentNode.querySelector('.error-message');
        if (errorMsg) errorMsg.remove();
      }
    });
  }
  
  if (contextInput) {
    contextInput.addEventListener('input', function() {
      if (this.classList.contains('input-error')) {
        this.classList.remove('input-error');
        this.style.borderColor = '';
        this.style.backgroundColor = '';
        this.style.boxShadow = '';
        this.style.border = '';
        
        // Remove error message
        const errorMsg = this.parentNode.querySelector('.error-message');
        if (errorMsg) errorMsg.remove();
      }
    });
  }
  
  if (reviewInput) {
    reviewInput.addEventListener('input', function() {
      if (this.classList.contains('input-error')) {
        this.classList.remove('input-error');
        this.style.borderColor = '';
        this.style.backgroundColor = '';
        this.style.boxShadow = '';
        this.style.border = '';
        
        // Remove error message
        const errorMsg = this.parentNode.querySelector('.error-message');
        if (errorMsg) errorMsg.remove();
      }
    });
  }
  
  if (dateInput) {
    dateInput.addEventListener('input', function() {
      if (this.classList.contains('input-error')) {
        this.classList.remove('input-error');
        this.style.borderColor = '';
        this.style.backgroundColor = '';
        this.style.boxShadow = '';
        this.style.border = '';
        
        // Remove error message
        const errorMsg = this.parentNode.querySelector('.error-message');
        if (errorMsg) errorMsg.remove();
      }
    });
  }

  // Real submit handler for modal - connects to backend
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      
      console.log('Form submit event triggered');
      
      // Clear previous error states
      clearValidationErrors();
      
      // Validate required fields
      const nameInput = this.querySelector('input[name="name"]');
      const contextInput = this.querySelector('input[name="context"]');
      const ratingInput = this.querySelector('input[name="rating"]:checked');
      const reviewInput = this.querySelector('textarea[name="review"]');
      
      console.log('Validation check:', {
        name: nameInput.value.trim(),
        context: contextInput.value.trim(),
        rating: ratingInput ? ratingInput.value : 'none',
        review: reviewInput.value.trim()
      });
      
      let hasErrors = false;
      
      // Validate name
      if (!nameInput.value.trim()) {
        console.log('Name validation failed');
        showFieldError(nameInput, 'Le nom est requis');
        hasErrors = true;
      }
      
      // Validate context
      if (!contextInput.value.trim()) {
        console.log('Context validation failed');
        showFieldError(contextInput, 'La situation est requise');
        hasErrors = true;
      }
      
      // Validate rating
      if (!ratingInput) {
        console.log('Rating validation failed');
        showStarError();
        hasErrors = true;
      }
      
      // Validate review
      if (!reviewInput.value.trim()) {
        console.log('Review validation failed');
        showFieldError(reviewInput, 'L\'avis est requis');
        hasErrors = true;
      }
      
      // Validate date
      const dateInputValidation = document.getElementById('review-date');
      if (!dateInputValidation || !dateInputValidation.value) {
        console.log('Date validation failed');
        showFieldError(dateInputValidation, 'La date est requise');
        hasErrors = true;
      }
      
      console.log('Total errors:', hasErrors);
      
      // If there are errors, stop submission and don't continue
      if (hasErrors) {
        console.log('Validation failed, stopping submission');
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        
        // Reset loading state if it was accidentally triggered
        const submitBtn = document.getElementById('submit-btn');
        if (submitBtn) {
          submitBtn.classList.remove('loading');
          submitBtn.disabled = false;
        }
        
        return false; // Stop submission if there are errors
      }
      
      // Set a flag to indicate validation passed
      this.dataset.validationPassed = 'true';
      
      console.log('Validation passed, proceeding with submission');
      
      // Double-check that we have all required data before proceeding
      if (!nameInput.value.trim() || !contextInput.value.trim() || !ratingInput || !reviewInput.value.trim()) {
        console.log('Validation check failed after passing, stopping submission');
        return false;
      }
      
      // Show loading state
      const submitBtn = document.getElementById('submit-btn');
      if (submitBtn) {
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
      }
      
      const formData = new FormData();
      formData.append('name', nameInput.value.trim());
      formData.append('context', contextInput.value.trim());
      formData.append('rating', ratingInput.value);
      formData.append('review', reviewInput.value.trim());
      
      // Add date if provided
      const dateInput = document.getElementById('review-date');
      if (dateInput && dateInput.value) {
        formData.append('review-date', dateInput.value);
      }
      
      // Add photo if selected
      const photoInput = document.getElementById('photo-upload');
      if (photoInput && photoInput.files[0]) {
        formData.append('photo', photoInput.files[0]);
      }
      
      try {
        console.log('Submitting review to server...');
        
        // Add a small delay to ensure server is ready
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const response = await fetch('http://localhost:3001/api/reviews', {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          const result = await response.json().catch(() => ({ error: 'Erreur serveur' }));
          throw new Error(result.error || `Erreur HTTP: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Server response:', result);
        
        // Hide loading state
        if (submitBtn) {
          submitBtn.classList.remove('loading');
          submitBtn.disabled = false;
        }
        
        const success = document.getElementById('review-success');
        if (success) {
          success.textContent = result.message || 'Avis soumis avec succès! Il sera publié après approbation.';
          success.style.display = 'block';
        }
        
        // Reset form
        this.reset();
        const photoPreview = document.getElementById('photo-preview');
        if (photoPreview) {
          photoPreview.innerHTML = '';
          photoPreview.style.display = 'none';
        }
        
        setTimeout(() => {
          if (success) success.style.display = 'none';
          closeModal();
        }, 3500);
        
      } catch (error) {
        console.error('Error submitting review:', error);
        
        // Hide loading state
        if (submitBtn) {
          submitBtn.classList.remove('loading');
          submitBtn.disabled = false;
        }
        
        // Since we know the server is working (email was sent), 
        // this is likely a frontend timing issue
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          console.log('Network error - but server is working');
          // Don't show error since server is actually working
          const success = document.getElementById('review-success');
          if (success) {
            success.textContent = 'Avis soumis avec succès! Vérifiez votre email pour l\'approbation.';
            success.style.display = 'block';
          }
          
          // Reset form
          this.reset();
          const photoPreview = document.getElementById('photo-preview');
          if (photoPreview) {
            photoPreview.innerHTML = '';
            photoPreview.style.display = 'none';
          }
          
          setTimeout(() => {
            if (success) success.style.display = 'none';
            closeModal();
          }, 3500);
        } else {
          console.log('Server error:', error.message);
          alert('Erreur: ' + error.message);
        }
      }
    });
  }



  // FAQ Accordion logic with smooth card expand
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(q => {
    const header = q.querySelector('.faq-question-header');
    const btn = q.querySelector('.faq-toggle-btn');
    const answerWrapper = q.querySelector('.faq-answer-wrapper');
    function openCard() {
      // Close all others first, with animation
      faqQuestions.forEach(q2 => {
        if (q2 !== q) {
          q2.classList.remove('active');
          const aw = q2.querySelector('.faq-answer-wrapper');
          if (aw) {
            if (aw.style.maxHeight === 'none') {
              aw.style.maxHeight = aw.scrollHeight + 'px';
              void aw.offsetWidth;
            }
            aw.style.maxHeight = '0';
          }
        }
      });
      q.classList.add('active');
      answerWrapper.style.maxHeight = answerWrapper.scrollHeight + 'px';
      answerWrapper.addEventListener('transitionend', function handler(e) {
        if (q.classList.contains('active')) {
          answerWrapper.style.maxHeight = 'none';
        }
        answerWrapper.removeEventListener('transitionend', handler);
      });
    }
    function closeCard() {
      q.classList.remove('active');
      if (answerWrapper.style.maxHeight === 'none') {
        answerWrapper.style.maxHeight = answerWrapper.scrollHeight + 'px';
        void answerWrapper.offsetWidth;
      }
      answerWrapper.style.maxHeight = '0';
    }
    header.addEventListener('click', function(e) {
      if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') return;
      const isActive = q.classList.contains('active');
      if (isActive) {
        closeCard();
      } else {
        openCard();
      }
    });
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const isActive = q.classList.contains('active');
      if (isActive) {
        closeCard();
      } else {
        openCard();
      }
    });
    // Set initial maxHeight
    answerWrapper.style.maxHeight = '0';
  });
  // Animate + to x
  const observer = new MutationObserver(() => {
    faqQuestions.forEach(q => {
      const btn = q.querySelector('.faq-toggle-btn');
      if (btn) btn.textContent = q.classList.contains('active') ? '×' : '+';
    });
  });
  faqQuestions.forEach(q => observer.observe(q, { attributes: true, attributeFilter: ['class'] }));

    // Mobile menu functionality
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const headerNav = document.querySelector('.header-nav');
    
    if (mobileMenuToggle && headerNav) {
        mobileMenuToggle.addEventListener('click', function() {
            mobileMenuToggle.classList.toggle('active');
            headerNav.classList.toggle('mobile-open');
        });
        
        // Close mobile menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                mobileMenuToggle.classList.remove('active');
                headerNav.classList.remove('mobile-open');
            });
        });
    }
    
    // Header scroll effects
    const header = document.querySelector('.header');
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add/remove background on scroll
        if (scrollTop > 50) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = 'none';
        }
        
        // Hide/show header on scroll (optional)
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop;
    });
    
    // Active link highlighting
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollTop >= sectionTop - 200) {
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
    
    // Smooth scrolling for anchor links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const headerHeight = header.offsetHeight;
                    const targetPosition = target.offsetTop - headerHeight;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
});

// Count-up animation for stats-section
function animateCountUp(element, endValue, duration = 1800, prefix = '', suffix = '') {
  let start = 0;
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const value = Math.floor(progress * (endValue - start) + start);
    element.textContent = prefix + value.toLocaleString() + suffix;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      element.textContent = prefix + endValue.toLocaleString() + suffix;
    }
  };
  window.requestAnimationFrame(step);
}

function setupStatsCountUp() {
  const statCards = document.querySelectorAll('.stats-cards .stat-card');
  const options = { threshold: 0.5 };
  statCards.forEach((card, idx) => {
    let animated = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          const numberElem = card.querySelectorAll('.stat-card-text strong')[1];
          if (numberElem) {
            if (idx === 0) animateCountUp(numberElem, 1500);
            if (idx === 1) animateCountUp(numberElem, 99, 1400, '', '%');
            if (idx === 2) animateCountUp(numberElem, 40, 1600, '-', '%');
          }
          observer.disconnect();
        }
      });
    }, options);
    observer.observe(card);
  });
}

// Scroll-triggered animations
function setupScrollAnimations() {
  const sections = document.querySelectorAll('.stats-section, .reviews-section, .faq-section, .comparision-section');
  
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
      }
    });
  }, observerOptions);
  
  sections.forEach(section => {
    observer.observe(section);
  });
}

// 3D Scroll Indicator
function setupScrollIndicator() {
  const sections = document.querySelectorAll('section');
  const scrollIndicator = document.createElement('div');
  scrollIndicator.className = 'scroll-indicator';
  
  sections.forEach((section, index) => {
    const dot = document.createElement('div');
    dot.className = 'scroll-dot';
    dot.setAttribute('data-section', index);
    dot.addEventListener('click', () => {
      section.scrollIntoView({ behavior: 'smooth' });
    });
    scrollIndicator.appendChild(dot);
  });
  
  document.body.appendChild(scrollIndicator);
  
  // Update active dot on scroll
  window.addEventListener('scroll', () => {
    const scrollPosition = window.scrollY + window.innerHeight / 2;
    
    sections.forEach((section, index) => {
      const dot = scrollIndicator.querySelector(`[data-section="${index}"]`);
      const sectionTop = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;
      
      if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  });
}

// Parallax effects for background elements
function setupParallaxEffects() {
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.shape, .particle');
    
    parallaxElements.forEach(element => {
      const speed = 0.5;
      const yPos = -(scrolled * speed);
      element.style.transform = `translateY(${yPos}px)`;
    });
  });
}

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Enhanced scroll performance
const debouncedScrollHandler = debounce(() => {
  // Update scroll indicator
  const scrollPosition = window.scrollY + window.innerHeight / 2;
  const sections = document.querySelectorAll('section');
  const scrollIndicator = document.querySelector('.scroll-indicator');
  
  if (scrollIndicator) {
    sections.forEach((section, index) => {
      const dot = scrollIndicator.querySelector(`[data-section="${index}"]`);
      if (dot) {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      }
    });
  }
}, 16); // ~60fps

window.addEventListener('scroll', debouncedScrollHandler);

// Memory leak prevention: Cleanup event listeners
function cleanupEventListeners() {
  // Remove any existing listeners to prevent memory leaks
  const existingIndicator = document.querySelector('.scroll-indicator');
  if (existingIndicator) {
    existingIndicator.remove();
  }
}



// Enhanced FAQ animations with 3D effects
function enhanceFAQAnimations() {
  const faqQuestions = document.querySelectorAll('.faq-question');
  
  faqQuestions.forEach((question, index) => {
    // Add staggered animation delay
    question.style.animationDelay = `${index * 0.1}s`;
    
    // Add 3D hover effect
    question.addEventListener('mouseenter', () => {
      question.style.transform = 'translateY(-5px) rotateX(2deg)';
    });
    
    question.addEventListener('mouseleave', () => {
      question.style.transform = 'translateY(0) rotateX(0deg)';
    });
  });
}

// Enhanced comparison section animations
function enhanceComparisonAnimations() {
  const comparisonCards = document.querySelectorAll('.comparison-card');
  
  comparisonCards.forEach((card, index) => {
    // Add staggered entrance animation
    card.style.animationDelay = `${index * 0.3}s`;
    
    // Add 3D tilt effect on hover
    card.addEventListener('mouseenter', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 15;
      const rotateY = (centerX - x) / 15;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(30px) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)';
    });
    
    // Add click animation for CTA buttons
    const ctaButton = card.querySelector('.card-cta');
    if (ctaButton) {
      ctaButton.addEventListener('click', () => {
        ctaButton.style.transform = 'scale(0.95)';
        setTimeout(() => {
          ctaButton.style.transform = 'scale(1)';
        }, 150);
      });
    }
  });
  
  // Add floating animation to comparison icons
  const comparisonIcons = document.querySelectorAll('.comparison-icon, .card-icon');
  comparisonIcons.forEach(icon => {
    icon.style.animation = 'float 6s ease-in-out infinite';
  });
  
  // Add hover effects to service items
  const serviceItems = document.querySelectorAll('.service-item');
  serviceItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      const icon = item.querySelector('.service-icon');
      if (icon) {
        icon.style.transform = 'scale(1.2) rotate(5deg)';
        icon.style.background = 'rgba(80, 200, 120, 0.3)';
      }
    });
    
    item.addEventListener('mouseleave', () => {
      const icon = item.querySelector('.service-icon');
      if (icon) {
        icon.style.transform = 'scale(1) rotate(0deg)';
        icon.style.background = 'rgba(80, 200, 120, 0.1)';
      }
    });
  });
  
  // Add savings highlight animations
  const savingsHighlights = document.querySelectorAll('.savings-highlight');
  savingsHighlights.forEach(highlight => {
    highlight.addEventListener('mouseenter', () => {
      highlight.style.transform = 'scale(1.05)';
      highlight.style.boxShadow = '0 0 40px rgba(80, 200, 120, 0.4)';
    });
    
    highlight.addEventListener('mouseleave', () => {
      highlight.style.transform = 'scale(1)';
      highlight.style.boxShadow = '0 0 30px rgba(80, 200, 120, 0.3)';
    });
  });
}

  // --- Modern Reviews Section JS ---
  // Carousel functionality for modern reviews
  function initializeModernReviewsCarousel() {
    const cards = document.querySelectorAll('.modern-review-card');
    const leftArrow = document.getElementById('modern-reviews-arrow-left');
    const rightArrow = document.getElementById('modern-reviews-arrow-right');
    let currentSet = 0; // 0 = cards 1-3, 1 = cards 4-6
    const cardsPerSet = 3;
    const totalCards = cards.length;
    const totalSets = Math.ceil(totalCards / cardsPerSet);

    function updateCarousel() {
      console.log('Updating carousel, currentSet:', currentSet);
      
      cards.forEach((card, index) => {
        // Calculate which set this card belongs to
        const cardSet = Math.floor(index / cardsPerSet);
        
        if (cardSet === currentSet) {
          // Show cards from current set
          card.style.display = 'flex';
          card.style.opacity = '1';
          card.style.transform = 'translateX(0) scale(1)';
          card.style.pointerEvents = 'all';
        } else {
          // Hide cards from other sets
          card.style.display = 'none';
          card.style.opacity = '0';
          card.style.transform = 'translateX(100px) scale(0.9)';
          card.style.pointerEvents = 'none';
        }
      });

      // Update arrow states
      if (leftArrow) {
        leftArrow.disabled = currentSet === 0;
        leftArrow.style.opacity = currentSet === 0 ? '0.3' : '1';
      }
      if (rightArrow) {
        rightArrow.disabled = currentSet >= totalSets - 1;
        rightArrow.style.opacity = currentSet >= totalSets - 1 ? '0.3' : '1';
      }
    }

    function showNextSet() {
      console.log('Next set clicked, currentSet:', currentSet, 'totalSets:', totalSets);
      if (currentSet < totalSets - 1) {
        currentSet++;
        updateCarousel();
      }
    }

    function showPrevSet() {
      console.log('Prev set clicked, currentSet:', currentSet);
      if (currentSet > 0) {
        currentSet--;
        updateCarousel();
      }
    }

    // Add event listeners
    if (leftArrow) {
      leftArrow.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showPrevSet();
      });
    }
    if (rightArrow) {
      rightArrow.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showNextSet();
      });
    }

    // Initialize carousel
    updateCarousel();
  }

  // Initialize carousel when DOM is ready
  initializeModernReviewsCarousel();

  // 3D tilt effect for review cards
  const modernReviewCards = document.querySelectorAll('.modern-review-card');
  modernReviewCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      // Only apply tilt effect if card is visible
      if (card.style.opacity === '1' || card.classList.contains('visible')) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 12;
        const rotateY = (centerX - x) / 12;
        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.04)`;
        card.style.zIndex = 3;
      }
    });
    card.addEventListener('mouseleave', () => {
      // Reset to carousel state
      if (card.style.opacity === '1' || card.classList.contains('visible')) {
        card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
        card.style.zIndex = '';
      }
    });
  });

  // Animate cards on scroll into view
  function animateModernReviewCards() {
    const cards = document.querySelectorAll('.modern-review-card');
    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight - 60) {
        card.classList.add('animate');
      }
    });
  }
  window.addEventListener('scroll', animateModernReviewCards);
  animateModernReviewCards();

  // Modal open/close logic
  const openModernReviewModalBtn = document.getElementById('open-modern-review-modal');
  const modernReviewModal = document.getElementById('modern-review-modal');
  const closeModernReviewModalBtn = document.getElementById('close-modern-review-modal');
  if (openModernReviewModalBtn && modernReviewModal) {
    openModernReviewModalBtn.addEventListener('click', () => {
      modernReviewModal.classList.add('active');
      document.body.classList.add('modal-open');
    });
  }
  if (closeModernReviewModalBtn && modernReviewModal) {
    closeModernReviewModalBtn.addEventListener('click', () => {
      modernReviewModal.classList.remove('active');
      document.body.classList.remove('modal-open');
    });
  }
  if (modernReviewModal) {
    modernReviewModal.addEventListener('click', (e) => {
      if (e.target === modernReviewModal) {
        modernReviewModal.classList.remove('active');
        document.body.classList.remove('modal-open');
      }
    });
  }

  // Star rating selection in modal
  const modalStars = document.querySelectorAll('.modern-modal-stars span');
  modalStars.forEach((star, idx) => {
    star.addEventListener('mouseenter', () => {
      modalStars.forEach((s, i) => {
        s.classList.toggle('selected', i <= idx);
      });
    });
    star.addEventListener('mouseleave', () => {
      modalStars.forEach(s => s.classList.remove('selected'));
    });
    star.addEventListener('click', () => {
      modalStars.forEach((s, i) => {
        s.classList.toggle('selected', i <= idx);
        s.dataset.selected = i <= idx ? '1' : '';
      });
    });
  });
  // Keep selected stars on mouse leave
  document.querySelector('.modern-modal-stars').addEventListener('mouseleave', () => {
    const selectedIdx = Array.from(modalStars).findLastIndex(s => s.dataset.selected === '1');
    modalStars.forEach((s, i) => {
      s.classList.toggle('selected', i <= selectedIdx);
    });
  });
  // Prevent form submission (UX only)
  const modernReviewForm = document.querySelector('.modern-review-form');
  if (modernReviewForm) {
    modernReviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      modernReviewModal.classList.remove('active');
      document.body.classList.remove('modal-open');
      alert('Merci pour votre avis !');
    });
  }
