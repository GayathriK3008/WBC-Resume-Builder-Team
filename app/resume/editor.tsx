import KeyboardAvoidingWrapper from "@/components/KeyboardAvoidingWrapper";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useAlert } from "@/src/hooks/useAlert";
import * as DocumentPicker from "expo-document-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Briefcase,
  ChevronRight,
  Code,
  Eye,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { useResumeStore } from "../../src/store/useResumeStore";

function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return { isDark, colors: Colors[colorScheme] };
}

const globalStyles = StyleSheet.create({
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  loadingOverlayContent: {
    backgroundColor: "rgba(30, 41, 59, 0.95)",
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    minWidth: 250,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  loadingOverlayText: {
    color: "#f8fafc",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 20,
    textAlign: "center",
  },
  loadingOverlaySubText: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
  },
});

// ─── Loading Overlay Component ────────────────────────────────────────────────
function LoadingOverlay({
  visible,
  message = "Processing...",
  subMessage = "",
}: {
  visible: boolean;
  message?: string;
  subMessage?: string;
}) {
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      const spin = Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      spin.start();
      return () => spin.stop();
    }
  }, [visible, spinAnim]);

  const spinInterpolation = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  if (!visible) return null;

  return (
    <View style={globalStyles.loadingOverlay}>
      <View style={globalStyles.loadingOverlayContent}>
        <Animated.View style={{ transform: [{ rotate: spinInterpolation }] }}>
          <RefreshCw size={36} color="#db4076" />
        </Animated.View>
        <Text style={globalStyles.loadingOverlayText}>{message}</Text>
        {subMessage ? (
          <Text style={globalStyles.loadingOverlaySubText}>{subMessage}</Text>
        ) : null}
      </View>
    </View>
  );
}

// ─── Skeleton Loader Component ────────────────────────────────────────────────
function SkeletonLoader({ isDark }: { isDark: boolean }) {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const bgColor = pulseAnim.interpolate({
    inputRange: [0.3, 1],
    outputRange: isDark ? ["#1e293b", "#334155"] : ["#e2e8f0", "#cbd5e1"],
  });

  const SkeletonBlock = ({
    width = "100%",
    height = 16,
  }: {
    width?: string | number;
    height?: number;
  }) => (
    <Animated.View
      style={{
        width: width as any,
        height,
        backgroundColor: bgColor as any,
        borderRadius: 8,
        marginBottom: 12,
      }}
    />
  );

  return (
    <View style={{ padding: 24 }}>
      <SkeletonBlock width="60%" height={24} />
      <SkeletonBlock width="100%" height={14} />
      <SkeletonBlock width="80%" height={14} />
      <View style={{ height: 16 }} />
      <SkeletonBlock width="40%" height={18} />
      <SkeletonBlock width="100%" height={44} />
      <SkeletonBlock width="100%" height={44} />
      <View style={{ height: 16 }} />
      <SkeletonBlock width="40%" height={18} />
      <SkeletonBlock width="100%" height={44} />
      <SkeletonBlock width="100%" height={44} />
    </View>
  );
}

export default function ResumeEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showAlert } = useAlert();
  const {
    currentResume,
    fetchResumeById,
    updateCurrentResume,
    generateAISummary,
    enhanceAIExperience,
    parseResumeText,
    parseResumeFile,
    parseResumeFiles,
    loading,
  } = useResumeStore();
  const { isDark, colors } = useTheme();
  const s = isDark ? darkStyles : lightStyles;

  // Active Wizard Tab
  const [activeTab, setActiveTab] = useState("basic");
  const [isNewResume, setIsNewResume] = useState(true);

  // Global Loading Overlay
  const [globalLoading, setGlobalLoading] = useState({
    visible: false,
    message: "",
    subMessage: "",
  });

  // Parse Text Input
  const [parseText, setParseText] = useState("");
  const [parsingLoading, setParsingLoading] = useState(false);

  // File Upload State (supports multiple files)
  const [selectedFiles, setSelectedFiles] = useState<
    { name: string; uri: string; mimeType: string }[]
  >([]);
  const [fileParsingLoading, setFileParsingLoading] = useState(false);

  // Form Fields State
  const [basicInfo, setBasicInfo] = useState({
    name: "",
    email: "",
    phone: "",
    website: "",
    location: "",
    summary: "",
  });
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [customSections, setCustomSections] = useState<any[]>([]);

  // AI Summary Generator Modal
  const [aiSummaryModal, setAiSummaryModal] = useState(false);
  const [aiSummaryTitle, setAiSummaryTitle] = useState("");
  const [aiSummarySkills, setAiSummarySkills] = useState("");
  const [aiSummaryYears, setAiSummaryYears] = useState("2");
  const [aiGenerating, setAiGenerating] = useState(false);

  // Fetch Resume Data on Load
  useEffect(() => {
    if (id) {
      loadResumeData(id);
    }
  }, [id]);

  const loadResumeData = async (resumeId: string) => {
    setGlobalLoading({
      visible: true,
      message: "Loading Resume...",
      subMessage: "Fetching your resume data",
    });
    const resume = await fetchResumeById(resumeId);
    setGlobalLoading({ visible: false, message: "", subMessage: "" });
    if (resume) {
      setBasicInfo(
        resume.basicInfo || {
          name: "",
          email: "",
          phone: "",
          website: "",
          location: "",
          summary: "",
        },
      );
      setEducation(resume.education || []);
      setExperience(resume.experience || []);
      setSkills(resume.skills || []);
      setProjects(resume.projects || []);
      setCertifications(resume.certifications || []);
      setCustomSections(resume.customSections || []);

      const hasContent =
        resume.experience?.length > 0 ||
        resume.education?.length > 0 ||
        resume.basicInfo?.summary;
      if (hasContent) {
        setIsNewResume(false);
        setActiveTab("basic");
      } else {
        setIsNewResume(true);
        setActiveTab("setup");
      }
    }
  };

  const handleSave = async (showNotification = true) => {
    setGlobalLoading({
      visible: true,
      message: "Saving Resume...",
      subMessage: "Please wait",
    });
    const success = await updateCurrentResume({
      basicInfo,
      education,
      experience,
      skills,
      projects,
      certifications,
      customSections,
    });
    setGlobalLoading({ visible: false, message: "", subMessage: "" });
    if (success && showNotification) {
      showAlert("Saved", "Resume saved successfully!");
    }
    return success;
  };

  // --- Resume Parsing Logic (Text) ---
  const handleParseSubmit = async () => {
    if (!parseText.trim()) {
      showAlert("Input Required", "Please paste your raw resume text first.");
      return;
    }
    setParsingLoading(true);
    setGlobalLoading({
      visible: true,
      message: "AI is Parsing Your Resume...",
      subMessage: "Extracting structured data from text",
    });
    const parsedData = await parseResumeText(parseText);
    setParsingLoading(false);
    setGlobalLoading({ visible: false, message: "", subMessage: "" });

    if (parsedData) {
      setBasicInfo(parsedData.basicInfo || basicInfo);
      setEducation(parsedData.education || []);
      setExperience(parsedData.experience || []);
      setSkills(parsedData.skills || []);
      setProjects(parsedData.projects || []);
      setCertifications(parsedData.certifications || []);

      showAlert(
        "Success",
        "AI structured your resume! Check the fields and save.",
      );
      setIsNewResume(false);
      setActiveTab("basic");
    } else {
      showAlert(
        "Parsing Error",
        "Failed to parse text. Please enter details manually.",
      );
    }
  };

  // --- Multi-File Picker (PDF, DOCX, Images, etc.) ---
  const handlePickFiles = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "image/png",
          "image/jpeg",
          "text/plain",
        ],
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newFiles = result.assets.map((file) => ({
          name: file.name,
          uri: file.uri,
          mimeType: file.mimeType || getMimeFromExt(file.name),
        }));

        // Filter duplicates by URI
        setSelectedFiles((prev) => {
          const existingUris = new Set(prev.map((f) => f.uri));
          const unique = newFiles.filter((f) => !existingUris.has(f.uri));
          return [...prev, ...unique];
        });
      }
    } catch (_err) {
      showAlert("Error", "Failed to pick files.");
    }
  };

  const removeFile = (uri: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.uri !== uri));
  };

  const getMimeFromExt = (fileName: string): string => {
    const ext = fileName?.split(".").pop()?.toLowerCase() || "pdf";
    const mimeMap: Record<string, string> = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      txt: "text/plain",
    };
    return mimeMap[ext] || "application/pdf";
  };

  const handleFilesParseSubmit = async () => {
    if (selectedFiles.length === 0) {
      showAlert("Input Required", "Please select at least one file first.");
      return;
    }

    setFileParsingLoading(true);
    setGlobalLoading({
      visible: true,
      message: `Analyzing ${selectedFiles.length} File${selectedFiles.length > 1 ? "s" : ""}...`,
      subMessage:
        "AI is analyzing all documents together for comprehensive data extraction",
    });

    // Send all files in a single API call for unified analysis
    const parsedData = await parseResumeFiles(selectedFiles);

    setFileParsingLoading(false);
    setGlobalLoading({ visible: false, message: "", subMessage: "" });

    if (parsedData) {
      setBasicInfo(parsedData.basicInfo || basicInfo);
      setEducation(parsedData.education || []);
      setExperience(parsedData.experience || []);
      setSkills(parsedData.skills || []);
      setProjects(parsedData.projects || []);
      setCertifications(parsedData.certifications || []);

      showAlert(
        "Success",
        `AI analyzed ${selectedFiles.length} file(s) together! Check the fields and save.`,
      );
      setIsNewResume(false);
      setActiveTab("basic");
    } else {
      const storeError = useResumeStore.getState().error;
      showAlert(
        "Parsing Error",
        storeError ||
          "Failed to parse files. Please try pasting text manually.",
      );
    }
  };

  // --- AI Assist Methods ---
  const handleTriggerAISummary = async () => {
    if (!aiSummaryTitle.trim()) {
      showAlert(
        "Title Required",
        "Enter target job title first (e.g., Senior Web Developer).",
      );
      return;
    }
    setAiGenerating(true);
    setGlobalLoading({
      visible: true,
      message: "Generating Professional Summary...",
      subMessage: "AI is crafting your summary",
    });
    const suggestedSummary = await generateAISummary(
      aiSummaryTitle,
      aiSummarySkills,
      parseInt(aiSummaryYears) || 0,
    );
    setAiGenerating(false);
    setGlobalLoading({ visible: false, message: "", subMessage: "" });

    if (suggestedSummary) {
      setBasicInfo({ ...basicInfo, summary: suggestedSummary });
      setAiSummaryModal(false);
      showAlert(
        "Summary Generated",
        "AI professional summary has been inserted.",
      );
    } else {
      showAlert("Error", "Failed to generate summary.");
    }
  };

  const handleEnhanceExperienceDescription = (index: number) => {
    const exp = experience[index];
    if (!exp.description.trim()) {
      showAlert(
        "Description Required",
        "Type a brief description of what you did first, then let AI enhance it.",
      );
      return;
    }

    showAlert(
      "Enhance with AI",
      "Optimize this description into professional, results-focused bullet points?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Enhance",
          onPress: async () => {
            setGlobalLoading({
              visible: true,
              message: "AI Enhancing Description...",
              subMessage: "Rewriting with action verbs",
            });
            const enhanced = await enhanceAIExperience(
              exp.description,
              exp.position,
            );
            setGlobalLoading({ visible: false, message: "", subMessage: "" });
            if (enhanced) {
              const updated = [...experience];
              updated[index].description = enhanced;
              setExperience(updated);
              showAlert("Success", "Description enhanced!");
            } else {
              showAlert("Error", "Failed to enhance description.");
            }
          },
        },
      ],
    );
  };

  // --- Array Add/Remove Helpers ---
  const addEducation = () => {
    setEducation([
      ...education,
      {
        school: "",
        degree: "",
        fieldOfStudy: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  };
  const removeEducation = (index: number) => {
    setEducation(education.filter((_: any, i: number) => i !== index));
  };
  const updateEducationField = (
    index: number,
    field: string,
    value: string,
  ) => {
    const updated = [...education];
    updated[index][field] = value;
    setEducation(updated);
  };

  const addExperience = () => {
    setExperience([
      ...experience,
      {
        company: "",
        position: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
        isCurrent: false,
      },
    ]);
  };
  const removeExperience = (index: number) => {
    setExperience(experience.filter((_: any, i: number) => i !== index));
  };
  const updateExperienceField = (
    index: number,
    field: string,
    value: string,
  ) => {
    const updated = [...experience];
    updated[index][field] = value;
    setExperience(updated);
  };

  const addSkill = () => {
    setSkills([...skills, { name: "" }]);
  };
  const removeSkill = (index: number) => {
    setSkills(skills.filter((_: any, i: number) => i !== index));
  };
  const updateSkillField = (index: number, field: string, value: string) => {
    const updated = [...skills];
    updated[index][field] = value;
    setSkills(updated);
  };

  const addProject = () => {
    setProjects([
      ...projects,
      { name: "", description: "", role: "", link: "", technologies: "" },
    ]);
  };
  const removeProject = (index: number) => {
    setProjects(projects.filter((_: any, i: number) => i !== index));
  };
  const updateProjectField = (index: number, field: string, value: string) => {
    const updated = [...projects];
    updated[index][field] = value;
    setProjects(updated);
  };

  const addCert = () => {
    setCertifications([
      ...certifications,
      { name: "", issuer: "", date: "", link: "" },
    ]);
  };
  const removeCert = (index: number) => {
    setCertifications(
      certifications.filter((_: any, i: number) => i !== index),
    );
  };
  const updateCertField = (index: number, field: string, value: string) => {
    const updated = [...certifications];
    updated[index][field] = value;
    setCertifications(updated);
  };

  const addCustomSection = () => {
    setCustomSections([
      ...customSections,
      {
        sectionTitle: "Custom Section",
        items: [{ title: "", subtitle: "", date: "", description: "" }],
      },
    ]);
  };
  const removeCustomSection = (index: number) => {
    setCustomSections(
      customSections.filter((_: any, i: number) => i !== index),
    );
  };
  const updateCustomTitle = (index: number, value: string) => {
    const updated = [...customSections];
    updated[index].sectionTitle = value;
    setCustomSections(updated);
  };
  const addCustomItem = (sectIdx: number) => {
    const updated = [...customSections];
    updated[sectIdx].items.push({
      title: "",
      subtitle: "",
      date: "",
      description: "",
    });
    setCustomSections(updated);
  };
  const removeCustomItem = (sectIdx: number, itemIdx: number) => {
    const updated = [...customSections];
    updated[sectIdx].items = updated[sectIdx].items.filter(
      (_: any, i: number) => i !== itemIdx,
    );
    setCustomSections(updated);
  };
  const updateCustomItemField = (
    sectIdx: number,
    itemIdx: number,
    field: string,
    value: string,
  ) => {
    const updated = [...customSections];
    updated[sectIdx].items[itemIdx][field] = value;
    setCustomSections(updated);
  };

  // Navigation tabs configurations
  const TABS = [
    { id: "basic", label: "Basic", icon: User },
    { id: "experience", label: "Work", icon: Briefcase },
    { id: "education", label: "Edu", icon: GraduationCap },
    { id: "skills", label: "Skills", icon: Code },
    { id: "projects", label: "Projects", icon: FileText },
    { id: "custom", label: "Custom", icon: Plus },
  ];

  if (loading && !currentResume) {
    return (
      <View style={s.center}>
        <SkeletonLoader isDark={isDark} />
      </View>
    );
  }

  return (
    <View style={s.container}>
      {/* Loading Overlay */}
      <LoadingOverlay
        visible={globalLoading.visible}
        message={globalLoading.message}
        subMessage={globalLoading.subMessage}
      />

      {/* Top Custom Header */}
      <View style={s.header}>
        <TouchableOpacity
          style={s.headerBack}
          onPress={() => router.replace("/(tabs)")}
        >
          <ArrowLeft size={20} color={s.headerTitle.color} />
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>
          {currentResume?.title || "Resume Builder"}
        </Text>

        <View style={s.headerActions}>
          <TouchableOpacity
            style={s.headerSaveBtn}
            onPress={() => handleSave(true)}
          >
            <Save size={18} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={s.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SETUP SCREEN: Choose Manual or Parse Resume */}
      {activeTab === "setup" && isNewResume && (
        <KeyboardAvoidingWrapper contentContainerStyle={s.setupContent}>
          <Text style={s.setupTitle}>Resume Setup</Text>
          <Text style={s.setupSubtitle}>
            Would you like to paste and parse an existing resume using AI,
            upload files (PDF, images), or start entering your details manually?
          </Text>

          {/* Option A: Parser Paste box */}
          <View style={s.setupCard}>
            <Text style={s.setupCardTitle}>
              Paste Existing Resume (Fastest)
            </Text>
            <Text style={s.setupCardSubtitle}>
              Paste your raw text (from Word, or LinkedIn Profile) and our AI
              will extract basic details, experience, education, and skills.
            </Text>

            <TextInput
              style={s.parseInput}
              placeholder="Paste resume content here..."
              placeholderTextColor={s.placeholder.color}
              multiline
              numberOfLines={8}
              value={parseText}
              onChangeText={setParseText}
            />

            <TouchableOpacity
              style={s.parseBtn}
              onPress={handleParseSubmit}
              disabled={parsingLoading}
            >
              {parsingLoading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <>
                  <Sparkles
                    size={18}
                    color="#ffffff"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={s.parseBtnText}>AI Parse Resume</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Option B: Upload Files (PDF, Images, etc.) */}
          <View style={s.setupCard}>
            <Text style={s.setupCardTitle}>Upload Files (PDF / Images)</Text>
            <Text style={s.setupCardSubtitle}>
              Upload PDF, DOCX, or multiple screenshot images (for multi-page
              resumes) and our AI will extract all data automatically.
            </Text>

            <TouchableOpacity style={s.pdfPickBtn} onPress={handlePickFiles}>
              <Upload
                size={20}
                color={s.pdfPickBtnText.color}
                style={{ marginRight: 8 }}
              />
              <Text style={s.pdfPickBtnText}>
                {selectedFiles.length > 0
                  ? `${selectedFiles.length} file(s) selected`
                  : "Choose Files"}
              </Text>
            </TouchableOpacity>

            {/* Selected files list */}
            {selectedFiles.length > 0 && (
              <View style={s.selectedFilesContainer}>
                {selectedFiles.map((file, idx) => (
                  <View key={file.uri + idx} style={s.selectedFileItem}>
                    <View style={s.selectedFileInfo}>
                      <ImageIcon
                        size={14}
                        color={colors.accent}
                        style={{ marginRight: 6 }}
                      />
                      <Text style={s.selectedFileName} numberOfLines={1}>
                        {file.name}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => removeFile(file.uri)}
                      style={s.removeFileBtn}
                    >
                      <X size={14} color="#f87171" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {selectedFiles.length > 0 && (
              <TouchableOpacity
                style={[s.parseBtn, { marginTop: 12 }]}
                onPress={handleFilesParseSubmit}
                disabled={fileParsingLoading}
              >
                {fileParsingLoading ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <>
                    <Sparkles
                      size={18}
                      color="#ffffff"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={s.parseBtnText}>
                      AI Parse{" "}
                      {selectedFiles.length > 0
                        ? `(${selectedFiles.length} files)`
                        : ""}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Option C: Manual builder */}
          <TouchableOpacity
            style={s.manualBtn}
            onPress={() => {
              setIsNewResume(false);
              setActiveTab("basic");
            }}
          >
            <Text style={s.manualBtnText}>Enter Manually from Scratch</Text>
            <ChevronRight size={18} color={s.manualBtnText.color} />
          </TouchableOpacity>
        </KeyboardAvoidingWrapper>
      )}

      {/* Main wizard layouts (Tabs selection bar) */}
      {activeTab !== "setup" && (
        <View style={{ flex: 1 }}>
          <View style={s.tabBarContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.tabBar}
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <TouchableOpacity
                    key={tab.id}
                    style={[s.tabButton, isActive && s.tabButtonActive]}
                    onPress={() => setActiveTab(tab.id)}
                  >
                    <Icon
                      size={16}
                      color={isActive ? colors.accent : s.tabButtonText.color}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        s.tabButtonText,
                        isActive && s.tabButtonTextActive,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Scrollable form panels */}
          <KeyboardAvoidingWrapper contentContainerStyle={s.formPanel}>
            {/* TABS 1: Basic Personal Info */}
            {activeTab === "basic" && (
              <View style={s.sectionForm}>
                <Text style={s.sectionTitle}>Basic Information</Text>

                <Text style={s.label}>Full Name</Text>
                <TextInput
                  style={s.input}
                  placeholder="Jane Doe"
                  placeholderTextColor={s.placeholder.color}
                  value={basicInfo.name}
                  onChangeText={(val: string) =>
                    setBasicInfo({ ...basicInfo, name: val })
                  }
                />

                <Text style={s.label}>Email Address</Text>
                <TextInput
                  style={s.input}
                  placeholder="jane.doe@example.com"
                  placeholderTextColor={s.placeholder.color}
                  value={basicInfo.email}
                  onChangeText={(val: string) =>
                    setBasicInfo({ ...basicInfo, email: val })
                  }
                  keyboardType="email-address"
                />

                <Text style={s.label}>Phone Number</Text>
                <TextInput
                  style={s.input}
                  placeholder="+1 (555) 123-4567"
                  placeholderTextColor={s.placeholder.color}
                  value={basicInfo.phone}
                  onChangeText={(val: string) =>
                    setBasicInfo({ ...basicInfo, phone: val })
                  }
                  keyboardType="phone-pad"
                />

                <Text style={s.label}>Location</Text>
                <TextInput
                  style={s.input}
                  placeholder="San Francisco, CA"
                  placeholderTextColor={s.placeholder.color}
                  value={basicInfo.location}
                  onChangeText={(val: string) =>
                    setBasicInfo({ ...basicInfo, location: val })
                  }
                />

                <Text style={s.label}>Website / Portfolio / LinkedIn</Text>
                <TextInput
                  style={s.input}
                  placeholder="linkedin.com/in/janedoe"
                  placeholderTextColor={s.placeholder.color}
                  value={basicInfo.website}
                  onChangeText={(val: string) =>
                    setBasicInfo({ ...basicInfo, website: val })
                  }
                  keyboardType="url"
                  autoCapitalize="none"
                />

                <View style={s.labelRow}>
                  <Text style={s.label}>Professional Summary</Text>
                  <TouchableOpacity
                    style={s.aiAssistBtn}
                    onPress={() => setAiSummaryModal(true)}
                  >
                    <Sparkles
                      size={13}
                      color="#db4076"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={s.aiAssistBtnText}>AI Suggest</Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={[s.input, s.textArea]}
                  placeholder="Results-driven professional..."
                  placeholderTextColor={s.placeholder.color}
                  multiline
                  numberOfLines={5}
                  value={basicInfo.summary}
                  onChangeText={(val: string) =>
                    setBasicInfo({ ...basicInfo, summary: val })
                  }
                />
              </View>
            )}

            {/* TABS 2: Experience */}
            {activeTab === "experience" && (
              <View style={s.sectionForm}>
                <View style={s.labelRow}>
                  <Text style={s.sectionTitle}>Work Experience</Text>
                  <TouchableOpacity style={s.addBtn} onPress={addExperience}>
                    <Plus
                      size={16}
                      color="#db4076"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={s.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {experience.length === 0 ? (
                  <Text style={s.infoText}>
                    No experience added yet. Click Add to insert.
                  </Text>
                ) : (
                  experience.map((exp: any, idx: number) => (
                    <View key={idx} style={s.itemCard}>
                      <View style={s.cardHeaderRow}>
                        <Text style={s.cardHeaderNumber}>
                          Position #{idx + 1}
                        </Text>
                        <TouchableOpacity onPress={() => removeExperience(idx)}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      <Text style={s.label}>Company Name</Text>
                      <TextInput
                        style={s.input}
                        placeholder="Google"
                        placeholderTextColor={s.placeholder.color}
                        value={exp.company}
                        onChangeText={(val: string) =>
                          updateExperienceField(idx, "company", val)
                        }
                      />

                      <Text style={s.label}>Job Title / Position</Text>
                      <TextInput
                        style={s.input}
                        placeholder="Software Engineer"
                        placeholderTextColor={s.placeholder.color}
                        value={exp.position}
                        onChangeText={(val: string) =>
                          updateExperienceField(idx, "position", val)
                        }
                      />

                      <View style={globalStyles.row}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text style={s.label}>Start Date</Text>
                          <TextInput
                            style={s.input}
                            placeholder="Jan 2022"
                            placeholderTextColor={s.placeholder.color}
                            value={exp.startDate}
                            onChangeText={(val: string) =>
                              updateExperienceField(idx, "startDate", val)
                            }
                          />
                        </View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                          <Text style={s.label}>End Date</Text>
                          <TextInput
                            style={s.input}
                            placeholder="Present"
                            placeholderTextColor={s.placeholder.color}
                            value={exp.endDate}
                            onChangeText={(val: string) =>
                              updateExperienceField(idx, "endDate", val)
                            }
                            editable={!exp.isCurrent}
                          />
                        </View>
                      </View>

                      <Text style={s.label}>Location (Optional)</Text>
                      <TextInput
                        style={s.input}
                        placeholder="Remote / San Jose, CA"
                        placeholderTextColor={s.placeholder.color}
                        value={exp.location}
                        onChangeText={(val: string) =>
                          updateExperienceField(idx, "location", val)
                        }
                      />

                      <View style={s.labelRow}>
                        <Text style={s.label}>Description / Bullet Points</Text>
                        <TouchableOpacity
                          style={s.aiAssistBtn}
                          onPress={() =>
                            handleEnhanceExperienceDescription(idx)
                          }
                        >
                          <Sparkles
                            size={13}
                            color="#db4076"
                            style={{ marginRight: 4 }}
                          />
                          <Text style={s.aiAssistBtnText}>AI Enhance</Text>
                        </TouchableOpacity>
                      </View>
                      <TextInput
                        style={[s.input, s.textArea]}
                        placeholder="- Managed deployments...\n- Developed API integrations..."
                        placeholderTextColor={s.placeholder.color}
                        multiline
                        numberOfLines={4}
                        value={exp.description}
                        onChangeText={(val: string) =>
                          updateExperienceField(idx, "description", val)
                        }
                      />
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 3: Education */}
            {activeTab === "education" && (
              <View style={s.sectionForm}>
                <View style={s.labelRow}>
                  <Text style={s.sectionTitle}>Education</Text>
                  <TouchableOpacity style={s.addBtn} onPress={addEducation}>
                    <Plus
                      size={16}
                      color="#db4076"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={s.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {education.length === 0 ? (
                  <Text style={s.infoText}>
                    No education added yet. Click Add to insert.
                  </Text>
                ) : (
                  education.map((edu: any, idx: number) => (
                    <View key={idx} style={s.itemCard}>
                      <View style={s.cardHeaderRow}>
                        <Text style={s.cardHeaderNumber}>
                          Degree #{idx + 1}
                        </Text>
                        <TouchableOpacity onPress={() => removeEducation(idx)}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      <Text style={s.label}>School / University</Text>
                      <TextInput
                        style={s.input}
                        placeholder="Stanford University"
                        placeholderTextColor={s.placeholder.color}
                        value={edu.school}
                        onChangeText={(val: string) =>
                          updateEducationField(idx, "school", val)
                        }
                      />

                      <Text style={s.label}>Degree (e.g. BS, MS)</Text>
                      <TextInput
                        style={s.input}
                        placeholder="Bachelor of Science"
                        placeholderTextColor={s.placeholder.color}
                        value={edu.degree}
                        onChangeText={(val: string) =>
                          updateEducationField(idx, "degree", val)
                        }
                      />

                      <Text style={s.label}>Field of Study / Major</Text>
                      <TextInput
                        style={s.input}
                        placeholder="Computer Science"
                        placeholderTextColor={s.placeholder.color}
                        value={edu.fieldOfStudy}
                        onChangeText={(val: string) =>
                          updateEducationField(idx, "fieldOfStudy", val)
                        }
                      />

                      <View style={globalStyles.row}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text style={s.label}>Start Year</Text>
                          <TextInput
                            style={s.input}
                            placeholder="2018"
                            placeholderTextColor={s.placeholder.color}
                            value={edu.startDate}
                            onChangeText={(val: string) =>
                              updateEducationField(idx, "startDate", val)
                            }
                          />
                        </View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                          <Text style={s.label}>End Year (or Expected)</Text>
                          <TextInput
                            style={s.input}
                            placeholder="2022"
                            placeholderTextColor={s.placeholder.color}
                            value={edu.endDate}
                            onChangeText={(val: string) =>
                              updateEducationField(idx, "endDate", val)
                            }
                          />
                        </View>
                      </View>

                      <Text style={s.label}>
                        Achievements / Extracurriculars (Optional)
                      </Text>
                      <TextInput
                        style={[s.input, s.textArea]}
                        placeholder="GPA 3.8/4.0. Selected as valedictorian..."
                        placeholderTextColor={s.placeholder.color}
                        multiline
                        value={edu.description}
                        onChangeText={(val: string) =>
                          updateEducationField(idx, "description", val)
                        }
                      />
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 4: Skills */}
            {activeTab === "skills" && (
              <View style={s.sectionForm}>
                <View style={s.labelRow}>
                  <Text style={s.sectionTitle}>Skills & Competencies</Text>
                  <TouchableOpacity style={s.addBtn} onPress={addSkill}>
                    <Plus
                      size={16}
                      color="#db4076"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={s.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {skills.length === 0 ? (
                  <Text style={s.infoText}>
                    No skills added yet. Add items below.
                  </Text>
                ) : (
                  skills.map((skill: any, idx: number) => (
                    <View
                      key={idx}
                      style={[
                        globalStyles.row,
                        { marginBottom: 12, alignItems: "center" },
                      ]}
                    >
                      <TextInput
                        style={[
                          s.input,
                          { flex: 1, marginBottom: 0, marginRight: 10 },
                        ]}
                        placeholder="JavaScript / Project Management"
                        placeholderTextColor={s.placeholder.color}
                        value={skill.name}
                        onChangeText={(val: string) =>
                          updateSkillField(idx, "name", val)
                        }
                      />
                      <TouchableOpacity
                        onPress={() => removeSkill(idx)}
                        style={s.deleteIconBtn}
                      >
                        <Trash2 size={16} color="#f87171" />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 5: Projects */}
            {activeTab === "projects" && (
              <View style={s.sectionForm}>
                <View style={s.labelRow}>
                  <Text style={s.sectionTitle}>Key Projects</Text>
                  <TouchableOpacity style={s.addBtn} onPress={addProject}>
                    <Plus
                      size={16}
                      color="#db4076"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={s.addBtnText}>Add</Text>
                  </TouchableOpacity>
                </View>

                {projects.length === 0 ? (
                  <Text style={s.infoText}>No projects added yet.</Text>
                ) : (
                  projects.map((proj: any, idx: number) => (
                    <View key={idx} style={s.itemCard}>
                      <View style={s.cardHeaderRow}>
                        <Text style={s.cardHeaderNumber}>
                          Project #{idx + 1}
                        </Text>
                        <TouchableOpacity onPress={() => removeProject(idx)}>
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      <Text style={s.label}>Project Name</Text>
                      <TextInput
                        style={s.input}
                        placeholder="E-commerce Native App"
                        placeholderTextColor={s.placeholder.color}
                        value={proj.name}
                        onChangeText={(val: string) =>
                          updateProjectField(idx, "name", val)
                        }
                      />

                      <Text style={s.label}>
                        Your Role (e.g. Lead, Developer)
                      </Text>
                      <TextInput
                        style={s.input}
                        placeholder="Full Stack Developer"
                        placeholderTextColor={s.placeholder.color}
                        value={proj.role}
                        onChangeText={(val: string) =>
                          updateProjectField(idx, "role", val)
                        }
                      />

                      <Text style={s.label}>
                        Technologies Used (comma separated)
                      </Text>
                      <TextInput
                        style={s.input}
                        placeholder="React Native, Node.js, Redux"
                        placeholderTextColor={s.placeholder.color}
                        value={proj.technologies}
                        onChangeText={(val: string) =>
                          updateProjectField(idx, "technologies", val)
                        }
                      />

                      <Text style={s.label}>
                        Project Link / Github URL (Optional)
                      </Text>
                      <TextInput
                        style={s.input}
                        placeholder="github.com/myname/project"
                        placeholderTextColor={s.placeholder.color}
                        value={proj.link}
                        onChangeText={(val: string) =>
                          updateProjectField(idx, "link", val)
                        }
                        autoCapitalize="none"
                      />

                      <Text style={s.label}>Description</Text>
                      <TextInput
                        style={[s.input, s.textArea]}
                        placeholder="Implemented Redux store... Built responsive interfaces."
                        placeholderTextColor={s.placeholder.color}
                        multiline
                        numberOfLines={3}
                        value={proj.description}
                        onChangeText={(val: string) =>
                          updateProjectField(idx, "description", val)
                        }
                      />
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TABS 6: Custom Sections */}
            {activeTab === "custom" && (
              <View style={s.sectionForm}>
                <View style={s.labelRow}>
                  <Text style={s.sectionTitle}>Custom Sections</Text>
                  <TouchableOpacity style={s.addBtn} onPress={addCustomSection}>
                    <Plus
                      size={16}
                      color="#db4076"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={s.addBtnText}>Add Section</Text>
                  </TouchableOpacity>
                </View>

                {customSections.length === 0 ? (
                  <Text style={s.infoText}>
                    Need an extra section like Languages, Publications, or
                    Awards? Add it here.
                  </Text>
                ) : (
                  customSections.map((sect: any, sectIdx: number) => (
                    <View key={sectIdx} style={s.itemCard}>
                      <View style={s.cardHeaderRow}>
                        <TextInput
                          style={[
                            s.input,
                            {
                              flex: 1,
                              marginBottom: 0,
                              fontWeight: "bold",
                              fontSize: 16,
                            },
                          ]}
                          value={sect.sectionTitle}
                          onChangeText={(val: string) =>
                            updateCustomTitle(sectIdx, val)
                          }
                        />
                        <TouchableOpacity
                          onPress={() => removeCustomSection(sectIdx)}
                          style={{ marginLeft: 10 }}
                        >
                          <Trash2 size={16} color="#f87171" />
                        </TouchableOpacity>
                      </View>

                      {sect.items.map((item: any, itemIdx: number) => (
                        <View key={itemIdx} style={s.customItemBox}>
                          <View style={s.cardHeaderRow}>
                            <Text style={s.customItemNumber}>
                              Item #{itemIdx + 1}
                            </Text>
                            <TouchableOpacity
                              onPress={() => removeCustomItem(sectIdx, itemIdx)}
                            >
                              <Trash2 size={14} color="#f87171" />
                            </TouchableOpacity>
                          </View>

                          <Text style={s.label}>Title</Text>
                          <TextInput
                            style={s.input}
                            placeholder="Spanish"
                            placeholderTextColor={s.placeholder.color}
                            value={item.title}
                            onChangeText={(val: string) =>
                              updateCustomItemField(
                                sectIdx,
                                itemIdx,
                                "title",
                                val,
                              )
                            }
                          />

                          <Text style={s.label}>
                            Subtitle / Proficiency / Level
                          </Text>
                          <TextInput
                            style={s.input}
                            placeholder="Native / Fluent"
                            placeholderTextColor={s.placeholder.color}
                            value={item.subtitle}
                            onChangeText={(val: string) =>
                              updateCustomItemField(
                                sectIdx,
                                itemIdx,
                                "subtitle",
                                val,
                              )
                            }
                          />

                          <Text style={s.label}>Date / Year (Optional)</Text>
                          <TextInput
                            style={s.input}
                            placeholder="2024"
                            placeholderTextColor={s.placeholder.color}
                            value={item.date}
                            onChangeText={(val: string) =>
                              updateCustomItemField(
                                sectIdx,
                                itemIdx,
                                "date",
                                val,
                              )
                            }
                          />

                          <Text style={s.label}>Description (Optional)</Text>
                          <TextInput
                            style={[s.input, s.textArea]}
                            placeholder="Details about achievements..."
                            placeholderTextColor={s.placeholder.color}
                            multiline
                            value={item.description}
                            onChangeText={(val: string) =>
                              updateCustomItemField(
                                sectIdx,
                                itemIdx,
                                "description",
                                val,
                              )
                            }
                          />
                        </View>
                      ))}

                      <TouchableOpacity
                        style={s.addCustomItemBtn}
                        onPress={() => addCustomItem(sectIdx)}
                      >
                        <Plus
                          size={14}
                          color="#db4076"
                          style={{ marginRight: 4 }}
                        />
                        <Text style={s.addCustomItemBtnText}>Add Item</Text>
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            )}
          </KeyboardAvoidingWrapper>

          {/* Quick Real-time Preview Button */}
          <TouchableOpacity
            style={s.previewFloatBtn}
            onPress={async () => {
              const saved = await handleSave(false);
              if (saved) {
                router.push({
                  pathname: "/resume/preview",
                  params: { id },
                });
              }
            }}
          >
            <Eye size={20} color="#ffffff" style={{ marginRight: 8 }} />
            <Text style={s.previewFloatBtnText}>Live Preview</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* MODAL: AI Summary Generator Parameters */}
      <Modal visible={aiSummaryModal} animationType="slide" transparent>
        <KeyboardAvoidingWrapper
          scrollable={false}
          contentContainerStyle={s.modalOverlay}
        >
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={s.modalContent}>
              <Text style={s.modalTitle}>AI Professional Summary</Text>
              <Text style={s.modalSubtitle}>
                Provide details about your career path, and our AI will build a
                professional summary layout for your resume header.
              </Text>

              <Text style={s.modalLabel}>Job Title *</Text>
              <TextInput
                style={s.modalInput}
                placeholder="e.g. Senior Frontend Engineer"
                placeholderTextColor={s.placeholder.color}
                value={aiSummaryTitle}
                onChangeText={setAiSummaryTitle}
              />

              <Text style={s.modalLabel}>Key Tech / Skills (Optional)</Text>
              <TextInput
                style={s.modalInput}
                placeholder="e.g. React, TypeScript, Tailwind"
                placeholderTextColor={s.placeholder.color}
                value={aiSummarySkills}
                onChangeText={setAiSummarySkills}
              />

              <Text style={s.modalLabel}>Years of Experience *</Text>
              <TextInput
                style={s.modalInput}
                placeholder="e.g. 5"
                placeholderTextColor={s.placeholder.color}
                value={aiSummaryYears}
                onChangeText={setAiSummaryYears}
                keyboardType="number-pad"
              />

              <View style={s.modalActions}>
                <TouchableOpacity
                  style={s.modalCloseBtn}
                  onPress={() => setAiSummaryModal(false)}
                >
                  <Text style={s.modalCloseBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.modalGenBtn}
                  onPress={handleTriggerAISummary}
                  disabled={aiGenerating}
                >
                  {aiGenerating ? (
                    <ActivityIndicator color="#ffffff" size="small" />
                  ) : (
                    <>
                      <Sparkles
                        size={16}
                        color="#ffffff"
                        style={{ marginRight: 6 }}
                      />
                      <Text style={s.modalGenBtnText}>Generate</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingWrapper>
      </Modal>
    </View>
  );
}

// ─── Dark Styles (original dark theme) ─────────────────────────────────────────
const darkStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  center: {
    ...globalStyles.center,
    backgroundColor: "#0f172a",
  },
  placeholder: { color: "#64748b" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1e293b",
    height: 90,
    paddingTop: 40,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  headerBack: { padding: 8 },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f8fafc",
    flex: 1,
    textAlign: "left",
    marginHorizontal: 12,
  },
  headerActions: { flexDirection: "row", alignItems: "center" },
  headerSaveBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#db4076",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saveBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  setupContent: { padding: 24, flexGrow: 1, justifyContent: "center" },
  setupTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 8,
  },
  setupSubtitle: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 32,
  },
  setupCard: {
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    marginBottom: 24,
  },
  setupCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#db4076",
    marginBottom: 8,
  },
  setupCardSubtitle: {
    fontSize: 12,
    color: "#94a3b8",
    lineHeight: 16,
    marginBottom: 16,
  },
  parseInput: {
    backgroundColor: "#1e293b",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    color: "#f8fafc",
    padding: 12,
    fontSize: 14,
    textAlignVertical: "top",
    height: 120,
    marginBottom: 16,
  },
  parseBtn: {
    flexDirection: "row",
    backgroundColor: "#db4076",
    borderRadius: 12,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  parseBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  pdfPickBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1e293b",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#db4076",
    borderStyle: "dashed",
    height: 48,
    paddingHorizontal: 16,
  },
  pdfPickBtnText: { color: "#db4076", fontSize: 14, fontWeight: "600" },
  selectedFilesContainer: { marginTop: 12, gap: 8 },
  selectedFileItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#334155",
  },
  selectedFileInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  selectedFileName: {
    color: "#cbd5e1",
    fontSize: 13,
    flex: 1,
  },
  removeFileBtn: {
    padding: 4,
  },
  manualBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#334155",
  },
  manualBtnText: { color: "#cbd5e1", fontSize: 14, fontWeight: "600" },
  tabBarContainer: {
    height: 50,
    backgroundColor: "#1e293b",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  tabBar: { alignItems: "center", paddingHorizontal: 12 },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    height: "100%",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabButtonActive: { borderBottomColor: "#db4076" },
  tabButtonText: { color: "#94a3b8", fontSize: 13, fontWeight: "600" },
  tabButtonTextActive: { color: "#db4076" },
  formPanel: { padding: 24, paddingBottom: 120 },
  sectionForm: { width: "100%" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: 8,
    marginTop: 16,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#1e293b",
    borderColor: "#334155",
    borderWidth: 1,
    borderRadius: 10,
    height: 44,
    color: "#f8fafc",
    paddingHorizontal: 12,
    fontSize: 14,
    marginBottom: 4,
  },
  textArea: { height: 100, textAlignVertical: "top", paddingTop: 10 },
  aiAssistBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(219, 64, 118, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  aiAssistBtnText: { color: "#db4076", fontSize: 11, fontWeight: "700" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(219, 64, 118, 0.12)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: { color: "#db4076", fontSize: 12, fontWeight: "700" },
  infoText: {
    color: "#64748b",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 32,
  },
  itemCard: {
    backgroundColor: "rgba(30, 41, 59, 0.5)",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.03)",
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardHeaderNumber: { color: "#db4076", fontWeight: "700", fontSize: 13 },
  deleteIconBtn: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    padding: 10,
    borderRadius: 8,
  },
  customItemBox: {
    backgroundColor: "#0f172a",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  customItemNumber: { color: "#94a3b8", fontSize: 11, fontWeight: "600" },
  addCustomItemBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderColor: "rgba(219, 64, 118, 0.3)",
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 8,
  },
  addCustomItemBtnText: { color: "#db4076", fontSize: 12, fontWeight: "600" },
  previewFloatBtn: {
    position: "absolute",
    bottom: 24,
    left: "50%",
    transform: [{ translateX: -70 }],
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#db4076",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: "#db4076",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  previewFloatBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: "#1e293b",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#334155",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 12,
    color: "#94a3b8",
    lineHeight: 16,
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 12,
    color: "#cbd5e1",
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 12,
  },
  modalInput: {
    backgroundColor: "#0f172a",
    borderColor: "#334155",
    borderWidth: 1,
    borderRadius: 8,
    height: 40,
    color: "#f8fafc",
    paddingHorizontal: 12,
    fontSize: 13,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 24,
    gap: 12,
  },
  modalCloseBtn: {
    backgroundColor: "#334155",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalCloseBtnText: { color: "#cbd5e1", fontWeight: "600", fontSize: 13 },
  modalGenBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#db4076",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalGenBtnText: { color: "#ffffff", fontWeight: "700", fontSize: 13 },
});

// ─── Light Styles (matching login/register pattern) ────────────────────────────
const lightStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  center: {
    ...globalStyles.center,
    backgroundColor: "#f8fafc",
  },
  placeholder: { color: "#94a3b8" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    height: 90,
    paddingTop: 40,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerBack: { padding: 8 },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    flex: 1,
    textAlign: "left",
    marginHorizontal: 12,
  },
  headerActions: { flexDirection: "row", alignItems: "center" },
  headerSaveBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#db4076",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saveBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  setupContent: { padding: 24, flexGrow: 1, justifyContent: "center" },
  setupTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    marginBottom: 8,
  },
  setupSubtitle: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 32,
  },
  setupCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  setupCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#db4076",
    marginBottom: 8,
  },
  setupCardSubtitle: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 16,
    marginBottom: 16,
  },
  parseInput: {
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    color: "#0f172a",
    padding: 12,
    fontSize: 14,
    textAlignVertical: "top",
    height: 120,
    marginBottom: 16,
  },
  parseBtn: {
    flexDirection: "row",
    backgroundColor: "#db4076",
    borderRadius: 12,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  parseBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  pdfPickBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#db4076",
    borderStyle: "dashed",
    height: 48,
    paddingHorizontal: 16,
  },
  pdfPickBtnText: { color: "#db4076", fontSize: 14, fontWeight: "600" },
  selectedFilesContainer: { marginTop: 12, gap: 8 },
  selectedFileItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f1f5f9",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  selectedFileInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  selectedFileName: {
    color: "#334155",
    fontSize: 13,
    flex: 1,
  },
  removeFileBtn: {
    padding: 4,
  },
  manualBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  manualBtnText: { color: "#475569", fontSize: 14, fontWeight: "600" },
  tabBarContainer: {
    height: 50,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  tabBar: { alignItems: "center", paddingHorizontal: 12 },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    height: "100%",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabButtonActive: { borderBottomColor: "#db4076" },
  tabButtonText: { color: "#94a3b8", fontSize: 13, fontWeight: "600" },
  tabButtonTextActive: { color: "#db4076" },
  formPanel: { padding: 24, paddingBottom: 120 },
  sectionForm: { width: "100%" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
    marginTop: 16,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f1f5f9",
    borderColor: "#cbd5e1",
    borderWidth: 1,
    borderRadius: 10,
    height: 44,
    color: "#0f172a",
    paddingHorizontal: 12,
    fontSize: 14,
    marginBottom: 4,
  },
  textArea: { height: 100, textAlignVertical: "top", paddingTop: 10 },
  aiAssistBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(219, 64, 118, 0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  aiAssistBtnText: { color: "#db4076", fontSize: 11, fontWeight: "700" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(219, 64, 118, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: { color: "#db4076", fontSize: 12, fontWeight: "700" },
  infoText: {
    color: "#94a3b8",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 32,
  },
  itemCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardHeaderNumber: { color: "#db4076", fontWeight: "700", fontSize: 13 },
  deleteIconBtn: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    padding: 10,
    borderRadius: 8,
  },
  customItemBox: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  customItemNumber: { color: "#64748b", fontSize: 11, fontWeight: "600" },
  addCustomItemBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderColor: "rgba(219, 64, 118, 0.3)",
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 8,
  },
  addCustomItemBtnText: { color: "#db4076", fontSize: 12, fontWeight: "600" },
  previewFloatBtn: {
    position: "absolute",
    bottom: 24,
    left: "50%",
    transform: [{ translateX: -70 }],
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#db4076",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: "#db4076",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  previewFloatBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 16,
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 12,
  },
  modalInput: {
    backgroundColor: "#f1f5f9",
    borderColor: "#cbd5e1",
    borderWidth: 1,
    borderRadius: 8,
    height: 40,
    color: "#0f172a",
    paddingHorizontal: 12,
    fontSize: 13,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 24,
    gap: 12,
  },
  modalCloseBtn: {
    backgroundColor: "#e2e8f0",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalCloseBtnText: { color: "#475569", fontWeight: "600", fontSize: 13 },
  modalGenBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#db4076",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalGenBtnText: { color: "#ffffff", fontWeight: "700", fontSize: 13 },
});
