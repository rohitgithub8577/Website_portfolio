/* ============================================
   PortfolioForge - Templates JS
   templates.js
   ============================================ */

$(document).ready(function () {

  // Render all templates
  renderAllTemplates('all');

  // Filter buttons
  $(document).on('click', '.filter-btn', function () {
    $('.filter-btn').removeClass('active');
    $(this).addClass('active');
    const filter = $(this).data('filter');
    renderAllTemplates(filter);
  });

  // Preview modal
  $(document).on('click', '.btn-template-preview', function (e) {
    e.stopPropagation();
    const slug = $(this).data('slug');
    $('#previewModalTitle').text($(this).data('name') + ' – Preview');
    // For demo: point to preview.html
    $('#previewFrame').attr('src', 'preview.html?template=' + slug);
    $('#useTemplateBtn').data('slug', slug);
    new bootstrap.Modal('#previewModal').show();
  });

  // Use template from modal
  $('#useTemplateBtn').on('click', function () {
    const slug = $(this).data('slug');
    selectTemplate(slug);
  });

  // Use template button on card
  $(document).on('click', '.btn-template-use', function () {
    const slug = $(this).data('slug');
    selectTemplate(slug);
  });

  // Close preview frame when modal closes
  $('#previewModal').on('hidden.bs.modal', function () {
    $('#previewFrame').attr('src', '');
  });

});

// ===== RENDER ALL TEMPLATES =====
function renderAllTemplates(filter) {
  const templates = getTemplatesData();
  const filtered = filter === 'all' ? templates : templates.filter(t => t.filter === filter);

  let html = '';
  if (filtered.length === 0) {
    html = `<div class="col-12 text-center py-5">
      <div style="font-size:4rem; opacity:0.3">🔍</div>
      <p class="text-muted mt-3">No templates found for this category.</p>
    </div>`;
  } else {
    filtered.forEach((t, i) => {
      html += buildTemplateCard(t, i);
    });
  }

  $('#templatesGrid').html(html);
  AOS.refresh();
}

// ===== BUILD TEMPLATE CARD =====
function buildTemplateCard(t, delay) {
  const tagsHtml = t.tags.map(tag => `<span class="template-badge">${tag}</span>`).join('');
  return `
    <div class="col-md-6 col-lg-4 col-xl-3" data-aos="fade-up" data-aos-delay="${delay * 60}">
      <div class="template-full-card">
        <div class="template-preview-area" style="background: ${t.bgGradient}">
          <div style="font-size:4.5rem; z-index:1; position:relative;">${t.emoji}</div>
          <div class="template-preview-overlay">
            <button class="btn btn-sm btn-template-preview" data-slug="${t.slug}" data-name="${t.name}">
              <i class="fas fa-eye me-1"></i> Preview
            </button>
          </div>
        </div>
        <div class="template-full-body">
          <div class="d-flex align-items-center justify-content-between mb-1">
            <div class="template-full-name">${t.name}</div>
            <span class="template-card-tag" style="margin:0">${t.category}</span>
          </div>
          <p class="template-full-desc">${t.desc}</p>
          <div class="template-badges">${tagsHtml}</div>
          <div class="template-full-actions">
            <a class="btn-template-use" data-slug="${t.slug}" href="#" onclick="event.preventDefault(); selectTemplate('${t.slug}')">
              <i class="fas fa-rocket"></i> Use Template
            </a>
            <button class="btn-template-preview" data-slug="${t.slug}" data-name="${t.name}">
              <i class="fas fa-eye"></i>
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

// ===== SELECT TEMPLATE & GO TO BUILDER =====
function selectTemplate(slug) {
  // Save selected template to localStorage
  const templates = getTemplatesData();
  const selected = templates.find(t => t.slug === slug);
  if (selected) {
    localStorage.setItem('pf_template', JSON.stringify(selected));
    showToast('Template selected! Redirecting to builder...', 'success');
    setTimeout(() => {
      window.location.href = 'builder.html';
    }, 800);
  }
}
