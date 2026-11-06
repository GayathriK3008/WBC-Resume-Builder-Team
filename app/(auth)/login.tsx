import KeyboardAvoidingWrapper from "@/components/KeyboardAvoidingWrapper";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useAlert } from "@/src/hooks/useAlert";
import * as Google from "expo-auth-session/providers/google";
import { Link, Redirect, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { LogIn, Mail } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useAuthStore } from "../../src/store/useAuthStore";
WebBrowser.maybeCompleteAuthSession();

type LoginForm = {
  email: string;
};

const MISSING_GOOGLE_CLIENT_ID =
  "missing-google-client-id.apps.googleusercontent.com";

function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return { isDark, colors: Colors[colorScheme] };
}

export default function LoginScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const {
    sendOtpForLogin,
    loginWithOtp,
    googleLogin,
    loading,
    email: storedEmail,
  } = useAuthStore();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [step, setStep] = useState<"email" | "otp">("email");
  const [otpCode, setOtpCode] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const { isDark, colors } = useTheme();
  const s = isDark ? darkStyles : lightStyles;
  const token = useAuthStore((state) => state.token);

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

  const [googleRequest, googleResponse, promptGoogleSignIn] =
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
    const finishGoogleLogin = async () => {
      if (googleResponse?.type !== "success") {
        return;
      }

      const idToken = googleResponse.params?.id_token;
      if (!idToken) {
        setGoogleLoading(false);
        showAlert("Google Login Failed", "Google did not return an ID token.");
        return;
      }

      const result = await googleLogin(idToken, "job_seeker");
      setGoogleLoading(false);

      if (result.success) {
        router.replace("/(tabs)");
      } else {
        showAlert("Google Login Failed", result.error);
      }
    };

    if (googleResponse?.type === "error") {
      setGoogleLoading(false);
      showAlert(
        "Google Login Failed",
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

    finishGoogleLogin();
  }, [googleResponse, googleLogin, router]);

  if (token) {
    return <Redirect href="/(tabs)" />;
  }

  const onEmailSubmit = async (data: LoginForm) => {
    console.warn("[LOGIN] onEmailSubmit called with email:", data.email);
    const result = await sendOtpForLogin(data.email);
    console.warn("[LOGIN] sendOtpForLogin result:", JSON.stringify(result));
    if (result.success) {
      console.warn("[LOGIN] OTP sent successfully, moving to OTP step");
      setStep("otp");
      setTimeLeft(600); // 10 minutes
    } else {
      console.warn("[LOGIN] sendOtpForLogin FAILED:", result.error);
      showAlert("Login Info", result.error);
    }
  };

  const handleVerifyOtp = async () => {
    console.warn("[LOGIN] handleVerifyOtp called");
    console.warn("[LOGIN] otpCode:", otpCode);
    console.warn("[LOGIN] storedEmail:", storedEmail);
    if (!otpCode || otpCode.length !== 6) {
      console.warn("[LOGIN] Invalid OTP length");
      showAlert("Invalid OTP", "Please enter a 6-digit code");
      return;
    }

    const result = await loginWithOtp(storedEmail, otpCode);
    console.warn("[LOGIN] loginWithOtp result:", JSON.stringify(result));
    if (result.success) {
      console.warn("[LOGIN] Login SUCCESS, navigating to Home");
      router.replace("/(tabs)");
    } else {
      console.warn("[LOGIN] Login FAILED:", result.error);
      showAlert("Login Failed", result.error);
    }
  };

  const handleResendOtp = async () => {
    if (!storedEmail) return;
    const result = await sendOtpForLogin(storedEmail);
    if (result.success) {
      setTimeLeft(600);
      setOtpCode("");
      showAlert("Success", "OTP resent to your email");
    }
  };

  const handleGoogleSignIn = async () => {
    if (!hasGoogleClientId) {
      showAlert(
        "Google Login Not Configured",
        "Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID, EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID, or EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID to your mobile environment.",
      );
      return;
    }

    if (!googleRequest) {
      showAlert("Google Login Not Ready", "Please try again in a moment.");
      return;
    }

    setGoogleLoading(true);
    const result = await promptGoogleSignIn();

    if (result.type !== "success") {
      setGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingWrapper contentContainerStyle={s.container}>
      <View style={s.cardContainer}>
        {/* Header */}
        {/* <View style={s.header}>
          <Text style={s.logoText}>AI Job Portal</Text>
          <Text style={s.subText}>Build Premium Resumes in Minutes</Text>
        </View> */}

        {/* Content */}
        <View style={s.content}>
          {step === "email" ? (
            <>
              <Text style={s.heading}>Welcome Back</Text>
              <Text style={s.subheading}>Sign in to access your account</Text>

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
                      returnKeyType="next"
                    />
                  )}
                  name="email"
                />
              </View>

              <TouchableOpacity
                style={[
                  s.submitButton,
                  (loading || googleLoading) && s.buttonDisabled,
                ]}
                onPress={handleSubmit(onEmailSubmit)}
                disabled={loading || googleLoading}
              >
                {loading ? (
                  <ActivityIndicator
                    color={colors.textOnPrimary}
                    size="small"
                  />
                ) : (
                  <>
                    <LogIn
                      size={18}
                      color={colors.background}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={s.submitButtonText}>Send OTP</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={s.heading}>Verify Your Email</Text>
              <Text style={s.subheading}>We sent a code to</Text>
              <Text style={s.emailDisplay}>{storedEmail}</Text>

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
                  (loading || timeLeft === 0 || otpCode.length !== 6) &&
                    s.buttonDisabled,
                ]}
                onPress={handleVerifyOtp}
                disabled={loading || timeLeft === 0 || otpCode.length !== 6}
              >
                {loading ? (
                  <ActivityIndicator
                    color={colors.textOnPrimary}
                    size="small"
                  />
                ) : (
                  <>
                    <LogIn
                      size={18}
                      color={colors.background}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={s.submitButtonText}>Verify & Sign In</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={s.resendButton}
                onPress={handleResendOtp}
                disabled={timeLeft > 300}
              >
                <Text style={s.resendText}>
                  {timeLeft > 300
                    ? "Check your email"
                    : "Didn't receive code? Resend"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setStep("email")}
                style={s.backButton}
              >
                <Text style={s.backButtonText}>← Use different email</Text>
              </TouchableOpacity>
            </>
          )}

          {/* {step === 'email' && (
            <>
              <View style={s.dividerContainer}>
                <View style={s.dividerLine} />
                <Text style={s.dividerText}>OR CONTINUE WITH</Text>
                <View style={s.dividerLine} />
              </View>

              <TouchableOpacity
                style={s.googleButton}
                onPress={handleGoogleSignIn}
                disabled={loading || googleLoading || !googleRequest}
              >
                {googleLoading ? (
                  <ActivityIndicator color={s.googleButtonText.color} size="small" />
                ) : (
                  <>
                    <Globe size={18} color={colors.primary} style={{ marginRight: 8 }} />
                    <Text style={s.googleButtonText}>Sign in with Google</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )} */}
        </View>

        {step === "email" && (
          <View style={s.footer}>
            <Text style={s.footerText}>Don't have an account? </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text style={s.footerLink}>Sign Up</Text>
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
    paddingTop: 180,
    paddingBottom: 40,
  },
  cardContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#dedede",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 32,
    backgroundColor: "#f2f2f7",
  },
  logoText: {
    fontSize: 32,
    fontWeight: "800",
    color: "#db4076",
    letterSpacing: -0.5,
  },
  subText: {
    fontSize: 13,
    color: "#db4076",
    marginTop: 8,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  content: {
    paddingHorizontal: 32,
    paddingVertical: 40,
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
    marginTop: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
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
    marginTop: 4,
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
    color: "#fff",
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
    backgroundColor: "#0f172a",
    paddingHorizontal: 24,
    paddingTop: 180,
    paddingBottom: 40,
  },
  cardContainer: {
    backgroundColor: "#000000",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#333333",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 32,
    backgroundColor: "#000000",
  },
  logoText: {
    fontSize: 32,
    fontWeight: "800",
    color: "#db4076",
    letterSpacing: -0.5,
  },
  subText: {
    fontSize: 13,
    color: "#db4076",
    marginTop: 8,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  content: {
    paddingHorizontal: 32,
    paddingVertical: 40,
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
    marginTop: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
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
    marginTop: 4,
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
    color: "#db4076",
    fontSize: 14,
    fontWeight: "600",
  },
});
