/* ==========================================================================
   KUTCH EXPLORER TRENDY HOMEPAGE INTERACTIVE SCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initRegionFilters();
  initScrollReveals();
});

/**
 * 3. Filter tabs for Hidden Gems
 */
function initRegionFilters() {
  const tabBtns = document.querySelectorAll('.region-tab-btn');
  const regionBlocks = document.querySelectorAll('.region-view-block');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetRegion = btn.dataset.region;
      
      // Toggle active classes on tab buttons
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Toggle active classes on content grids
      regionBlocks.forEach(block => {
        if (block.id === `region-${targetRegion}`) {
          block.classList.add('active');
        } else {
          block.classList.remove('active');
        }
      });
      
      // Force trigger reveal of visible elements in current tab
      setTimeout(() => {
        window.dispatchEvent(new Event('scroll'));
      }, 50);
    });
  });
}

/**
 * 4. Intersection Observer for Scroll Reveals
 */
function initScrollReveals() {
  const revealElements = document.querySelectorAll('.scroll-reveal');
  if (revealElements.length === 0) return;
  
  const observerOptions = {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Stagger entrance of visible elements
        setTimeout(() => {
          entry.target.classList.add('active');
        }, index * 80);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  revealElements.forEach(el => revealObserver.observe(el));
}

