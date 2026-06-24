/* ============================================
   PortfolioForge - Main JS
   main.js
   ============================================ */

$(document).ready(function () {

  // ===== AOS INIT =====
  AOS.init({ duration: 700, once: true, offset: 80 });

  // ===== NAVBAR SCROLL =====
  $(window).on('scroll', function () {
    if ($(this).scrollTop() > 50) {
      $('#mainNav').addClass('scrolled');
    } else {
      $('#mainNav').removeClass('scrolled');
    }
  });

  // ===== HOME: TEMPLATES SHOWCASE (show 4 templates) =====
  if ($('#homeTemplateGrid').length) {
    renderHomeTemplates();
  }

  // ===== CONTACT FORM =====
  $('#contactForm').on('submit', function (e) {
    e.preventDefault();
    showToast('Message sent! (Demo)', 'success');
    this.reset();
  });

  // ===== SMOOTH NAV SCROLL =====
  $('a[href^="#"]').on('click', function (e) {
    const target = $(this.getAttribute('href'));
    if (target.length) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: target.offset().top - 80 }, 600);
    }
  });

});

// ===== HOME TEMPLATES RENDER =====
function renderHomeTemplates() {
  const templates = getTemplatesData();
  const featured = templates.slice(0, 4);
  let html = '';
  featured.forEach(t => {
    html += `
      <div class="col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay="${t.id * 80}">
        <div class="template-home-card" onclick="window.location.href='templates.html'">
          <div class="template-thumb-area" style="background: ${t.bgGradient}">
            <span>${t.emoji}</span>
          </div>
          <div class="template-card-body">
            <div class="template-card-name">${t.name}</div>
            <div class="template-card-desc">${t.shortDesc}</div>
            <span class="template-card-tag">${t.category}</span>
          </div>
        </div>
      </div>`;
  });
  $('#homeTemplateGrid').html(html);
  AOS.refresh();
}

// ===== TOAST UTILITY =====
function showToast(msg, type = 'info') {
  let icon = type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : 'info-circle';
  const $toast = $(`<div class="pf-toast ${type}"><i class="fas fa-${icon}"></i> ${msg}</div>`);
  $('body').append($toast);
  setTimeout(() => $toast.addClass('show'), 50);
  setTimeout(() => {
    $toast.removeClass('show');
    setTimeout(() => $toast.remove(), 400);
  }, 3000);
}

// ===== TEMPLATES DATA (shared across pages) =====
function getTemplatesData() {
  return [
    {
      id: 1,
      slug: 'modern-developer',
      name: 'Modern Developer',
      shortDesc: 'Clean & minimal for devs',
      desc: 'A sleek, dark-themed portfolio perfect for software engineers and developers. Features animated skill bars, project cards, and a timeline experience section.',
      emoji: '💻',
      category: 'Developer',
      bgGradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      accent: '#6366f1',
      tags: ['Dark Mode', 'Minimal', 'Animated', 'Responsive'],
      filter: 'developer'
    },
    {
      id: 2,
      slug: 'creative-designer',
      name: 'Creative Designer',
      shortDesc: 'Bold & visual for creatives',
      desc: 'A visually striking portfolio for UI/UX designers and creatives. Vibrant gradients, portfolio grid, and smooth scroll animations.',
      emoji: '🎨',
      category: 'Designer',
      bgGradient: 'linear-gradient(135deg, #1f0a3c 0%, #4c1d95 100%)',
      accent: '#a855f7',
      tags: ['Creative', 'Bold', 'Gradient', 'Portfolio Grid'],
      filter: 'designer'
    },
    {
      id: 3,
      slug: 'corporate-pro',
      name: 'Corporate Professional',
      shortDesc: 'Formal & trustworthy',
      desc: 'A professional, formal portfolio ideal for business professionals, managers, and executives. Clean layout with a light theme.',
      emoji: '🏢',
      category: 'Corporate',
      bgGradient: 'linear-gradient(135deg, #0c1e3c 0%, #1e3a5f 100%)',
      accent: '#0ea5e9',
      tags: ['Light Mode', 'Formal', 'Clean', 'Business'],
      filter: 'corporate'
    },
    {
      id: 4,
      slug: 'freelancer',
      name: 'Freelancer Portfolio',
      shortDesc: 'Services & client-focused',
      desc: 'Tailored for freelancers. Highlights your services, client testimonials, pricing, and contact section to get more clients.',
      emoji: '🚀',
      category: 'Freelancer',
      bgGradient: 'linear-gradient(135deg, #0a1628 0%, #1e3a5f 100%)',
      accent: '#10b981',
      tags: ['Services', 'Client-Focused', 'CTA', 'Contact Form'],
      filter: 'creative'
    },
    {
      id: 5,
      slug: 'photographer',
      name: 'Photographer Portfolio',
      shortDesc: 'Visual-first gallery layout',
      desc: 'A stunning, image-first portfolio for photographers and visual artists. Full-screen gallery with lightbox and masonry grid.',
      emoji: '📸',
      category: 'Creative',
      bgGradient: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
      accent: '#f59e0b',
      tags: ['Gallery', 'Lightbox', 'Masonry', 'Dark'],
      filter: 'creative'
    },
    {
      id: 6,
      slug: 'digital-marketer',
      name: 'Digital Marketer',
      shortDesc: 'Results & metrics focused',
      desc: 'Highlight your marketing campaigns, ROI stats, and client results. Perfect for marketers, growth hackers, and SEO specialists.',
      emoji: '📊',
      category: 'Marketing',
      bgGradient: 'linear-gradient(135deg, #1a0a2e 0%, #3b0764 100%)',
      accent: '#ec4899',
      tags: ['Metrics', 'Results', 'Analytics', 'Modern'],
      filter: 'corporate'
    },
    {
      id: 7,
      slug: 'student',
      name: 'Student Portfolio',
      shortDesc: 'Academic & fresh graduate',
      desc: 'Perfect for students and fresh graduates. Emphasizes education, internships, projects, and extracurricular activities.',
      emoji: '🎓',
      category: 'Student',
      bgGradient: 'linear-gradient(135deg, #0a1628 0%, #0d2d4e 100%)',
      accent: '#38bdf8',
      tags: ['Academic', 'Internship', 'Projects', 'Colorful'],
      filter: 'developer'
    },
    {
      id: 8,
      slug: 'minimal',
      name: 'Minimal Portfolio',
      shortDesc: 'Clean typography, less is more',
      desc: 'An ultra-minimal, typography-focused portfolio. For those who believe in letting work speak for itself. Elegant whitespace and precise grid.',
      emoji: '⚡',
      category: 'Minimal',
      bgGradient: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      accent: '#334155',
      tags: ['Minimal', 'Typography', 'Light', 'Clean'],
      filter: 'designer'
    }
  ];
}
