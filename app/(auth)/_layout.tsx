import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0f172a' }, // Slate 900 background for premium dark aesthetic
        keyboardHandlingEnabled: false,
      }}
    />
  );
}
