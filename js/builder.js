/* ============================================
   PortfolioForge - Builder JS
   builder.js
   ============================================ */

// ===== STATE =====
let portfolioData = {
  template: null,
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

let autosaveTimer = null;
let editingSkillIndex = -1;
let editingEduIndex = -1;
let editingExpIndex = -1;
let editingProjIndex = -1;
let editingCertIndex = -1;

// ===== INIT =====
$(document).ready(function () {
  loadFromStorage();
  initSidebar();
  initPersonalSection();
  initSocialSection();
  initSkillsSection();
  initEducationSection();
  initExperienceSection();
  initProjectsSection();
  initCertificatesSection();
  initThemeSection();
  initDownload();
  renderAllLists();
  updateAutosaveIndicator('saved');
});

// ============================================================
// STORAGE
// ============================================================
function saveToStorage() {
  collectFormData();
  localStorage.setItem('pf_portfolio', JSON.stringify(portfolioData));
  updateAutosaveIndicator('saved');
}

function loadFromStorage() {
  // Load template info
  const savedTemplate = localStorage.getItem('pf_template');
  if (savedTemplate) {
    try {
      portfolioData.template = JSON.parse(savedTemplate);
      $('#sidebarTemplateName').text(portfolioData.template.name);
    } catch (e) {}
  }

  // Load portfolio data
  const saved = localStorage.getItem('pf_portfolio');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      portfolioData = { ...portfolioData, ...parsed };
    } catch (e) {}
  }

  // Populate form fields from loaded data
  populateFormFields();
}

function populateFormFields() {
  const p = portfolioData.personal;
  const s = portfolioData.social;
  const th = portfolioData.theme;

  // Personal
  if (p.fullName)     $('#pFullName').val(p.fullName);
  if (p.designation)  $('#pDesignation').val(p.designation);
  if (p.about)        $('#pAbout').val(p.about);
  if (p.email)        $('#pEmail').val(p.email);
  if (p.phone)        $('#pPhone').val(p.phone);
  if (p.address)      $('#pAddress').val(p.address);
  if (p.website)      $('#pWebsite').val(p.website);
  if (p.photoData) {
    $('#photoPreview').html(`<img src="${p.photoData}" alt="Profile"/>`);
  }

  // Social
  if (s.linkedin)   $('#sLinkedin').val(s.linkedin);
  if (s.github)     $('#sGithub').val(s.github);
  if (s.twitter)    $('#sTwitter').val(s.twitter);
  if (s.instagram)  $('#sInstagram').val(s.instagram);
  if (s.facebook)   $('#sFacebook').val(s.facebook);
  if (s.youtube)    $('#sYoutube').val(s.youtube);

  // Theme
  if (th.primary)   { $('#themePrimary').val(th.primary);   $('#primaryHex').text(th.primary); }
  if (th.secondary) { $('#themeSecondary').val(th.secondary); $('#secondaryHex').text(th.secondary); }
  if (th.bg)        { $('#themeBg').val(th.bg);             $('#bgHex').text(th.bg); }
  if (th.font)      $('#themeFont').val(th.font);
  if (th.fontSize)  $('#themeFontSize').val(th.fontSize);
  if (th.mode)      setMode(th.mode, false);
}

function collectFormData() {
  // Personal
  portfolioData.personal = {
    fullName:    $('#pFullName').val().trim(),
    designation: $('#pDesignation').val().trim(),
    about:       $('#pAbout').val().trim(),
    email:       $('#pEmail').val().trim(),
    phone:       $('#pPhone').val().trim(),
    address:     $('#pAddress').val().trim(),
    website:     $('#pWebsite').val().trim(),
    photoData:   portfolioData.personal.photoData || null
  };

  // Social
  portfolioData.social = {
    linkedin:  $('#sLinkedin').val().trim(),
    github:    $('#sGithub').val().trim(),
    twitter:   $('#sTwitter').val().trim(),
    instagram: $('#sInstagram').val().trim(),
    facebook:  $('#sFacebook').val().trim(),
    youtube:   $('#sYoutube').val().trim()
  };

  // Theme
  portfolioData.theme = {
    primary:   $('#themePrimary').val(),
    secondary: $('#themeSecondary').val(),
    bg:        $('#themeBg').val(),
    font:      $('#themeFont').val(),
    fontSize:  $('#themeFontSize').val(),
    mode:      portfolioData.theme.mode
  };
}

function triggerAutosave() {
  updateAutosaveIndicator('saving');
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => saveToStorage(), 1200);
}

function updateAutosaveIndicator(state) {
  const $el = $('#autosaveIndicator');
  if (state === 'saving') {
    $el.removeClass('saved').html('<i class="fas fa-circle-notch fa-spin me-1"></i> Saving...');
  } else {
    $el.addClass('saved').html('<i class="fas fa-check-circle me-1"></i> Saved');
  }
}

// ============================================================
// SIDEBAR NAVIGATION
// ============================================================
function initSidebar() {
  $(document).on('click', '.sidebar-link', function (e) {
    e.preventDefault();
    const section = $(this).data('section');
    switchSection(section);
  });
}

function switchSection(section) {
  $('.sidebar-link').removeClass('active');
  $(`.sidebar-link[data-section="${section}"]`).addClass('active');
  $('.builder-section').removeClass('active');
  $(`#section-${section}`).addClass('active');
  // Scroll builder main to top
  $('.builder-main').scrollTop(0);
}

function nextSection(section) {
  triggerAutosave();
  switchSection(section);
}
window.nextSection = nextSection;

// ============================================================
// PERSONAL SECTION
// ============================================================
function initPersonalSection() {
  // Photo upload
  $('#pPhoto').on('change', function () {
    const file = this.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Photo size exceeds 2MB. Please choose a smaller image.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      portfolioData.personal.photoData = e.target.result;
      $('#photoPreview').html(`<img src="${e.target.result}" alt="Profile"/>`);
      triggerAutosave();
      refreshPreview();
    };
    reader.readAsDataURL(file);
  });

  // Live input tracking
  $('#section-personal input, #section-personal textarea').on('input', function () {
    triggerAutosave();
    refreshPreview();
  });
}

// ============================================================
// SOCIAL SECTION
// ============================================================
function initSocialSection() {
  $('#section-social input').on('input', function () {
    triggerAutosave();
    refreshPreview();
  });
}

// ============================================================
// SKILLS SECTION
// ============================================================
function initSkillsSection() {
  // Range slider live value
  $('#skillLevel').on('input', function () {
    $('#skillLevelVal').text($(this).val());
  });

  // Add skill
  $('#addSkillBtn').on('click', function () {
    const name = $('#skillName').val().trim();
    const level = parseInt($('#skillLevel').val());
    const category = $('#skillCategory').val();

    if (!name) { showToast('Please enter a skill name.', 'error'); return; }

    if (editingSkillIndex >= 0) {
      portfolioData.skills[editingSkillIndex] = { name, level, category };
      editingSkillIndex = -1;
      $('#addSkillBtn').html('<i class="fas fa-plus me-1"></i>Add');
    } else {
      portfolioData.skills.push({ name, level, category });
    }

    // Clear form
    $('#skillName').val('');
    $('#skillLevel').val(80);
    $('#skillLevelVal').text('80');
    $('#skillCategory').val('frontend');

    renderSkills();
    triggerAutosave();
    refreshPreview();
    showToast('Skill added!', 'success');
  });

  // Allow Enter key
  $('#skillName').on('keydown', function (e) {
    if (e.key === 'Enter') $('#addSkillBtn').click();
  });
}

function renderSkills() {
  const skills = portfolioData.skills;
  if (!skills.length) {
    $('#skillsList').html(`<div class="builder-empty"><i class="fas fa-code"></i><p>No skills added yet. Add your first skill above.</p></div>`);
    return;
  }

  let html = '';
  skills.forEach((skill, i) => {
    html += `
      <div class="skill-item-row" data-index="${i}">
        <div class="skill-row-name">${escHtml(skill.name)}</div>
        <span class="skill-row-cat">${escHtml(skill.category)}</span>
        <div class="skill-row-bar-wrap">
          <div class="skill-row-bar-bg">
            <div class="skill-row-bar-fill" style="width:${skill.level}%"></div>
          </div>
        </div>
        <span class="skill-row-pct">${skill.level}%</span>
        <div class="skill-row-actions">
          <button class="btn-icon edit" onclick="editSkill(${i})" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="btn-icon delete" onclick="deleteSkill(${i})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>`;
  });
  $('#skillsList').html(html);
}

window.editSkill = function (i) {
  const sk = portfolioData.skills[i];
  $('#skillName').val(sk.name);
  $('#skillLevel').val(sk.level);
  $('#skillLevelVal').text(sk.level);
  $('#skillCategory').val(sk.category);
  editingSkillIndex = i;
  $('#addSkillBtn').html('<i class="fas fa-save me-1"></i>Update');
  $('#skillName').focus();
};

window.deleteSkill = function (i) {
  portfolioData.skills.splice(i, 1);
  renderSkills();
  triggerAutosave();
  refreshPreview();
  showToast('Skill removed.', 'info');
};

// ============================================================
// EDUCATION SECTION
// ============================================================
function initEducationSection() {
  $('#addEduBtn').on('click', function () {
    const degree    = $('#eduDegree').val().trim();
    const institute = $('#eduInstitute').val().trim();
    const start     = $('#eduStart').val().trim();
    const end       = $('#eduEnd').val().trim();
    const grade     = $('#eduGrade').val().trim();
    const desc      = $('#eduDesc').val().trim();

    if (!degree || !institute) {
      showToast('Degree and Institute are required.', 'error'); return;
    }

    const entry = { degree, institute, start, end, grade, desc };

    if (editingEduIndex >= 0) {
      portfolioData.education[editingEduIndex] = entry;
      editingEduIndex = -1;
      $(this).html('<i class="fas fa-plus me-2"></i>Add Education');
    } else {
      portfolioData.education.push(entry);
    }

    clearEduForm();
    renderEducation();
    triggerAutosave();
    refreshPreview();
    showToast('Education added!', 'success');
  });
}

function clearEduForm() {
  $('#eduDegree, #eduInstitute, #eduStart, #eduEnd, #eduGrade, #eduDesc').val('');
}

function renderEducation() {
  const items = portfolioData.education;
  if (!items.length) {
    $('#eduList').html(`<div class="builder-empty"><i class="fas fa-graduation-cap"></i><p>No education added yet.</p></div>`);
    return;
  }
  let html = '';
  items.forEach((item, i) => {
    const period = [item.start, item.end].filter(Boolean).join(' – ');
    html += `
      <div class="item-card">
        <div class="item-card-icon"><i class="fas fa-graduation-cap"></i></div>
        <div class="item-card-body">
          <div class="item-card-title">${escHtml(item.degree)}</div>
          <div class="item-card-sub">${escHtml(item.institute)}</div>
          ${period ? `<div class="item-card-meta"><i class="fas fa-calendar"></i>${escHtml(period)}</div>` : ''}
          ${item.grade ? `<div class="item-card-meta"><i class="fas fa-star"></i>${escHtml(item.grade)}</div>` : ''}
          ${item.desc ? `<div class="item-card-desc">${escHtml(item.desc)}</div>` : ''}
        </div>
        <div class="item-card-actions">
          <button class="btn-icon edit" onclick="editEdu(${i})" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="btn-icon delete" onclick="deleteEdu(${i})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>`;
  });
  $('#eduList').html(html);
}

window.editEdu = function (i) {
  const item = portfolioData.education[i];
  $('#eduDegree').val(item.degree);
  $('#eduInstitute').val(item.institute);
  $('#eduStart').val(item.start);
  $('#eduEnd').val(item.end);
  $('#eduGrade').val(item.grade);
  $('#eduDesc').val(item.desc);
  editingEduIndex = i;
  $('#addEduBtn').html('<i class="fas fa-save me-2"></i>Update Education');
  switchSection('education');
  $('#addEduBtn')[0].scrollIntoView({ behavior: 'smooth' });
};

window.deleteEdu = function (i) {
  portfolioData.education.splice(i, 1);
  renderEducation();
  triggerAutosave();
  refreshPreview();
  showToast('Education removed.', 'info');
};

// ============================================================
// EXPERIENCE SECTION
// ============================================================
function initExperienceSection() {
  $('#addExpBtn').on('click', function () {
    const company  = $('#expCompany').val().trim();
    const role     = $('#expRole').val().trim();
    const duration = $('#expDuration').val().trim();
    const location = $('#expLocation').val().trim();
    const desc     = $('#expDesc').val().trim();

    if (!company || !role) {
      showToast('Company name and designation are required.', 'error'); return;
    }

    const entry = { company, role, duration, location, desc };

    if (editingExpIndex >= 0) {
      portfolioData.experience[editingExpIndex] = entry;
      editingExpIndex = -1;
      $(this).html('<i class="fas fa-plus me-2"></i>Add Experience');
    } else {
      portfolioData.experience.push(entry);
    }

    clearExpForm();
    renderExperience();
    triggerAutosave();
    refreshPreview();
    showToast('Experience added!', 'success');
  });
}

function clearExpForm() {
  $('#expCompany, #expRole, #expDuration, #expLocation, #expDesc').val('');
}

function renderExperience() {
  const items = portfolioData.experience;
  if (!items.length) {
    $('#expList').html(`<div class="builder-empty"><i class="fas fa-briefcase"></i><p>No experience added yet.</p></div>`);
    return;
  }
  let html = '';
  items.forEach((item, i) => {
    html += `
      <div class="item-card">
        <div class="item-card-icon"><i class="fas fa-briefcase"></i></div>
        <div class="item-card-body">
          <div class="item-card-title">${escHtml(item.role)}</div>
          <div class="item-card-sub">${escHtml(item.company)}</div>
          ${item.duration ? `<div class="item-card-meta"><i class="fas fa-clock"></i>${escHtml(item.duration)}</div>` : ''}
          ${item.location ? `<div class="item-card-meta"><i class="fas fa-map-marker-alt"></i>${escHtml(item.location)}</div>` : ''}
          ${item.desc ? `<div class="item-card-desc">${escHtml(item.desc)}</div>` : ''}
        </div>
        <div class="item-card-actions">
          <button class="btn-icon edit" onclick="editExp(${i})" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="btn-icon delete" onclick="deleteExp(${i})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>`;
  });
  $('#expList').html(html);
}

window.editExp = function (i) {
  const item = portfolioData.experience[i];
  $('#expCompany').val(item.company);
  $('#expRole').val(item.role);
  $('#expDuration').val(item.duration);
  $('#expLocation').val(item.location);
  $('#expDesc').val(item.desc);
  editingExpIndex = i;
  $('#addExpBtn').html('<i class="fas fa-save me-2"></i>Update Experience');
  switchSection('experience');
};

window.deleteExp = function (i) {
  portfolioData.experience.splice(i, 1);
  renderExperience();
  triggerAutosave();
  refreshPreview();
  showToast('Experience removed.', 'info');
};

// ============================================================
// PROJECTS SECTION
// ============================================================
function initProjectsSection() {
  $('#addProjBtn').on('click', function () {
    const title   = $('#projTitle').val().trim();
    const tech    = $('#projTech').val().trim();
    const desc    = $('#projDesc').val().trim();
    const live    = $('#projLive').val().trim();
    const github  = $('#projGithub').val().trim();

    if (!title) { showToast('Project title is required.', 'error'); return; }

    const entry = { title, tech, desc, live, github, imageData: portfolioData.projects[editingProjIndex]?.imageData || null };

    // Handle image
    const imgFile = $('#projImage')[0].files[0];
    const proceed = (imageData) => {
      entry.imageData = imageData || entry.imageData;
      if (editingProjIndex >= 0) {
        portfolioData.projects[editingProjIndex] = entry;
        editingProjIndex = -1;
        $('#addProjBtn').html('<i class="fas fa-plus me-2"></i>Add Project');
      } else {
        portfolioData.projects.push(entry);
      }
      clearProjForm();
      renderProjects();
      triggerAutosave();
      refreshPreview();
      showToast('Project added!', 'success');
    };

    if (imgFile) {
      const reader = new FileReader();
      reader.onload = (e) => proceed(e.target.result);
      reader.readAsDataURL(imgFile);
    } else {
      proceed(null);
    }
  });
}

function clearProjForm() {
  $('#projTitle, #projTech, #projDesc, #projLive, #projGithub').val('');
  $('#projImage').val('');
}

function renderProjects() {
  const items = portfolioData.projects;
  if (!items.length) {
    $('#projList').html(`<div class="builder-empty"><i class="fas fa-project-diagram"></i><p>No projects added yet.</p></div>`);
    return;
  }
  let html = '';
  items.forEach((item, i) => {
    const techChips = item.tech ? item.tech.split(',').map(t => `<span class="tech-chip">${escHtml(t.trim())}</span>`).join('') : '';
    html += `
      <div class="item-card">
        ${item.imageData ? `<img src="${item.imageData}" style="width:80px;height:60px;border-radius:8px;object-fit:cover;flex-shrink:0;" alt="${escHtml(item.title)}"/>` : `<div class="item-card-icon"><i class="fas fa-project-diagram"></i></div>`}
        <div class="item-card-body">
          <div class="item-card-title">${escHtml(item.title)}</div>
          ${item.desc ? `<div class="item-card-desc">${escHtml(item.desc.substring(0, 100))}${item.desc.length > 100 ? '...' : ''}</div>` : ''}
          <div class="tech-chips">${techChips}</div>
          <div class="d-flex gap-2 mt-2">
            ${item.live ? `<a href="${escHtml(item.live)}" target="_blank" class="btn-icon" style="width:auto;padding:0.2rem 0.7rem;font-size:0.72rem;border-radius:6px;text-decoration:none;"><i class="fas fa-external-link-alt me-1"></i>Live</a>` : ''}
            ${item.github ? `<a href="${escHtml(item.github)}" target="_blank" class="btn-icon" style="width:auto;padding:0.2rem 0.7rem;font-size:0.72rem;border-radius:6px;text-decoration:none;"><i class="fab fa-github me-1"></i>GitHub</a>` : ''}
          </div>
        </div>
        <div class="item-card-actions">
          <button class="btn-icon edit" onclick="editProj(${i})" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="btn-icon delete" onclick="deleteProj(${i})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>`;
  });
  $('#projList').html(html);
}

window.editProj = function (i) {
  const item = portfolioData.projects[i];
  $('#projTitle').val(item.title);
  $('#projTech').val(item.tech);
  $('#projDesc').val(item.desc);
  $('#projLive').val(item.live);
  $('#projGithub').val(item.github);
  editingProjIndex = i;
  $('#addProjBtn').html('<i class="fas fa-save me-2"></i>Update Project');
  switchSection('projects');
};

window.deleteProj = function (i) {
  portfolioData.projects.splice(i, 1);
  renderProjects();
  triggerAutosave();
  refreshPreview();
  showToast('Project removed.', 'info');
};

// ============================================================
// CERTIFICATES SECTION
// ============================================================
function initCertificatesSection() {
  $('#addCertBtn').on('click', function () {
    const name = $('#certName').val().trim();
    const org  = $('#certOrg').val().trim();
    const date = $('#certDate').val();
    const id   = $('#certId').val().trim();
    const url  = $('#certUrl').val().trim();

    if (!name) { showToast('Certificate name is required.', 'error'); return; }

    const entry = { name, org, date, id, url };

    if (editingCertIndex >= 0) {
      portfolioData.certificates[editingCertIndex] = entry;
      editingCertIndex = -1;
      $(this).html('<i class="fas fa-plus me-2"></i>Add Certificate');
    } else {
      portfolioData.certificates.push(entry);
    }

    clearCertForm();
    renderCertificates();
    triggerAutosave();
    refreshPreview();
    showToast('Certificate added!', 'success');
  });
}

function clearCertForm() {
  $('#certName, #certOrg, #certDate, #certId, #certUrl').val('');
}

function renderCertificates() {
  const items = portfolioData.certificates;
  if (!items.length) {
    $('#certList').html(`<div class="builder-empty"><i class="fas fa-certificate"></i><p>No certificates added yet.</p></div>`);
    return;
  }
  let html = '';
  items.forEach((item, i) => {
    const dateStr = item.date ? new Date(item.date + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '';
    html += `
      <div class="item-card">
        <div class="item-card-icon"><i class="fas fa-certificate"></i></div>
        <div class="item-card-body">
          <div class="item-card-title">${escHtml(item.name)}</div>
          ${item.org ? `<div class="item-card-sub">${escHtml(item.org)}</div>` : ''}
          ${dateStr ? `<div class="item-card-meta"><i class="fas fa-calendar"></i>${dateStr}</div>` : ''}
          ${item.id ? `<div class="item-card-meta"><i class="fas fa-hashtag"></i>${escHtml(item.id)}</div>` : ''}
          ${item.url ? `<a href="${escHtml(item.url)}" target="_blank" class="item-card-meta" style="color:#6366f1;text-decoration:none;"><i class="fas fa-link"></i>View Certificate</a>` : ''}
        </div>
        <div class="item-card-actions">
          <button class="btn-icon edit" onclick="editCert(${i})" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="btn-icon delete" onclick="deleteCert(${i})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>`;
  });
  $('#certList').html(html);
}

window.editCert = function (i) {
  const item = portfolioData.certificates[i];
  $('#certName').val(item.name);
  $('#certOrg').val(item.org);
  $('#certDate').val(item.date);
  $('#certId').val(item.id);
  $('#certUrl').val(item.url);
  editingCertIndex = i;
  $('#addCertBtn').html('<i class="fas fa-save me-2"></i>Update Certificate');
  switchSection('certificates');
};

window.deleteCert = function (i) {
  portfolioData.certificates.splice(i, 1);
  renderCertificates();
  triggerAutosave();
  refreshPreview();
  showToast('Certificate removed.', 'info');
};

// ============================================================
// THEME SECTION
// ============================================================
function initThemeSection() {
  // Color presets
  $(document).on('click', '.color-preset', function () {
    $('.color-preset').removeClass('active');
    $(this).addClass('active');
    const primary = $(this).data('primary');
    const secondary = $(this).data('secondary');
    $('#themePrimary').val(primary);
    $('#themeSecondary').val(secondary);
    $('#primaryHex').text(primary);
    $('#secondaryHex').text(secondary);
    triggerAutosave();
    refreshPreview();
  });

  // Color pickers
  $('#themePrimary').on('input', function () {
    $('#primaryHex').text($(this).val());
    triggerAutosave(); refreshPreview();
  });
  $('#themeSecondary').on('input', function () {
    $('#secondaryHex').text($(this).val());
    triggerAutosave(); refreshPreview();
  });
  $('#themeBg').on('input', function () {
    $('#bgHex').text($(this).val());
    triggerAutosave(); refreshPreview();
  });
  $('#themeFont, #themeFontSize').on('change', function () {
    triggerAutosave(); refreshPreview();
  });
}

window.setMode = function (mode, save = true) {
  portfolioData.theme.mode = mode;
  if (mode === 'dark') {
    $('#darkModeBtn').addClass('active');
    $('#lightModeBtn').removeClass('active');
  } else {
    $('#lightModeBtn').addClass('active');
    $('#darkModeBtn').removeClass('active');
  }
  if (save) { triggerAutosave(); refreshPreview(); }
};

// ============================================================
// PREVIEW REFRESH
// ============================================================
function refreshPreview() {
  const $frame = $('#livePreviewFrame');
  if ($frame.length) {
    try {
      $frame[0].contentWindow.location.reload();
    } catch (e) {
      $frame.attr('src', $frame.attr('src'));
    }
  }
}

$('#refreshPreviewBtn').on('click', function () {
  refreshPreview();
  showToast('Preview refreshed!', 'info');
});

// ============================================================
// RENDER ALL LISTS (on load)
// ============================================================
function renderAllLists() {
  renderSkills();
  renderEducation();
  renderExperience();
  renderProjects();
  renderCertificates();
}

// ============================================================
// DOWNLOAD FUNCTIONALITY
// ============================================================
function initDownload() {
  // Open download modal
  $('#downloadPortfolioBtn').on('click', function () {
    saveToStorage();
    new bootstrap.Modal('#downloadModal').show();
  });

  // Download as HTML
  $('#dlHtml').on('click', function () {
    downloadAsHTML();
  });

  // Print
  $('#dlPrint').on('click', function () {
    const previewUrl = 'preview.html';
    const printWin = window.open(previewUrl, '_blank');
    printWin.onload = () => {
      setTimeout(() => printWin.print(), 1000);
    };
    bootstrap.Modal.getInstance('#downloadModal').hide();
  });

  // Export JSON
  $('#dlJson').on('click', function () {
    saveToStorage();
    const dataStr = JSON.stringify(portfolioData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON exported!', 'success');
    bootstrap.Modal.getInstance('#downloadModal').hide();
  });

  // Clear data
  $('#clearDataBtn').on('click', function () {
    new bootstrap.Modal('#clearModal').show();
  });

  $('#confirmClearBtn').on('click', function () {
    localStorage.removeItem('pf_portfolio');
    localStorage.removeItem('pf_template');
    location.reload();
  });
}

// ===== GENERATE HTML DOWNLOAD =====
function downloadAsHTML() {
  saveToStorage();
  showToast('Generating portfolio HTML...', 'info');

  const p = portfolioData.personal;
  const s = portfolioData.social;
  const skills = portfolioData.skills;
  const edu = portfolioData.education;
  const exp = portfolioData.experience;
  const projs = portfolioData.projects;
  const certs = portfolioData.certificates;
  const th = portfolioData.theme;

  const name = p.fullName || 'My Portfolio';
  const isLight = th.mode === 'light';

  // Build social links HTML
  const socialMap = [
    { key: 'linkedin', icon: 'fab fa-linkedin', label: 'LinkedIn' },
    { key: 'github', icon: 'fab fa-github', label: 'GitHub' },
    { key: 'twitter', icon: 'fab fa-twitter', label: 'Twitter' },
    { key: 'instagram', icon: 'fab fa-instagram', label: 'Instagram' },
    { key: 'facebook', icon: 'fab fa-facebook', label: 'Facebook' },
    { key: 'youtube', icon: 'fab fa-youtube', label: 'YouTube' }
  ];

  const socialHtml = socialMap
    .filter(sm => s[sm.key])
    .map(sm => `<a href="${s[sm.key]}" target="_blank" class="pf-social-link" title="${sm.label}"><i class="${sm.icon}"></i></a>`)
    .join('');

  const contactHtml = [
    p.email ? `<div class="pf-contact-chip"><i class="fas fa-envelope"></i>${p.email}</div>` : '',
    p.phone ? `<div class="pf-contact-chip"><i class="fas fa-phone"></i>${p.phone}</div>` : '',
    p.address ? `<div class="pf-contact-chip"><i class="fas fa-map-marker-alt"></i>${p.address}</div>` : '',
    p.website ? `<div class="pf-contact-chip"><i class="fas fa-globe"></i><a href="${p.website}" style="color:inherit">${p.website}</a></div>` : ''
  ].join('');

  // Skills HTML
  const skillsHtml = skills.length ? `
    <div class="row">
      <div class="col-lg-6">
        ${skills.slice(0, Math.ceil(skills.length / 2)).map(sk => `
          <div class="skill-item">
            <div class="skill-header"><span class="skill-name">${escHtml(sk.name)}</span><span class="skill-pct">${sk.level}%</span></div>
            <div class="skill-bar-bg"><div class="skill-bar-fill" data-width="${sk.level}%"></div></div>
          </div>`).join('')}
      </div>
      <div class="col-lg-6">
        ${skills.slice(Math.ceil(skills.length / 2)).map(sk => `
          <div class="skill-item">
            <div class="skill-header"><span class="skill-name">${escHtml(sk.name)}</span><span class="skill-pct">${sk.level}%</span></div>
            <div class="skill-bar-bg"><div class="skill-bar-fill" data-width="${sk.level}%"></div></div>
          </div>`).join('')}
      </div>
    </div>` : '<p class="text-muted">No skills added.</p>';

  // Education HTML
  const eduHtml = edu.length ? edu.map(item => `
    <div class="timeline-item">
      <div class="timeline-dot"></div>
      <div class="timeline-card">
        <div class="timeline-title">${escHtml(item.degree)}</div>
        <div class="timeline-sub">${escHtml(item.institute)}</div>
        ${(item.start || item.end) ? `<div class="timeline-date">${[item.start, item.end].filter(Boolean).join(' – ')}</div>` : ''}
        ${item.grade ? `<div class="timeline-date"><i class="fas fa-star me-1"></i>${escHtml(item.grade)}</div>` : ''}
        ${item.desc ? `<div class="timeline-desc">${escHtml(item.desc)}</div>` : ''}
      </div>
    </div>`).join('') : '<p class="text-muted">No education added.</p>';

  // Experience HTML
  const expHtml = exp.length ? exp.map(item => `
    <div class="timeline-item">
      <div class="timeline-dot"></div>
      <div class="timeline-card">
        <div class="timeline-title">${escHtml(item.role)}</div>
        <div class="timeline-sub">${escHtml(item.company)}</div>
        ${item.duration ? `<div class="timeline-date"><i class="fas fa-clock me-1"></i>${escHtml(item.duration)}</div>` : ''}
        ${item.location ? `<div class="timeline-date"><i class="fas fa-map-marker-alt me-1"></i>${escHtml(item.location)}</div>` : ''}
        ${item.desc ? `<div class="timeline-desc">${escHtml(item.desc)}</div>` : ''}
      </div>
    </div>`).join('') : '<p class="text-muted">No experience added.</p>';

  // Projects HTML
  const projHtml = projs.length ? projs.map(proj => {
    const techBadges = proj.tech ? proj.tech.split(',').map(t => `<span class="tech-badge">${escHtml(t.trim())}</span>`).join('') : '';
    const imgHtml = proj.imageData
      ? `<div class="project-img"><img src="${proj.imageData}" alt="${escHtml(proj.title)}"/></div>`
      : `<div class="project-img"><i class="fas fa-project-diagram"></i></div>`;
    return `
      <div class="col-md-6 col-lg-4">
        <div class="project-card">
          ${imgHtml}
          <div class="project-body">
            <div class="project-title">${escHtml(proj.title)}</div>
            ${proj.desc ? `<div class="project-desc">${escHtml(proj.desc)}</div>` : ''}
            <div class="project-tech">${techBadges}</div>
            <div class="project-links">
              ${proj.live ? `<a href="${escHtml(proj.live)}" target="_blank" class="project-link project-link-primary"><i class="fas fa-external-link-alt"></i> Live</a>` : ''}
              ${proj.github ? `<a href="${escHtml(proj.github)}" target="_blank" class="project-link project-link-outline"><i class="fab fa-github"></i> Code</a>` : ''}
            </div>
          </div>
        </div>
      </div>`;
  }).join('') : '<p class="text-muted">No projects added.</p>';

  // Certificates HTML
  const certHtml = certs.length ? certs.map(cert => {
    const dateStr = cert.date ? new Date(cert.date + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '';
    return `
      <div class="col-md-6">
        <div class="cert-card">
          <div class="cert-icon"><i class="fas fa-certificate"></i></div>
          <div>
            <div class="cert-name">${escHtml(cert.name)}</div>
            ${cert.org ? `<div class="cert-org">${escHtml(cert.org)}</div>` : ''}
            ${dateStr ? `<div class="cert-date">${dateStr}</div>` : ''}
            ${cert.url ? `<a href="${escHtml(cert.url)}" target="_blank" style="font-size:0.8rem;color:var(--primary)">View Certificate →</a>` : ''}
          </div>
        </div>
      </div>`;
  }).join('') : '<p class="text-muted">No certificates added.</p>';

  // Stats
  const statsArr = [];
  if (skills.length) statsArr.push({ num: skills.length + '+', label: 'Skills' });
  if (projs.length) statsArr.push({ num: projs.length + '+', label: 'Projects' });
  if (exp.length) statsArr.push({ num: exp.length + '+', label: 'Experience' });
  if (certs.length) statsArr.push({ num: certs.length + '+', label: 'Certificates' });

  const statsHtml = statsArr.map(st => `
    <div class="pf-stat">
      <span class="pf-stat-num">${st.num}</span>
      <span class="pf-stat-label">${st.label}</span>
    </div>`).join('');

  // Contact section
  const contactSectionHtml = [
    p.email ? `<div class="col-md-4"><div class="pf-contact-card"><i class="fas fa-envelope"></i><h6>Email</h6><p>${escHtml(p.email)}</p></div></div>` : '',
    p.phone ? `<div class="col-md-4"><div class="pf-contact-card"><i class="fas fa-phone"></i><h6>Phone</h6><p>${escHtml(p.phone)}</p></div></div>` : '',
    p.address ? `<div class="col-md-4"><div class="pf-contact-card"><i class="fas fa-map-marker-alt"></i><h6>Location</h6><p>${escHtml(p.address)}</p></div></div>` : ''
  ].join('');

  const avatarHtml = p.photoData
    ? `<img src="${p.photoData}" class="pf-hero-avatar" alt="${escHtml(p.fullName || 'Avatar')}"/>`
    : `<div class="pf-hero-avatar-placeholder"><i class="fas fa-user"></i></div>`;

  // Color vars
  const bgColor = isLight ? '#f8fafc' : th.bg;
  const bg2Color = isLight ? '#f1f5f9' : adjustColor(th.bg, 10);
  const textColor = isLight ? '#1e293b' : '#e2e8f0';
  const textMuted = isLight ? '#64748b' : '#94a3b8';
  const borderColor = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)';
  const cardBg = isLight ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.04)';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${escHtml(name)} – Portfolio</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet"/>
<link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(th.font)}:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet"/>
<link href="https://unpkg.com/aos@2.3.4/dist/aos.css" rel="stylesheet"/>
<style>
:root {
  --primary: ${th.primary};
  --secondary: ${th.secondary};
  --bg: ${bgColor};
  --bg2: ${bg2Color};
  --text: ${textColor};
  --text-muted: ${textMuted};
  --border: ${borderColor};
  --card-bg: ${cardBg};
  --font: '${th.font}', sans-serif;
  --font-size: ${th.fontSize};
}
*{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;}
body{background:var(--bg);color:var(--text);font-family:var(--font);font-size:var(--font-size);overflow-x:hidden;}
a{text-decoration:none;transition:all .3s;}
::-webkit-scrollbar{width:6px;}
::-webkit-scrollbar-track{background:var(--bg);}
::-webkit-scrollbar-thumb{background:var(--primary);border-radius:3px;}
.pf-nav{position:fixed;top:0;width:100%;z-index:1000;background:rgba(${isLight ? '248,250,252' : '10,10,15'},.9);backdrop-filter:blur(20px);border-bottom:1px solid var(--border);padding:1rem 0;}
.pf-logo{font-weight:800;font-size:1.2rem;color:var(--primary);}
.pf-nav .container{display:flex;align-items:center;justify-content:space-between;}
.pf-nav-links{display:flex;gap:2rem;list-style:none;}
.pf-nav-links a{color:var(--text-muted);font-size:.9rem;font-weight:500;}
.pf-nav-links a:hover{color:var(--primary);}
.pf-nav-cta{background:var(--primary);color:#fff!important;padding:.5rem 1.2rem;border-radius:8px;}
.pf-hero{min-height:100vh;display:flex;align-items:center;background:var(--bg);position:relative;overflow:hidden;padding-top:80px;}
.pf-hero::before{content:'';position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:radial-gradient(ellipse at 30% 30%,rgba(${hexToRgb(th.primary)},.15) 0%,transparent 60%);pointer-events:none;}
.pf-hero-avatar{width:180px;height:180px;border-radius:50%;border:4px solid var(--primary);object-fit:cover;margin-bottom:1.5rem;box-shadow:0 0 40px rgba(${hexToRgb(th.primary)},.4);}
.pf-hero-avatar-placeholder{width:180px;height:180px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));display:flex;align-items:center;justify-content:center;font-size:4rem;color:rgba(255,255,255,.8);margin-bottom:1.5rem;box-shadow:0 0 40px rgba(${hexToRgb(th.primary)},.4);}
.pf-hero-title{font-size:clamp(2.5rem,5vw,4rem);font-weight:900;line-height:1.1;margin-bottom:.5rem;}
.pf-hero-role{font-size:1.3rem;color:var(--primary);font-weight:600;margin-bottom:1rem;}
.pf-hero-about{font-size:1rem;color:var(--text-muted);max-width:600px;line-height:1.7;margin-bottom:1.5rem;}
.pf-hero-contact{display:flex;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;}
.pf-contact-chip{display:flex;align-items:center;gap:.5rem;background:var(--card-bg);border:1px solid var(--border);padding:.4rem 1rem;border-radius:50px;font-size:.85rem;color:var(--text-muted);}
.pf-contact-chip i{color:var(--primary);}
.pf-social-links{display:flex;gap:1rem;}
.pf-social-link{width:44px;height:44px;border-radius:50%;background:var(--card-bg);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:1.1rem;transition:all .3s;}
.pf-social-link:hover{background:var(--primary);color:#fff;border-color:var(--primary);transform:translateY(-3px);}
.pf-hero-cta{display:flex;gap:1rem;flex-wrap:wrap;margin-top:1.5rem;}
.btn-pf-primary{background:linear-gradient(135deg,var(--primary),var(--secondary));color:#fff;padding:.8rem 2rem;border-radius:12px;font-weight:600;border:none;cursor:pointer;transition:all .3s;display:inline-flex;align-items:center;gap:.5rem;}
.btn-pf-primary:hover{transform:translateY(-2px);box-shadow:0 8px 25px rgba(${hexToRgb(th.primary)},.4);color:#fff;}
.btn-pf-outline{background:transparent;color:var(--text);border:2px solid var(--border);padding:.8rem 2rem;border-radius:12px;font-weight:600;cursor:pointer;transition:all .3s;display:inline-flex;align-items:center;gap:.5rem;}
.btn-pf-outline:hover{border-color:var(--primary);color:var(--primary);}
.pf-stats{display:flex;gap:2rem;margin-top:2rem;flex-wrap:wrap;}
.pf-stat{text-align:center;}
.pf-stat-num{font-size:2rem;font-weight:800;color:var(--primary);display:block;}
.pf-stat-label{font-size:.8rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;}
.pf-section{padding:5rem 0;}
.pf-section-alt{background:var(--bg2);}
.pf-section-title{font-size:2.2rem;font-weight:800;margin-bottom:.5rem;}
.pf-section-title span{color:var(--primary);}
.pf-section-line{width:60px;height:4px;background:linear-gradient(135deg,var(--primary),var(--secondary));border-radius:2px;margin:.75rem 0 2.5rem;}
.skill-item{margin-bottom:1.2rem;}
.skill-header{display:flex;justify-content:space-between;margin-bottom:.4rem;}
.skill-name{font-weight:600;font-size:.95rem;}
.skill-pct{font-size:.85rem;color:var(--primary);font-weight:700;}
.skill-bar-bg{background:var(--card-bg);border-radius:50px;height:8px;overflow:hidden;}
.skill-bar-fill{height:100%;border-radius:50px;background:linear-gradient(90deg,var(--primary),var(--secondary));width:0;transition:width 1.5s cubic-bezier(.23,1,.32,1);}
.timeline{position:relative;padding-left:2rem;}
.timeline::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(180deg,var(--primary),var(--secondary));border-radius:2px;}
.timeline-item{position:relative;padding-bottom:2.5rem;}
.timeline-dot{position:absolute;left:-2.42rem;top:.3rem;width:14px;height:14px;border-radius:50%;background:var(--primary);border:3px solid var(--bg);box-shadow:0 0 10px rgba(${hexToRgb(th.primary)},.5);}
.timeline-card{background:var(--card-bg);border:1px solid var(--border);border-radius:12px;padding:1.5rem;transition:all .3s;}
.timeline-card:hover{border-color:var(--primary);transform:translateX(5px);}
.timeline-title{font-weight:700;font-size:1.05rem;margin-bottom:.25rem;}
.timeline-sub{color:var(--primary);font-weight:600;font-size:.9rem;}
.timeline-date{display:inline-block;padding:.2rem .8rem;background:rgba(${hexToRgb(th.primary)},.15);border-radius:50px;font-size:.8rem;color:var(--primary);margin:.5rem .3rem .5rem 0;}
.timeline-desc{color:var(--text-muted);font-size:.9rem;line-height:1.6;}
.project-card{background:var(--card-bg);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:all .3s;}
.project-card:hover{border-color:var(--primary);transform:translateY(-5px);box-shadow:0 20px 40px rgba(0,0,0,.3);}
.project-img{width:100%;height:200px;object-fit:cover;background:linear-gradient(135deg,var(--bg2),var(--bg));display:flex;align-items:center;justify-content:center;font-size:3rem;color:var(--primary);}
.project-img img{width:100%;height:200px;object-fit:cover;}
.project-body{padding:1.5rem;}
.project-title{font-weight:700;font-size:1.1rem;margin-bottom:.5rem;}
.project-desc{color:var(--text-muted);font-size:.9rem;line-height:1.6;margin-bottom:1rem;}
.project-tech{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:1rem;}
.tech-badge{padding:.2rem .7rem;background:rgba(${hexToRgb(th.primary)},.15);color:var(--primary);border-radius:50px;font-size:.75rem;font-weight:600;}
.project-links{display:flex;gap:.75rem;}
.project-link{padding:.4rem 1rem;border-radius:8px;font-size:.85rem;font-weight:600;display:inline-flex;align-items:center;gap:.4rem;transition:all .3s;}
.project-link-primary{background:var(--primary);color:#fff;}
.project-link-primary:hover{opacity:.9;color:#fff;}
.project-link-outline{border:1px solid var(--border);color:var(--text-muted);}
.project-link-outline:hover{border-color:var(--primary);color:var(--primary);}
.cert-card{background:var(--card-bg);border:1px solid var(--border);border-radius:12px;padding:1.5rem;transition:all .3s;display:flex;gap:1rem;align-items:flex-start;}
.cert-card:hover{border-color:var(--primary);}
.cert-icon{font-size:2rem;color:var(--primary);flex-shrink:0;}
.cert-name{font-weight:700;margin-bottom:.25rem;}
.cert-org{color:var(--primary);font-size:.9rem;font-weight:600;}
.cert-date{color:var(--text-muted);font-size:.8rem;}
.pf-contact-card{background:var(--card-bg);border:1px solid var(--border);border-radius:16px;padding:2rem;text-align:center;}
.pf-contact-card i{font-size:2rem;color:var(--primary);margin-bottom:.75rem;display:block;}
.pf-contact-card h6{font-weight:700;margin-bottom:.25rem;}
.pf-contact-card p{color:var(--text-muted);font-size:.9rem;}
.pf-footer{background:var(--bg2);border-top:1px solid var(--border);padding:2rem 0;text-align:center;color:var(--text-muted);font-size:.9rem;}
.back-to-top{position:fixed;bottom:2rem;right:2rem;width:44px;height:44px;border-radius:50%;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:999;box-shadow:0 4px 15px rgba(${hexToRgb(th.primary)},.4);transition:all .3s;opacity:0;}
.back-to-top.show{opacity:1;}
@media(max-width:768px){.pf-hero-title{font-size:2.2rem;}.pf-nav-links{display:none;}}
</style>
</head>
<body>
<nav class="pf-nav">
  <div class="container">
    <div class="pf-logo">${escHtml(name.split(' ')[0])}</div>
    <ul class="pf-nav-links">
      <li><a href="#about">About</a></li>
      <li><a href="#skills">Skills</a></li>
      <li><a href="#education">Education</a></li>
      <li><a href="#experience">Experience</a></li>
      <li><a href="#projects">Projects</a></li>
      <li><a href="#contact" class="pf-nav-cta">Hire Me</a></li>
    </ul>
  </div>
</nav>

<section class="pf-hero" id="about">
  <div class="container">
    <div class="row align-items-center">
      <div class="col-lg-7">
        ${avatarHtml}
        <h1 class="pf-hero-title">${escHtml(p.fullName || 'Your Name')}</h1>
        <div class="pf-hero-role">${escHtml(p.designation || 'Your Designation')}</div>
        <p class="pf-hero-about">${escHtml(p.about || '')}</p>
        <div class="pf-hero-contact">${contactHtml}</div>
        <div class="pf-social-links">${socialHtml}</div>
        <div class="pf-hero-cta">
          <a href="#contact" class="btn-pf-primary"><i class="fas fa-envelope"></i>Contact Me</a>
          <a href="#projects" class="btn-pf-outline"><i class="fas fa-eye"></i>View Projects</a>
        </div>
        ${statsArr.length ? `<div class="pf-stats">${statsHtml}</div>` : ''}
      </div>
    </div>
  </div>
</section>

<section class="pf-section pf-section-alt" id="skills">
  <div class="container">
    <h2 class="pf-section-title">My <span>Skills</span></h2>
    <div class="pf-section-line"></div>
    ${skillsHtml}
  </div>
</section>

<section class="pf-section" id="education">
  <div class="container">
    <h2 class="pf-section-title">My <span>Education</span></h2>
    <div class="pf-section-line"></div>
    <div class="timeline">${eduHtml}</div>
  </div>
</section>

<section class="pf-section pf-section-alt" id="experience">
  <div class="container">
    <h2 class="pf-section-title">Work <span>Experience</span></h2>
    <div class="pf-section-line"></div>
    <div class="timeline">${expHtml}</div>
  </div>
</section>

<section class="pf-section" id="projects">
  <div class="container">
    <h2 class="pf-section-title">My <span>Projects</span></h2>
    <div class="pf-section-line"></div>
    <div class="row g-4">${projHtml}</div>
  </div>
</section>

${certs.length ? `
<section class="pf-section pf-section-alt" id="certificates">
  <div class="container">
    <h2 class="pf-section-title">My <span>Certificates</span></h2>
    <div class="pf-section-line"></div>
    <div class="row g-3">${certHtml}</div>
  </div>
</section>` : ''}

<section class="pf-section" id="contact">
  <div class="container">
    <div class="text-center mb-5">
      <h2 class="pf-section-title">Get In <span>Touch</span></h2>
      <div class="pf-section-line mx-auto"></div>
    </div>
    <div class="row g-4 justify-content-center">${contactSectionHtml}</div>
    ${socialHtml ? `<div class="text-center mt-4"><div class="pf-social-links justify-content-center">${socialHtml}</div></div>` : ''}
  </div>
</section>

<div class="pf-footer">
  <p>© ${new Date().getFullYear()} ${escHtml(name)} · Built with <a href="https://portfolioforge.app" target="_blank">PortfolioForge</a></p>
</div>

<div class="back-to-top" id="backToTop" onclick="window.scrollTo({top:0,behavior:'smooth'})">
  <i class="fas fa-chevron-up"></i>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>
<script>
AOS.init({duration:700,once:true});
// Animate skill bars
window.addEventListener('load', () => {
  document.querySelectorAll('.skill-bar-fill').forEach(el => {
    const w = el.getAttribute('data-width');
    setTimeout(() => { el.style.width = w; }, 300);
  });
});
// Back to top
window.addEventListener('scroll', () => {
  const btn = document.getElementById('backToTop');
  if (btn) btn.classList.toggle('show', window.scrollY > 300);
});
// Smooth nav
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({behavior:'smooth',block:'start'}); }
  });
});
</script>
</body>
</html>`;

  // Trigger download
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const filename = (p.fullName || 'portfolio').toLowerCase().replace(/\s+/g, '-') + '-portfolio.html';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('Portfolio downloaded! 🎉', 'success');
  bootstrap.Modal.getInstance('#downloadModal').hide();
}

// ============================================================
// UTILITIES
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

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

function adjustColor(hex, amount) {
  try {
    let r = parseInt(hex.slice(1, 3), 16) + amount;
    let g = parseInt(hex.slice(3, 5), 16) + amount;
    let b = parseInt(hex.slice(5, 7), 16) + amount;
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    return hex;
  }
}

function showToast(msg, type = 'info') {
  const icons = { success: 'check-circle', error: 'times-circle', info: 'info-circle' };
  const $toast = $(`<div class="pf-toast ${type}"><i class="fas fa-${icons[type] || 'info-circle'}"></i> ${msg}</div>`);
  $('body').append($toast);
  setTimeout(() => $toast.addClass('show'), 50);
  setTimeout(() => { $toast.removeClass('show'); setTimeout(() => $toast.remove(), 400); }, 3000);
}
