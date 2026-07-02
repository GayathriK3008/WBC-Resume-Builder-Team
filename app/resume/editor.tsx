import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useResumeStore } from '../../src/store/useResumeStore';
import { 
  User, Briefcase, GraduationCap, Code, Heart, FileText, ChevronLeft, ChevronRight, 
  Save, Sparkles, Plus, Trash2, ArrowLeft, RefreshCw, Link as LinkIcon, Eye, Upload
} from 'lucide-react-native';
import { useAlert } from '@/src/hooks/useAlert';

export default function ResumeEditorScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { 
    currentResume, fetchResumeById, updateCurrentResume, 
    generateAISummary, enhanceAIExperience, parseResumeText, parseResumeFile, loading 
  } = useResumeStore();

  // Active Wizard Tab
  // 'setup' (for parsing option) | 'basic' | 'experience' | 'education' | 'skills' | 'projects' | 'certs' | 'custom' | 'preview'
  const [activeTab, setActiveTab] = useState('basic');
  const [isNewResume, setIsNewResume] = useState(true);

  // Parse Text Input
  const [parseText, setParseText] = useState('');
  const [parsingLoading, setParsingLoading] = useState(false);

  // PDF File Upload State
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfFileUri, setPdfFileUri] = useState('');
  const [pdfParsingLoading, setPdfParsingLoading] = useState(false);

  // Form Fields State
  const [basicInfo, setBasicInfo] = useState({ name: '', email: '', phone: '', website: '', location: '', summary: '' });
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [customSections, setCustomSections] = useState<any[]>([]);

  // AI Summary Generator Modal
  const [aiSummaryModal, setAiSummaryModal] = useState(false);
  const [aiSummaryTitle, setAiSummaryTitle] = useState('');
  const [aiSummarySkills, setAiSummarySkills] = useState('');
  const [aiSummaryYears, setAiSummaryYears] = useState('2');
  const [aiGenerating, setAiGenerating] = useState(false);

  // Fetch Resume Data on Load
  useEffect(() => {
    if (id) {
      loadResumeData(id);
    }
  }, [id]);

  const loadResumeData = async (resumeId) => {
    const resume = await fetchResumeById(resumeId);
    if (resume) {
      setBasicInfo(resume.basicInfo || { name: '', email: '', phone: '', website: '', location: '', summary: '' });
      setEducation(resume.education || []);
      setExperience(resume.experience || []);
      setSkills(resume.skills || []);
      setProjects(resume.projects || []);
      setCertifications(resume.certifications || []);
      setCustomSections(resume.customSections || []);

      // If the resume already has details, bypass the setup parsing screen
      const hasContent = resume.experience?.length > 0 || resume.education?.length > 0 || resume.basicInfo?.summary;
      if (hasContent) {
        setIsNewResume(false);
        setActiveTab('basic');
      } else {
        setIsNewResume(true);
        setActiveTab('setup');
      }
    }
  };

  const handleSave = async (showNotification = true) => {
    const success = await updateCurrentResume({
      basicInfo,
      education,
      experience,
      skills,
      projects,
      certifications,
      customSections
    });
    if (success && showNotification) {
      showAlert('Saved', 'Resume saved successfully!');
    }
    return success;
  };

  // --- Resume Parsing Logic (Text) ---
  const handleParseSubmit = async () => {
    if (!parseText.trim()) {
      showAlert('Input Required', 'Please paste your raw resume text first.');
      return;
    }
    setParsingLoading(true);
    const parsedData = await parseResumeText(parseText);
    setParsingLoading(false);

    if (parsedData) {
      setBasicInfo(parsedData.basicInfo || basicInfo);
      setEducation(parsedData.education || []);
      setExperience(parsedData.experience || []);
      setSkills(parsedData.skills || []);
      setProjects(parsedData.projects || []);
      setCertifications(parsedData.certifications || []);
      
      showAlert('Success', 'AI structured your resume! Check the fields and save.');
      setIsNewResume(false);
      setActiveTab('basic');
    } else {
      showAlert('Parsing Error', 'Failed to parse text. Please enter details manually.');
    }
  };

  // --- File Picker & Upload (PDF, DOCX, Images, etc.) ---
  const handlePickPDF = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'image/png',
          'image/jpeg',
          'text/plain',
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setPdfFileName(file.name);
        setPdfFileUri(file.uri);
      }
    } catch (err) {
      showAlert('Error', 'Failed to pick a file.');
    }
  };

  const handlePDFParseSubmit = async () => {
    if (!pdfFileUri) {
      showAlert('Input Required', 'Please select a file first.');
      return;
    }
    // Determine mime type from file name
    const ext = pdfFileName?.split('.').pop()?.toLowerCase() || 'pdf';
    const mimeMap: Record<string, string> = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      txt: 'text/plain',
    };
    const fileMimeType = mimeMap[ext] || 'application/pdf';

    setPdfParsingLoading(true);
    const parsedData = await parseResumeFile(pdfFileUri, pdfFileName, fileMimeType);
    setPdfParsingLoading(false);

    if (parsedData) {
      setBasicInfo(parsedData.basicInfo || basicInfo);
      setEducation(parsedData.education || []);
      setExperience(parsedData.experience || []);
      setSkills(parsedData.skills || []);
      setProjects(parsedData.projects || []);
      setCertifications(parsedData.certifications || []);
      
      showAlert('Success', 'AI parsed your PDF resume! Check the fields and save.');
      setIsNewResume(false);
      setActiveTab('basic');
    } else {
      // Check the store error for more details
      const storeError = useResumeStore.getState().error;
      showAlert('Parsing Error', storeError || 'Failed to parse file. Please try pasting text manually.');
    }
  };

  // --- AI Assist Methods ---
  const handleTriggerAISummary = async () => {
    if (!aiSummaryTitle.trim()) {
      showAlert('Title Required', 'Enter target job title first (e.g., Senior Web Developer).');
      return;
    }
    setAiGenerating(true);
    const suggestedSummary = await generateAISummary(aiSummaryTitle, aiSummarySkills, parseInt(aiSummaryYears) || 0);
    setAiGenerating(false);

    if (suggestedSummary) {
      setBasicInfo({ ...basicInfo, summary: suggestedSummary });
      setAiSummaryModal(false);
      showAlert('Summary Generated', 'AI professional summary has been inserted.');
    } else {
      showAlert('Error', 'Failed to generate summary.');
    }
  };

  const handleEnhanceExperienceDescription = async (index) => {
    const exp = experience[index];
    if (!exp.description.trim()) {
      showAlert('Description Required', 'Type a brief description of what you did first, then let AI enhance it.');
      return;
    }

    showAlert(
      'Enhance with AI',
      'Optimize this description into professional, results-focused bullet points?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Enhance',
          onPress: async () => {
            // Set indicator loading locally
            showAlert('AI Working', 'Rewriting description using action verbs...');
            const enhanced = await enhanceAIExperience(exp.description, exp.position);
            if (enhanced) {
              const updated = [...experience];
              updated[index].description = enhanced;
              setExperience(updated);
              showAlert('Success', 'Description enhanced!');
            } else {
              showAlert('Error', 'Failed to enhance description.');
            }
          }
        }
      ]
    );
  };

  // --- Array Add/Remove Helpers ---
  const addEducation = () => {
    setEducation([...education, { school: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', description: '' }]);
  };
  const removeEducation = (index) => {
    setEducation(education.filter((_, i) => i !== index));
  };
  const updateEducationField = (index, field, value) => {
    const updated = [...education];
    updated[index][field] = value;
    setEducation(updated);
  };

  const addExperience = () => {
    setExperience([...experience, { company: '', position: '', location: '', startDate: '', endDate: '', description: '', isCurrent: false }]);
  };
  const removeExperience = (index) => {
    setExperience(experience.filter((_, i) => i !== index));
  };
  const updateExperienceField = (index, field, value) => {
    const updated = [...experience];
    updated[index][field] = value;
    setExperience(updated);
  };

  const addSkill = () => {
    setSkills([...skills, { name: '' }]);
  };
  const removeSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };
  const updateSkillField = (index, field, value) => {
    const updated = [...skills];
    updated[index][field] = value;
    setSkills(updated);
  };

  const addProject = () => {
    setProjects([...projects, { name: '', description: '', role: '', link: '', technologies: '' }]);
  };
  const removeProject = (index) => {
    setProjects(projects.filter((_, i) => i !== index));
  };
  const updateProjectField = (index, field, value) => {
    const updated = [...projects];
    updated[index][field] = value;
    setProjects(updated);
  };

  const addCert = () => {
    setCertifications([...certifications, { name: '', issuer: '', date: '', link: '' }]);
  };
  const removeCert = (index) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };
  const updateCertField = (index, field, value) => {
    const updated = [...certifications];
    updated[index][field] = value;
    setCertifications(updated);
  };

  const addCustomSection = () => {
    setCustomSections([...customSections, { sectionTitle: 'Custom Section', items: [{ title: '', subtitle: '', date: '', description: '' }] }]);
  };
  const removeCustomSection = (index) => {
    setCustomSections(customSections.filter((_, i) => i !== index));
  };
  const updateCustomTitle = (index, value) => {
    const updated = [...customSections];
    updated[index].sectionTitle = value;
    setCustomSections(updated);
  };
  const addCustomItem = (sectIdx) => {
    const updated = [...customSections];
    updated[sectIdx].items.push({ title: '', subtitle: '', date: '', description: '' });
    setCustomSections(updated);
  };
  const removeCustomItem = (sectIdx, itemIdx) => {
    const updated = [...customSections];
    updated[sectIdx].items = updated[sectIdx].items.filter((_, i) => i !== itemIdx);
    setCustomSections(updated);
  };
  const updateCustomItemField = (sectIdx, itemIdx, field, value) => {
    const updated = [...customSections];
    updated[sectIdx].items[itemIdx][field] = value;
    setCustomSections(updated);
  };

  // Navigations tabs configurations
  const TABS = [
    { id: 'basic', label: 'Basic', icon: User },
    { id: 'experience', label: 'Work', icon: Briefcase },
    { id: 'education', label: 'Edu', icon: GraduationCap },
    { id: 'skills', label: 'Skills', icon: Code },
    { id: 'projects', label: 'Projects', icon: FileText },
    // { id: 'certs', label: 'Certs', icon: Award },
    { id: 'custom', label: 'Custom', icon: Plus },
  ];

  if (loading && !currentResume) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0284c7" />
        <Text style={styles.loadingText}>Loading Resume Editor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBack} onPress={() => router.replace('/(tabs)')}>
          <ArrowLeft size={20} color="#f8fafc" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{currentResume?.title || 'Resume Builder'}</Text>
        
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerSaveBtn} onPress={() => handleSave(true)}>
            <Save size={18} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SETUP SCREEN: Choose Manual or Parse Resume */}
      {activeTab === 'setup' && isNewResume && (
        <ScrollView contentContainerStyle={styles.setupContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.setupTitle}>Resume Setup</Text>
          <Text style={styles.setupSubtitle}>
            Would you like to paste and parse an existing resume using AI, upload a PDF, or start entering your details manually?
          </Text>

          {/* Option A: Parser Paste box */}
          <View style={styles.setupCard}>
            <Text style={styles.setupCardTitle}>Paste Existing Resume (Fastest)</Text>
            <Text style={styles.setupCardSubtitle}>
              Paste your raw text (from Word, or LinkedIn Profile) and our AI will extract basic details, experience, education, and skills.
            </Text>

            <TextInput
              style={styles.parseInput}
              placeholder="Paste resume content here..."
              placeholderTextColor="#64748b"
              multiline
              numberOfLines={8}
              value={parseText}
              onChangeText={setParseText}
            />

            <TouchableOpacity 
              style={styles.parseBtn} 
              onPress={handleParseSubmit}
              disabled={parsingLoading}
            >
              {parsingLoading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <>
                  <Sparkles size={18} color="#ffffff" style={{ marginRight: 8 }} />
                  <Text style={styles.parseBtnText}>AI Parse Resume</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Option B: Upload PDF File */}
          <View style={styles.setupCard}>
            <Text style={styles.setupCardTitle}>Upload PDF Resume</Text>
            <Text style={styles.setupCardSubtitle}>
              Upload a PDF file and our AI will extract and structure all your resume data automatically.
            </Text>

            <TouchableOpacity style={styles.pdfPickBtn} onPress={handlePickPDF}>
              <Upload size={20} color="#38bdf8" style={{ marginRight: 8 }} />
              <Text style={styles.pdfPickBtnText}>
                {pdfFileName ? `Selected: ${pdfFileName}` : 'Choose PDF File'}
              </Text>
            </TouchableOpacity>

            {pdfFileUri ? (
              <TouchableOpacity 
                style={[styles.parseBtn, { marginTop: 12 }]} 
                onPress={handlePDFParseSubmit}
                disabled={pdfParsingLoading}
              >
                {pdfParsingLoading ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <>
                    <Sparkles size={18} color="#ffffff" style={{ marginRight: 8 }} />
                    <Text style={styles.parseBtnText}>AI Parse PDF</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Option C: Manual builder */}
          <TouchableOpacity 
            style={styles.manualBtn}
            onPress={() => {
              setIsNewResume(false);
              setActiveTab('basic');
            }}
          >
            <Text style={styles.manualBtnText}>Enter Manually from Scratch</Text>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Main wizard layouts (Tabs selection bar) */}
      {activeTab !== 'setup' && (
        <View style={{ flex: 1 }}>
          <View style={styles.tabBarContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <TouchableOpacity
                    key={tab.id}
                    style={[styles.tabButton, isActive && styles.tabButtonActive]}
                    onPress={() => setActiveTab(tab.id)}
                  >
                    <Icon size={16} color={isActive ? '#38bdf8' : '#94a3b8'} style={{ marginRight: 6 }} />
                    <Text style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}>{tab.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Scrollable form panels */}
          <ScrollView contentContainerStyle={styles.formPanel} keyboardShouldPersistTaps="handled">
            
            {/* TABS 1: Basic Personal Info */}
            {activeTab === 'basic' && (
              <View style={styles.sectionForm}>
                <Text style={styles.sectionTitle}>Basic Information</Text>
                
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Jane Doe"
                  placeholderTextColor="#64748b"
                  value={basicInfo.name}
                  onChangeText={(val) => setBasicInfo({ ...basicInfo, name: val })}
                />

                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="jane.doe@example.com"
                  placeholderTextColor="#64748b"
                  value={basicInfo.email}
                  onChangeText={(val) => setBasicInfo({ ...basicInfo, email: val })}
                  keyboardType="email-address"
                />

                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+1 (555) 123-4567"
                  placeholderTextColor="#64748b"
                  value={basicInfo.phone}
                  onChangeText={(val) => setBasicInfo({ ...basicInfo, phone: val })}
                  keyboardType="phone-pad"
                />

                <Text style={styles.label}>Location</Text>
                <TextInput
                  style={styles.input}
                  placeholder="San Francisco, CA"
                  placeholderTextColor="#64748b"
                  value={basicInfo.location}
                  onChangeText={(val) => setBasicInfo({ ...basicInfo, location: val })}
                />

                <Text style={styles.label}>Website / Portfolio / LinkedIn</Text>
                <TextInput
                  style={styles.input}
                  placeholder="linkedin.com/in/janedoe"
                  placeholderTextColor="#64748b"
                  value={basicInfo.website}
                  onChangeText={(val) => setBasicInfo({ ...basicInfo, website: val })}
                  keyboardType="url"
                  autoCapitalize="none"
                />

                <View style={styles.labelRow}>
                  <Text style={styles.label}>Professional Summary</Text>
                  <TouchableOpacity style={styles.aiAssistBtn} onPress={() => setAiSummaryModal(true)}>
                    <Sparkles size={13} color="#38bdf8" style={{ marginRight: 4 }} />
                    <Text style={styles.aiAssistBtnText}>AI Suggest</Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Results-driven professional..."
                  placeholderTextColor="#64748b"
                  multiline
                  numberOfLines={5}
                  value={basicInfo.summary}
                  onChangeText={(val) => setBasicInfo({ ...basicInfo, summary: val })}
                />
              </View>
            )}

            {/* TABS 2: Experience */}
            {activeTab === 'experience' && (
              <View style={styles.sectionForm}>
                <View style={styles.labelRow}>
                  <Text style={styles.sectionTitle}>Work Experience</Text>
                  <TouchableOpacity style={styles.addBtn} onPress={addExperience}>
                    <Plus size={16} color="#38bdf8" style={{ marginRight: 4 }} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {experience.length === 0 ? (
                  <Text style={styles.infoText}>No experience added yet. Click Add to insert.</Text>
                ) : (
                  experience.map((exp, idx) => (
                    <View key={idx} style={styles.itemCard}>
                      <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardHeaderNumber}>Position #{idx + 1}</Text>
                        <TouchableOpacity onPress={() => removeExperience(idx)}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      <Text style={styles.label}>Company Name</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Google"
                        placeholderTextColor="#64748b"
                        value={exp.company}
                        onChangeText={(val) => updateExperienceField(idx, 'company', val)}
                      />

                      <Text style={styles.label}>Job Title / Position</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Software Engineer"
                        placeholderTextColor="#64748b"
                        value={exp.position}
                        onChangeText={(val) => updateExperienceField(idx, 'position', val)}
                      />

                      <View style={styles.row}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text style={styles.label}>Start Date</Text>
                          <TextInput
                            style={styles.input}
                            placeholder="Jan 2022"
                            placeholderTextColor="#64748b"
                            value={exp.startDate}
                            onChangeText={(val) => updateExperienceField(idx, 'startDate', val)}
                          />
                        </View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                          <Text style={styles.label}>End Date</Text>
                          <TextInput
                            style={styles.input}
                            placeholder="Present"
                            placeholderTextColor="#64748b"
                            value={exp.endDate}
                            onChangeText={(val) => updateExperienceField(idx, 'endDate', val)}
                            editable={!exp.isCurrent}
                          />
                        </View>
                      </View>

                      <Text style={styles.label}>Location (Optional)</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Remote / San Jose, CA"
                        placeholderTextColor="#64748b"
                        value={exp.location}
                        onChangeText={(val) => updateExperienceField(idx, 'location', val)}
                      />

                      <View style={styles.labelRow}>
                        <Text style={styles.label}>Description / Bullet Points</Text>
                        <TouchableOpacity style={styles.aiAssistBtn} onPress={() => handleEnhanceExperienceDescription(idx)}>
                          <Sparkles size={13} color="#38bdf8" style={{ marginRight: 4 }} />
                          <Text style={styles.aiAssistBtnText}>AI Enhance</Text>
                        </TouchableOpacity>
                      </View>
                      <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="- Managed deployments...\n- Developed API integrations..."
                        placeholderTextColor="#64748b"
                        multiline
                        numberOfLines={4}
                        value={exp.description}
                        onChangeText={(val) => updateExperienceField(idx, 'description', val)}
                      />
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 3: Education */}
            {activeTab === 'education' && (
              <View style={styles.sectionForm}>
                <View style={styles.labelRow}>
                  <Text style={styles.sectionTitle}>Education</Text>
                  <TouchableOpacity style={styles.addBtn} onPress={addEducation}>
                    <Plus size={16} color="#38bdf8" style={{ marginRight: 4 }} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {education.length === 0 ? (
                  <Text style={styles.infoText}>No education added yet. Click Add to insert.</Text>
                ) : (
                  education.map((edu, idx) => (
                    <View key={idx} style={styles.itemCard}>
                      <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardHeaderNumber}>Degree #{idx + 1}</Text>
                        <TouchableOpacity onPress={() => removeEducation(idx)}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      <Text style={styles.label}>School / University</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Stanford University"
                        placeholderTextColor="#64748b"
                        value={edu.school}
                        onChangeText={(val) => updateEducationField(idx, 'school', val)}
                      />

                      <Text style={styles.label}>Degree (e.g. BS, MS)</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Bachelor of Science"
                        placeholderTextColor="#64748b"
                        value={edu.degree}
                        onChangeText={(val) => updateEducationField(idx, 'degree', val)}
                      />

                      <Text style={styles.label}>Field of Study / Major</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Computer Science"
                        placeholderTextColor="#64748b"
                        value={edu.fieldOfStudy}
                        onChangeText={(val) => updateEducationField(idx, 'fieldOfStudy', val)}
                      />

                      <View style={styles.row}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text style={styles.label}>Start Year</Text>
                          <TextInput
                            style={styles.input}
                            placeholder="2018"
                            placeholderTextColor="#64748b"
                            value={edu.startDate}
                            onChangeText={(val) => updateEducationField(idx, 'startDate', val)}
                          />
                        </View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                          <Text style={styles.label}>End Year (or Expected)</Text>
                          <TextInput
                            style={styles.input}
                            placeholder="2022"
                            placeholderTextColor="#64748b"
                            value={edu.endDate}
                            onChangeText={(val) => updateEducationField(idx, 'endDate', val)}
                          />
                        </View>
                      </View>

                      <Text style={styles.label}>Achievements / Extracurriculars (Optional)</Text>
                      <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="GPA 3.8/4.0. Selected as valedictorian..."
                        placeholderTextColor="#64748b"
                        multiline
                        value={edu.description}
                        onChangeText={(val) => updateEducationField(idx, 'description', val)}
                      />
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 4: Skills */}
            {activeTab === 'skills' && (
              <View style={styles.sectionForm}>
                <View style={styles.labelRow}>
                  <Text style={styles.sectionTitle}>Skills & Competencies</Text>
                  <TouchableOpacity style={styles.addBtn} onPress={addSkill}>
                    <Plus size={16} color="#38bdf8" style={{ marginRight: 4 }} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {skills.length === 0 ? (
                  <Text style={styles.infoText}>No skills added yet. Add items below.</Text>
                ) : (
                  skills.map((s, idx) => (
                    <View key={idx} style={[styles.row, { marginBottom: 12, alignItems: 'center' }]}>
                      <TextInput
                        style={[styles.input, { flex: 1, marginBottom: 0, marginRight: 10 }]}
                        placeholder="JavaScript / Project Management"
                        placeholderTextColor="#64748b"
                        value={s.name}
                        onChangeText={(val) => updateSkillField(idx, 'name', val)}
                      />
                      <TouchableOpacity onPress={() => removeSkill(idx)} style={styles.deleteIconBtn}>
                        <Trash2 size={16} color="#f87171" />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 5: Projects */}
            {activeTab === 'projects' && (
              <View style={styles.sectionForm}>
                <View style={styles.labelRow}>
                  <Text style={styles.sectionTitle}>Key Projects</Text>
                  <TouchableOpacity style={styles.addBtn} onPress={addProject}>
                    <Plus size={16} color="#38bdf8" style={{ marginRight: 4 }} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {projects.length === 0 ? (
                  <Text style={styles.infoText}>No projects added yet.</Text>
                ) : (
                  projects.map((proj, idx) => (
                    <View key={idx} style={styles.itemCard}>
                      <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardHeaderNumber}>Project #{idx + 1}</Text>
                        <TouchableOpacity onPress={() => removeProject(idx)}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      <Text style={styles.label}>Project Name</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="E-commerce Native App"
                        placeholderTextColor="#64748b"
                        value={proj.name}
                        onChangeText={(val) => updateProjectField(idx, 'name', val)}
                      />

                      <Text style={styles.label}>Your Role (e.g. Lead, Developer)</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Full Stack Developer"
                        placeholderTextColor="#64748b"
                        value={proj.role}
                        onChangeText={(val) => updateProjectField(idx, 'role', val)}
                      />

                      <Text style={styles.label}>Technologies Used (comma separated)</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="React Native, Node.js, Redux"
                        placeholderTextColor="#64748b"
                        value={proj.technologies}
                        onChangeText={(val) => updateProjectField(idx, 'technologies', val)}
                      />

                      <Text style={styles.label}>Project Link / Github URL (Optional)</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="github.com/myname/project"
                        placeholderTextColor="#64748b"
                        value={proj.link}
                        onChangeText={(val) => updateProjectField(idx, 'link', val)}
                        autoCapitalize="none"
                      />

                      <Text style={styles.label}>Description</Text>
                      <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Implemented Redux store... Built responsive interfaces."
                        placeholderTextColor="#64748b"
                        multiline
                        numberOfLines={3}
                        value={proj.description}
                        onChangeText={(val) => updateProjectField(idx, 'description', val)}
                      />
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 6: Certifications */}
            {activeTab === 'certs' && (
              <View style={styles.sectionForm}>
                <View style={styles.labelRow}>
                  <Text style={styles.sectionTitle}>Certifications</Text>
                  <TouchableOpacity style={styles.addBtn} onPress={addCert}>
                    <Plus size={16} color="#38bdf8" style={{ marginRight: 4 }} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {certifications.length === 0 ? (
                  <Text style={styles.infoText}>No certifications listed. Add items below.</Text>
                ) : (
                  certifications.map((c, idx) => (
                    <View key={idx} style={styles.itemCard}>
                      <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardHeaderNumber}>Certification #{idx + 1}</Text>
                        <TouchableOpacity onPress={() => removeCert(idx)}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      <Text style={styles.label}>Certification Name</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="AWS Certified Solutions Architect"
                        placeholderTextColor="#64748b"
                        value={c.name}
                        onChangeText={(val) => updateCertField(idx, 'name', val)}
                      />

                      <Text style={styles.label}>Issuing Organization</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Amazon Web Services"
                        placeholderTextColor="#64748b"
                        value={c.issuer}
                        onChangeText={(val) => updateCertField(idx, 'issuer', val)}
                      />

                      <Text style={styles.label}>Date Received</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Dec 2024"
                        placeholderTextColor="#64748b"
                        value={c.date}
                        onChangeText={(val) => updateCertField(idx, 'date', val)}
                      />

                      <Text style={styles.label}>Verification Link / Credential URL (Optional)</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="credly.com/verify/123"
                        placeholderTextColor="#64748b"
                        value={c.link}
                        onChangeText={(val) => updateCertField(idx, 'link', val)}
                        autoCapitalize="none"
                      />
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 7: Custom Sections */}
            {activeTab === 'custom' && (
              <View style={styles.sectionForm}>
                <View style={styles.labelRow}>
                  <Text style={styles.sectionTitle}>Custom Sections</Text>
                  <TouchableOpacity style={styles.addBtn} onPress={addCustomSection}>
                    <Plus size={16} color="#38bdf8" style={{ marginRight: 4 }} />
                    <Text style={styles.addBtnText}>Add Section</Text>
                  </TouchableOpacity>
                </View>

                {customSections.length === 0 ? (
                  <Text style={styles.infoText}>Need an extra section like Languages, Publications, or Awards? Add it here.</Text>
                ) : (
                  customSections.map((sect, sectIdx) => (
                    <View key={sectIdx} style={styles.itemCard}>
                      <View style={styles.cardHeaderRow}>
                        <TextInput
                          style={[styles.input, { flex: 1, marginBottom: 0, fontWeight: 'bold', fontSize: 16 }]}
                          value={sect.sectionTitle}
                          onChangeText={(val) => updateCustomTitle(sectIdx, val)}
                        />
                        <TouchableOpacity onPress={() => removeCustomSection(sectIdx)} style={{ marginLeft: 10 }}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      {/* Items loop */}
                      {sect.items.map((item, itemIdx) => (
                        <View key={itemIdx} style={styles.customItemBox}>
                          <View style={styles.cardHeaderRow}>
                            <Text style={styles.customItemNumber}>Item #{itemIdx + 1}</Text>
                            <TouchableOpacity onPress={() => removeCustomItem(sectIdx, itemIdx)}>
                              <Trash2 size={14} color="#f87171" />
                            </TouchableOpacity>
                          </View>

                          <Text style={styles.label}>Title</Text>
                          <TextInput
                            style={styles.input}
                            placeholder="Spanish"
                            placeholderTextColor="#64748b"
                            value={item.title}
                            onChangeText={(val) => updateCustomItemField(sectIdx, itemIdx, 'title', val)}
                          />

                          <Text style={styles.label}>Subtitle / Proficiency / Level</Text>
                          <TextInput
                            style={styles.input}
                            placeholder="Native / Fluent"
                            placeholderTextColor="#64748b"
                            value={item.subtitle}
                            onChangeText={(val) => updateCustomItemField(sectIdx, itemIdx, 'subtitle', val)}
                          />

                          <Text style={styles.label}>Date / Year (Optional)</Text>
                          <TextInput
                            style={styles.input}
                            placeholder="2024"
                            placeholderTextColor="#64748b"
                            value={item.date}
                            onChangeText={(val) => updateCustomItemField(sectIdx, itemIdx, 'date', val)}
                          />

                          <Text style={styles.label}>Description (Optional)</Text>
                          <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Details about achievements..."
                            placeholderTextColor="#64748b"
                            multiline
                            value={item.description}
                            onChangeText={(val) => updateCustomItemField(sectIdx, itemIdx, 'description', val)}
                          />
                        </View>
                      ))}

                      <TouchableOpacity style={styles.addCustomItemBtn} onPress={() => addCustomItem(sectIdx)}>
                        <Plus size={14} color="#38bdf8" style={{ marginRight: 4 }} />
                        <Text style={styles.addCustomItemBtnText}>Add Item</Text>
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            )}

          </ScrollView>

          {/* Quick Real-time Preview Button */}
          <TouchableOpacity 
            style={styles.previewFloatBtn}
            onPress={async () => {
              const saved = await handleSave(false);
              if (saved) {
                router.push({
                  pathname: '/resume/preview',
                  params: { id }
                });
              }
            }}
          >
            <Eye size={20} color="#ffffff" style={{ marginRight: 8 }} />
            <Text style={styles.previewFloatBtnText}>Live Preview</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* MODAL: AI Summary Generator Parameters */}
      <Modal visible={aiSummaryModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>AI Professional Summary</Text>
            <Text style={styles.modalSubtitle}>
              Provide details about your career path, and our AI will build a professional summary layout for your resume header.
            </Text>

            <Text style={styles.modalLabel}>Job Title *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Senior Frontend Engineer"
              placeholderTextColor="#64748b"
              value={aiSummaryTitle}
              onChangeText={setAiSummaryTitle}
            />

            <Text style={styles.modalLabel}>Key Tech / Skills (Optional)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. React, TypeScript, Tailwind"
              placeholderTextColor="#64748b"
              value={aiSummarySkills}
              onChangeText={setAiSummarySkills}
            />

            <Text style={styles.modalLabel}>Years of Experience *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 5"
              placeholderTextColor="#64748b"
              value={aiSummaryYears}
              onChangeText={setAiSummaryYears}
              keyboardType="number-pad"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setAiSummaryModal(false)}>
                <Text style={styles.modalCloseBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalGenBtn} 
                onPress={handleTriggerAISummary}
                disabled={aiGenerating}
              >
                {aiGenerating ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <>
                    <Sparkles size={16} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.modalGenBtnText}>Generate</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    height: 90,
    paddingTop: 40,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  headerBack: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  setupContent: {
    padding: 24,
    flexGrow: 1,
    justifyContent: 'center',
  },
  setupTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f8fafc',
    textAlign: 'center',
    marginBottom: 8,
  },
  setupSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
  },
  setupCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 24,
  },
  setupCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#38bdf8',
    marginBottom: 8,
  },
  setupCardSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 16,
    marginBottom: 16,
  },
  parseInput: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#f8fafc',
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    height: 120,
    marginBottom: 16,
  },
  parseBtn: {
    flexDirection: 'row',
    backgroundColor: '#0284c7',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parseBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  pdfPickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#38bdf8',
    borderStyle: 'dashed',
    height: 48,
    paddingHorizontal: 16,
  },
  pdfPickBtnText: {
    color: '#38bdf8',
    fontSize: 14,
    fontWeight: '600',
  },
  manualBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  manualBtnText: {
    color: '#cbd5e1',
    fontSize: 14,
    fontWeight: '600',
  },
  tabBarContainer: {
    height: 50,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  tabBar: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: '100%',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#38bdf8',
  },
  tabButtonText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  tabButtonTextActive: {
    color: '#38bdf8',
  },
  formPanel: {
    padding: 24,
    paddingBottom: 120,
  },
  sectionForm: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 8,
    marginTop: 16,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1e293b',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 10,
    height: 44,
    color: '#f8fafc',
    paddingHorizontal: 12,
    fontSize: 14,
    marginBottom: 4,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  row: {
    flexDirection: 'row',
  },
  aiAssistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  aiAssistBtnText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  infoText: {
    color: '#64748b',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 32,
  },
  itemCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardHeaderNumber: {
    color: '#38bdf8',
    fontWeight: '700',
    fontSize: 13,
  },
  deleteIconBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: 10,
    borderRadius: 8,
  },
  customItemBox: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  customItemNumber: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  addCustomItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'rgba(56, 189, 248, 0.3)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 8,
  },
  addCustomItemBtnText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '600',
  },
  previewFloatBtn: {
    position: 'absolute',
    bottom: 24,
    left: '50%',
    transform: [{ translateX: -70 }],
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284c7',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  previewFloatBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 16,
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 12,
    color: '#cbd5e1',
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 12,
  },
  modalInput: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 8,
    height: 40,
    color: '#f8fafc',
    paddingHorizontal: 12,
    fontSize: 13,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 24,
    gap: 12,
  },
  modalCloseBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalCloseBtnText: {
    color: '#cbd5e1',
    fontWeight: '600',
    fontSize: 13,
  },
  modalGenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284c7',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalGenBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
});