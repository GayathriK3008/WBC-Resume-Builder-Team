import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Share2 } from "lucide-react-native";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useResumeStore } from "../../src/store/useResumeStore";

function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return { isDark, colors: Colors[colorScheme] };
}

const TEMPLATE_MODES = [
  { id: "classic", label: "Classic", group: "Basic" },
  { id: "modern", label: "Modern", group: "Basic" },
  { id: "minimalist", label: "Minimal", group: "Basic" },
  { id: "creative", label: "Creative", group: "Basic" },
  { id: "professional", label: "Pro Clean", group: "Premium" },
  { id: "executive", label: "Executive", group: "Premium" },
  { id: "compact", label: "Compact", group: "Premium" },
  { id: "elegant", label: "Elegant", group: "Premium" },

  // Additional templates
  { id: "atsPro", label: "ATS Pro", group: "Premium" },
  { id: "techModern", label: "Tech Modern", group: "Premium" },
  { id: "developer", label: "Developer", group: "Premium" },
  { id: "corporate", label: "Corporate", group: "Basic" },
  { id: "startup", label: "Startup Edge", group: "Premium" },
  { id: "twoColumnPro", label: "Two Column Pro", group: "Premium" },
  { id: "timeline", label: "Career Timeline", group: "Premium" },
  { id: "boldHeader", label: "Bold Header", group: "Premium" },
  { id: "academic", label: "Academic Research", group: "Basic" },
  { id: "designer", label: "Designer", group: "Premium" },
  { id: "dataAnalyst", label: "Data Analyst", group: "Premium" },
  { id: "international", label: "International", group: "Basic" },
  { id: "freshGraduate", label: "Fresh Graduate", group: "Basic" },
  { id: "monochrome", label: "Monochrome", group: "Basic" },
  { id: "infographic", label: "Infographic", group: "Premium" },
];

export default function PreviewScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { currentResume, updateCurrentResume } = useResumeStore();
  const [activeTemplate, setActiveTemplate] = useState(
    currentResume?.templateId || "classic",
  );
  const { isDark, colors } = useTheme();

  if (!currentResume) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          No active resume data found.
        </Text>
      </View>
    );
  }

  const handleSwitchTemplate = async (templateId: string) => {
    setActiveTemplate(templateId);
    await updateCurrentResume({ templateId });
  };

  const handleExportNavigate = () => {
    router.push({
      pathname: "/resume/export",
      params: { id },
    });
  };

  const {
    basicInfo,
    education = [],
    experience = [],
    skills = [],
    projects = [],
    certifications = [],
    customSections = [],
  } = currentResume;

  // Font style logic per template
  const serifTemplates = [
    "classic",
    "minimalist",
    "executive",
    "academic",
    "international",
    "monochrome",
  ];

  const isSerif = serifTemplates.includes(activeTemplate);

  const isSans = !isSerif;
  const fontStyle = isSerif ? styles.serifText : styles.sansText;
  const boldStyle = isSerif ? styles.serifBold : styles.sansBold;

  const originalTemplates = [
    "classic",
    "modern",
    "minimalist",
    "creative",
    "professional",
    "executive",
    "compact",
    "elegant",
  ];

  const isNewTemplate = !originalTemplates.includes(activeTemplate);

  // Template-specific accent colors
  const accentColors: Record<string, string> = {
    // Original templates
    modern: "#1e3a8a",
    classic: "#111111",
    minimalist: "#222222",
    creative: "#764ba2",
    professional: "#065f46",
    executive: "#d97706",
    compact: "#1e3a8a",
    elegant: "#be185d",

    // New templates
    atsPro: "#1d4ed8",
    techModern: "#0891b2",
    developer: "#0f766e",
    corporate: "#334155",
    startup: "#7c3aed",
    twoColumnPro: "#1e40af",
    timeline: "#0d9488",
    boldHeader: "#9333ea",
    academic: "#78350f",
    designer: "#db2777",
    dataAnalyst: "#0369a1",
    international: "#475569",
    freshGraduate: "#16a34a",
    monochrome: "#262626",
    infographic: "#ea5800",
  };

  const getAccentColor = () => accentColors[activeTemplate] || "#111111";

  const headerColors: Record<string, string> = {
    // Original templates
    creative: "#764ba2",
    professional: "#065f46",
    executive: "#292524",
    elegant: "#831843",

    // New templates
    developer: "#0f766e",
    startup: "#7c3aed",
    timeline: "#0d9488",
    boldHeader: "#9333ea",
    designer: "#db2777",
    dataAnalyst: "#0369a1",
    infographic: "#ea5800",
  };

  const getHeaderBg = () => headerColors[activeTemplate] || null;

  const headerBg = getHeaderBg();
  const accentColor = getAccentColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Custom Header matching editor style */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: isDark ? "#1e293b" : "#ffffff",
            borderBottomColor: isDark ? "rgba(255,255,255,0.05)" : "#e2e8f0",
          },
        ]}
      >
        <TouchableOpacity
          style={styles.headerBack}
          onPress={() => router.back()}
        >
          <ArrowLeft size={20} color={isDark ? "#f8fafc" : "#0f172a"} />
        </TouchableOpacity>
        <Text
          style={[
            styles.headerTitle,
            { color: isDark ? "#f8fafc" : "#0f172a" },
          ]}
          numberOfLines={1}
        >
          Live Preview
        </Text>
      </View>

      {/* Template Selector Row */}
      <View
        style={[
          styles.topSelector,
          {
            backgroundColor: isDark ? "#1e293b" : "#f1f5f9",
            borderBottomColor: isDark ? "rgba(255,255,255,0.05)" : "#e2e8f0",
          },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.selectorRow}
        >
          {TEMPLATE_MODES.map((mode) => (
            <TouchableOpacity
              key={mode.id}
              style={[
                styles.modeButton,
                {
                  backgroundColor:
                    activeTemplate === mode.id
                      ? accentColor
                      : isDark
                        ? "#0f172a"
                        : "#ffffff",
                  borderColor:
                    activeTemplate === mode.id
                      ? accentColor
                      : isDark
                        ? "#334155"
                        : "#e2e8f0",
                },
              ]}
              onPress={() => handleSwitchTemplate(mode.id)}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  {
                    color:
                      activeTemplate === mode.id ? "#ffffff" : colors.textMuted,
                  },
                ]}
              >
                {mode.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Styled Resume Preview Container */}
      <ScrollView contentContainerStyle={styles.previewScroll}>
        <View
          style={[
            styles.resumeSheet,
            { backgroundColor: "#ffffff" },
            activeTemplate === "minimalist" && styles.sheetMinimalist,
            headerBg && styles.sheetContainer,
            activeTemplate === "compact" && styles.sheetCompact,
          ]}
        >
          {/* HEADER - Different styles per template */}
          {headerBg ? (
            /* Gradient/Banner headers: Creative, Professional, Executive, Elegant */
            <View style={[styles.bannerHeader, { backgroundColor: headerBg }]}>
              <Text
                style={[
                  styles.bannerName,
                  activeTemplate === "executive" && {
                    color: "#fef3c7",
                    letterSpacing: 1.5,
                  },
                  activeTemplate === "elegant" && { letterSpacing: 0.5 },
                ]}
              >
                {basicInfo.name || "Your Name"}
              </Text>
              {experience[0]?.position ? (
                <Text
                  style={[
                    styles.bannerTitle,
                    activeTemplate === "professional" && { color: "#a7f3d0" },
                    activeTemplate === "executive" && {
                      color: "#fde68a",
                      fontStyle: "italic",
                    },
                    activeTemplate === "elegant" && { color: "#fbcfe8" },
                  ]}
                >
                  {experience[0].position}
                </Text>
              ) : null}
              <Text style={styles.bannerContact}>
                {basicInfo.email}{" "}
                {basicInfo.phone ? ` | ${basicInfo.phone}` : ""}
                {basicInfo.location ? ` | ${basicInfo.location}` : ""}
              </Text>
            </View>
          ) : activeTemplate === "compact" ? (
            /* Compact: minimal left-aligned header */
            <View style={styles.compactHeader}>
              <Text style={[styles.compactName, { color: "#1e3a8a" }]}>
                {basicInfo.name || "Your Name"}
              </Text>
              {experience[0]?.position ? (
                <Text style={styles.compactTitle}>
                  {experience[0].position}
                </Text>
              ) : null}
              <View style={styles.compactContact}>
                <Text style={styles.compactContactText}>{basicInfo.email}</Text>
                {basicInfo.phone ? (
                  <Text style={styles.compactContactText}>
                    {" "}
                    • {basicInfo.phone}
                  </Text>
                ) : null}
                {basicInfo.location ? (
                  <Text style={styles.compactContactText}>
                    {" "}
                    • {basicInfo.location}
                  </Text>
                ) : null}
              </View>
              <View style={styles.compactDivider} />
            </View>
          ) : (
            /* Classic / Modern / Minimalist: standard headers */
            <View
              style={[
                styles.resumeHeader,
                activeTemplate === "classic" && styles.headerClassic,
                activeTemplate === "minimalist" && styles.headerMinimalist,
                activeTemplate === "modern" && {
                  borderBottomColor: "#1e3a8a",
                  borderBottomWidth: 3,
                },
              ]}
            >
              <Text
                style={[
                  styles.candidateName,
                  fontStyle,
                  boldStyle,
                  activeTemplate === "modern" && {
                    color: "#1e3a8a",
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  },
                  activeTemplate === "classic" && { textAlign: "center" },
                ]}
              >
                {basicInfo.name || "Your Name"}
              </Text>
              {activeTemplate === "modern" && experience[0]?.position ? (
                <Text style={[styles.candidateTitle, { color: "#4b5563" }]}>
                  {experience[0].position}
                </Text>
              ) : null}
              <Text
                style={[
                  styles.candidateContact,
                  fontStyle,
                  { color: isSerif ? "#555555" : "#64748b" },
                ]}
              >
                {basicInfo.email}{" "}
                {basicInfo.phone ? ` • ${basicInfo.phone}` : ""}
              </Text>
              <Text
                style={[
                  styles.candidateContact,
                  fontStyle,
                  { color: isSerif ? "#555555" : "#64748b" },
                ]}
              >
                {basicInfo.location}{" "}
                {basicInfo.website ? ` • ${basicInfo.website}` : ""}
              </Text>
            </View>
          )}

          {/* BODY CONTENT */}
          <View
            style={[
              styles.resumeBody,
              (activeTemplate === "elegant" ||
                activeTemplate === "twoColumnPro") &&
                styles.elegantBody,
              activeTemplate === "professional" && { padding: 20 },
              activeTemplate === "executive" && { padding: 28 },
            ]}
          >
            {/* Two-column layout for Elegant */}
            {activeTemplate === "elegant" ||
            activeTemplate === "twoColumnPro" ? (
              <View style={styles.elegantRow}>
                {/* Left Column */}
                <View style={styles.elegantLeft}>
                  {skills.length > 0 && (
                    <View style={styles.section}>
                      <Text
                        style={[
                          styles.sectionTitle,
                          fontStyle,
                          boldStyle,
                          { color: "#be185d" },
                        ]}
                      >
                        Skills
                      </Text>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: "#fbcfe8", height: 2 },
                        ]}
                      />
                      <View style={styles.skillsElegantBox}>
                        {skills.map((s, idx) => (
                          <Text
                            key={idx}
                            style={[
                              styles.bodyText,
                              fontStyle,
                              {
                                color: "#831843",
                                fontWeight: "600",
                                fontSize: 12,
                                marginBottom: 4,
                              },
                            ]}
                          >
                            • {s.name}
                            {s.level ? ` (${s.level})` : ""}
                          </Text>
                        ))}
                      </View>
                    </View>
                  )}
                  {education.length > 0 && (
                    <View style={styles.section}>
                      <Text
                        style={[
                          styles.sectionTitle,
                          fontStyle,
                          boldStyle,
                          { color: "#be185d" },
                        ]}
                      >
                        Education
                      </Text>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: "#fbcfe8", height: 2 },
                        ]}
                      />
                      {education.map((edu, idx) => (
                        <View key={idx} style={styles.itemBlock}>
                          <Text
                            style={[
                              styles.itemTitle,
                              fontStyle,
                              boldStyle,
                              { fontSize: 12 },
                            ]}
                          >
                            {edu.degree} in {edu.fieldOfStudy}
                          </Text>
                          <Text
                            style={[
                              styles.itemSub,
                              fontStyle,
                              { fontSize: 11 },
                            ]}
                          >
                            {edu.school}
                          </Text>
                          <Text
                            style={[
                              styles.itemDates,
                              fontStyle,
                              { fontSize: 10 },
                            ]}
                          >
                            {edu.startDate} - {edu.endDate}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {certifications.length > 0 && (
                    <View style={styles.section}>
                      <Text
                        style={[
                          styles.sectionTitle,
                          fontStyle,
                          boldStyle,
                          { color: "#be185d" },
                        ]}
                      >
                        Certifications
                      </Text>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: "#fbcfe8", height: 2 },
                        ]}
                      />
                      {certifications.map((c, idx) => (
                        <View key={idx} style={styles.itemBlock}>
                          <Text
                            style={[
                              styles.itemTitle,
                              fontStyle,
                              boldStyle,
                              { fontSize: 12 },
                            ]}
                          >
                            {c.name}
                          </Text>
                          <Text
                            style={[
                              styles.itemSub,
                              fontStyle,
                              { fontSize: 11 },
                            ]}
                          >
                            {c.issuer} • {c.date}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
                {/* Right Column */}
                <View style={styles.elegantRight}>
                  {basicInfo.summary ? (
                    <View style={styles.section}>
                      <Text
                        style={[
                          styles.sectionTitle,
                          fontStyle,
                          boldStyle,
                          { color: "#db2777" },
                        ]}
                      >
                        Summary
                      </Text>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: "#fbcfe8", height: 2 },
                        ]}
                      />
                      <Text style={[styles.bodyText, fontStyle]}>
                        {basicInfo.summary}
                      </Text>
                    </View>
                  ) : null}
                  {experience.length > 0 && (
                    <View style={styles.section}>
                      <Text
                        style={[
                          styles.sectionTitle,
                          fontStyle,
                          boldStyle,
                          { color: "#db2777" },
                        ]}
                      >
                        Experience
                      </Text>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: "#fbcfe8", height: 2 },
                        ]}
                      />
                      {experience.map((exp, idx) => (
                        <View key={idx} style={styles.itemBlock}>
                          <Text
                            style={[styles.itemTitle, fontStyle, boldStyle]}
                          >
                            {exp.position} — {exp.company}
                          </Text>
                          <Text style={[styles.itemDates, fontStyle]}>
                            {exp.startDate} -{" "}
                            {exp.isCurrent ? "Present" : exp.endDate}
                          </Text>
                          <Text style={[styles.itemDesc, fontStyle]}>
                            {exp.description}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {projects.length > 0 && (
                    <View style={styles.section}>
                      <Text
                        style={[
                          styles.sectionTitle,
                          fontStyle,
                          boldStyle,
                          { color: "#db2777" },
                        ]}
                      >
                        Projects
                      </Text>
                      <View
                        style={[
                          styles.sectionDivider,
                          { backgroundColor: "#fbcfe8", height: 2 },
                        ]}
                      />
                      {projects.map((p, idx) => (
                        <View key={idx} style={styles.itemBlock}>
                          <Text
                            style={[styles.itemTitle, fontStyle, boldStyle]}
                          >
                            {p.name}
                          </Text>
                          {p.technologies ? (
                            <Text style={[styles.itemSub, fontStyle]}>
                              Tech: {p.technologies}
                            </Text>
                          ) : null}
                          <Text style={[styles.itemDesc, fontStyle]}>
                            {p.description}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            ) : (
              /* Standard single-column layout for other templates */
              <>
                {/* Professional Summary */}
                {basicInfo.summary ? (
                  <View style={styles.section}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        fontStyle,
                        boldStyle,
                        activeTemplate === "modern" && { color: "#1e3a8a" },
                        activeTemplate === "creative" && { color: "#764ba2" },
                        activeTemplate === "professional" && {
                          color: "#065f46",
                        },
                        activeTemplate === "executive" && { color: "#d97706" },
                        activeTemplate === "timeline" && {
                          borderLeftWidth: 3,
                          borderLeftColor: accentColor,
                          paddingLeft: 12,
                          marginLeft: 4,
                          paddingBottom: 12,
                        },
                        activeTemplate === "compact" && { color: "#1e3a8a" },
                        isNewTemplate && { color: accentColor },
                      ]}
                    >
                      Professional Summary
                    </Text>
                    <View
                      style={[
                        styles.sectionDivider,
                        activeTemplate === "creative" && {
                          backgroundColor: "#764ba2",
                        },
                        activeTemplate === "modern" && {
                          backgroundColor: "#1e3a8a",
                          height: 2,
                        },
                        activeTemplate === "professional" && {
                          backgroundColor: "#10b981",
                          height: 2,
                        },
                        activeTemplate === "executive" && {
                          backgroundColor: "#d97706",
                        },
                        activeTemplate === "compact" && {
                          backgroundColor: "#e2e8f0",
                        },
                        isNewTemplate && { backgroundColor: accentColor },
                      ]}
                    />
                    <Text style={[styles.bodyText, fontStyle]}>
                      {basicInfo.summary}
                    </Text>
                  </View>
                ) : null}

                {/* Experience */}
                {experience.length > 0 && (
                  <View style={styles.section}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        fontStyle,
                        boldStyle,
                        activeTemplate === "modern" && { color: "#1e3a8a" },
                        activeTemplate === "creative" && { color: "#764ba2" },
                        activeTemplate === "professional" && {
                          color: "#065f46",
                        },
                        activeTemplate === "executive" && { color: "#d97706" },
                        activeTemplate === "compact" && { color: "#1e3a8a" },
                        isNewTemplate && { color: accentColor },
                      ]}
                    >
                      Work Experience
                    </Text>
                    <View
                      style={[
                        styles.sectionDivider,
                        activeTemplate === "creative" && {
                          backgroundColor: "#764ba2",
                        },
                        activeTemplate === "modern" && {
                          backgroundColor: "#1e3a8a",
                          height: 2,
                        },
                        activeTemplate === "professional" && {
                          backgroundColor: "#10b981",
                          height: 2,
                        },
                        activeTemplate === "executive" && {
                          backgroundColor: "#d97706",
                        },
                        activeTemplate === "compact" && {
                          backgroundColor: "#e2e8f0",
                        },
                      ]}
                    />
                    {experience.map((exp, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.itemBlock,
                          activeTemplate === "professional" && {
                            borderLeftWidth: 3,
                            borderLeftColor: "#d1fae5",
                            paddingLeft: 10,
                          },
                          activeTemplate === "executive" && {
                            borderBottomWidth: 1,
                            borderBottomColor: "#e7e5e4",
                            borderStyle: "dotted",
                            paddingBottom: 8,
                          },
                        ]}
                      >
                        <View style={styles.itemHeader}>
                          <Text
                            style={[styles.itemTitle, fontStyle, boldStyle]}
                          >
                            {exp.position} — {exp.company}
                          </Text>
                          <Text style={[styles.itemDates, fontStyle]}>
                            {exp.startDate} -{" "}
                            {exp.isCurrent ? "Present" : exp.endDate}
                          </Text>
                        </View>
                        {exp.location ? (
                          <Text style={[styles.itemSub, fontStyle]}>
                            {exp.location}
                          </Text>
                        ) : null}
                        <Text style={[styles.itemDesc, fontStyle]}>
                          {exp.description}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Education */}
                {education.length > 0 && (
                  <View style={styles.section}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        fontStyle,
                        boldStyle,
                        activeTemplate === "modern" && { color: "#1e3a8a" },
                        activeTemplate === "creative" && { color: "#764ba2" },
                        activeTemplate === "professional" && {
                          color: "#065f46",
                        },
                        activeTemplate === "executive" && { color: "#d97706" },
                        activeTemplate === "compact" && { color: "#1e3a8a" },
                      ]}
                    >
                      Education
                    </Text>
                    <View
                      style={[
                        styles.sectionDivider,
                        activeTemplate === "creative" && {
                          backgroundColor: "#764ba2",
                        },
                        activeTemplate === "modern" && {
                          backgroundColor: "#1e3a8a",
                          height: 2,
                        },
                        activeTemplate === "professional" && {
                          backgroundColor: "#10b981",
                          height: 2,
                        },
                        activeTemplate === "executive" && {
                          backgroundColor: "#d97706",
                        },
                        activeTemplate === "compact" && {
                          backgroundColor: "#e2e8f0",
                        },
                      ]}
                    />
                    {education.map((edu, idx) => (
                      <View key={idx} style={styles.itemBlock}>
                        <View style={styles.itemHeader}>
                          <Text
                            style={[styles.itemTitle, fontStyle, boldStyle]}
                          >
                            {edu.degree} in {edu.fieldOfStudy}
                          </Text>
                          <Text style={[styles.itemDates, fontStyle]}>
                            {edu.startDate} - {edu.endDate}
                          </Text>
                        </View>
                        <Text style={[styles.itemSub, fontStyle]}>
                          {edu.school}
                        </Text>
                        {edu.description ? (
                          <Text style={[styles.itemDesc, fontStyle]}>
                            {edu.description}
                          </Text>
                        ) : null}
                      </View>
                    ))}
                  </View>
                )}

                {/* Skills */}
                {skills.length > 0 && (
                  <View style={styles.section}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        fontStyle,
                        boldStyle,
                        activeTemplate === "modern" && { color: "#1e3a8a" },
                        activeTemplate === "creative" && { color: "#764ba2" },
                        activeTemplate === "professional" && {
                          color: "#065f46",
                        },
                        activeTemplate === "executive" && { color: "#d97706" },
                        activeTemplate === "compact" && { color: "#1e3a8a" },
                      ]}
                    >
                      Skills
                    </Text>
                    <View
                      style={[
                        styles.sectionDivider,
                        activeTemplate === "creative" && {
                          backgroundColor: "#764ba2",
                        },
                        activeTemplate === "modern" && {
                          backgroundColor: "#1e3a8a",
                          height: 2,
                        },
                        activeTemplate === "professional" && {
                          backgroundColor: "#10b981",
                          height: 2,
                        },
                        activeTemplate === "executive" && {
                          backgroundColor: "#d97706",
                        },
                        activeTemplate === "compact" && {
                          backgroundColor: "#e2e8f0",
                        },
                      ]}
                    />
                    {activeTemplate === "modern" ||
                    activeTemplate === "creative" ||
                    activeTemplate === "professional" ||
                    activeTemplate === "executive" ||
                    activeTemplate === "compact" ? (
                      <View
                        style={[
                          styles.skillsBox,
                          activeTemplate === "modern" && {
                            backgroundColor: "#f3f4f6",
                            borderLeftWidth: 4,
                            borderLeftColor: "#1e3a8a",
                          },
                          activeTemplate === "professional" && {
                            backgroundColor: "#f0fdf4",
                            borderWidth: 1,
                            borderColor: "#bbf7d0",
                            borderRadius: 8,
                          },
                          activeTemplate === "executive" && {
                            backgroundColor: "#fefce8",
                            borderLeftWidth: 4,
                            borderLeftColor: "#d97706",
                          },
                          activeTemplate === "compact" && {
                            backgroundColor: "#f8fafc",
                            borderWidth: 1,
                            borderColor: "#e2e8f0",
                          },
                          activeTemplate === "creative" && {
                            backgroundColor: "#f7fafc",
                            borderWidth: 1,
                            borderColor: "#e2e8f0",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.bodyText,
                            fontStyle,
                            activeTemplate === "professional" && {
                              color: "#065f46",
                              fontWeight: "500",
                            },
                            activeTemplate === "executive" && {
                              color: "#713f12",
                              fontWeight: "500",
                            },
                          ]}
                        >
                          {skills
                            .map(
                              (s) =>
                                `${s.name}${s.level ? ` (${s.level})` : ""}`,
                            )
                            .join(", ")}
                        </Text>
                      </View>
                    ) : (
                      <Text style={[styles.bodyText, fontStyle]}>
                        {skills
                          .map(
                            (s) => `${s.name}${s.level ? ` (${s.level})` : ""}`,
                          )
                          .join(", ")}
                      </Text>
                    )}
                  </View>
                )}

                {/* Projects */}
                {projects.length > 0 && (
                  <View style={styles.section}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        fontStyle,
                        boldStyle,
                        activeTemplate === "modern" && { color: "#1e3a8a" },
                        activeTemplate === "creative" && { color: "#764ba2" },
                        activeTemplate === "professional" && {
                          color: "#065f46",
                        },
                        activeTemplate === "executive" && { color: "#d97706" },
                        activeTemplate === "compact" && { color: "#1e3a8a" },
                      ]}
                    >
                      Projects
                    </Text>
                    <View
                      style={[
                        styles.sectionDivider,
                        activeTemplate === "creative" && {
                          backgroundColor: "#764ba2",
                        },
                        activeTemplate === "modern" && {
                          backgroundColor: "#1e3a8a",
                          height: 2,
                        },
                        activeTemplate === "professional" && {
                          backgroundColor: "#10b981",
                          height: 2,
                        },
                        activeTemplate === "executive" && {
                          backgroundColor: "#d97706",
                        },
                        activeTemplate === "compact" && {
                          backgroundColor: "#e2e8f0",
                        },
                      ]}
                    />
                    {projects.map((p, idx) => (
                      <View key={idx} style={styles.itemBlock}>
                        <View style={styles.itemHeader}>
                          <Text
                            style={[styles.itemTitle, fontStyle, boldStyle]}
                          >
                            {p.name} {p.role ? `(${p.role})` : ""}
                          </Text>
                        </View>
                        {p.technologies ? (
                          <Text style={[styles.itemSub, fontStyle]}>
                            Tech: {p.technologies}
                          </Text>
                        ) : null}
                        {p.link ? (
                          <Text style={[styles.linkText, fontStyle]}>
                            {p.link}
                          </Text>
                        ) : null}
                        <Text style={[styles.itemDesc, fontStyle]}>
                          {p.description}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Certifications */}
                {certifications.length > 0 && (
                  <View style={styles.section}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        fontStyle,
                        boldStyle,
                        activeTemplate === "modern" && { color: "#1e3a8a" },
                        activeTemplate === "creative" && { color: "#764ba2" },
                        activeTemplate === "professional" && {
                          color: "#065f46",
                        },
                        activeTemplate === "executive" && { color: "#d97706" },
                        activeTemplate === "compact" && { color: "#1e3a8a" },
                      ]}
                    >
                      Certifications
                    </Text>
                    <View
                      style={[
                        styles.sectionDivider,
                        activeTemplate === "creative" && {
                          backgroundColor: "#764ba2",
                        },
                        activeTemplate === "modern" && {
                          backgroundColor: "#1e3a8a",
                          height: 2,
                        },
                        activeTemplate === "professional" && {
                          backgroundColor: "#10b981",
                          height: 2,
                        },
                        activeTemplate === "executive" && {
                          backgroundColor: "#d97706",
                        },
                        activeTemplate === "compact" && {
                          backgroundColor: "#e2e8f0",
                        },
                      ]}
                    />
                    {certifications.map((c, idx) => (
                      <View key={idx} style={styles.itemBlock}>
                        <View style={styles.itemHeader}>
                          <Text
                            style={[styles.itemTitle, fontStyle, boldStyle]}
                          >
                            {c.name}
                          </Text>
                          <Text style={[styles.itemDates, fontStyle]}>
                            {c.date}
                          </Text>
                        </View>
                        <Text style={[styles.itemSub, fontStyle]}>
                          {c.issuer}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Custom Sections */}
                {customSections.map((cs, idx) => (
                  <View key={idx} style={styles.section}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        fontStyle,
                        boldStyle,
                        activeTemplate === "modern" && { color: "#1e3a8a" },
                        activeTemplate === "creative" && { color: "#764ba2" },
                        activeTemplate === "professional" && {
                          color: "#065f46",
                        },
                        activeTemplate === "executive" && { color: "#d97706" },
                        activeTemplate === "compact" && { color: "#1e3a8a" },
                      ]}
                    >
                      {cs.sectionTitle}
                    </Text>
                    <View
                      style={[
                        styles.sectionDivider,
                        activeTemplate === "creative" && {
                          backgroundColor: "#764ba2",
                        },
                        activeTemplate === "modern" && {
                          backgroundColor: "#1e3a8a",
                          height: 2,
                        },
                        activeTemplate === "professional" && {
                          backgroundColor: "#10b981",
                          height: 2,
                        },
                        activeTemplate === "executive" && {
                          backgroundColor: "#d97706",
                        },
                        activeTemplate === "compact" && {
                          backgroundColor: "#e2e8f0",
                        },
                      ]}
                    />
                    {cs.items.map((item, itemIdx) => (
                      <View key={itemIdx} style={styles.itemBlock}>
                        <View style={styles.itemHeader}>
                          <Text
                            style={[styles.itemTitle, fontStyle, boldStyle]}
                          >
                            {item.title}
                          </Text>
                          <Text style={[styles.itemDates, fontStyle]}>
                            {item.date}
                          </Text>
                        </View>
                        {item.subtitle ? (
                          <Text style={[styles.itemSub, fontStyle]}>
                            {item.subtitle}
                          </Text>
                        ) : null}
                        {item.description ? (
                          <Text style={[styles.itemDesc, fontStyle]}>
                            {item.description}
                          </Text>
                        ) : null}
                      </View>
                    ))}
                  </View>
                ))}
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Floating Export Navigate Panel */}
      <TouchableOpacity style={styles.exportBtn} onPress={handleExportNavigate}>
        <Share2 size={18} color="#ffffff" style={{ marginRight: 8 }} />
        <Text style={styles.exportBtnText}>Export Options (PDF / Link)</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {},
  topSelector: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  selectorHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  selectorLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  // Custom Header (matching editor)
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 90,
    paddingTop: 40,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  headerBack: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
    textAlign: "left",
    marginHorizontal: 12,
  },
  themeBadgeSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  selectorRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  modeButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  modeButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  previewScroll: {
    padding: 16,
    paddingBottom: 100,
  },
  resumeSheet: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    minHeight: 600,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  sheetMinimalist: {
    padding: 30,
  },
  sheetContainer: {
    padding: 0,
    borderRadius: 16,
    overflow: "hidden",
  },
  sheetCompact: {
    padding: 0,
  },
  // Font systems
  serifText: {
    fontFamily: "Times New Roman",
    color: "#111111",
  },
  sansText: {
    color: "#334155",
  },
  serifBold: {
    fontWeight: "bold",
  },
  sansBold: {
    fontWeight: "700",
  },
  // Banner headers (Creative, Professional, Executive, Elegant)
  bannerHeader: {
    padding: 28,
  },
  bannerName: {
    fontSize: 26,
    fontWeight: "800",
    color: "#ffffff",
  },
  bannerTitle: {
    fontSize: 14,
    color: "#e2e8f0",
    marginTop: 4,
  },
  bannerContact: {
    fontSize: 11,
    color: "#f1f5f9",
    marginTop: 10,
  },
  // Compact header
  compactHeader: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 12,
  },
  compactName: {
    fontSize: 22,
    fontWeight: "800",
  },
  compactTitle: {
    fontSize: 13,
    color: "#475569",
    marginTop: 2,
    fontWeight: "500",
  },
  compactContact: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
  },
  compactContactText: {
    fontSize: 11,
    color: "#64748b",
  },
  compactDivider: {
    height: 2,
    backgroundColor: "#1e3a8a",
    marginTop: 12,
  },
  // Normal headers
  resumeHeader: {
    marginBottom: 20,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingBottom: 16,
  },
  headerClassic: {
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#111111",
  },
  headerMinimalist: {
    alignItems: "flex-start",
    borderBottomWidth: 0,
  },
  candidateName: {
    fontSize: 22,
    textAlign: "center",
    marginBottom: 4,
  },
  candidateTitle: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 6,
    textAlign: "center",
  },
  candidateContact: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 2,
  },
  resumeBody: {
    padding: 20,
  },
  // Elegant two-column
  elegantBody: {
    padding: 0,
  },
  elegantRow: {
    flexDirection: "row",
    padding: 16,
    gap: 16,
    alignItems: "flex-start",
  },
  elegantLeft: {
    flex: 1,
    minWidth: 0,
  },
  elegantRight: {
    flex: 2,
    minWidth: 0,
  },
  skillsElegantBox: {
    backgroundColor: "#fdf2f8",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fbcfe8",
  },
  section: {
    marginBottom: 16,
  },
  itemBlock: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    textTransform: "uppercase",
    color: "#111111",
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: "#111111",
    marginTop: 4,
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 12,
    lineHeight: 16,
    color: "#334155",
    flexShrink: 1,
  },
  itemBlock: {
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemTitle: {
    fontSize: 12,
    color: "#1e293b",
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    marginRight: 12,
  },
  itemDates: {
    fontSize: 11,
    color: "#64748b",
    flexShrink: 1,
  },
  itemSub: {
    fontSize: 11,
    fontStyle: "italic",
    color: "#64748b",
    marginTop: 2,
    flexShrink: 1,
  },
  itemDesc: {
    fontSize: 11,
    color: "#475569",
    lineHeight: 15,
    marginTop: 4,
    flexShrink: 1,
  },
  linkText: {
    fontSize: 11,
    color: "#2563eb",
    textDecorationLine: "underline",
  },
  skillsBox: {
    padding: 10,
    borderRadius: 6,
  },
  exportBtn: {
    position: "absolute",
    bottom: 24,
    left: 24,
    right: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#db4076",
    height: 48,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  exportBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});
