document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('simulation-form');
  const resultDiv = document.getElementById('simulation-result');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const cost = parseFloat(document.getElementById('energy-cost').value);
      const type = document.getElementById('user-type').value;
      if (isNaN(cost) || cost <= 0) {
        resultDiv.textContent = 'Veuillez entrer un coût énergétique valide.';
        resultDiv.style.color = '#e74c3c';
        return;
      }
      let percent = type === 'particulier' ? 0.3 : 0.25;
      let savings = Math.round(cost * percent);
      resultDiv.textContent = `Vous pourriez économiser environ ${savings.toLocaleString()} € par an !`;
      resultDiv.style.color = '#50c878';
      resultDiv.style.opacity = 0;
      setTimeout(() => { resultDiv.style.opacity = 1; }, 100);
    });
  }
  setupStatsCountUp();

  // Carousel logic for reviews section
  (function() {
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
      
      // Fade out all cards first
      cards.forEach((card, i) => {
        if (i >= startIdx && i < startIdx + visibleCount) {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
      
      // Fade in visible cards with staggered delay
      setTimeout(() => {
        cards.forEach((card, i) => {
          if (i >= startIdx && i < startIdx + visibleCount) {
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, (i - startIdx) * 200);
          }
        });
        isAnimating = false;
      }, 100);
    }
    
    function showNext() {
      if (isAnimating) return;
      startIdx = (startIdx + visibleCount) % cards.length;
      updateVisibleCards();
    }
    
    function showPrev() {
      if (isAnimating) return;
      startIdx = (startIdx - visibleCount + cards.length) % cards.length;
      updateVisibleCards();
    }
    
    if (leftArrow && rightArrow) {
      leftArrow.addEventListener('click', showPrev);
      rightArrow.addEventListener('click', showNext);
      
      // Initial setup - show first 3 cards
      setTimeout(() => {
        updateVisibleCards();
      }, 1000); // Wait for initial animations to complete
    }
  })();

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
      });
    });
    // On page load, show checked state if any
    showChecked();
  }
  // Fake submit handler for modal
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const success = document.getElementById('review-success');
      if (success) success.style.display = 'block';
      this.reset();
      setTimeout(() => {
        if (success) success.style.display = 'none';
        closeModal();
      }, 3500);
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
