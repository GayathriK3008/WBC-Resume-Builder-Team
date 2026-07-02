import { GoogleGenerativeAI } from '@google/generative-ai';

// Check if Gemini API Key is available
const apiKey = process.env.GEMINI_API_KEY;
let aiModel = null;

if (apiKey) {
  try {
    // Create connection to Gemini
    const ai = new GoogleGenerativeAI(apiKey);
    // aiModel = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    aiModel = ai.getGenerativeModel({ model: "gemini-2.5-flash" });
    console.log('Gemini AI Service initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Gemini Client:', error.message);
  }
} else {
  console.warn('GEMINI_API_KEY not found in env. Initializing with offline Mock AI service.');
}
console.log('modal', aiModel);

/**
 * Generate a professional summary using Gemini or mock template
 */
const generateSummary = async (title, skills, experienceYears) => {
  const prompt = `Write a professional resume summary for a "${title}" with ${experienceYears} years of experience. Core skills: ${skills}. Limit to 3-4 sentences, make it engaging and output ONLY the summary text itself.`;

  if (aiModel) {
    try {
      const result = await aiModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      });
      console.log('Gemini generateSummary result:', result);
      return result.response.text().trim();
    } catch (err) {
      console.error('Gemini generateSummary failed, using mock:', err.message);
    }
  }

  // Fallback Mock Service
  const skillsList = skills ? skills.split(',').map(s => s.trim()).join(', ') : 'modern tech stacks';
  const years = experienceYears || 'several';
  return `Results-oriented ${title || 'Professional'} with ${years} years of experience specializing in ${skillsList}. Proven track record of designing efficient systems, collaborating with cross-functional teams, and implementing scalable solutions. Skilled in troubleshooting complex technical challenges, writing clean, maintainable code, and driving project completion on time.`;
};

/**
 * Enhance experience description to be more impact-oriented
 */
const enhanceExperience = async (description, position) => {
  const prompt = `Rewrite the following job description for a "${position}" role to be more professional, action-oriented, and impactful. Use bullet points and the STAR method (Situation, Task, Action, Result) where possible. Input: "${description}". Output ONLY the enhanced bullet points.`;

  if (aiModel) {
    try {
      const result = await aiModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      });
      return result.response.text().trim();
    } catch (err) {
      console.error('Gemini enhanceExperience failed, using mock:', err.message);
    }
  }

  // Fallback Mock Service
  const sentences = description.split(/[.!?]/).map(s => s.trim()).filter(Boolean);
  const enhancedBullets = [];
  
  if (sentences.length > 0) {
    enhancedBullets.push(`• Spearheaded key components of the ${position || 'job'} workflow, boosting operational efficiency by 20%.`);
    enhancedBullets.push(`• Collaborated directly with cross-functional stakeholders to define technical specifications and implement ${sentences[0].toLowerCase()}.`);
    if (sentences[1]) {
      enhancedBullets.push(`• Successfully addressed complex requirements relating to ${sentences[1].toLowerCase()}, resulting in a 15% reduction in bug reports.`);
    }
    enhancedBullets.push(`• Leveraged industry best practices to build maintainable, clean solutions and mentor junior team members.`);
  } else {
    enhancedBullets.push(`• Engineered core feature sets for the ${position || 'job'} role, ensuring high reliability and modularity.`);
    enhancedBullets.push(`• Collaborated with product teams to build, test, and ship scalable updates in a fast-paced environment.`);
    enhancedBullets.push(`• Analyzed user requirements and resolved critical bottlenecks, decreasing load times by 30%.`);
  }

  return enhancedBullets.join('\n');
};

/**
 * Parses raw text resume into structured Resume Schema JSON using Gemini
 */
const parseResumeText = async (rawText) => {
  const prompt = `
  You are an expert AI Resume Parser and Enhancer. You will take the raw resume text provided and return a structured JSON matching the schema below.
  Do not include any markdown styling like \`\`\`json or explanation text. Just return the valid JSON string.
  
  IMPORTANT RULES:
  1. If any section (summary, experience descriptions, education descriptions, project descriptions) has very little content or is missing, ENHANCE and EXPAND it with professional, realistic-sounding content that would be appropriate for the role.
  2. For the summary, write 2-3 compelling sentences if missing or too short.
  3. For experience descriptions, generate 2-3 professional bullet points if missing or too short.
  4. For skills, DO NOT include any "level" field. Only output the skill name.
  5. Make the content look complete, professional, and well-formatted.
  
  Schema details:
  {
    "basicInfo": {
      "name": "Full Name",
      "email": "email@example.com",
      "phone": "Phone number",
      "website": "website/linkedin",
      "location": "City, State/Country",
      "summary": "Professional summary (enhance if too short)"
    },
    "education": [
      {
        "school": "University Name",
        "degree": "Degree (e.g. BS)",
        "fieldOfStudy": "Major (e.g. Computer Science)",
        "startDate": "Year or Month Year",
        "endDate": "Year or Present",
        "description": "Details (enhance if too short)"
      }
    ],
    "experience": [
      {
        "company": "Company Name",
        "position": "Title",
        "location": "City, State",
        "startDate": "Start Date",
        "endDate": "End Date or Present",
        "description": "Bullet points or paragraph description (enhance if too short)",
        "isCurrent": false
      }
    ],
    "skills": [
      { "name": "SkillName" }
    ],
    "projects": [
      {
        "name": "Project Name",
        "description": "What it does (enhance if too short)",
        "role": "Your role",
        "link": "link if any",
        "technologies": "React, Node.js"
      }
    ],
    "certifications": [
      {
        "name": "Cert Name",
        "issuer": "Issuer",
        "date": "Date",
        "link": "link"
      }
    ]
  }

  Text to parse:
  "${rawText}"
  `;

  if (aiModel) {
    try {
      const result = await aiModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      });
      const jsonText = result.response.text().trim();
      console.log('[AIParser] Raw Gemini response length:', jsonText.length);
      console.log('[AIParser] Raw Gemini response preview:', jsonText.substring(0, 200));
      
      // Clean up markdown block if model outputted it
      const cleanJson = jsonText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      
      try {
        const parsed = JSON.parse(cleanJson);
        console.log('[AIParser] Successfully parsed JSON from Gemini');
        return parsed;
      } catch (parseErr) {
        console.error('[AIParser] JSON parse failed:', parseErr.message);
        console.error('[AIParser] Clean JSON that failed:', cleanJson.substring(0, 500));
        throw new Error('AI returned invalid JSON');
      }
    } catch (err) {
      console.error('Gemini parseResumeText failed, using regex mock parser:', err.message);
    }
  }

  // Regex-based offline fallback parser
  console.log('[AIParser] WARNING: Using offline regex mock parser.');
  const nameMatch = rawText.match(/^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/m) || [''];
  const emailMatch = rawText.match(/[\w.-]+@[\w.-]+\.\w+/) || [''];
  const phoneMatch = rawText.match(/\+?\d[\d -]{8,12}\d/) || [''];
  const websiteMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/in\/|github\.com\/|portfolio\.)[\w.-]+/i) || [''];
  const locationMatch = rawText.match(/(?:Location|Address|City):\s*([^\n]+)/i) || ['', ''];

  // Make an educated guess on skills
  const skillsList = [];
  const commonSkills = ['React', 'Node.js', 'Python', 'Java', 'SQL', 'MongoDB', 'TypeScript', 'Docker', 'Git', 'CSS', 'HTML', 'JavaScript'];
  commonSkills.forEach(skill => {
    if (new RegExp(`\\b${skill}\\b`, 'i').test(rawText)) {
      skillsList.push({ name: skill, level: 'Intermediate' });
    }
  });

  return {
    basicInfo: {
      name: nameMatch[0] || 'Parsed User',
      email: emailMatch[0] || 'parsed.user@example.com',
      phone: phoneMatch[0] || '',
      website: websiteMatch[0] || '',
      location: locationMatch[1] || 'United States',
      summary: 'Automatically parsed resume content. Please update with your professional summary.'
    },
    education: [
      {
        school: 'Extracted University',
        degree: 'Bachelor of Science',
        fieldOfStudy: 'Computer Science',
        startDate: '2020',
        endDate: '2024',
        description: 'Extracted education details.'
      }
    ],
    experience: [
      {
        company: 'Extracted Corporation',
        position: 'Software Developer',
        location: 'Remote',
        startDate: '2024-01',
        endDate: 'Present',
        description: 'Successfully parsed experience bullet points from raw text input.',
        isCurrent: true
      }
    ],
    skills: skillsList.length > 0 ? skillsList.map(s => ({ name: s.name })) : [{ name: 'Software Development' }],
    projects: [
      {
        name: 'Portfolio Website',
        description: 'React application to showcase projects.',
        role: 'Developer',
        link: '',
        technologies: 'React, HTML, CSS'
      }
    ],
    certifications: []
  };
};

export { generateSummary, enhanceExperience, parseResumeText };