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
      <div class="section-title">Work Experience</div>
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
    // Modern: Slate/blue theme, elegant fonts, neat dividers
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
    // Minimalist: Clean layout, lots of white space, subtle design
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
    // Creative: Vibrant, modern gradients, elegant color styling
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
  } else {
    // Classic: Standard serif/academic, centered header, clean divider lines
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
  }

  // Common body packaging wrapper for Creative
  const wrapCreativeStart = templateId === 'creative' ? '<div class="resume-container">' : '';
  const wrapCreativeHeaderEnd = templateId === 'creative' ? '</div><div class="body-content">' : '';
  const wrapCreativeEnd = templateId === 'creative' ? '</div></div>' : '';

  // Render skills differently if block-based
  const skillsHTML = skills && skills.length > 0 ? `
    <div class="section">
      <div class="section-title">Skills</div>
      ${templateId === 'modern' || templateId === 'creative' 
        ? `<div class="skills-box">${skillsList}</div>`
        : `<div class="item-desc">${skillsList}</div>`
      }
    </div>
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${text(basicInfo.name)} - Resume</title>
        <style>
          ${styles}
        </style>
      </head>
      <body>
        ${wrapCreativeStart}
        <div class="header">
          <div class="name">${text(basicInfo.name)}</div>
          ${templateId !== 'minimalist' && templateId !== 'classic' && experience && experience.length > 0 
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
        ${wrapCreativeHeaderEnd}

        ${basicInfo.summary ? `
          <div class="section">
            <div class="section-title">Professional Summary</div>
            <div class="item-desc">${text(basicInfo.summary)}</div>
          </div>
        ` : ''}

        ${experienceHTML}
        ${educationHTML}
        ${skillsHTML}
        ${projectsHTML}
        ${certificationsHTML}
        ${customHTML}
        ${wrapCreativeEnd}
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

module.exports = {
  getHTMLTemplate,
  getATSTextFormat
};
