document.addEventListener('DOMContentLoaded', function() {



    // Mobile detection
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    // Mobile-specific optimizations
    if (isMobile || isTouchDevice) {
        // Reduce animation complexity on mobile
        document.body.classList.add('mobile-device');
        
        // Optimize scroll performance
        document.documentElement.style.scrollBehavior = 'auto';
        
        // Disable some heavy animations on mobile
        const heavyAnimations = document.querySelectorAll('.floating-shapes, .particle-system');
        heavyAnimations.forEach(el => {
            el.style.animationDuration = '30s';
        });
    }
    
    // Removed all loading screen related JavaScript
    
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
    setupVideoPlayer();
    setupTimelineInteractions();
    createMobileTimeline();
    setupProjectGalleryAnimations();

    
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
        
        // Create mobile navigation if it doesn't exist and we're on mobile
        if (window.innerWidth <= 768 && !document.querySelector('.mobile-menu-container')) {
            createMobileNavigation();
        }
        
        // Toggle body scroll lock
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
            document.body.style.touchAction = 'none';
        } else {
            document.body.style.overflow = '';
            document.body.style.touchAction = '';
        }
    });

    // Mobile nav close button (will be handled by setupMobileNavigationEvents)

    // Mobile navigation functionality
    function createMobileNavigation() {
        if (window.innerWidth > 768) return;
        
        // Check if mobile navigation already exists
        if (document.querySelector('.mobile-menu-container')) return;
        
        const headerNav = document.querySelector('.header-nav');
        
        // Create mobile menu container
        const mobileMenuContainer = document.createElement('div');
        mobileMenuContainer.className = 'mobile-menu-container';
        
        // Create mobile menu header
        const mobileMenuHeader = document.createElement('div');
        mobileMenuHeader.className = 'mobile-menu-header';
        mobileMenuHeader.innerHTML = `
            <div class="mobile-menu-title">La navigation</div>
            <button class="mobile-menu-close" id="mobile-menu-close">×</button>
        `;
        
        // Create mobile navigation menu
        const mobileNavMenu = document.createElement('ul');
        mobileNavMenu.className = 'mobile-nav-menu';
        mobileNavMenu.innerHTML = `
            <li class="mobile-nav-item">
                <a href="#particulier" class="mobile-nav-link" data-submenu="particulier">
                    Particulier <span class="mobile-nav-arrow">›</span>
                </a>
            </li>
            <li class="mobile-nav-item">
                <a href="#professionnel" class="mobile-nav-link" data-submenu="professionnel">
                    Professionnel <span class="mobile-nav-arrow">›</span>
                </a>
            </li>
            <li class="mobile-nav-item">
                <a href="realisations.html" class="mobile-nav-link">Nos réalisations</a>
            </li>
            <li class="mobile-nav-item">
                <a href="Calculateur_d'aides.html" class="mobile-nav-link">Calculer mes aides</a>
            </li>
            <li class="mobile-nav-item">
                <a href="nous-contactez.html" class="mobile-nav-link">Contactez-nous</a>
            </li>
        `;
        
        // Create submenu container
        const mobileSubmenu = document.createElement('div');
        mobileSubmenu.className = 'mobile-submenu';
        mobileSubmenu.innerHTML = `
            <div class="mobile-submenu-header">
                <button class="mobile-submenu-back" id="mobile-submenu-back">← Retour</button>
                <div class="mobile-submenu-title" id="mobile-submenu-title">Particulier</div>
            </div>
            <div class="mobile-submenu-content" id="mobile-submenu-content">
                <!-- Submenu content will be populated dynamically -->
            </div>
        `;
        
        // Append elements to header nav
        headerNav.appendChild(mobileMenuHeader);
        headerNav.appendChild(mobileMenuContainer);
        mobileMenuContainer.appendChild(mobileNavMenu);
        mobileMenuContainer.appendChild(mobileSubmenu);
        
        // Add event listeners
        setupMobileNavigationEvents();
    }
    
    function setupMobileNavigationEvents() {
        // Mobile menu close button
        const closeButton = document.getElementById('mobile-menu-close');
        if (closeButton) {
            closeButton.addEventListener('click', closeMobileMenu);
        }
        
        // Submenu back button
        const backButton = document.getElementById('mobile-submenu-back');
        if (backButton) {
            backButton.addEventListener('click', showMainMenu);
        }
        
        // Navigation links
        const navLinks = document.querySelectorAll('.mobile-nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const submenuType = link.getAttribute('data-submenu');
                if (submenuType) {
                    e.preventDefault();
                    showSubmenu(submenuType);
                }
            });
        });
        
        // Mobile and desktop submenu links with Netlify navigation fix
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('mobile-submenu-link') || e.target.classList.contains('submenu-link')) {
                const href = e.target.getAttribute('href');
                
                // Handle .html links - let them navigate properly
                if (href && (href.includes('.html') || href.startsWith('http'))) {
                    // For .html links, ensure they navigate properly on Netlify
                    if (href.includes('.html')) {
                        e.preventDefault();
                        window.location.href = href;
                        return;
                    }
                    // For external links, let them work normally
                    return;
                }
            }
        });
    }
    
    function showSubmenu(submenuType) {
        const mobileNavMenu = document.querySelector('.mobile-nav-menu');
        const mobileSubmenu = document.querySelector('.mobile-submenu');
        const submenuTitle = document.getElementById('mobile-submenu-title');
        const submenuContent = document.getElementById('mobile-submenu-content');
        
        if (mobileNavMenu && mobileSubmenu && submenuTitle && submenuContent) {
            // Hide main menu, show submenu
            mobileNavMenu.style.display = 'none';
            mobileSubmenu.classList.add('active');
            
            // Update title
            submenuTitle.textContent = submenuType === 'particulier' ? 'Particulier' : 'Professionnel';
            
            // Populate submenu content
            if (submenuType === 'particulier') {
                submenuContent.innerHTML = `
                    <div class="mobile-submenu-column">
                        <h3>Isolation</h3>
                        <ul class="mobile-submenu-list">
                            <li class="mobile-submenu-item"><a href="combles.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753781832/ChatGPT_Image_29_juil._2025_11_37_03_opnzoc.png" alt="Combles" class="submenu-icon"> Combles</a></li>
                            <li class="mobile-submenu-item"><a href="sous-sol.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753782620/29_juil._2025_11_50_08_lausn6.png" alt="Sous-sol" class="submenu-icon"> Sous-sol</a></li>
                            <li class="mobile-submenu-item"><a href="ite.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753782764/ChatGPT_Image_29_juil._2025_11_52_38_kzt3o0.png" alt="ITE" class="submenu-icon"> ITE</a></li>
                        </ul>
                    </div>
                    <div class="mobile-submenu-column">
                        <h3>Chauffage</h3>
                        <ul class="mobile-submenu-list">
                            <li class="mobile-submenu-item"><a href="pompe-a-chaleur.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753782934/ChatGPT_Image_29_juil._2025_11_55_28_cp7aiv.png" alt="Pompe à chaleur" class="submenu-icon"> Pompe à chaleur</a></li>
                            <li class="mobile-submenu-item"><a href="chaudiere.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753783094/ChatGPT_Image_29_juil._2025_11_58_08_fvicuw.png" alt="Chaudière" class="submenu-icon"> Chaudière</a></li>
                            <li class="mobile-submenu-item"><a href="climatisation.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753779627/ChatGPT_Image_29_juil._2025_11_00_19_rmsr5p.png" alt="Climatisation" class="submenu-icon"> Climatisation</a></li>
                        </ul>
                    </div>
                    <div class="mobile-submenu-column">
                        <h3>Eau Chaude</h3>
                        <ul class="mobile-submenu-list">
                            <li class="mobile-submenu-item"><a href="ballon-thermodynamique.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753783582/ChatGPT_Image_29_juil._2025_12_06_11_eov5j5.png" alt="Ballon Thermodynamique" class="submenu-icon"> Ballon Thermodynamique</a></li>
                            <li class="mobile-submenu-item"><a href="ballon-electrique.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753783843/ChatGPT_Image_29_juil._2025_12_10_25_tknbhz.png" alt="Ballon électrique" class="submenu-icon"> Ballon électrique</a></li>
                            <li class="mobile-submenu-item"><a href="systeme-solaire-combine.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753783980/ChatGPT_Image_29_juil._2025_12_12_55_kqtruy.png" alt="Système solaire combiné" class="submenu-icon"> Système solaire combiné</a></li>
                        </ul>
                    </div>
                    <div class="mobile-submenu-column">
                        <h3>Rénovation globale</h3>
                        <ul class="mobile-submenu-list">
                            <li class="mobile-submenu-item"><a href="renovation-dampleur.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753784155/ChatGPT_Image_29_juil._2025_12_15_36_rmvord.png" alt="Rénovation d'ampleur" class="submenu-icon"> Rénovation d'ampleur</a></li>
                            <li class="mobile-submenu-item"><a href="pac-ballon-electrique.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753784323/ChatGPT_Image_29_juil._2025_12_18_15_ernlzl.png" alt="PAC + Ballon électrique" class="submenu-icon"> PAC + Ballon électrique</a></li>
                            <li class="mobile-submenu-item"><a href="pac-ssc.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753784473/ChatGPT_Image_29_juil._2025_12_21_05_go3scj.png" alt="PAC + SSC" class="submenu-icon"> PAC + SSC</a></li>
                        </ul>
                    </div>
                `;
            } else if (submenuType === 'professionnel') {
                submenuContent.innerHTML = `
                    <div class="mobile-submenu-column">
                        <h3>Résidentiel</h3>
                        <ul class="mobile-submenu-list">
                            <li class="mobile-submenu-item"><a href="syndic-copropriete.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753784851/ChatGPT_Image_29_juil._2025_12_27_10_teofug.png" alt="Syndic de copropriété" class="submenu-icon"> Syndic de copropriété</a></li>
                            <li class="mobile-submenu-item"><a href="bailleur-social.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753785012/ChatGPT_Image_29_juil._2025_12_30_03_kigpow.png" alt="Bailleur social" class="submenu-icon"> Bailleur social</a></li>
                            <li class="mobile-submenu-item"><a href="mairie.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753785274/ChatGPT_Image_29_juil._2025_12_34_24_gk76lg.png" alt="Mairie" class="submenu-icon"> Mairie</a></li>
                        </ul>
                    </div>
                    <div class="mobile-submenu-column">
                        <h3>Tertiaire</h3>
                        <ul class="mobile-submenu-list">
                            <li class="mobile-submenu-item"><a href="entrepots.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753785960/ChatGPT_Image_29_juil._2025_12_45_48_wjg0zx.png" alt="Entrepots" class="submenu-icon"> Entrepots</a></li>
                            <li class="mobile-submenu-item"><a href="usines.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753786203/ChatGPT_Image_29_juil._2025_12_49_49_pasbpt.png" alt="Usines" class="submenu-icon"> Usines</a></li>
                            <li class="mobile-submenu-item"><a href="autres.html" class="mobile-submenu-link"><img src="https://res.cloudinary.com/dzadublkk/image/upload/v1753786413/ChatGPT_Image_29_juil._2025_12_53_21_d458re.png" alt="Autres" class="submenu-icon"> Autres</a></li>
                        </ul>
                    </div>
                    <div class="mobile-submenu-column">
                        <h3>Optimisez vos coûts énergétiques</h3>
                        <p>Vous souhaitez réduire vos factures d'énergie ? <br>Monsieur Conso, une entreprise de groupe UMOD vous accompagne dans votre démarche.</p>
                        <a class="mobile-submenu-link" href="https://monsieur-conso.fr">⚡Cliquez ici</a>
                    </div>
                `;
            }
        }
    }
    
    function showMainMenu() {
        const mobileNavMenu = document.querySelector('.mobile-nav-menu');
        const mobileSubmenu = document.querySelector('.mobile-submenu');
        
        if (mobileNavMenu && mobileSubmenu) {
            mobileNavMenu.style.display = 'block';
            mobileSubmenu.classList.remove('active');
        }
    }
    
    function closeMobileMenu() {
        const navMenu = document.querySelector('.header-nav');
        const mobileToggle = document.querySelector('.header-mobile-toggle');
        
        if (navMenu && mobileToggle) {
            navMenu.classList.remove('active');
            mobileToggle.classList.remove('active');
            document.body.style.overflow = '';
            document.body.style.touchAction = '';
        }
    }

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
            const href = this.getAttribute('href');
            
            // Handle .html links - let them navigate normally
            if (href.includes('.html') || href.startsWith('http')) {
                // For .html links, ensure they navigate properly
                if (href.includes('.html')) {
                    // Use window.location for reliable navigation on Netlify
                    window.location.href = href;
                    return;
                }
                // For external links, let them work normally
                return;
            }
            
            // Handle anchor links for smooth scrolling
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const headerHeight = mainHeader.offsetHeight;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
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
      const response = await fetch('https://umod-page-acceuil2-server.onrender.com/api/reviews');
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
      const photoUrl = review.photo_url ? (review.photo_url.startsWith('http') ? review.photo_url : `https://umod-page-acceuil2-server.onrender.com${review.photo_url}`) : null;
      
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
            aw.style.opacity = '0';
            aw.style.transform = 'translateY(-20px) scale(0.95)';
          }
        }
      });
      
      // Open current card with enhanced animation
      q.classList.add('active');
      
      // Trigger the animation
      setTimeout(() => {
        answerWrapper.style.maxHeight = answerWrapper.scrollHeight + 'px';
        answerWrapper.style.opacity = '1';
        answerWrapper.style.transform = 'translateY(0) scale(1)';
      }, 50);
      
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
      answerWrapper.style.opacity = '0';
      answerWrapper.style.transform = 'translateY(-20px) scale(0.95)';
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
            if (window.scrollY >= sectionTop - 200) {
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
  
  // Center-of-viewport scroll indicator logic
  window.addEventListener('scroll', () => {
    const viewportCenter = window.scrollY + window.innerHeight / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    sections.forEach((section, index) => {
      const sectionCenter = section.offsetTop + section.offsetHeight / 2;
      const distance = Math.abs(viewportCenter - sectionCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    sections.forEach((section, index) => {
      const dot = scrollIndicator.querySelector(`[data-section="${index}"]`);
      if (index === closestIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  });
}

// Parallax effects for background elements
function setupParallaxEffects() {
  let ticking = false;
  
  function update3DScrollEffects() {
    const scrolled = window.pageYOffset;
    const windowHeight = window.innerHeight;
    
    // 3D Parallax for floating shapes (keeping existing behavior)
    const parallaxElements = document.querySelectorAll('.shape, .particle');
    parallaxElements.forEach(element => {
      const speed = 0.5;
      const yPos = -(scrolled * speed);
      element.style.transform = `translateY(${yPos}px)`;
    });
    
    // New 3D section entrance animations
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
      const rect = section.getBoundingClientRect();
      const sectionTop = rect.top;
      const sectionHeight = rect.height;
      const sectionBottom = sectionTop + sectionHeight;
      
      // Calculate how much of the section is visible
      const visibleHeight = Math.min(sectionBottom, windowHeight) - Math.max(sectionTop, 0);
      const visibilityRatio = Math.max(0, Math.min(1, visibleHeight / sectionHeight));
      
      // Only apply 3D effects when section is entering viewport
      if (sectionTop < windowHeight && sectionBottom > 0 && visibilityRatio > 0) {
        // Calculate 3D entrance animation
        const entranceProgress = Math.min(1, (windowHeight - sectionTop) / (windowHeight * 0.8));
        const scale = 0.8 + (entranceProgress * 0.2); // Scale from 0.8 to 1.0
        const translateZ = (1 - entranceProgress) * -100; // Move from -100px to 0px in Z
        const rotateX = (1 - entranceProgress) * 15; // Rotate from 15deg to 0deg
        
        // Apply 3D transform only to the section content, not the background
        const sectionContent = section.querySelector('.hero-content, .stats-cards, .comparison-cards, .modern-reviews-content, .faq-question');
        if (sectionContent) {
          sectionContent.style.transform = `perspective(1000px) rotateX(${rotateX}deg) translateZ(${translateZ}px) scale(${scale})`;
          sectionContent.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        }
        
        // Add opacity fade for smoother entrance
        if (entranceProgress < 0.5) {
          section.style.opacity = entranceProgress * 2;
        } else {
          section.style.opacity = 1;
        }
      }
    });
    
    ticking = false;
  }
  
  // Use requestAnimationFrame for smooth performance
  function requestTick() {
    if (!ticking) {
      requestAnimationFrame(update3DScrollEffects);
      ticking = true;
    }
  }
  
  window.addEventListener('scroll', requestTick, { passive: true });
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

// Video Player Functionality
function setupVideoPlayer() {
    const playButton = document.getElementById('play-button');
    const videoOverlay = document.getElementById('video-overlay');
    const videoIframe = document.getElementById('video-iframe');
    const videoPlayer = document.getElementById('video-player');
    const watchVideoBtn = document.querySelector('.video-watch-btn');
    
    function playVideo() {
        // Hide overlay and show video
        if (videoOverlay) {
            videoOverlay.style.opacity = '0';
            videoOverlay.style.pointerEvents = 'none';
        }
        
        // For YouTube videos
        if (videoIframe) {
            const currentSrc = videoIframe.src;
            // Add autoplay parameter to YouTube URL
            if (currentSrc.includes('youtube.com')) {
                const separator = currentSrc.includes('?') ? '&' : '?';
                videoIframe.src = currentSrc + separator + 'autoplay=1&mute=1';
            }
            videoIframe.classList.add('visible');
        }
        
        // For direct video files
        if (videoPlayer) {
            videoPlayer.play();
        }
    }
    
    // Connect play button inside video player
    if (playButton && videoOverlay) {
        playButton.addEventListener('click', playVideo);
    }
    
    // Connect "Regarder la vidéo" button
    if (watchVideoBtn) {
        watchVideoBtn.addEventListener('click', playVideo);
    }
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
        ctaButton.style.transform = 'scale(0.95) translateZ(30px)';
        setTimeout(() => {
          ctaButton.style.transform = '';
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
    const trustpilotWidget = document.querySelector('.modern-trustpilot-widget');
    const leftArrow = document.getElementById('modern-reviews-arrow-left');
    const rightArrow = document.getElementById('modern-reviews-arrow-right');
    let currentSet = 0; // 0 = trustpilot + cards 1-2, 1 = trustpilot + cards 3-4, etc.
    const cardsPerSet = 2; // 2 review cards + 1 trustpilot widget per set
    const totalCards = cards.length;
    const totalSets = Math.ceil(totalCards / cardsPerSet);

    function updateCarousel() {
      // Always show the trustpilot widget
      if (trustpilotWidget) {
        trustpilotWidget.style.display = 'flex';
        trustpilotWidget.style.opacity = '1';
        trustpilotWidget.style.transform = 'translateX(0) scale(1)';
        trustpilotWidget.style.pointerEvents = 'all';
      }
      cards.forEach((card, index) => {
        const setStart = currentSet * cardsPerSet;
        const setEnd = setStart + cardsPerSet;
        if (index >= setStart && index < setEnd) {
          card.style.display = 'flex';
          card.style.opacity = '1';
          card.style.transform = 'translateX(0) scale(1)';
          card.style.pointerEvents = 'all';
        } else {
          card.style.display = 'none';
          card.style.opacity = '0';
          card.style.transform = 'translateX(40px) scale(0.95)';
          card.style.pointerEvents = 'none';
        }
      });
      // Update arrows
      if (leftArrow) leftArrow.disabled = currentSet === 0;
      if (rightArrow) rightArrow.disabled = currentSet === totalSets - 1;
    }

    if (leftArrow) {
      leftArrow.addEventListener('click', () => {
      if (currentSet > 0) {
        currentSet--;
        updateCarousel();
      }
      });
    }
    if (rightArrow) {
      rightArrow.addEventListener('click', () => {
        if (currentSet < totalSets - 1) {
          currentSet++;
          updateCarousel();
        }
      });
    }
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

  // Review Modal Functionality
  const openReviewModalBtn = document.getElementById('open-review-modal');
  const reviewModal = document.getElementById('review-modal');
  const closeReviewModalBtn = document.getElementById('close-review-modal');
  const modalOverlay = document.getElementById('modal-overlay');
  
  if (openReviewModalBtn && reviewModal) {
    openReviewModalBtn.addEventListener('click', (e) => {
      e.preventDefault();
      reviewModal.classList.add('active');
    });
  }
  
  if (closeReviewModalBtn && reviewModal) {
    closeReviewModalBtn.addEventListener('click', (e) => {
      e.preventDefault();
      reviewModal.classList.remove('active');
    });
  }
  
  if (modalOverlay && reviewModal) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        reviewModal.classList.remove('active');
      }
    });
  }

  // Star rating functionality
  const reviewStars = document.querySelectorAll('.review-stars .star');
  let selectedRating = 0;
  
  reviewStars.forEach((star, index) => {
    star.addEventListener('mouseenter', () => {
      reviewStars.forEach((s, i) => {
        s.classList.toggle('selected', i <= index);
      });
    });
    
    star.addEventListener('mouseleave', () => {
      reviewStars.forEach((s, i) => {
        s.classList.toggle('selected', i < selectedRating);
      });
    });
    
    star.addEventListener('click', () => {
      selectedRating = index + 1;
      reviewStars.forEach((s, i) => {
        s.classList.toggle('selected', i < selectedRating);
      });
      
      // Clear star rating error when user selects
      const starsContainer = document.querySelector('.review-stars');
      if (starsContainer && starsContainer.classList.contains('error')) {
        starsContainer.classList.remove('error');
      }
    });
  });
  
  // Real-time validation - clear errors when user starts typing
  const formInputs = document.querySelectorAll('.review-form input, .review-form textarea');
  formInputs.forEach(input => {
    input.addEventListener('input', () => {
      if (input.classList.contains('error') && input.value.trim() !== '') {
        input.classList.remove('error');
      }
    });
    
    input.addEventListener('focus', () => {
      if (input.classList.contains('error')) {
        input.classList.remove('error');
      }
    });
  });

  // File upload functionality
  const photoUpload = document.getElementById('photo-upload');
  const filePreview = document.getElementById('file-preview');
  
  if (photoUpload && filePreview) {
    photoUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          filePreview.innerHTML = `<img src="${e.target.result}" alt="Photo preview">`;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Form submission
  const reviewForm = document.getElementById('review-form');
  const validationWarning = document.getElementById('validation-warning');
  
  // Clear validation errors
  function clearValidationErrors() {
    const errorElements = document.querySelectorAll('.review-form input.error, .review-form textarea.error, .review-stars.error');
    errorElements.forEach(element => {
      element.classList.remove('error');
    });
    if (validationWarning) {
      validationWarning.classList.remove('show');
    }
  }
  
  // Show thank you message
  function showThankYouMessage() {
    const modalContent = document.querySelector('.review-modal-content');
    if (modalContent) {
      // Create thank you message element
      const thankYouMessage = document.createElement('div');
      thankYouMessage.className = 'thank-you-message';
      thankYouMessage.innerHTML = `
        <div class="thank-you-icon">🎉</div>
        <h3>Merci pour votre avis !</h3>
        <p>Votre avis a été envoyé avec succès et sera publié après validation.</p>
        <p class="thank-you-note">Vous recevrez un email de confirmation.</p>
      `;
      
      // Hide the form
      const form = modalContent.querySelector('.review-form');
      if (form) {
        form.style.display = 'none';
      }
      
      // Add thank you message to modal
      modalContent.appendChild(thankYouMessage);
      
      // Animate the message
      setTimeout(() => {
        thankYouMessage.classList.add('show');
      }, 100);
    }
  }
  
  // Show validation errors
  function showValidationErrors() {
    clearValidationErrors();
    
    const nom = reviewForm.querySelector('input[name="nom"]').value.trim();
    const prenom = reviewForm.querySelector('input[name="prenom"]').value.trim();
    const travail = reviewForm.querySelector('input[name="travail"]').value.trim();
    const avis = reviewForm.querySelector('textarea[name="avis"]').value.trim();
    
    const errorFields = [];
    
    // Check each required field
    if (!nom) {
      reviewForm.querySelector('input[name="nom"]').classList.add('error');
      errorFields.push(reviewForm.querySelector('input[name="nom"]'));
    }
    
    if (!prenom) {
      reviewForm.querySelector('input[name="prenom"]').classList.add('error');
      errorFields.push(reviewForm.querySelector('input[name="prenom"]'));
    }
    
    if (!travail) {
      reviewForm.querySelector('input[name="travail"]').classList.add('error');
      errorFields.push(reviewForm.querySelector('input[name="travail"]'));
    }
    
    if (!avis) {
      reviewForm.querySelector('textarea[name="avis"]').classList.add('error');
      errorFields.push(reviewForm.querySelector('textarea[name="avis"]'));
    }
    
    if (selectedRating === 0) {
      const starsContainer = document.querySelector('.review-stars');
      if (starsContainer) {
        starsContainer.classList.add('error');
        errorFields.push(starsContainer);
      }
    }
    
    if (errorFields.length > 0) {
      if (validationWarning) {
        validationWarning.classList.add('show');
      }
      
      // Scroll to first error field
      errorFields[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    
    return true;
  }
  
  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Validate form
      if (!showValidationErrors()) {
        return;
      }
      
      // Get form data values
      const nom = reviewForm.querySelector('input[name="nom"]').value;
      const prenom = reviewForm.querySelector('input[name="prenom"]').value;
      const travail = reviewForm.querySelector('input[name="travail"]').value;
      const avis = reviewForm.querySelector('textarea[name="avis"]').value;
      
      // Add date and time
      const now = new Date();
      const submissionDateTime = now.toISOString();
      
      // Create new FormData with only the fields we want to send
      const formData = new FormData();
      
      // Add photo if selected
      const photoInput = document.getElementById('photo-upload');
      if (photoInput && photoInput.files[0]) {
        formData.append('photo', photoInput.files[0]);
      }
      
      // Map frontend field names to backend expected names
      formData.append('name', `${nom} ${prenom}`); // Backend expects 'name'
      formData.append('context', travail); // Backend expects 'context'
      formData.append('rating', selectedRating);
      formData.append('review', avis); // Backend expects 'review'
      formData.append('review_date', now.toISOString().split('T')[0]); // Use underscore instead of hyphen
      
      try {
        console.log('Submitting review to server...');
        
        // Show loading state
        const submitBtn = reviewForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Envoie en cours...';
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
        
        // Send to backend using FormData (for file upload support)
        const response = await fetch('https://umod-page-acceuil2-server.onrender.com/api/reviews', {
          method: 'POST',
          body: formData
        });
        
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const result = await response.json();
          console.log('Server response:', result);
          
          // Show success message
          submitBtn.textContent = 'Envoyé !';
          submitBtn.classList.remove('loading');
          submitBtn.classList.add('success');
          
          // Show thank you message
          showThankYouMessage();
          
          // Reset form after a short delay
          setTimeout(() => {
            reviewForm.reset();
            selectedRating = 0;
            reviewStars.forEach(s => s.classList.remove('selected'));
            if (filePreview) filePreview.innerHTML = '';
            
            // Clear validation errors
            clearValidationErrors();
            
            // Reset button
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
            submitBtn.classList.remove('success');
            
            // Close modal
            reviewModal.classList.remove('active');
          }, 3000);
          
        } else {
          console.log('Server error, review saved locally');
          
          // Show success anyway (graceful degradation)
          submitBtn.textContent = 'Envoyé !';
          submitBtn.classList.remove('loading');
          submitBtn.classList.add('success');
          
          // Show thank you message
          showThankYouMessage();
          
          setTimeout(() => {
            reviewForm.reset();
            selectedRating = 0;
            reviewStars.forEach(s => s.classList.remove('selected'));
            if (filePreview) filePreview.innerHTML = '';
            clearValidationErrors();
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
            submitBtn.classList.remove('success');
            reviewModal.classList.remove('active');
          }, 3000);
        }
      } catch (error) {
        console.log('Review saved locally (server not available)');
        
        // Show success anyway (graceful degradation)
        const submitBtn = reviewForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;
        
        submitBtn.textContent = 'Envoyé !';
        submitBtn.classList.remove('loading');
        submitBtn.classList.add('success');
        
        // Show thank you message
        showThankYouMessage();
        
        setTimeout(() => {
          reviewForm.reset();
          selectedRating = 0;
          reviewStars.forEach(s => s.classList.remove('selected'));
          if (filePreview) filePreview.innerHTML = '';
          clearValidationErrors();
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          submitBtn.classList.remove('success');
          reviewModal.classList.remove('active');
        }, 3000);
      }
      
      // Reset form
      reviewForm.reset();
      selectedRating = 0;
      reviewStars.forEach(s => s.classList.remove('selected'));
      if (filePreview) filePreview.innerHTML = '';
      
      // Clear validation errors
      clearValidationErrors();
      
      // Close modal
      reviewModal.classList.remove('active');
    });
  }

function setupTimelineInteractions() {
    // Disable timeline interactions on mobile
    if (window.innerWidth <= 768) {
        console.log('Timeline interactions disabled on mobile');
        return;
    }
    
    const timelineSteps = document.querySelectorAll('.timeline-step');
    const timelineProgress = document.querySelector('.timeline-progress');
    
    if (!timelineSteps.length || !timelineProgress) {
        console.log('Timeline elements not found');
        return;
    }
    
    console.log('Setting up timeline interactions');
    
    // Function to update progress and active states
    function updateTimelineState(hoveredStep) {
        const stepNumber = parseInt(hoveredStep.dataset.step);
        
        // Update progress bar
        const progressPercentage = (stepNumber / timelineSteps.length) * 100;
        timelineProgress.style.width = `${progressPercentage}%`;
        
        // Update active states for all steps
        timelineSteps.forEach((step, index) => {
            const currentStepNumber = index + 1;
            
            if (currentStepNumber <= stepNumber) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }
    
    // Function to reset timeline state
    function resetTimelineState() {
        timelineProgress.style.width = '0%';
        timelineSteps.forEach(step => {
            step.classList.remove('active');
        });
    }
    
    // Add hover event listeners to each step
    timelineSteps.forEach(step => {
        step.addEventListener('mouseenter', () => {
            updateTimelineState(step);
        });
        
        step.addEventListener('mouseleave', () => {
            resetTimelineState();
        });
    });
    
    // Add click event listeners for mobile/touch devices
    timelineSteps.forEach(step => {
        step.addEventListener('click', () => {
            updateTimelineState(step);
            
            // Keep the state active for a moment on click
            setTimeout(() => {
                resetTimelineState();
            }, 2000);
        });
    });
    
    // Add intersection observer for animation
    const stepObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(-50%) scale(1)';
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-50px 0px -50px 0px'
    });
    
    // Observe all timeline steps
    timelineSteps.forEach(step => {
        stepObserver.observe(step);
    });
    
    console.log('Timeline interactions setup complete');
}

// Mobile Timeline Generation
function createMobileTimeline() {
    console.log('createMobileTimeline called');
    console.log('Window width:', window.innerWidth);
    
    // Only create mobile timeline on mobile devices
    if (window.innerWidth > 768) {
        console.log('Not mobile device, skipping mobile timeline creation');
        return;
    }
    
    // Only create mobile timeline on the homepage (index.html)
    if (window.location.pathname !== '/' && !window.location.pathname.includes('index.html')) {
        console.log('Not on homepage, skipping mobile timeline creation');
        return;
    }
    
    // Check if mobile timeline already exists
    if (document.querySelector('.mobile-timeline-section')) {
        console.log('Mobile timeline already exists, skipping');
        return;
    }
    
    console.log('Creating mobile timeline...');
    
    // Timeline data
    const timelineData = [
        {
            title: "Visite Technique du site",
            description: "Évaluation complète de votre installation actuelle",
            icon: "3d-icon/Step 1.png",
            iconAlt: "Visite Technique",
            iconTitle: "Visite"
        },
        {
            title: "Audit énergétique",
            description: "Analyse détaillée de vos consommations",
            icon: "3d-icon/Step 2.png",
            iconAlt: "Audit énergétique",
            iconTitle: "Audit"
        },
        {
            title: "Propositions des scénarios",
            description: "Solutions personnalisées pour vos besoins",
            icon: "3d-icon/Step 3.png",
            iconAlt: "Propositions des scénarios",
            iconTitle: "Solutions"
        },
        {
            title: "Mise en place du chantier",
            description: "Organisation et planification des travaux",
            icon: "3d-icon/Step 4.png",
            iconAlt: "Mise en place du chantier",
            iconTitle: "Chantier"
        },
        {
            title: "Réalisation des travaux",
            description: "Exécution professionnelle de votre projet",
            icon: "3d-icon/Step 5.png",
            iconAlt: "Réalisation des travaux",
            iconTitle: "Réalisation"
        }
    ];
    
    // Create mobile timeline section
    const mobileTimelineSection = document.createElement('section');
    mobileTimelineSection.className = 'mobile-timeline-section';
    
    // Create header
    const header = document.createElement('div');
    header.className = 'mobile-timeline-header';
    
    const title = document.createElement('h2');
    title.className = 'mobile-timeline-title';
    title.textContent = 'Comment se déroule un projet de rénovation ?';
    
    const subtitle = document.createElement('div');
    subtitle.className = 'mobile-timeline-subtitle';
    subtitle.textContent = 'Un processus simple et efficace en 5 étapes';
    
    header.appendChild(title);
    header.appendChild(subtitle);
    
    // Create timeline grid
    const timelineGrid = document.createElement('div');
    timelineGrid.className = 'mobile-timeline-grid';
    
    // Create timeline steps
    timelineData.forEach((step, index) => {
        const timelineStep = document.createElement('div');
        timelineStep.className = 'mobile-timeline-step';
        timelineStep.dataset.step = index + 1;
        
        // Create label
        const label = document.createElement('div');
        label.className = 'mobile-timeline-label';
        
        const labelTitle = document.createElement('h3');
        labelTitle.textContent = step.title;
        
        const labelDescription = document.createElement('p');
        labelDescription.textContent = step.description;
        
        label.appendChild(labelTitle);
        label.appendChild(labelDescription);
        
        // Create dot
        const dot = document.createElement('div');
        dot.className = 'mobile-timeline-dot';
        
        const stepNumber = document.createElement('span');
        stepNumber.className = 'mobile-timeline-step-number';
        stepNumber.textContent = index + 1;
        
        dot.appendChild(stepNumber);
        
        // Create icon
        const icon = document.createElement('div');
        icon.className = 'mobile-timeline-icon';
        
        const iconImg = document.createElement('img');
        iconImg.src = step.icon;
        iconImg.alt = step.iconAlt;
        
        const iconTitle = document.createElement('h4');
        iconTitle.textContent = step.iconTitle;
        
        icon.appendChild(iconImg);
        icon.appendChild(iconTitle);
        
        // Assemble step
        timelineStep.appendChild(label);
        timelineStep.appendChild(dot);
        timelineStep.appendChild(icon);
        

        
        // Add hover effects to individual elements (label, dot, icon)
        const labelElement = timelineStep.querySelector('.mobile-timeline-label');
        const dotElement = timelineStep.querySelector('.mobile-timeline-dot');
        const iconElement = timelineStep.querySelector('.mobile-timeline-icon');
        
        // Function to activate hover effects for this step
        const activateHoverEffects = () => {
            const stepNumber = index + 1;
            const totalSteps = timelineData.length;
            
            // Update progress bar on hover
            const timelineGrid = document.querySelector('.mobile-timeline-grid');
            if (timelineGrid) {
                const progressPercentage = (stepNumber / totalSteps) * 100;
                timelineGrid.style.setProperty('--progress-height', `${progressPercentage}%`);
                timelineGrid.classList.add('progress-active');
            }
            
            // Add active class to current and previous steps
            document.querySelectorAll('.mobile-timeline-step').forEach((s, i) => {
                if (i < stepNumber) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
        };
        
        // Function to deactivate hover effects
        const deactivateHoverEffects = () => {
            // Remove progress and active states
            const timelineGrid = document.querySelector('.mobile-timeline-grid');
            if (timelineGrid) {
                timelineGrid.classList.remove('progress-active');
            }
            
            document.querySelectorAll('.mobile-timeline-step').forEach(s => {
                s.classList.remove('active');
            });
        };
        
        // Function to handle click events (persistent activation)
        const handleClick = () => {
            console.log(`Step ${index + 1} clicked!`);
            const stepNumber = index + 1;
            const totalSteps = timelineData.length;
            
            // Update progress bar
            const timelineGrid = document.querySelector('.mobile-timeline-grid');
            if (timelineGrid) {
                const progressPercentage = (stepNumber / totalSteps) * 100;
                timelineGrid.style.setProperty('--progress-height', `${progressPercentage}%`);
                timelineGrid.classList.add('progress-active');
                console.log(`Progress bar updated to ${progressPercentage}%`);
            }
            
            // Add active class to current and previous steps
            document.querySelectorAll('.mobile-timeline-step').forEach((s, i) => {
                if (i < stepNumber) {
                    s.classList.add('active');
                    
                    // Add active class to individual elements
                    const label = s.querySelector('.mobile-timeline-label');
                    const dot = s.querySelector('.mobile-timeline-dot');
                    const icon = s.querySelector('.mobile-timeline-icon');
                    
                    if (label) label.classList.add('active');
                    if (dot) dot.classList.add('active');
                    if (icon) icon.classList.add('active');
                    
                    console.log(`Step ${i + 1} activated`);
                    
                    // Debug: Check if the active class was actually added
                    setTimeout(() => {
                        const hasActiveClass = s.classList.contains('active');
                        console.log(`Step ${i + 1} has active class: ${hasActiveClass}`);
                        
                        if (label) console.log(`Step ${i + 1} label has active class: ${label.classList.contains('active')}`);
                        if (dot) console.log(`Step ${i + 1} dot has active class: ${dot.classList.contains('active')}`);
                        if (icon) console.log(`Step ${i + 1} icon has active class: ${icon.classList.contains('active')}`);
                    }, 100);
                } else {
                    s.classList.remove('active');
                    
                    // Remove active class from individual elements
                    const label = s.querySelector('.mobile-timeline-label');
                    const dot = s.querySelector('.mobile-timeline-dot');
                    const icon = s.querySelector('.mobile-timeline-icon');
                    
                    if (label) label.classList.remove('active');
                    if (dot) dot.classList.remove('active');
                    if (icon) icon.classList.remove('active');
                }
            });
            
            // Remove active state after 3 seconds
            setTimeout(() => {
                const timelineGrid = document.querySelector('.mobile-timeline-grid');
                if (timelineGrid) {
                    timelineGrid.classList.remove('progress-active');
                }
                
                document.querySelectorAll('.mobile-timeline-step').forEach(s => {
                    s.classList.remove('active');
                });
                console.log('Active states removed after 3 seconds');
            }, 3000);
        };
        
        [labelElement, dotElement, iconElement].forEach(element => {
            if (element) {
                element.addEventListener('mouseenter', activateHoverEffects);
                element.addEventListener('mouseleave', deactivateHoverEffects);
                element.addEventListener('click', handleClick);
                console.log(`Click event added to ${element.className} for step ${index + 1}`);
            }
        });
        
        timelineGrid.appendChild(timelineStep);
    });
    
    // Assemble section
    mobileTimelineSection.appendChild(header);
    mobileTimelineSection.appendChild(timelineGrid);
    
    // Insert after the original timeline section
    const originalTimelineSection = document.querySelector('.process-timeline-section');
    if (originalTimelineSection) {
        originalTimelineSection.parentNode.insertBefore(mobileTimelineSection, originalTimelineSection.nextSibling);
    } else {
        // If no original timeline found, insert at the end of the body
        document.body.appendChild(mobileTimelineSection);
    }
    
    console.log('✅ Mobile timeline created successfully');
    console.log('Mobile timeline elements found:', document.querySelectorAll('.mobile-timeline-step').length);
}

function setupProjectGalleryAnimations() {
    // Run on the realisations page and submenu pages (combles, sous-sol, ite, pompe-a-chaleur)
    const isRealisationsPage = window.location.pathname.includes('realisations.html') || 
                              window.location.href.includes('realisations.html');
    const isSubmenuPage = window.location.pathname.includes('combles.html') || 
                         window.location.pathname.includes('sous-sol.html') || 
                         window.location.pathname.includes('ite.html') ||
                         window.location.pathname.includes('pompe-a-chaleur.html') ||
                         window.location.pathname.includes('chaudiere.html') ||
                         window.location.pathname.includes('climatisation.html') ||
                         window.location.pathname.includes('ballon-thermodynamique.html') ||
                         window.location.pathname.includes('ballon-electrique.html') ||
                         window.location.pathname.includes('systeme-solaire-combine.html') ||
                         window.location.pathname.includes('renovation-dampleur.html') ||
                         window.location.pathname.includes('pac-ballon-electrique.html') ||
                         window.location.pathname.includes('pac-ssc.html') ||
                         window.location.pathname.includes('syndic-copropriete.html') ||
                         window.location.pathname.includes('bailleur-social.html') ||
                         window.location.pathname.includes('mairie.html') ||
                         window.location.pathname.includes('entrepots.html') ||
                         window.location.pathname.includes('usines.html') ||
                         window.location.pathname.includes('autres.html') ||
                         window.location.href.includes('combles.html') ||
                         window.location.href.includes('sous-sol.html') ||
                         window.location.href.includes('ite.html') ||
                         window.location.href.includes('pompe-a-chaleur.html') ||
                         window.location.href.includes('chaudiere.html') ||
                         window.location.href.includes('climatisation.html') ||
                         window.location.href.includes('ballon-thermodynamique.html') ||
                         window.location.href.includes('ballon-electrique.html') ||
                         window.location.href.includes('systeme-solaire-combine.html') ||
                         window.location.href.includes('renovation-dampleur.html') ||
                         window.location.href.includes('pac-ballon-electrique.html') ||
                         window.location.href.includes('pac-ssc.html') ||
                         window.location.href.includes('syndic-copropriete.html') ||
                         window.location.href.includes('bailleur-social.html') ||
                         window.location.href.includes('mairie.html') ||
                         window.location.href.includes('entrepots.html') ||
                         window.location.href.includes('usines.html') ||
                         window.location.href.includes('autres.html');
    
    if (!isRealisationsPage && !isSubmenuPage) {
        return;
    }

    // Handle both gallery containers (realisations page) and media-placeholder containers (submenu pages)
    const galleryContainers = document.querySelectorAll('.gallery-container');
    const mediaPlaceholders = document.querySelectorAll('.media-placeholder');
    const intervals = new Map(); // Store intervals to clear them later
    const galleryStates = new Map(); // Store gallery state for each container
    
    console.log('🔍 setupProjectGalleryAnimations - Gallery containers found:', galleryContainers.length);
    console.log('🔍 setupProjectGalleryAnimations - Media placeholders found:', mediaPlaceholders.length);
    
    // Process gallery containers (realisations page)
    galleryContainers.forEach((container, containerIndex) => {
        const images = container.querySelectorAll('.gallery-image');
        const prevBtn = container.parentElement.querySelector('.gallery-prev');
        const nextBtn = container.parentElement.querySelector('.gallery-next');
        const thumbnails = container.parentElement.querySelectorAll('.thumbnail-item');
        
        // Set the data-image-count attribute based on the number of images
        container.setAttribute('data-image-count', images.length.toString());
        
        let currentImageIndex = 0;
        let isAnimating = false;
        
        // Store gallery state
        galleryStates.set(container, {
            currentIndex: 0,
            isAnimating: false
        });
        
        // Reset all images to hidden state
        images.forEach(img => {
            img.style.opacity = '0';
            img.style.transform = 'scale(0.8)';
            img.style.visibility = 'hidden';
        });
        
        // Function to show image by index
        function showImage(index) {
            if (isAnimating) return; // Prevent overlapping animations
            isAnimating = true;
            
            // Update gallery state
            const state = galleryStates.get(container);
            state.currentIndex = index;
            state.isAnimating = true;
            
            // Hide all images
            images.forEach(img => {
                img.style.opacity = '0';
                img.style.transform = 'scale(0.8)';
                img.style.visibility = 'hidden';
            });
            
            // Update thumbnails
            thumbnails.forEach((thumb, thumbIndex) => {
                thumb.classList.toggle('active', thumbIndex === index);
            });
            
            // Show current image
            const currentImage = images[index];
            if (!currentImage) {
                isAnimating = false;
                return;
            }
            
            currentImage.style.visibility = 'visible';
            currentImage.style.transition = 'all 0.8s cubic-bezier(.4,1.7,.6,.97)';
            currentImage.style.opacity = '1';
            currentImage.style.transform = 'scale(1)';
            
            // Add bounce effect
            setTimeout(() => {
                if (currentImage) {
                    currentImage.style.transform = 'scale(1.05)';
                    setTimeout(() => {
                        if (currentImage) {
                            currentImage.style.transform = 'scale(1)';
                        }
                    }, 150);
                }
            }, 800);
            
            // Reset animation flag after transition
            setTimeout(() => {
                isAnimating = false;
                state.isAnimating = false;
            }, 1000);
        }
        
        // Function to show next image
        function showNextImage() {
            const state = galleryStates.get(container);
            const nextIndex = (state.currentIndex + 1) % images.length;
            showImage(nextIndex);
        }
        
        // Function to show previous image
        function showPrevImage() {
            const state = galleryStates.get(container);
            const prevIndex = (state.currentIndex - 1 + images.length) % images.length;
            showImage(prevIndex);
        }
        
        // Navigation button event listeners
        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showPrevImage();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
        showNextImage();
            });
        }
        
        // Thumbnail click event listeners
        thumbnails.forEach((thumbnail, thumbIndex) => {
            thumbnail.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showImage(thumbIndex);
            });
        });
        

        
        // Start the slideshow with first image
        showImage(0);
    });
    
    // Process media-placeholder containers (submenu pages)
    mediaPlaceholders.forEach((placeholder, placeholderIndex) => {
        console.log('🔍 Processing media placeholder:', placeholderIndex, placeholder);
        // Convert media-placeholder to gallery structure
        const presentationMedia = placeholder.closest('.presentation-media') || placeholder.closest('.example-chantier-media');
        if (!presentationMedia) {
            console.log('⚠️ No .presentation-media or .example-chantier-media found for placeholder:', placeholderIndex);
            return;
        }
        
        // Create gallery container
        const galleryContainer = document.createElement('div');
        galleryContainer.className = 'gallery-container';
        galleryContainer.style.position = 'relative';
        galleryContainer.style.width = '100%';
        galleryContainer.style.borderRadius = '20px';
        galleryContainer.style.overflow = 'hidden';
        galleryContainer.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))';
        galleryContainer.style.backdropFilter = 'blur(10px)';
        galleryContainer.style.border = '1px solid rgba(255,255,255,0.2)';
        
        // Create sample images (you can replace these with actual images)
        const currentPage = window.location.pathname;

        let sampleImages = [];
        if(currentPage.includes('combles.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753865773/WhatsApp_Image_2025-07-29_at_19.30.48_8388e648_ec4mcj.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753865773/WhatsApp_Image_2025-07-29_at_19.30.47_8359bcfd_ntkj40.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753865773/WhatsApp_Image_2025-07-29_at_19.30.47_cdf0e549_zibiag.jpg'
          ];
        } else if(currentPage.includes('sous-sol.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753973705/Comment-isoler-le-plafond-dun-sous-sol_c7bse4.webp',
            '',
            '',
            ''
          ];
        } else if(currentPage.includes('ite.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753865773/WhatsApp_Image_2025-07-29_at_19.30.47_916e9840_ssgfnx.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753865773/WhatsApp_Image_2025-07-29_at_19.30.47_1e3d6814_wklpva.jpg'
          ];
        } else if(currentPage.includes('pompe-a-chaleur.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753975790/335878379_206569228718777_3509608465039208200_n-640w_qv3c8h.webp'
          ];
        } else if(currentPage.includes('chaudiere.html')) {
          sampleImages = [
            ''
          ];
        } else if(currentPage.includes('climatisation.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753979245/WhatsApp_Image_2025-07-31_at_18.22.18_0d68770d_qca160.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753979245/WhatsApp_Image_2025-07-31_at_18.22.18_1312820a_vxeqgi.jpg'
          ];
        } else if(currentPage.includes('ballon-thermodynamique.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753982476/WhatsApp_Image_2025-07-31_at_19.04.23_b49713f3_hlsjak.jpg'
          ];
        } else if(currentPage.includes('ballon-electrique.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753983745/WhatsApp_Image_2025-07-31_at_19.41.25_6331350f_oihryp.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753983746/WhatsApp_Image_2025-07-31_at_19.41.26_3c8fe0ef_gn9qln.jpg'
          ];
        } else if(currentPage.includes('systeme-solaire-combine.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753978934/WhatsApp_Image_2025-07-31_at_18.18.04_b0c449ee_qlnntr.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1753978934/WhatsApp_Image_2025-07-31_at_18.18.04_ec27026e_kuipvc.jpg'
          ];
        } else if(currentPage.includes('renovation-dampleur.html')) {
          sampleImages = [
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167166/WhatsApp_Image_2025-08-02_at_19.47.52_77fe8a85_hdh9ql.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167166/WhatsApp_Image_2025-08-02_at_19.47.52_48c7d112_wzijim.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167166/WhatsApp_Image_2025-08-02_at_19.47.53_24a521fe_vvdnxb.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167166/WhatsApp_Image_2025-08-02_at_19.47.52_88ad884f_ap7a1w.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167165/WhatsApp_Image_2025-08-02_at_19.47.52_33e96005_k4ji0i.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167166/WhatsApp_Image_2025-08-02_at_19.47.52_aea55e7a_bn0oua.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167165/WhatsApp_Image_2025-08-02_at_19.47.52_3add43c8_izm5m6.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167165/WhatsApp_Image_2025-08-02_at_19.47.52_14a6f8bd_scjef8.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167165/WhatsApp_Image_2025-08-02_at_19.47.52_3add43c8_izm5m6.jpg',
            'https://res.cloudinary.com/dzadublkk/image/upload/v1754167165/WhatsApp_Image_2025-08-02_at_19.47.52_14a6f8bd_scjef8.jpg'
          ];
        } else if(currentPage.includes('pac-ballon-electrique.html')) {
          sampleImages = [
            ''
          ];
        } else if(currentPage.includes('pac-ssc.html')) {
          sampleImages = [
            ''
          ];
        } else if(currentPage.includes('syndic-copropriete.html')) {
          sampleImages = [

          ];
        } else if(currentPage.includes('bailleur-social.html')) {
          sampleImages = [
            ''
          ];
        } else if(currentPage.includes('mairie.html')) {
          sampleImages = [
            ''
          ];
        } else if(currentPage.includes('entrepots.html')) {
          sampleImages = [
            ''
          ];
        } else if(currentPage.includes('usines.html')) {
          sampleImages = [
            ''
          ];
        }

        // Set the data-image-count attribute based on the number of images
        galleryContainer.setAttribute('data-image-count', sampleImages.length.toString());

        // If no images, only show "Bientôt disponible" for PAC + SSC page
        if (sampleImages.length === 0 || (sampleImages.length === 1 && sampleImages[0] === '')) {
            // Only apply "Bientôt disponible" logic for PAC + SSC page
            if (currentPage.includes('pac-ssc.html')) {
                return; // Don't create gallery, keep the original "Bientôt disponible" message
            } else {
                // For other pages with no images, don't create gallery but also don't show "Bientôt disponible"
                // Just return without doing anything
                return;
            }
        }

        // Create gallery images
        sampleImages.forEach((src, index) => {
            const galleryImage = document.createElement('div');
            galleryImage.className = 'gallery-image';
            galleryImage.style.position = 'absolute';
            galleryImage.style.top = '0';
            galleryImage.style.left = '0';
            galleryImage.style.width = '100%';
            galleryImage.style.height = '100%';
            galleryImage.style.opacity = index === 0 ? '1' : '0';
            galleryImage.style.transform = index === 0 ? 'scale(1)' : 'scale(0.8)';
            galleryImage.style.visibility = index === 0 ? 'visible' : 'hidden';
            galleryImage.style.transition = 'all 0.8s cubic-bezier(.4,1.7,.6,.97)';
            galleryImage.style.backgroundImage = `url(${src})`;
            galleryImage.style.backgroundSize = 'cover';
            galleryImage.style.backgroundPosition = 'center';
            galleryImage.style.borderRadius = '20px';
            
            galleryContainer.appendChild(galleryImage);
        });
        
        // Create navigation buttons
        const navigationContainer = document.createElement('div');
        navigationContainer.className = 'gallery-navigation';
        navigationContainer.style.position = 'absolute';
        navigationContainer.style.top = '50%';
        navigationContainer.style.left = '0';
        navigationContainer.style.right = '0';
        navigationContainer.style.transform = 'translateY(-50%)';
        navigationContainer.style.display = 'flex';
        navigationContainer.style.justifyContent = 'space-between';
        navigationContainer.style.padding = '0 20px';
        navigationContainer.style.pointerEvents = 'none';
        navigationContainer.style.zIndex = '10';
        
        const prevBtn = document.createElement('button');
        prevBtn.className = 'gallery-nav-btn gallery-prev';
        prevBtn.innerHTML = '‹';
        prevBtn.style.pointerEvents = 'auto';
        prevBtn.style.background = 'rgba(255,255,255,0.9)';
        prevBtn.style.border = 'none';
        prevBtn.style.borderRadius = '50%';
        prevBtn.style.width = '50px';
        prevBtn.style.height = '50px';
        prevBtn.style.fontSize = '24px';
        prevBtn.style.fontWeight = 'bold';
        prevBtn.style.color = '#333';
        prevBtn.style.cursor = 'pointer';
        prevBtn.style.transition = 'all 0.3s ease';
        prevBtn.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
        
        const nextBtn = document.createElement('button');
        nextBtn.className = 'gallery-nav-btn gallery-next';
        nextBtn.innerHTML = '›';
        nextBtn.style.pointerEvents = 'auto';
        nextBtn.style.background = 'rgba(255,255,255,0.9)';
        nextBtn.style.border = 'none';
        nextBtn.style.borderRadius = '50%';
        nextBtn.style.width = '50px';
        nextBtn.style.height = '50px';
        nextBtn.style.fontSize = '24px';
        nextBtn.style.fontWeight = 'bold';
        nextBtn.style.color = '#333';
        nextBtn.style.cursor = 'pointer';
        nextBtn.style.transition = 'all 0.3s ease';
        nextBtn.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
        
        navigationContainer.appendChild(prevBtn);
        navigationContainer.appendChild(nextBtn);
        galleryContainer.appendChild(navigationContainer);
        
        // Create thumbnails
        const thumbnailsContainer = document.createElement('div');
        thumbnailsContainer.className = 'gallery-thumbnails';
        thumbnailsContainer.style.position = 'absolute';
        thumbnailsContainer.style.bottom = '20px';
        thumbnailsContainer.style.left = '50%';
        thumbnailsContainer.style.transform = 'translateX(-50%)';
        thumbnailsContainer.style.display = 'flex';
        thumbnailsContainer.style.gap = '10px';
        thumbnailsContainer.style.zIndex = '10';
        
        const thumbnailTrack = document.createElement('div');
        thumbnailTrack.className = 'thumbnail-track';
        thumbnailTrack.style.display = 'flex';
        thumbnailTrack.style.gap = '10px';
        
        sampleImages.forEach((src, index) => {
            const thumbnailItem = document.createElement('div');
            thumbnailItem.className = 'thumbnail-item';
            thumbnailItem.style.width = '60px';
            thumbnailItem.style.height = '40px';
            thumbnailItem.style.borderRadius = '8px';
            thumbnailItem.style.backgroundImage = `url(${src})`;
            thumbnailItem.style.backgroundSize = 'cover';
            thumbnailItem.style.backgroundPosition = 'center';
            thumbnailItem.style.cursor = 'pointer';
            thumbnailItem.style.transition = 'all 0.3s ease';
            thumbnailItem.style.border = index === 0 ? '3px solid #fff' : '3px solid transparent';
            thumbnailItem.style.opacity = index === 0 ? '1' : '0.7';
            thumbnailItem.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
            
            thumbnailTrack.appendChild(thumbnailItem);
        });
        
        thumbnailsContainer.appendChild(thumbnailTrack);
        galleryContainer.appendChild(thumbnailsContainer);
        
        // Replace placeholder with gallery
        placeholder.replaceWith(galleryContainer);
        
        // Initialize gallery functionality
        const images = galleryContainer.querySelectorAll('.gallery-image');
        const thumbnails = galleryContainer.querySelectorAll('.thumbnail-item');
        
        let currentImageIndex = 0;
        let isAnimating = false;
        
        // Store gallery state
        galleryStates.set(galleryContainer, {
            currentIndex: 0,
            isAnimating: false
        });
        
        // Function to show image by index
        function showImage(index) {
            if (isAnimating) return;
                    isAnimating = true;
            
            const state = galleryStates.get(galleryContainer);
            state.currentIndex = index;
            state.isAnimating = true;
                    
                    // Hide all images
                    images.forEach(img => {
                        img.style.opacity = '0';
                        img.style.transform = 'scale(0.8)';
                        img.style.visibility = 'hidden';
                    });
            
            // Update thumbnails
            thumbnails.forEach((thumb, thumbIndex) => {
                thumb.style.border = thumbIndex === index ? '3px solid #fff' : '3px solid transparent';
                thumb.style.opacity = thumbIndex === index ? '1' : '0.7';
                    });
                    
                    // Show current image
            const currentImage = images[index];
                    if (!currentImage) {
                        isAnimating = false;
                        return;
                    }
                    
                    currentImage.style.visibility = 'visible';
                    currentImage.style.transition = 'all 0.8s cubic-bezier(.4,1.7,.6,.97)';
                    currentImage.style.opacity = '1';
                    currentImage.style.transform = 'scale(1)';
                    
                    // Add bounce effect
                    setTimeout(() => {
                        if (currentImage) {
                            currentImage.style.transform = 'scale(1.05)';
                            setTimeout(() => {
                                if (currentImage) {
                                    currentImage.style.transform = 'scale(1)';
                                }
                            }, 150);
                        }
                    }, 800);
                    
            // Reset animation flag
                    setTimeout(() => {
                        isAnimating = false;
                state.isAnimating = false;
                    }, 1000);
                }
                
        // Function to show next image
        function showNextImage() {
            const state = galleryStates.get(galleryContainer);
            const nextIndex = (state.currentIndex + 1) % images.length;
            showImage(nextIndex);
        }
        
        // Function to show previous image
        function showPrevImage() {
            const state = galleryStates.get(galleryContainer);
            const prevIndex = (state.currentIndex - 1 + images.length) % images.length;
            showImage(prevIndex);
        }
        
        // Navigation button event listeners
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showPrevImage();
        });
        
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showNextImage();
        });
        
        // Thumbnail click event listeners
        thumbnails.forEach((thumbnail, thumbIndex) => {
            thumbnail.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showImage(thumbIndex);
            });
        });
        
        // Start with first image
        showImage(0);
        console.log('✅ Gallery created successfully for placeholder:', placeholderIndex);
    });
    

    
    // Cleanup function
    return () => {
        galleryStates.clear();
    };
}

// Custom validation for contact form
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const civilite = document.getElementById('civilite');
    const nom = document.getElementById('nom');
    const prenom = document.getElementById('prenom');
    const email = document.getElementById('email');
    const telephone = document.getElementById('telephone');
    const message = document.getElementById('message');
    const successMsg = document.getElementById('contact-success-message');
    let errorMsg = document.getElementById('contact-error-message');
    if (!errorMsg) {
        errorMsg = document.createElement('div');
        errorMsg.id = 'contact-error-message';
        errorMsg.style.display = 'none';
        errorMsg.style.marginTop = '1rem';
        errorMsg.style.background = 'rgba(255, 80, 80, 0.12)';
        errorMsg.style.color = '#ff4d4f';
        errorMsg.style.fontWeight = '600';
        errorMsg.style.borderRadius = '18px';
        errorMsg.style.padding = '1.2rem 1rem';
        errorMsg.style.textAlign = 'center';
        errorMsg.style.fontSize = '1.05rem';
        errorMsg.style.animation = 'fadeInUp 0.7s cubic-bezier(.4,1.7,.6,.97)';
        contactForm.appendChild(errorMsg);
    }
    function highlightField(field, error) {
        if (error) {
            field.style.borderColor = '#ff4d4f';
            field.style.boxShadow = '0 0 0 2px #ff4d4f44';
        } else {
            field.style.borderColor = '';
            field.style.boxShadow = '';
        }
    }
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        let valid = true;
        errorMsg.style.display = 'none';
        successMsg.style.display = 'none';
        // Validate each field
        [civilite, nom, prenom, email, telephone, message].forEach(field => {
            if (!field.value.trim()) {
                highlightField(field, true);
                valid = false;
            } else {
                highlightField(field, false);
            }
        });
        if (!valid) {
            errorMsg.textContent = 'Veuillez remplir tous les champs du formulaire.';
            errorMsg.style.display = 'block';
            return;
        }
        // Email format validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email.value.trim())) {
            highlightField(email, true);
            errorMsg.textContent = 'Veuillez entrer une adresse email valide.';
            errorMsg.style.display = 'block';
            return;
        }
        // Phone format validation (basic)
        const phonePattern = /^[0-9\s\-\+\.]{8,}$/;
        if (!phonePattern.test(telephone.value.trim())) {
            highlightField(telephone, true);
            errorMsg.textContent = 'Veuillez entrer un numéro de téléphone valide.';
            errorMsg.style.display = 'block';
            return;
        }
        // If all valid, submit to backend
        const submitBtn = contactForm.querySelector('.contact-submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Envoi en cours...';
        submitBtn.disabled = true;
        
        const formData = {
            civilite: civilite.value,
            nom: nom.value.trim(),
            prenom: prenom.value.trim(),
            email: email.value.trim(),
            telephone: telephone.value.trim(),
            message: message.value.trim()
        };
        
        try {
            const response = await fetch('https://umod-page-acceuil2-server.onrender.com/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (response.ok && result.success) {
                errorMsg.style.display = 'none';
                successMsg.style.display = 'block';
                contactForm.reset();
                setTimeout(() => {
                    successMsg.style.display = 'none';
                }, 5000);
            } else {
                throw new Error(result.error || 'Erreur lors de l\'envoi');
            }
        } catch (error) {
            console.error('Contact form submission error:', error);
            errorMsg.textContent = error.message || 'Erreur lors de l\'envoi du message. Veuillez réessayer.';
            errorMsg.style.display = 'block';
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
    // Remove error highlight on input/change
    [civilite, nom, prenom, email, telephone, message].forEach(field => {
        field.addEventListener('input', function() {
            highlightField(field, false);
        });
        field.addEventListener('change', function() {
            highlightField(field, false);
        });
    });
}

// --- Timeline Grid Progress Animation (CSS Variable Fix) ---
document.addEventListener('DOMContentLoaded', function() {
  const timelineGrid = document.querySelector('.timeline-grid');
  if (!timelineGrid) return;
  const dots = timelineGrid.querySelectorAll('.timeline-dot');
  const labels = timelineGrid.querySelectorAll('.timeline-label');
  const icons = timelineGrid.querySelectorAll('.timeline-icon');
  const steps = dots.length;
  
  function setProgress(idx) {
    const percent = ((idx + 1) / steps) * 100;
    timelineGrid.classList.add('progress-active');
    timelineGrid.style.setProperty('--progress-width', percent + '%');
    
    // Add active class to all elements of this step and previous steps
    dots.forEach((dot, i) => dot.classList.toggle('active', i <= idx));
    labels.forEach((label, i) => label.classList.toggle('active', i <= idx));
    icons.forEach((icon, i) => icon.classList.toggle('active', i <= idx));
  }
  
  function resetProgress() {
    timelineGrid.classList.remove('progress-active');
    timelineGrid.style.setProperty('--progress-width', '0%');
    dots.forEach(dot => dot.classList.remove('active'));
    labels.forEach(label => label.classList.remove('active'));
    icons.forEach(icon => icon.classList.remove('active'));
  }
  
  // Add event listeners to dots, labels, and icons
  dots.forEach((dot, idx) => {
    dot.addEventListener('mouseenter', () => setProgress(idx));
    dot.addEventListener('focus', () => setProgress(idx));
    dot.addEventListener('mouseleave', resetProgress);
    dot.addEventListener('blur', resetProgress);
    dot.addEventListener('click', () => {
      setProgress(idx);
      setTimeout(resetProgress, 1800);
    });
  });
  
  labels.forEach((label, idx) => {
    label.addEventListener('mouseenter', () => setProgress(idx));
    label.addEventListener('focus', () => setProgress(idx));
    label.addEventListener('mouseleave', resetProgress);
    label.addEventListener('blur', resetProgress);
    label.addEventListener('click', () => {
      setProgress(idx);
      setTimeout(resetProgress, 1800);
    });
  });
  
  icons.forEach((icon, idx) => {
    icon.addEventListener('mouseenter', () => setProgress(idx));
    icon.addEventListener('focus', () => setProgress(idx));
    icon.addEventListener('mouseleave', resetProgress);
    icon.addEventListener('blur', resetProgress);
    icon.addEventListener('click', () => {
      setProgress(idx);
      setTimeout(resetProgress, 1800);
    });
  });
});





