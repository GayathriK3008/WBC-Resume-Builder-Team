const getHTMLTemplate = (resume, templateId = 'classic') => {
  const { basicInfo, education, experience, skills, projects, certifications, customSections } = resume;

  // Helper for empty fields fallback
  const text = (val) => val || '';

  // Render Education Section
  const educationHTML = education && education.length > 0 ? `
    <div class="section">
      <div class="section-title">Education</div>
      ${education.map(edu => `
        <div class="item">
          <div class="item-header">
            <span class="item-bold">${text(edu.degree)} in ${text(edu.fieldOfStudy)}</span>
            <span class="item-date">${text(edu.startDate)} - ${text(edu.endDate)}</span>
          </div>
          <div class="item-sub">${text(edu.school)}</div>
          ${edu.description ? `<div class="item-desc">${text(edu.description)}</div>` : ''}
        </div>
      `).join('')}
    </div>
  ` : '';

  // Render Experience Section
  const experienceHTML = experience && experience.length > 0 ? `
    <div class="section">
     <div class="section-title ${templateId === 'developer' ? 'developer-accent' : ''}">Work Experience</div>
      ${experience.map(exp => `
        <div class="item">
          <div class="item-header">
            <span class="item-bold">${text(exp.position)}</span>
            <span class="item-date">${text(exp.startDate)} - ${exp.isCurrent ? 'Present' : text(exp.endDate)}</span>
          </div>
          <div class="item-sub">${text(exp.company)} ${exp.location ? `| ${exp.location}` : ''}</div>
          ${exp.description ? `<div class="item-desc" style="white-space: pre-line;">${text(exp.description)}</div>` : ''}
        </div>
      `).join('')}
    </div>
  ` : '';

  // Render Projects Section
  const projectsHTML = projects && projects.length > 0 ? `
    <div class="section">
      <div class="section-title">Projects</div>
      ${projects.map(proj => `
        <div class="item">
          <div class="item-header">
            <span class="item-bold">${text(proj.name)} ${proj.role ? `(${proj.role})` : ''}</span>
            ${proj.link ? `<span class="item-date"><a href="${proj.link}" target="_blank">View Project</a></span>` : ''}
          </div>
          ${proj.technologies ? `<div class="item-sub">Tech: ${text(proj.technologies)}</div>` : ''}
          <div class="item-desc">${text(proj.description)}</div>
        </div>
      `).join('')}
    </div>
  ` : '';

  // Render Certifications Section
  const certificationsHTML = certifications && certifications.length > 0 ? `
    <div class="section">
      <div class="section-title">Certifications</div>
      ${certifications.map(cert => `
        <div class="item">
          <div class="item-header">
            <span class="item-bold">${text(cert.name)}</span>
            <span class="item-date">${text(cert.date)}</span>
          </div>
          <div class="item-sub">${text(cert.issuer)} ${cert.link ? `| <a href="${cert.link}" target="_blank">Verify</a>` : ''}</div>
        </div>
      `).join('')}
    </div>
  ` : '';

  // Render Custom Sections
  const customHTML = customSections && customSections.length > 0 ? customSections.map(cs => `
    <div class="section">
      <div class="section-title">${text(cs.sectionTitle)}</div>
      ${cs.items.map(item => `
        <div class="item">
          <div class="item-header">
            <span class="item-bold">${text(item.title)}</span>
            <span class="item-date">${text(item.date)}</span>
          </div>
          ${item.subtitle ? `<div class="item-sub">${text(item.subtitle)}</div>` : ''}
          ${item.description ? `<div class="item-desc">${text(item.description)}</div>` : ''}
        </div>
      `).join('')}
    </div>
  `).join('') : '';

  // Render Skills Section (Format varies slightly by template)
  const skillsList = skills && skills.length > 0 
    ? skills.map(s => `${text(s.name)}${s.level ? ` (${text(s.level)})` : ''}`).join(', ') 
    : '';

  // CSS Styles based on templateId
  let styles = '';

  if (templateId === 'modern') {
    styles = `
      body {
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #333333;
        line-height: 1.5;
        margin: 40px;
        font-size: 14px;
        background: #ffffff;
      }
      a { color: #2563eb; text-decoration: none; }
      .header {
        border-bottom: 3px solid #1e3a8a;
        padding-bottom: 20px;
        margin-bottom: 25px;
      }
      .name {
        font-size: 32px;
        font-weight: 700;
        color: #1e3a8a;
        margin: 0;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      .title-label {
        font-size: 16px;
        color: #4b5563;
        margin-top: 5px;
        font-weight: 500;
      }
      .contact-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 8px;
        margin-top: 15px;
        font-size: 13px;
        color: #4b5563;
      }
      .section {
        margin-bottom: 25px;
      }
      .section-title {
        font-size: 16px;
        font-weight: 700;
        color: #1e3a8a;
        text-transform: uppercase;
        border-bottom: 1px solid #e5e7eb;
        padding-bottom: 5px;
        margin-bottom: 12px;
        letter-spacing: 0.5px;
      }
      .item {
        margin-bottom: 15px;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
        font-weight: 600;
        color: #1f2937;
      }
      .item-bold {
        font-weight: 600;
        font-size: 14.5px;
      }
      .item-date {
        color: #6b7280;
        font-size: 13px;
        font-weight: normal;
      }
      .item-sub {
        font-style: italic;
        color: #4b5563;
        margin-top: 2px;
        font-size: 13px;
      }
      .item-desc {
        margin-top: 6px;
        color: #374151;
        font-size: 13.5px;
      }
      .skills-box {
        background: #f3f4f6;
        padding: 12px;
        border-radius: 6px;
        border-left: 4px solid #1e3a8a;
        margin-bottom: 25px;
      }
    `;
  } else if (templateId === 'minimalist') {
    styles = `
      body {
        font-family: 'Garamond', Georgia, serif;
        color: #222222;
        line-height: 1.4;
        margin: 50px;
        font-size: 14px;
      }
      a { color: #000; text-decoration: underline; }
      .header {
        text-align: center;
        margin-bottom: 30px;
      }
      .name {
        font-size: 28px;
        font-weight: normal;
        margin: 0;
        letter-spacing: 2px;
      }
      .contact-grid {
        margin-top: 10px;
        font-size: 12px;
        color: #555555;
        text-align: center;
      }
      .contact-grid span {
        margin: 0 8px;
      }
      .section {
        margin-bottom: 22px;
      }
      .section-title {
        font-size: 13px;
        font-weight: bold;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        border-bottom: 1px solid #cccccc;
        padding-bottom: 3px;
        margin-bottom: 10px;
      }
      .item {
        margin-bottom: 12px;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
      }
      .item-bold {
        font-weight: bold;
      }
      .item-date {
        color: #555555;
        font-size: 12px;
      }
      .item-sub {
        color: #555555;
        font-size: 12px;
      }
      .item-desc {
        margin-top: 4px;
        color: #333333;
        font-size: 13px;
      }
    `;
  } else if (templateId === 'creative') {
    styles = `
      body {
        font-family: 'Outfit', 'Inter', sans-serif;
        color: #2d3748;
        line-height: 1.6;
        margin: 0;
        font-size: 14px;
        background: #f7fafc;
      }
      .resume-container {
        max-width: 800px;
        margin: 0 auto;
        background: #ffffff;
        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
      }
      .header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #ffffff;
        padding: 40px;
      }
      .name {
        font-size: 36px;
        font-weight: 800;
        margin: 0;
        letter-spacing: -0.5px;
      }
      .title-label {
        font-size: 18px;
        color: #e2e8f0;
        margin-top: 5px;
        font-weight: 300;
      }
      .contact-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 10px;
        margin-top: 20px;
        font-size: 13px;
        color: #edf2f7;
      }
      a { color: #e2e8f0; text-decoration: underline; }
      .body-content {
        padding: 40px;
      }
      .section {
        margin-bottom: 30px;
      }
      .section-title {
        font-size: 18px;
        font-weight: 700;
        color: #764ba2;
        border-bottom: 2px solid #e2e8f0;
        padding-bottom: 6px;
        margin-bottom: 15px;
      }
      .item {
        margin-bottom: 18px;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
      }
      .item-bold {
        font-weight: 700;
        color: #1a202c;
      }
      .item-date {
        color: #718096;
        font-size: 12px;
        background: #edf2f7;
        padding: 2px 8px;
        border-radius: 12px;
      }
      .item-sub {
        color: #4a5568;
        font-weight: 500;
        font-size: 13px;
        margin-top: 2px;
      }
      .item-desc {
        margin-top: 8px;
        color: #4a5568;
        font-size: 13.5px;
      }
      .skills-box {
        background: #f7fafc;
        border: 1px solid #e2e8f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 30px;
      }
    `;
  } else if (templateId === 'professional') {
    // Professional Clean - Green accents, sharp corporate look
    styles = `
      body {
        font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
        color: #1e293b;
        line-height: 1.5;
        margin: 40px;
        font-size: 13.5px;
        background: #ffffff;
      }
      a { color: #059669; text-decoration: none; }
      .header {
        background: linear-gradient(135deg, #065f46 0%, #10b981 100%);
        margin: -40px -40px 30px -40px;
        padding: 35px 40px;
        color: #ffffff;
      }
      .name {
        font-size: 30px;
        font-weight: 700;
        margin: 0;
        letter-spacing: 0.5px;
      }
      .title-label {
        font-size: 15px;
        color: #a7f3d0;
        margin-top: 4px;
        font-weight: 400;
      }
      .contact-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 14px;
        font-size: 12px;
        color: #d1fae5;
      }
      .contact-grid span { margin-right: 4px; }
      .contact-grid a { color: #a7f3d0; text-decoration: underline; }
      .section {
        margin-bottom: 22px;
      }
      .section-title {
        font-size: 14px;
        font-weight: 700;
        color: #065f46;
        text-transform: uppercase;
        letter-spacing: 1px;
        border-bottom: 2px solid #10b981;
        padding-bottom: 4px;
        margin-bottom: 10px;
      }
      .item {
        margin-bottom: 14px;
        padding-left: 12px;
        border-left: 3px solid #d1fae5;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
      }
      .item-bold {
        font-weight: 700;
        color: #0f172a;
        font-size: 14px;
      }
      .item-date {
        color: #64748b;
        font-size: 12px;
        font-weight: 500;
      }
      .item-sub {
        color: #475569;
        font-size: 12.5px;
        margin-top: 2px;
      }
      .item-desc {
        margin-top: 5px;
        color: #334155;
        font-size: 13px;
      }
      .skills-box {
        background: #f0fdf4;
        padding: 12px 16px;
        border-radius: 8px;
        border: 1px solid #bbf7d0;
        color: #065f46;
        font-weight: 500;
      }
    `;
  } else if (templateId === 'executive') {
    // Executive Elite - Dark header with gold accents, premium feel
    styles = `
      body {
        font-family: 'Georgia', 'Times New Roman', serif;
        color: #1c1917;
        line-height: 1.5;
        margin: 0;
        font-size: 13.5px;
        background: #fafaf9;
      }
      .resume-container {
        max-width: 800px;
        margin: 0 auto;
        background: #ffffff;
        box-shadow: 0 8px 20px rgba(0,0,0,0.08);
      }
      .header {
        background: linear-gradient(135deg, #292524 0%, #44403c 100%);
        color: #ffffff;
        padding: 40px 45px;
        border-bottom: 4px solid #d97706;
      }
      .name {
        font-size: 34px;
        font-weight: 700;
        margin: 0;
        letter-spacing: 1.5px;
        color: #fef3c7;
      }
      .title-label {
        font-size: 16px;
        color: #fde68a;
        margin-top: 6px;
        font-weight: 400;
        font-style: italic;
      }
      .contact-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin-top: 16px;
        font-size: 12px;
        color: #d6d3d1;
      }
      .contact-grid a { color: #fde68a; text-decoration: none; }
      .body-content {
        padding: 40px 45px;
      }
      .section {
        margin-bottom: 25px;
      }
      .section-title {
        font-size: 14px;
        font-weight: 700;
        color: #d97706;
        text-transform: uppercase;
        letter-spacing: 2px;
        border-bottom: 1px solid #e7e5e4;
        padding-bottom: 6px;
        margin-bottom: 12px;
      }
      .item {
        margin-bottom: 15px;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
        border-bottom: 1px dotted #e7e5e4;
        padding-bottom: 4px;
        margin-bottom: 4px;
      }
      .item-bold {
        font-weight: 700;
        color: #292524;
        font-size: 14px;
      }
      .item-date {
        color: #78716c;
        font-size: 12px;
        font-style: italic;
      }
      .item-sub {
        color: #57534e;
        font-size: 12.5px;
        font-style: italic;
        margin-top: 2px;
      }
      .item-desc {
        margin-top: 5px;
        color: #44403c;
        font-size: 13px;
      }
      .skills-box {
        background: #fefce8;
        padding: 12px 16px;
        border-radius: 4px;
        border-left: 4px solid #d97706;
        color: #713f12;
        font-weight: 500;
      }
    `;
  } else if (templateId === 'compact') {
    // Compact Pro - Space-efficient, dense, single column
    styles = `
      body {
        font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
        color: #1e293b;
        line-height: 1.35;
        margin: 30px;
        font-size: 12px;
        background: #ffffff;
      }
      a { color: #1e40af; text-decoration: none; }
      .header {
        border-bottom: 2px solid #1e3a8a;
        padding-bottom: 12px;
        margin-bottom: 18px;
      }
      .name {
        font-size: 24px;
        font-weight: 800;
        color: #1e3a8a;
        margin: 0;
      }
      .title-label {
        font-size: 13px;
        color: #475569;
        margin-top: 2px;
        font-weight: 500;
      }
      .contact-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
        font-size: 11px;
        color: #64748b;
      }
      .contact-grid span { margin-right: 2px; }
      .section {
        margin-bottom: 16px;
      }
      .section-title {
        font-size: 12px;
        font-weight: 700;
        color: #1e3a8a;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        border-bottom: 1px solid #e2e8f0;
        padding-bottom: 3px;
        margin-bottom: 6px;
      }
      .item {
        margin-bottom: 8px;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
      }
      .item-bold {
        font-weight: 700;
        color: #0f172a;
        font-size: 12.5px;
      }
      .item-date {
        color: #64748b;
        font-size: 11px;
      }
      .item-sub {
        color: #475569;
        font-size: 11.5px;
        margin-top: 1px;
      }
      .item-desc {
        margin-top: 2px;
        color: #334155;
        font-size: 11.5px;
      }
      .skills-box {
        background: #f8fafc;
        padding: 8px 12px;
        border-radius: 4px;
        border: 1px solid #e2e8f0;
        font-size: 11.5px;
      }
    `;
  } else if (templateId === 'elegant') {
    // Elegant Modern - Two-column layout with rose accents
    styles = `
      body {
        font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif;
        color: #1e293b;
        line-height: 1.5;
        margin: 0;
        font-size: 13px;
        background: #fdf2f8;
      }
      .resume-container {
        max-width: 800px;
        margin: 0 auto;
        background: #ffffff;
        box-shadow: 0 4px 12px rgba(0,0,0,0.06);
      }
      .header {
        background: linear-gradient(135deg, #831843 0%, #db2777 100%);
        color: #ffffff;
        padding: 35px 40px;
      }
      .name {
        font-size: 32px;
        font-weight: 700;
        margin: 0;
        letter-spacing: 0.5px;
      }
      .title-label {
        font-size: 16px;
        color: #fbcfe8;
        margin-top: 4px;
        font-weight: 300;
      }
      .contact-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 14px;
        font-size: 12px;
        color: #fce7f3;
      }
      .contact-grid a { color: #fbcfe8; text-decoration: underline; }
      .body-content {
        padding: 30px 40px;
        display: flex;
        gap: 30px;
      }
      .left-column {
        flex: 1;
      }
      .right-column {
        flex: 2;
      }
      .section {
        margin-bottom: 22px;
      }
      .section-title {
        font-size: 13px;
        font-weight: 700;
        color: #be185d;
        text-transform: uppercase;
        letter-spacing: 1px;
        border-bottom: 2px solid #fbcfe8;
        padding-bottom: 4px;
        margin-bottom: 10px;
      }
      .item {
        margin-bottom: 12px;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
      }
      .item-bold {
        font-weight: 700;
        color: #0f172a;
        font-size: 13.5px;
      }
      .item-date {
        color: #64748b;
        font-size: 11px;
      }
      .item-sub {
        color: #475569;
        font-size: 12px;
        margin-top: 2px;
      }
      .item-desc {
        margin-top: 4px;
        color: #334155;
        font-size: 12.5px;
      }
      .skills-box {
        background: #fdf2f8;
        padding: 10px 14px;
        border-radius: 8px;
        border: 1px solid #fbcfe8;
        color: #831843;
        font-weight: 500;
        font-size: 12px;
      }
      .right-column .section-title {
        color: #db2777;
      }
    `;
  } else if (templateId === 'developer') {
    // Developer - Teal banner with a clean single-column layout
    styles = `
      * {
        box-sizing: border-box;
      }

      body {
        font-family: Arial, Helvetica, sans-serif;
        color: #334155;
        line-height: 1.35;
        margin: 0;
        padding: 0;
        font-size: 12px;
        background: #ffffff;
      }

      a {
        color: #0f766e;
        text-decoration: none;
      }

      .header {
        background: #0f766e;
        color: #ffffff;
        padding: 28px;
        margin: 0;
        text-align: left;
      }

      .name {
        font-size: 26px;
        font-weight: 800;
        color: #ffffff;
        margin: 0;
      }

      .title-label {
        font-size: 14px;
        color: #e2e8f0;
        margin-top: 4px;
        font-weight: 400;
      }

      .contact-grid {
        display: block;
        margin-top: 10px;
        font-size: 11px;
        line-height: 1.5;
        color: #f1f5f9;
      }

      .contact-grid span {
        margin: 0;
      }

      .contact-grid a {
        color: #f1f5f9;
      }

      .section {
        margin: 0 20px 16px;
      }

      .section:first-of-type {
        margin-top: 20px;
      }

      .section-title {
        font-size: 13px;
        font-weight: 700;
        color: #111111;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        border-bottom: 1px solid #111111;
        padding-bottom: 4px;
        margin-bottom: 10px;
      }

      .section-title.developer-accent {
        color: #0f766e;
      }

      .section-title.developer-summary {
        border-bottom-color: #0f766e;
      }

      .item {
        margin-bottom: 12px;
      }

      .item-header {
        display: flex;
        justify-content: space-between;
        gap: 10px;
      }

      .item-bold {
        font-weight: 700;
        font-size: 12px;
        color: #1e293b;
      }

      .item-date {
        color: #64748b;
        font-size: 11px;
        font-weight: 400;
      }

      .item-sub {
        font-size: 11px;
        font-style: italic;
        color: #64748b;
        margin-top: 2px;
      }

      .item-desc {
        margin-top: 4px;
        color: #475569;
        font-size: 11px;
        line-height: 1.35;
        white-space: pre-line;
      }

      .skills-box {
        background: transparent;
        padding: 0;
        border: none;
      }

      @page {
        size: A4;
        margin: 0;
      }
    `;
  } else if (templateId === 'classic') {
    // Classic
    styles = `
      body {
        font-family: 'Times New Roman', Times, serif;
        color: #111111;
        line-height: 1.35;
        margin: 45px;
        font-size: 14.5px;
        background: #ffffff;
      }
      a { color: #0000ee; text-decoration: none; }
      .header {
        text-align: center;
        margin-bottom: 20px;
      }
      .name {
        font-size: 26px;
        font-weight: bold;
        margin: 0;
      }
      .contact-grid {
        margin-top: 5px;
        font-size: 12.5px;
        text-align: center;
      }
      .contact-grid span {
        margin: 0 5px;
      }
      .section {
        margin-bottom: 20px;
      }
      .section-title {
        font-size: 14.5px;
        font-weight: bold;
        text-transform: uppercase;
        border-bottom: 1px solid #111111;
        margin-bottom: 8px;
        padding-bottom: 1px;
      }
      .item {
        margin-bottom: 10px;
      }
      .item-header {
        display: flex;
        justify-content: space-between;
      }
      .item-bold {
        font-weight: bold;
      }
      .item-date {
        font-weight: bold;
      }
      .item-sub {
        font-style: italic;
        margin-top: 1px;
      }
      .item-desc {
        margin-top: 3px;
        color: #222222;
        font-size: 13.5px;
      }
        `;
  } else {
    // Themed layouts for the remaining templates
    const templateColors = {
      atsPro: '#1d4ed8',
      techModern: '#0891b2',
      corporate: '#334155',
      startup: '#7c3aed',
      twoColumnPro: '#1e40af',
      timeline: '#0d9488',
      boldHeader: '#9333ea',
      academic: '#78350f',
      designer: '#db2777',
      dataAnalyst: '#0369a1',
      international: '#475569',
      freshGraduate: '#16a34a',
      monochrome: '#262626',
      infographic: '#ea5800',
    };

    const accent = templateColors[templateId] || '#334155';

    const bannerTemplates = [
      'startup',
      'timeline',
      'boldHeader',
      'designer',
      'dataAnalyst',
      'infographic',
    ];

    const hasBanner = bannerTemplates.includes(templateId);

    styles = `
      body {
        font-family: Arial, Helvetica, sans-serif;
        color: #334155;
        line-height: 1.4;
        margin: 0;
        font-size: 12px;
        background: #ffffff;
      }

      a {
        color: ${accent};
        text-decoration: none;
      }

      .header {
        text-align: ${hasBanner ? 'left' : 'center'};
        margin-bottom: 20px;
        padding: ${hasBanner ? '26px' : '0'};
        background: ${hasBanner ? accent : '#ffffff'};
      }

      .name {
        font-size: 26px;
        font-weight: 800;
        margin: 0;
        color: ${hasBanner ? '#ffffff' : accent};
      }

      .title-label {
        font-size: 14px;
        margin-top: 4px;
        color: ${hasBanner ? '#f1f5f9' : '#475569'};
      }

      .contact-grid {
        margin-top: 8px;
        font-size: 11px;
        color: ${hasBanner ? '#ffffff' : '#475569'};
        text-align: ${hasBanner ? 'left' : 'center'};
      }

      .contact-grid span {
        margin: 0 5px;
      }

      .section {
        margin: 0 20px 16px;
      }

      .section-title {
        font-size: 13px;
        font-weight: bold;
        text-transform: uppercase;
        color: ${accent};
        border-bottom: 1px solid ${accent};
        margin-bottom: 8px;
        padding-bottom: 4px;
      }

      .item {
        margin-bottom: 12px;
      }

      .item-header {
        display: flex;
        justify-content: space-between;
      }

      .item-bold {
        font-weight: bold;
        color: #1e293b;
      }

      .item-date {
        font-size: 11px;
        color: #64748b;
      }

      .item-sub {
        font-style: italic;
        color: #64748b;
        margin-top: 2px;
      }

      .item-desc {
        margin-top: 4px;
        color: #475569;
        font-size: 11px;
      }

      .skills-box {
        background: transparent;
        padding: 0;
        border: none;
      }

      @page {
        size: A4;
        margin: 0;
      }
    `;
  }

  // Common body packaging wrapper
  const isTwoColumnTemplate = ['elegant', 'twoColumnPro'].includes(templateId);

const wrapContainerStart =
  ['creative', 'executive'].includes(templateId) || isTwoColumnTemplate
    ? '<div class="resume-container">'
    : '';
  const wrapHeaderEnd = templateId === 'creative' ? '</div><div class="body-content">' : '';
  const wrapHeaderEndExec = templateId === 'executive' ? '</div><div class="body-content">' : '';
  const wrapHeaderEndElegant = isTwoColumnTemplate
  ? '</div><div class="body-content"><div class="left-column">'
  : '';
  const wrapBodyEnd = templateId === 'creative' ? '</div></div>' : '';
  const wrapBodyEndExec = templateId === 'executive' ? '</div></div>' : '';
  const wrapBodyEndElegant = isTwoColumnTemplate
  ? '</div></div></div>'
  : '';

const wrapElegantRightStart = isTwoColumnTemplate
  ? '</div><div class="right-column">'
  : '';

  // Determine which templates use the skills-box style
  const useSkillsBox = templateId === 'modern' || templateId === 'creative' || templateId === 'professional' || templateId === 'executive' || templateId === 'compact' || templateId === 'elegant';

  // Render skills differently if block-based
  const skillsHTML = skills && skills.length > 0 ? `
    <div class="section">
      <div class="section-title">Skills</div>
      ${useSkillsBox
        ? `<div class="skills-box">${skillsList}</div>`
        : `<div class="item-desc">${skillsList}</div>`
      }
    </div>
  ` : '';

  // Determine which templates show title-label
  const showTitleLabel = templateId !== 'minimalist' && templateId !== 'classic' && experience && experience.length > 0;

  // For elegant template, split sections between left and right columns
 const isElegant = isTwoColumnTemplate;
  const leftSections = isElegant ? `
    ${skillsHTML}
    ${educationHTML}
    ${certificationsHTML}
  ` : '';
  const rightSections = isElegant ? `
    ${basicInfo.summary ? `
      <div class="section">
        <div class="section-title">Professional Summary</div>
        <div class="item-desc">${text(basicInfo.summary)}</div>
      </div>
    ` : ''}
    ${experienceHTML}
    ${projectsHTML}
    ${customHTML}
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${text(basicInfo.name)} - Resume</title>


        <style>
  ${styles}

  /* Keep section headings with the content that follows */
  .section-title {
    page-break-after: avoid !important;
    break-after: avoid-page !important;
  }

  .section-title + * {
    page-break-before: avoid !important;
    break-before: avoid-page !important;
  }

  /* Prevent individual resume entries from splitting */
  .item {
  page-break-inside: avoid;
  break-inside: avoid-page;
  margin-bottom: 12px;
}

.item:last-child {
  margin-bottom: 0;
}
  /* Allow sections to continue naturally across pages */
  .section {
    page-break-inside: auto;
    break-inside: auto;
  }

  /* Improve text flow at page boundaries */
  p, .item-desc {
    orphans: 3;
    widows: 3;
  }
</style>
      </head>
      <body>
        ${wrapContainerStart}
        <div class="header">
          <div class="name">${text(basicInfo.name)}</div>
          ${showTitleLabel
            ? `<div class="title-label">${text(experience[0].position)}</div>` 
            : ''
          }
          <div class="contact-grid">
            <span>Email: <a href="mailto:${text(basicInfo.email)}">${text(basicInfo.email)}</a></span>
            ${basicInfo.phone ? `<span>| Phone: ${text(basicInfo.phone)}</span>` : ''}
            ${basicInfo.location ? `<span>| Location: ${text(basicInfo.location)}</span>` : ''}
            ${basicInfo.website ? `<span>| Website: <a href="${text(basicInfo.website)}" target="_blank">${text(basicInfo.website)}</a></span>` : ''}
          </div>
        </div>
        ${wrapHeaderEnd}
        ${wrapHeaderEndExec}
        ${wrapHeaderEndElegant}

        ${isElegant ? '' : (basicInfo.summary ? `
          <div class="section">
           <div class="section-title ${templateId === 'developer' ? 'developer-accent developer-summary' : ''}">Professional Summary</div>
            <div class="item-desc">${text(basicInfo.summary)}</div>
          </div>
        ` : '')}

        ${isElegant ? '' : experienceHTML}
        ${isElegant ? '' : educationHTML}
        ${isElegant ? '' : skillsHTML}
        ${isElegant ? '' : projectsHTML}
        ${isElegant ? '' : certificationsHTML}
        ${isElegant ? '' : customHTML}

        ${isElegant ? leftSections : ''}
        ${wrapElegantRightStart}
        ${isElegant ? rightSections : ''}

        ${wrapBodyEnd}
        ${wrapBodyEndExec}
        ${wrapBodyEndElegant}
      </body>
    </html>
  `;
};

// Generates plain text ATS-friendly representation
const getATSTextFormat = (resume) => {
  const { basicInfo, education, experience, skills, projects, certifications, customSections } = resume;
  const text = (val) => val || '';
  const border = '='.repeat(40);

  let output = `${border}\n`;
  output += `${text(basicInfo.name).toUpperCase()}\n`;
  output += `Email: ${text(basicInfo.email)} | Phone: ${text(basicInfo.phone)}\n`;
  output += `Location: ${text(basicInfo.location)} | Portfolio: ${text(basicInfo.website)}\n`;
  output += `${border}\n\n`;

  if (basicInfo.summary) {
    output += `PROFESSIONAL SUMMARY\n${'-'.repeat(20)}\n${basicInfo.summary}\n\n`;
  }

  if (experience && experience.length > 0) {
    output += `WORK EXPERIENCE\n${'-'.repeat(20)}\n`;
    experience.forEach(exp => {
      output += `${text(exp.position)} - ${text(exp.company)} (${text(exp.startDate)} - ${exp.isCurrent ? 'Present' : text(exp.endDate)})\n`;
      if (exp.location) output += `Location: ${exp.location}\n`;
      if (exp.description) output += `${exp.description}\n`;
      output += '\n';
    });
  }

  if (education && education.length > 0) {
    output += `EDUCATION\n${'-'.repeat(20)}\n`;
    education.forEach(edu => {
      output += `${text(edu.degree)} in ${text(edu.fieldOfStudy)} - ${text(edu.school)} (${text(edu.startDate)} - ${text(edu.endDate)})\n`;
      if (edu.description) output += `${edu.description}\n`;
      output += '\n';
    });
  }

  if (skills && skills.length > 0) {
    output += `SKILLS\n${'-'.repeat(20)}\n`;
    output += skills.map(s => `${text(s.name)}${s.level ? ` (${text(s.level)})` : ''}`).join(', ') + '\n\n';
  }

  if (projects && projects.length > 0) {
    output += `PROJECTS\n${'-'.repeat(20)}\n`;
    projects.forEach(proj => {
      output += `${text(proj.name)} (${text(proj.role)})\n`;
      if (proj.link) output += `Link: ${proj.link}\n`;
      if (proj.technologies) output += `Technologies: ${proj.technologies}\n`;
      output += `${proj.description}\n\n`;
    });
  }

  if (certifications && certifications.length > 0) {
    output += `CERTIFICATIONS\n${'-'.repeat(20)}\n`;
    certifications.forEach(cert => {
      output += `${text(cert.name)} - ${text(cert.issuer)} (${text(cert.date)})\n`;
      if (cert.link) output += `Link: ${cert.link}\n`;
      output += '\n';
    });
  }

  if (customSections && customSections.length > 0) {
    customSections.forEach(cs => {
      output += `${text(cs.sectionTitle).toUpperCase()}\n${'-'.repeat(20)}\n`;
      cs.items.forEach(item => {
        output += `${text(item.title)} - ${text(item.subtitle)} (${text(item.date)})\n`;
        if (item.description) output += `${item.description}\n`;
        output += '\n';
      });
    });
  }

  return output;
};

export { getHTMLTemplate, getATSTextFormat };
