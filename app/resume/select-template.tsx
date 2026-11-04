import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useAlert } from "@/src/hooks/useAlert";
import { useRouter } from "expo-router";
import { ArrowLeft, Check, ChevronRight } from "lucide-react-native";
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

const TEMPLATES = [
  {
    id: "modern",
    name: "Modern Executive",
    description:
      "Clean sans-serif with deep blue accents. Excellent for tech, engineering, and product roles.",
    gradient: ["#1e3a8a", "#3b82f6"],
    features: ["Sans-serif", "Bold accents", "Optimal layout"],
    category: "Professional",
  },
  {
    id: "classic",
    name: "Classic Academic",
    description:
      "Traditional serif layout. Best for banking, legal, academic, and executive roles.",
    gradient: ["#1e293b", "#64748b"],
    features: ["Serif layout", "Centered", "ATS-safe"],
    category: "Classic",
  },
  {
    id: "minimalist",
    name: "Minimal Writer",
    description:
      "Elegant serif design with generous white space. Ideal for writers, designers, consultants.",
    gradient: ["#0f172a", "#334155"],
    features: ["Clean lines", "Spacious", "Elegant"],
    category: "Minimal",
  },
  {
    id: "creative",
    name: "Creative Portfolio",
    description:
      "Stunning purple-to-indigo gradient header. Perfect for marketing, startup, and design roles.",
    gradient: ["#764ba2", "#667eea"],
    features: ["Colorful banner", "Creative", "Visual"],
    category: "Creative",
  },
  {
    id: "professional",
    name: "Professional Clean",
    description:
      "Sharp professional layout with green accents. Great for corporate, management, and consulting.",
    gradient: ["#065f46", "#10b981"],
    features: ["Clean design", "Green accents", "Corporate"],
    category: "Professional",
  },
  {
    id: "executive",
    name: "Executive Elite",
    description:
      "Premium dark header with gold accents. Designed for senior leadership and C-suite roles.",
    gradient: ["#451a03", "#d97706"],
    features: ["Dark header", "Gold accents", "Premium"],
    category: "Professional",
  },
  {
    id: "compact",
    name: "Compact Pro",
    description:
      "Space-efficient single-column layout. Perfect for experienced professionals with dense work history.",
    gradient: ["#1e3a8a", "#1e40af"],
    features: ["Space-saver", "Single column", "Dense info"],
    category: "Advanced",
  },
  {
    id: "elegant",
    name: "Elegant Modern",
    description:
      "Refined two-column layout with subtle rose accents. Stands out for creative & marketing fields.",
    gradient: ["#831843", "#db2777"],
    features: ["Two-column", "Rose accents", "Refined"],
    category: "Advanced",
  },

  {
    id: "atsPro",
    name: "ATS Pro",
    description:
      "Simple, structured layout designed for applicant tracking systems.",
    gradient: ["#334155", "#64748b"],
    features: ["ATS-friendly", "Single column", "Readable"],
    category: "Professional",
  },
  {
    id: "techModern",
    name: "Tech Modern",
    description: "Contemporary technology resume with crisp blue accents.",
    gradient: ["#172554", "#2563eb"],
    features: ["Tech-focused", "Modern", "Clean"],
    category: "Professional",
  },
  {
    id: "developer",
    name: "Developer Portfolio",
    description:
      "Highlights technical skills, projects and development experience.",
    gradient: ["#064e3b", "#10b981"],
    features: ["Projects-focused", "Technical", "Structured"],
    category: "Advanced",
  },
  {
    id: "corporate",
    name: "Corporate Standard",
    description: "Formal business layout for corporate and management roles.",
    gradient: ["#1e293b", "#475569"],
    features: ["Formal", "Business-ready", "Classic"],
    category: "Classic",
  },
  {
    id: "startup",
    name: "Startup Edge",
    description: "Fresh and energetic design for startup and product roles.",
    gradient: ["#4c1d95", "#8b5cf6"],
    features: ["Modern", "Bold accents", "Flexible"],
    category: "Creative",
  },
  {
    id: "twoColumnPro",
    name: "Two Column Pro",
    description: "Organized two-column layout balancing skills and experience.",
    gradient: ["#164e63", "#0891b2"],
    features: ["Two-column", "Balanced", "Professional"],
    category: "Advanced",
  },
  {
    id: "timeline",
    name: "Career Timeline",
    description: "Chronological design emphasizing career progression.",
    gradient: ["#312e81", "#6366f1"],
    features: ["Timeline", "Date-focused", "Organized"],
    category: "Advanced",
  },
  {
    id: "boldHeader",
    name: "Bold Header",
    description: "Strong name and contact header with a clean content area.",
    gradient: ["#7c2d12", "#ea580c"],
    features: ["Bold header", "High contrast", "Modern"],
    category: "Creative",
  },
  {
    id: "academic",
    name: "Academic Research",
    description:
      "Formal layout for education, research and academic achievements.",
    gradient: ["#1e3a8a", "#64748b"],
    features: ["Academic", "Research-focused", "Serif"],
    category: "Classic",
  },
  {
    id: "designer",
    name: "Designer Portfolio",
    description: "Expressive visual hierarchy for creative professionals.",
    gradient: ["#9d174d", "#ec4899"],
    features: ["Creative", "Visual", "Portfolio"],
    category: "Creative",
  },
  {
    id: "dataAnalyst",
    name: "Data Analyst",
    description:
      "Emphasizes analytical skills, tools and measurable achievements.",
    gradient: ["#115e59", "#14b8a6"],
    features: ["Skills-focused", "Achievement-led", "Modern"],
    category: "Professional",
  },
  {
    id: "international",
    name: "International",
    description:
      "Clean, adaptable professional format for international applications.",
    gradient: ["#334155", "#0f766e"],
    features: ["Simple", "Global format", "Readable"],
    category: "Minimal",
  },
  {
    id: "freshGraduate",
    name: "Fresh Graduate",
    description:
      "Prioritizes education, projects, internships and technical skills.",
    gradient: ["#1d4ed8", "#60a5fa"],
    features: ["Education-first", "Projects", "Entry-level"],
    category: "Professional",
  },
  {
    id: "monochrome",
    name: "Monochrome",
    description:
      "Sophisticated black-and-white layout with minimal decoration.",
    gradient: ["#18181b", "#71717a"],
    features: ["Black and white", "Minimal", "Elegant"],
    category: "Minimal",
  },
  {
    id: "infographic",
    name: "Infographic",
    description:
      "Visual resume with structured sections and graphical emphasis.",
    gradient: ["#581c87", "#c084fc"],
    features: ["Visual layout", "Color accents", "Creative"],
    category: "Creative",
  },
];

const CATEGORIES = [
  "Professional",
  "Classic",
  "Minimal",
  "Creative",
  "Advanced",
];

export default function SelectTemplateScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { createNewResume, loading } = useResumeStore();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { isDark, colors } = useTheme();

  const filteredTemplates =
    selectedCategory === "All"
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category === selectedCategory);

  const handleSelectTemplate = async (
    templateId: string,
    templateName: string,
  ) => {
    if (loading) return;

    const initialTitle = `My ${templateName}`;
    const newResume = await createNewResume(initialTitle, templateId);

    if (newResume) {
      router.replace({
        pathname: "/resume/editor",
        params: { id: newResume._id },
      });
    } else {
      showAlert("Error", "Failed to create resume. Check connection.");
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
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
          Select Template
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { backgroundColor: colors.background },
        ]}
      >
        {/* Header description */}
        <View style={styles.headerRow}>
          <View style={styles.headerTextWrap}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Choose Your Style
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Pick a template that matches your target industry. You can switch
              later in preview.
            </Text>
          </View>
        </View>

        {/* Category Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesRow}
        >
          {["All", ...CATEGORIES].map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                {
                  backgroundColor:
                    selectedCategory === cat
                      ? colors.accent
                      : isDark
                        ? "#1e293b"
                        : "#f1f5f9",
                  borderColor:
                    selectedCategory === cat
                      ? colors.accent
                      : isDark
                        ? "#334155"
                        : "#e2e8f0",
                },
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  {
                    color:
                      selectedCategory === cat ? "#ffffff" : colors.textMuted,
                  },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Template Grid */}
        <View style={styles.grid}>
          {filteredTemplates.map((tpl) => (
            <TouchableOpacity
              key={tpl.id}
              style={[
                styles.card,
                {
                  backgroundColor: isDark ? "rgba(30, 41, 59, 0.8)" : "#ffffff",
                  borderColor: isDark
                    ? "rgba(255,255,255,0.08)"
                    : colors.cardBorder,
                },
              ]}
              onPress={() => handleSelectTemplate(tpl.id, tpl.name)}
              disabled={loading}
              activeOpacity={0.7}
            >
              {/* Realistic Template Preview Thumbnail */}
              <View
                style={[styles.thumbnail, { backgroundColor: tpl.gradient[0] }]}
              >
                <View style={styles.previewContent}>
                  <View
                    style={[
                      styles.previewLine,
                      {
                        width: "70%",
                        height: 4,
                        backgroundColor: "rgba(255,255,255,0.7)",
                        borderRadius: 2,
                        marginBottom: 6,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.previewLine,
                      {
                        width: "50%",
                        height: 3,
                        backgroundColor: "rgba(255,255,255,0.4)",
                        borderRadius: 2,
                        marginBottom: 12,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.previewLine,
                      {
                        width: "90%",
                        height: 2,
                        backgroundColor: "rgba(255,255,255,0.2)",
                        borderRadius: 1,
                        marginBottom: 3,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.previewLine,
                      {
                        width: "85%",
                        height: 2,
                        backgroundColor: "rgba(255,255,255,0.2)",
                        borderRadius: 1,
                        marginBottom: 3,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.previewLine,
                      {
                        width: "60%",
                        height: 2,
                        backgroundColor: "rgba(255,255,255,0.2)",
                        borderRadius: 1,
                      },
                    ]}
                  />
                </View>
                {tpl.id === "creative" && (
                  <View style={styles.previewGradientOverlay} />
                )}
                <View style={styles.thumbnailBadge}>
                  <Text style={styles.thumbnailBadgeText}>
                    {tpl.id.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Content info */}
              <View style={styles.cardBody}>
                <View style={styles.cardHeaderRow}>
                  <Text
                    style={[styles.cardName, { color: colors.textPrimary }]}
                  >
                    {tpl.name}
                  </Text>
                  <View
                    style={[
                      styles.categoryTag,
                      { backgroundColor: isDark ? "#0f172a" : "#f1f5f9" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryTagText,
                        { color: colors.textMuted },
                      ]}
                    >
                      {tpl.category}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[styles.cardDesc, { color: colors.textSecondary }]}
                >
                  {tpl.description}
                </Text>

                {/* Features badges */}
                <View style={styles.featuresRow}>
                  {tpl.features.map((feat, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.featureBadge,
                        { backgroundColor: isDark ? "#0f172a" : "#f1f5f9" },
                      ]}
                    >
                      <Check
                        size={10}
                        color={colors.accent}
                        style={{ marginRight: 3 }}
                      />
                      <Text
                        style={[
                          styles.featureText,
                          { color: colors.textMuted },
                        ]}
                      >
                        {feat}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View
                style={[
                  styles.arrowContainer,
                  {
                    backgroundColor: isDark
                      ? "rgba(0,0,0,0.2)"
                      : "rgba(0,0,0,0.03)",
                  },
                ]}
              >
                <ChevronRight size={20} color={colors.textMuted} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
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
  container: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 40,
  },
  headerRow: {
    marginBottom: 20,
  },
  headerTextWrap: {},
  title: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  categoriesRow: {
    marginBottom: 24,
    flexGrow: 0,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  grid: {
    gap: 16,
  },
  card: {
    flexDirection: "row",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbnail: {
    width: 100,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    padding: 10,
  },
  previewContent: {
    alignItems: "center",
    padding: 6,
  },
  previewLine: {},
  previewGradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  thumbnailBadge: {
    position: "absolute",
    bottom: 6,
    left: 6,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  thumbnailBadgeText: {
    color: "#ffffff",
    fontSize: 8,
    fontWeight: "700",
  },
  cardBody: {
    flex: 1,
    padding: 14,
    justifyContent: "center",
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardName: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 6,
  },
  categoryTagText: {
    fontSize: 9,
    fontWeight: "600",
  },
  cardDesc: {
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 8,
  },
  featuresRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  featureBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  featureText: {
    fontSize: 9,
    fontWeight: "500",
  },
  arrowContainer: {
    width: 36,
    justifyContent: "center",
    alignItems: "center",
  },
});
