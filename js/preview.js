/* ============================================
   PortfolioForge - Preview JS
   preview.js
   ============================================ */

$(document).ready(function () {
  const data = loadPortfolioData();
  applyTheme(data.theme);
  renderHero(data);
  renderSkills(data.skills);
  renderEducation(data.education);
  renderExperience(data.experience);
  renderProjects(data.projects);
  renderCertificates(data.certificates);
  renderContact(data);
  initPageBehavior();
  AOS.init({ duration: 700, once: true, offset: 60 });
});

// ============================================================
// LOAD DATA
// ============================================================
function loadPortfolioData() {
  const defaults = {
    personal: {},
    social: {},
    skills: [],
    education: [],
    experience: [],
    projects: [],
    certificates: [],
    theme: {
      primary: '#6366f1',
      secondary: '#8b5cf6',
      bg: '#0f0f1a',
      font: 'Inter',
      fontSize: '16px',
      mode: 'dark'
    }
  };

  try {
    const saved = localStorage.getItem('pf_portfolio');
    if (saved) {
      return Object.assign(defaults, JSON.parse(saved));
    }
  } catch (e) {}

  return defaults;
}

// ============================================================
// THEME
// ============================================================
function applyTheme(theme) {
  if (!theme) return;

  const isLight = theme.mode === 'light';

  // Update CSS variables
  const root = document.documentElement;
  root.style.setProperty('--primary', theme.primary || '#6366f1');
  root.style.setProperty('--secondary', theme.secondary || '#8b5cf6');

  if (isLight) {
    root.style.setProperty('--bg', '#f8fafc');
    root.style.setProperty('--bg2', '#f1f5f9');
    root.style.setProperty('--bg3', '#e2e8f0');
    root.style.setProperty('--text', '#1e293b');
    root.style.setProperty('--text-muted', '#64748b');
    root.style.setProperty('--border', 'rgba(0,0,0,0.08)');
    root.style.setProperty('--card-bg', 'rgba(0,0,0,0.03)');
    document.body.classList.add('light-mode');
  } else {
    root.style.setProperty('--bg', theme.bg || '#0f0f1a');
    root.style.setProperty('--text', '#e2e8f0');
    root.style.setProperty('--text-muted', '#94a3b8');
    document.body.classList.remove('light-mode');
  }

  // Font
  if (theme.font && theme.font !== 'Inter') {
    const link = document.getElementById('googleFontLink');
    if (link) {
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(theme.font)}:wght@300;400;500;600;700;800;900&display=swap`;
    }
    document.body.style.fontFamily = `'${theme.font}', sans-serif`;
    root.style.setProperty('--font', `'${theme.font}', sans-serif`);
  }

  if (theme.fontSize) {
    document.body.style.fontSize = theme.fontSize;
  }
}

// ============================================================
// HERO
// ============================================================
function renderHero(data) {
  const p = data.personal || {};
  const s = data.social || {};

  // Page title
  if (p.fullName) {
    document.getElementById('previewPageTitle').textContent = p.fullName + ' – Portfolio';
    document.getElementById('pfNavName').textContent = p.fullName.split(' ')[0];
  }

  // Name & role
  $('#pfName').text(p.fullName || 'Your Name');
  $('#pfRole').text(p.designation || 'Your Designation');
  $('#pfAbout').text(p.about || 'Add your About Me description in the builder.');

  // Avatar
  const $avatar = $('#pfAvatar');
  if (p.photoData) {
    $avatar.html(`<img src="${p.photoData}" class="pf-hero-avatar" alt="${escHtml(p.fullName || '')}"/>`);
  } else {
    $avatar.html(`<div class="pf-hero-avatar-placeholder"><i class="fas fa-user"></i></div>`);
  }

  // Contacts
  let contactHtml = '';
  if (p.email) contactHtml += `<div class="pf-contact-chip"><i class="fas fa-envelope"></i>${escHtml(p.email)}</div>`;
  if (p.phone) contactHtml += `<div class="pf-contact-chip"><i class="fas fa-phone"></i>${escHtml(p.phone)}</div>`;
  if (p.address) contactHtml += `<div class="pf-contact-chip"><i class="fas fa-map-marker-alt"></i>${escHtml(p.address)}</div>`;
  if (p.website) contactHtml += `<div class="pf-contact-chip"><i class="fas fa-globe"></i><a href="${escHtml(p.website)}" target="_blank" style="color:inherit">${escHtml(p.website)}</a></div>`;
  $('#pfContacts').html(contactHtml);

  // Socials
  const socialMap = [
    { key: 'linkedin', icon: 'fab fa-linkedin' },
    { key: 'github', icon: 'fab fa-github' },
    { key: 'twitter', icon: 'fab fa-twitter' },
    { key: 'instagram', icon: 'fab fa-instagram' },
    { key: 'facebook', icon: 'fab fa-facebook' },
    { key: 'youtube', icon: 'fab fa-youtube' }
  ];
  let socialHtml = '';
  socialMap.forEach(sm => {
    if (s[sm.key]) {
      socialHtml += `<a href="${escHtml(s[sm.key])}" target="_blank" class="pf-social-link"><i class="${sm.icon}"></i></a>`;
    }
  });
  $('#pfSocials').html(socialHtml);
  $('#pfSocialFull').html(socialHtml);

  // Stats
  const stats = [];
  if (data.skills && data.skills.length) stats.push({ num: data.skills.length + '+', label: 'Skills' });
  if (data.projects && data.projects.length) stats.push({ num: data.projects.length + '+', label: 'Projects' });
  if (data.experience && data.experience.length) stats.push({ num: data.experience.length + '+', label: 'Experiences' });
  if (data.certificates && data.certificates.length) stats.push({ num: data.certificates.length + '+', label: 'Certificates' });

  const statsHtml = stats.map(st => `
    <div class="pf-stat">
      <span class="pf-stat-num">${st.num}</span>
      <span class="pf-stat-label">${st.label}</span>
    </div>`).join('');
  $('#pfStats').html(statsHtml);

  // Footer name
  $('#pfFooterName').text(p.fullName || '');
}

// ============================================================
// SKILLS
// ============================================================
function renderSkills(skills) {
  if (!skills || !skills.length) {
    $('#pfSkillsContent').html(`<div class="empty-section"><i class="fas fa-code d-block"></i><p>No skills added yet.</p></div>`);
    return;
  }

  const half = Math.ceil(skills.length / 2);
  const left = skills.slice(0, half);
  const right = skills.slice(half);

  const buildSkillBar = (sk) => `
    <div class="skill-item" data-aos="fade-up">
      <div class="skill-header">
        <span class="skill-name">${escHtml(sk.name)}</span>
        <span class="skill-pct">${sk.level}%</span>
      </div>
      <div class="skill-bar-bg">
        <div class="skill-bar-fill" data-width="${sk.level}%"></div>
      </div>
    </div>`;

  const html = `
    <div class="row">
      <div class="col-lg-6">${left.map(buildSkillBar).join('')}</div>
      <div class="col-lg-6">${right.map(buildSkillBar).join('')}</div>
    </div>`;

  $('#pfSkillsContent').html(html);

  // Animate skill bars with IntersectionObserver
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
          setTimeout(() => { bar.style.width = bar.getAttribute('data-width'); }, 200);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  const skillSection = document.getElementById('skills');
  if (skillSection) observer.observe(skillSection);
}

// ============================================================
// EDUCATION
// ============================================================
function renderEducation(education) {
  if (!education || !education.length) {
    $('#pfEduContent').html(`<div class="empty-section"><i class="fas fa-graduation-cap d-block"></i><p>No education added yet.</p></div>`);
    return;
  }

  const html = education.map((item, i) => {
    const period = [item.start, item.end].filter(Boolean).join(' – ');
    return `
      <div class="timeline-item" data-aos="fade-up" data-aos-delay="${i * 100}">
        <div class="timeline-dot"></div>
        <div class="timeline-card">
          <div class="timeline-title">${escHtml(item.degree)}</div>
          <div class="timeline-sub">${escHtml(item.institute)}</div>
          ${period ? `<span class="timeline-date"><i class="fas fa-calendar me-1"></i>${escHtml(period)}</span>` : ''}
          ${item.grade ? `<span class="timeline-date"><i class="fas fa-star me-1"></i>${escHtml(item.grade)}</span>` : ''}
          ${item.desc ? `<div class="timeline-desc mt-2">${escHtml(item.desc)}</div>` : ''}
        </div>
      </div>`;
  }).join('');

  $('#pfEduContent').html(html);
}

// ============================================================
// EXPERIENCE
// ============================================================
function renderExperience(experience) {
  if (!experience || !experience.length) {
    $('#pfExpContent').html(`<div class="empty-section"><i class="fas fa-briefcase d-block"></i><p>No experience added yet.</p></div>`);
    return;
  }

  const html = experience.map((item, i) => `
    <div class="timeline-item" data-aos="fade-up" data-aos-delay="${i * 100}">
      <div class="timeline-dot"></div>
      <div class="timeline-card">
        <div class="timeline-title">${escHtml(item.role)}</div>
        <div class="timeline-sub">${escHtml(item.company)}</div>
        ${item.duration ? `<span class="timeline-date"><i class="fas fa-clock me-1"></i>${escHtml(item.duration)}</span>` : ''}
        ${item.location ? `<span class="timeline-date"><i class="fas fa-map-marker-alt me-1"></i>${escHtml(item.location)}</span>` : ''}
        ${item.desc ? `<div class="timeline-desc mt-2">${escHtml(item.desc)}</div>` : ''}
      </div>
    </div>`).join('');

  $('#pfExpContent').html(html);
}

// ============================================================
// PROJECTS
// ============================================================
function renderProjects(projects) {
  if (!projects || !projects.length) {
    $('#pfProjContent').html(`<div class="col-12 empty-section"><i class="fas fa-project-diagram d-block"></i><p>No projects added yet.</p></div>`);
    return;
  }

  const html = projects.map((proj, i) => {
    const techBadges = proj.tech
      ? proj.tech.split(',').map(t => `<span class="tech-badge">${escHtml(t.trim())}</span>`).join('')
      : '';
    const imgHtml = proj.imageData
      ? `<div class="project-img"><img src="${proj.imageData}" alt="${escHtml(proj.title)}"/></div>`
      : `<div class="project-img"><i class="fas fa-project-diagram"></i></div>`;

    return `
      <div class="col-md-6 col-lg-4" data-aos="fade-up" data-aos-delay="${i * 100}">
        <div class="project-card">
          ${imgHtml}
          <div class="project-body">
            <div class="project-title">${escHtml(proj.title)}</div>
            ${proj.desc ? `<div class="project-desc">${escHtml(proj.desc)}</div>` : ''}
            ${techBadges ? `<div class="project-tech">${techBadges}</div>` : ''}
            <div class="project-links">
              ${proj.live ? `<a href="${escHtml(proj.live)}" target="_blank" class="project-link project-link-primary"><i class="fas fa-external-link-alt"></i> Live</a>` : ''}
              ${proj.github ? `<a href="${escHtml(proj.github)}" target="_blank" class="project-link project-link-outline"><i class="fab fa-github"></i> Code</a>` : ''}
            </div>
          </div>
        </div>
      </div>`;
  }).join('');

  $('#pfProjContent').html(html);
}

// ============================================================
// CERTIFICATES
// ============================================================
function renderCertificates(certificates) {
  if (!certificates || !certificates.length) {
    $('#pfCertContent').html(`<div class="col-12 empty-section"><i class="fas fa-certificate d-block"></i><p>No certificates added yet.</p></div>`);
    return;
  }

  const html = certificates.map((cert, i) => {
    const dateStr = cert.date
      ? new Date(cert.date + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
      : '';
    return `
      <div class="col-md-6" data-aos="fade-up" data-aos-delay="${i * 80}">
        <div class="cert-card">
          <div class="cert-icon"><i class="fas fa-certificate"></i></div>
          <div>
            <div class="cert-name">${escHtml(cert.name)}</div>
            ${cert.org ? `<div class="cert-org">${escHtml(cert.org)}</div>` : ''}
            ${dateStr ? `<div class="cert-date">${dateStr}</div>` : ''}
            ${cert.id ? `<div class="cert-date">ID: ${escHtml(cert.id)}</div>` : ''}
            ${cert.url ? `<a href="${escHtml(cert.url)}" target="_blank" style="font-size:.8rem;color:var(--primary);display:inline-block;margin-top:.4rem;">View Certificate →</a>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');

  $('#pfCertContent').html(html);
}

// ============================================================
// CONTACT
// ============================================================
function renderContact(data) {
  const p = data.personal || {};
  let html = '';

  if (p.email) html += `
    <div class="col-md-4" data-aos="fade-up" data-aos-delay="100">
      <div class="pf-contact-card">
        <i class="fas fa-envelope"></i>
        <h6>Email</h6>
        <p><a href="mailto:${escHtml(p.email)}" style="color:var(--primary)">${escHtml(p.email)}</a></p>
      </div>
    </div>`;

  if (p.phone) html += `
    <div class="col-md-4" data-aos="fade-up" data-aos-delay="200">
      <div class="pf-contact-card">
        <i class="fas fa-phone"></i>
        <h6>Phone</h6>
        <p>${escHtml(p.phone)}</p>
      </div>
    </div>`;

  if (p.address) html += `
    <div class="col-md-4" data-aos="fade-up" data-aos-delay="300">
      <div class="pf-contact-card">
        <i class="fas fa-map-marker-alt"></i>
        <h6>Location</h6>
        <p>${escHtml(p.address)}</p>
      </div>
    </div>`;

  if (!html) {
    html = `<div class="col-12 empty-section"><i class="fas fa-address-card d-block"></i><p>Add contact info in the builder.</p></div>`;
  }

  $('#pfContactContent').html(html);
}

// ============================================================
// PAGE BEHAVIOR
// ============================================================
function initPageBehavior() {
  // Back to top
  $(window).on('scroll', function () {
    if ($(this).scrollTop() > 300) {
      $('#backToTop').addClass('show');
    } else {
      $('#backToTop').removeClass('show');
    }
  });

  // Smooth scroll nav
  $(document).on('click', 'a[href^="#"]', function (e) {
    const target = $(this.getAttribute('href'));
    if (target.length) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: target.offset().top - 75 }, 600);
    }
  });

  // Active nav on scroll
  $(window).on('scroll', function () {
    const scrollPos = $(this).scrollTop() + 100;
    $('section[id]').each(function () {
      const sectionTop = $(this).offset().top;
      const sectionBottom = sectionTop + $(this).outerHeight();
      const sectionId = $(this).attr('id');
      if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
        $('.pf-nav-links a').removeClass('active-nav');
        $(`.pf-nav-links a[href="#${sectionId}"]`).addClass('active-nav');
      }
    });
  });
}

// ============================================================
// UTILITY
// ============================================================
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
