import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  StyleSheet,
  Keyboard,
} from "react-native";
import { Link, useRouter, Redirect } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { useAuthStore } from "../../src/store/useAuthStore";
import {
  User,
  Mail,
  UserPlus,
  Globe,
  Briefcase,
  GraduationCap,
} from "lucide-react-native";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useAlert } from "@/src/hooks/useAlert";
import KeyboardAvoidingWrapper from "@/components/KeyboardAvoidingWrapper";
WebBrowser.maybeCompleteAuthSession();

type RegisterForm = {
  name: string;
  email: string;
};

const MISSING_GOOGLE_CLIENT_ID =
  "missing-google-client-id.apps.googleusercontent.com";

function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return { isDark, colors: Colors[colorScheme] };
}

export default function RegisterScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const token = useAuthStore((state) => state.token);

  const {
    sendOtp,
    verifyOtp,
    googleLogin,
    loading,
    email: storedEmail,
  } = useAuthStore();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("job_seeker");
  const [step, setStep] = useState<"info" | "otp">("info");
  const [otpCode, setOtpCode] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [formData, setFormData] = useState({ name: "", email: "" });
  const { isDark, colors } = useTheme();
  const s = isDark ? darkStyles : lightStyles;

  const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const googleIosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const googleAndroidClientId =
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
  const hasGoogleClientId = Platform.select({
    android: Boolean(googleAndroidClientId || googleWebClientId),
    ios: Boolean(googleIosClientId || googleWebClientId),
    web: Boolean(googleWebClientId),
    default: Boolean(
      googleWebClientId || googleIosClientId || googleAndroidClientId,
    ),
  });

  const [googleRequest, googleResponse, promptGoogleSignUp] =
    Google.useIdTokenAuthRequest({
      webClientId: googleWebClientId || MISSING_GOOGLE_CLIENT_ID,
      iosClientId:
        googleIosClientId || googleWebClientId || MISSING_GOOGLE_CLIENT_ID,
      androidClientId:
        googleAndroidClientId || googleWebClientId || MISSING_GOOGLE_CLIENT_ID,
      scopes: ["openid", "profile", "email"],
      selectAccount: true,
    });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: storedEmail || "",
    },
  });

  useEffect(() => {
    if (step === "otp" && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, step]);

  useEffect(() => {
    const finishGoogleSignUp = async () => {
      if (googleResponse?.type !== "success") {
        return;
      }

      const idToken = googleResponse.params?.id_token;
      if (!idToken) {
        setGoogleLoading(false);
        showAlert("Google Sign Up Failed", "Google did not return an ID token.");
        return;
      }

      const result = await googleLogin(idToken, selectedRole);
      setGoogleLoading(false);

      if (result.success) {
        router.replace("/(tabs)");
      } else {
        showAlert("Google Sign Up Failed", result.error);
      }
    };

    if (googleResponse?.type === "error") {
      setGoogleLoading(false);
      showAlert(
        "Google Sign Up Failed",
        googleResponse.error?.message ||
        "Google authentication was not completed.",
      );
      return;
    }

    if (
      googleResponse?.type === "dismiss" ||
      googleResponse?.type === "cancel"
    ) {
      setGoogleLoading(false);
      return;
    }

    finishGoogleSignUp();
  }, [googleResponse, googleLogin, router, selectedRole]);

  if (token) {
    return <Redirect href="/(tabs)" />;
  }

  const onSubmit = async (data: RegisterForm) => {
    console.warn('[REGISTER] onSubmit called with:', JSON.stringify(data));
    console.warn('[REGISTER] selectedRole:', selectedRole);
    setFormData(data);
    const result = await sendOtp(data.email, data.name, selectedRole);
    console.warn('[REGISTER] sendOtp result:', JSON.stringify(result));
    if (result.success) {
      console.warn('[REGISTER] OTP sent successfully, moving to OTP step');
      setStep("otp");
      setTimeLeft(600); // 10 minutes
    } else {
      if (result.error?.includes("already registered")) {
        showAlert(
          "Email Already Registered",
          "This email is already registered. Please login instead.",
          [
            {
              text: "Go to Login",
              onPress: () => router.push("/(auth)/login"),
            },
            { text: "Cancel", style: "cancel" },
          ],
        );
      } else {
        showAlert("Registration Info", result.error);
      }
    }
  };

  const handleVerifyOtp = async () => {
    console.warn('[REGISTER] handleVerifyOtp called');
    console.warn('[REGISTER] otpCode:', otpCode);
    console.warn('[REGISTER] formData:', JSON.stringify(formData));
    console.warn('[REGISTER] selectedRole:', selectedRole);
    if (!otpCode || otpCode.length !== 6) {
      console.warn('[REGISTER] Invalid OTP length');
      showAlert("Invalid OTP", "Please enter a 6-digit code");
      return;
    }

    const result = await verifyOtp(
      formData.email,
      otpCode,
      formData.name,
      selectedRole,
    );
    console.warn('[REGISTER] verifyOtp result:', JSON.stringify(result));
    if (result.success) {
      console.warn('[REGISTER] Verification SUCCESS, navigating to (tabs)/resume');
      showAlert("Success", `Welcome ${formData.name}! Your account is ready.`, [
        { text: "OK", onPress: () => router.replace("/(tabs)") }
      ]);
    } else {
      console.warn('[REGISTER] Verification FAILED:', result.error);
      showAlert("Verification Failed", result.error);
    }
  };

  const handleResendOtp = async () => {
    if (!formData.email) return;
    const result = await sendOtp(formData.email, formData.name, selectedRole);
    if (result.success) {
      setTimeLeft(600);
      setOtpCode("");
      showAlert("Success", "OTP resent to your email");
    }
  };

  const handleGoogleSignUp = async () => {
    if (!hasGoogleClientId) {
      showAlert(
        "Google Sign Up Not Configured",
        "Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID, EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID, or EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID to your mobile environment.",
      );
      return;
    }

    if (!googleRequest) {
      showAlert("Google Sign Up Not Ready", "Please try again in a moment.");
      return;
    }

    setGoogleLoading(true);
    const result = await promptGoogleSignUp();

    if (result.type !== "success") {
      setGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingWrapper contentContainerStyle={s.container}>
      <View style={s.cardContainer}>
        <View style={s.content}>
          {step === "info" ? (
            <>
              <Text style={s.heading}>Create Account</Text>
              <Text style={s.subheading}>Let's get you started</Text>

              <Text style={s.label}>Select Your Role</Text>
              <View style={s.roleContainer}>
                <TouchableOpacity
                  style={[
                    s.roleButton,
                    selectedRole === "job_seeker" && s.roleButtonActive,
                  ]}
                  onPress={() => setSelectedRole("job_seeker")}
                >
                  <GraduationCap
                    size={16}
                    color={selectedRole === "job_seeker" ? colors.secondary : s.roleIcon.color}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={[
                      s.roleButtonText,
                      selectedRole === "job_seeker" && s.roleButtonTextActive,
                    ]}
                  >
                    Job Seeker
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    s.roleButton,
                    selectedRole === "recruiter" && s.roleButtonActiveRecruiter,
                  ]}
                  onPress={() => setSelectedRole("recruiter")}
                >
                  <Briefcase
                    size={16}
                    color={selectedRole === "recruiter" ? colors.primary : s.roleIcon.color}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={[
                      s.roleButtonText,
                      selectedRole === "recruiter" && s.roleButtonTextActiveRecruiter,
                    ]}
                  >
                    Recruiter
                  </Text>
                </TouchableOpacity>
              </View>

              {selectedRole === "recruiter" && (
                <Text style={s.warningText}>
                  Note: Recruiter dashboard is under active development.
                </Text>
              )}

              <Text style={[s.label,]}>Full Name</Text>
              <View style={s.inputContainer}>
                <User size={18} color={colors.primary} style={s.icon} />
                <Controller
                  control={control}
                  rules={{ required: "Name is required" }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={s.input}
                      placeholder={selectedRole === "recruiter" ? "Enter company name" : "Enter your full name"}
                      placeholderTextColor={s.placeholder.color}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      onSubmitEditing={Keyboard.dismiss}
                      returnKeyType="next"
                    />
                  )}
                  name="name"
                />
              </View>
              {errors.name && typeof errors.name.message === 'string' && (
                <Text style={s.errorText}>{errors.name.message}</Text>
              )}

              <Text style={s.label}>Email Address</Text>
              <View style={s.inputContainer}>
                <Mail size={18} color={colors.primary} style={s.icon} />
                <Controller
                  control={control}
                  rules={{
                    required: "Email is required",
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: "Invalid email address",
                    },
                  }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={s.input}
                      placeholder="you@example.com"
                      placeholderTextColor={s.placeholder.color}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      onSubmitEditing={Keyboard.dismiss}
                      returnKeyType="done"
                    />
                  )}
                  name="email"
                />
              </View>
              {errors.email && typeof errors.email.message === 'string' && (
                <Text style={s.errorText}>{errors.email.message}</Text>
              )}

              <TouchableOpacity
                style={[s.submitButton, (loading || googleLoading) && s.buttonDisabled]}
                onPress={handleSubmit(onSubmit)}
                disabled={loading || googleLoading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.textOnPrimary} size="small" />
                ) : (
                  <>
                    <UserPlus size={18} color={colors.background} style={{ marginRight: 8 }} />
                    <Text style={s.submitButtonText}>Continue</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={s.heading}>Verify Your Email</Text>
              <Text style={s.subheading}>We sent a code to</Text>
              <Text style={s.emailDisplay}>{formData.email}</Text>

              <Text style={s.label}>Enter OTP Code</Text>
              <View style={s.otpInputContainer}>
                <TextInput
                  style={s.otpInput}
                  placeholder="000000"
                  placeholderTextColor={s.placeholder.color}
                  value={otpCode}
                  onChangeText={(text) =>
                    setOtpCode(text.replace(/[^0-9]/g, "").slice(0, 6))
                  }
                  keyboardType="number-pad"
                  maxLength={6}
                  onSubmitEditing={Keyboard.dismiss}
                  returnKeyType="done"
                />
              </View>

              <Text style={[s.timerText, timeLeft <= 60 && s.timerCritical]}>
                {timeLeft > 0
                  ? `Expires in ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, "0")}`
                  : "Code expired"}
              </Text>

              <TouchableOpacity
                style={[
                  s.submitButton,
                  (loading || timeLeft === 0 || otpCode.length !== 6) && s.buttonDisabled,
                ]}
                onPress={handleVerifyOtp}
                disabled={loading || timeLeft === 0 || otpCode.length !== 6}
              >
                {loading ? (
                  <ActivityIndicator color={colors.text} size="small" />
                ) : (
                  <>
                    <UserPlus size={18} color={colors.background} style={{ marginRight: 8 }} />
                    <Text style={s.submitButtonText}>Complete Registration</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={s.resendButton} onPress={handleResendOtp} disabled={timeLeft > 300}>
                <Text style={s.resendText}>
                  {timeLeft > 300 ? "Check your email" : "Didn't receive code? Resend"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setStep("info")} style={s.backButton}>
                <Text style={s.backButtonText}>← Go Back</Text>
              </TouchableOpacity>
            </>
          )}

          {/* {step === "info" && (
            <>
              <View style={s.dividerContainer}>
                <View style={s.dividerLine} />
                <Text style={s.dividerText}>OR SIGN UP WITH</Text>
                <View style={s.dividerLine} />
              </View>

              <TouchableOpacity
                style={[s.googleButton, (loading || googleLoading || !googleRequest) && s.buttonDisabled]}
                onPress={handleGoogleSignUp}
                disabled={loading || googleLoading || !googleRequest}
              >
                {googleLoading ? (
                  <ActivityIndicator color={s.googleButtonText.color} size="small" />
                ) : (
                  <>
                    <Globe size={18} color={colors.primary} style={{ marginRight: 8 }} />
                    <Text style={s.googleButtonText}>Sign up with Google</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )} */}
        </View>

        {step === "info" && (
          <View style={s.footer}>
            <Text style={s.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={s.footerLink}>Sign In</Text>
              </TouchableOpacity>
            </Link>
          </View>
        )}
      </View>
    </KeyboardAvoidingWrapper>
  );
}

// ─── Light Styles ──────────────────────────────────────────────────────────────
const lightStyles = StyleSheet.create({
  container: {
    // flex: 1,
    backgroundColor: "#f2f2f7",
    paddingHorizontal: 24,
    paddingTop: 120,
    paddingBottom: 40,
  },
  cardContainer: {
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  content: {
    paddingVertical: 40,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    paddingHorizontal: 28,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  subheading: {
    fontSize: 14,
    color: "#666666",
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#444444",
    marginBottom: 10,
    marginTop: 0,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  roleContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: "#e8e8e8",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#d0d0d0",
  },
  roleButtonActive: {
    backgroundColor: "rgba(219, 64, 118, 0.08)",
    borderColor: "#db4076",
  },
  roleButtonActiveRecruiter: {
    backgroundColor: "rgba(246, 188, 61, 0.08)",
    borderColor: "#f6bc3d",
  },
  roleButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888888",
  },
  roleButtonTextActive: {
    color: "#db4076",
  },
  roleButtonTextActiveRecruiter: {
    color: "#f6bc3d",
  },
  roleIcon: {
    color: "#888888",
  },
  warningText: {
    fontSize: 12,
    color: "#ff9800",
    backgroundColor: "rgba(255, 152, 0, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d0d0d0",
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 48,
    color: "#1a1a1a",
    fontSize: 15,
    paddingHorizontal: 4,
  },
  placeholder: {
    color: "#888888",
  },
  otpInputContainer: {
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d0d0d0",
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  otpInput: {
    height: 48,
    color: "#1a1a1a",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 8,
  },
  errorText: {
    color: "#ff4444",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 12,
  },
  timerText: {
    fontSize: 12,
    color: "#888888",
    marginBottom: 24,
  },
  timerCritical: {
    color: "#ff4444",
    fontWeight: "bold",
  },
  emailDisplay: {
    fontSize: 14,
    color: "#db4076",
    fontWeight: "600",
    marginBottom: 24,
  },
  submitButton: {
    backgroundColor: "#db4076",
    borderRadius: 12,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    marginBottom: 16,
    shadowColor: "#db4076",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  submitButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  resendButton: {
    paddingVertical: 12,
    marginBottom: 8,
  },
  resendText: {
    color: "#db4076",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 14,
  },
  backButton: {
    paddingVertical: 12,
    marginTop: 8,
  },
  backButtonText: {
    color: "#888888",
    textAlign: "center",
    fontSize: 13,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 28,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#dedede",
  },
  dividerText: {
    color: "#888888",
    paddingHorizontal: 12,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
  },
  googleButton: {
    backgroundColor: "#f5f5f5",
    borderColor: "#d0d0d0",
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  googleButtonText: {
    color: "#1a1a1a",
    fontSize: 15,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderTopWidth: 1,
    borderTopColor: "#dedede",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    marginTop: 0,
  },
  footerText: {
    color: "#888888",
    fontSize: 14,
  },
  footerLink: {
    color: "#db4076",
    fontSize: 14,
    fontWeight: "600",
  },
});

// ─── Dark Styles ───────────────────────────────────────────────────────────────
const darkStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    paddingHorizontal: 24,
    paddingTop: 120,
    paddingBottom: 40,
  },
  cardContainer: {
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  content: {
    paddingVertical: 40,
    backgroundColor: "#000000",
    borderRadius: 24,
    paddingHorizontal: 28,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 8,
  },
  subheading: {
    fontSize: 14,
    color: "#999999",
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#cccccc",
    marginBottom: 10,
    marginTop: 0,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  roleContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#444444",
  },
  roleButtonActive: {
    backgroundColor: "rgba(219, 64, 118, 0.1)",
    borderColor: "#db4076",
  },
  roleButtonActiveRecruiter: {
    backgroundColor: "rgba(246, 188, 61, 0.1)",
    borderColor: "#f6bc3d",
  },
  roleButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#999999",
  },
  roleButtonTextActive: {
    color: "#db4076",
  },
  roleButtonTextActiveRecruiter: {
    color: "#f6bc3d",
  },
  roleIcon: {
    color: "#999999",
  },
  warningText: {
    fontSize: 12,
    color: "#ff9800",
    backgroundColor: "rgba(255, 152, 0, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#444444",
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 48,
    color: "#ffffff",
    fontSize: 15,
    paddingHorizontal: 4,
  },
  placeholder: {
    color: "#666666",
  },
  otpInputContainer: {
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#444444",
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  otpInput: {
    height: 48,
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 8,
  },
  errorText: {
    color: "#ff4444",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 12,
  },
  timerText: {
    fontSize: 12,
    color: "#999999",
    marginBottom: 24,
  },
  timerCritical: {
    color: "#ff4444",
    fontWeight: "bold",
  },
  emailDisplay: {
    fontSize: 14,
    color: "#f6bc3d",
    fontWeight: "600",
    marginBottom: 24,
  },
  submitButton: {
    backgroundColor: "#f6bc3d",
    borderRadius: 12,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    marginBottom: 16,
    shadowColor: "#f6bc3d",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  submitButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  resendButton: {
    paddingVertical: 12,
    marginBottom: 8,
  },
  resendText: {
    color: "#db4076",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 14,
  },
  backButton: {
    paddingVertical: 12,
    marginTop: 8,
  },
  backButtonText: {
    color: "#999999",
    textAlign: "center",
    fontSize: 13,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 28,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#444444",
  },
  dividerText: {
    color: "#999999",
    paddingHorizontal: 12,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
  },
  googleButton: {
    backgroundColor: "#2a2a2a",
    borderColor: "#444444",
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  googleButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderTopWidth: 1,
    borderTopColor: "#333333",
    backgroundColor: "#000000",
    borderRadius: 24,
    marginTop: 0,
  },
  footerText: {
    color: "#999999",
    fontSize: 14,
  },
  footerLink: {
    color: "#f6bc3d",
    fontSize: 14,
    fontWeight: "600",
  },
});