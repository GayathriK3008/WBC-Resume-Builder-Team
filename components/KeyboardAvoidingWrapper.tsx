import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  ScrollView,
} from 'react-native';

interface KeyboardAvoidingWrapperProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollable?: boolean;
  keyboardVerticalOffset?: number;
}

export default function KeyboardAvoidingWrapper({
  children,
  style,
  contentContainerStyle,
  scrollable = true,
  keyboardVerticalOffset,
}: KeyboardAvoidingWrapperProps) {
  const isIOS = Platform.OS === 'ios';
  const defaultOffset = isIOS ? 90 : 0;
  const offset = keyboardVerticalOffset ?? defaultOffset;

  const scrollView = (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[
        styles.scrollContent,
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      {children}
    </ScrollView>
  );

  if (scrollable) {
    if (isIOS) {
      return (
        <KeyboardAvoidingView
          behavior="padding"
          style={[styles.container, style]}
          keyboardVerticalOffset={offset}
        >
          {scrollView}
        </KeyboardAvoidingView>
      );
    }

    return (
      <View style={[styles.container, style]}>
        {scrollView}
      </View>
    );
  }

  if (isIOS) {
    return (
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.container, style]}
        keyboardVerticalOffset={offset}
      >
        <View style={[styles.contentContainer, contentContainerStyle]}>
          {children}
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.contentContainer, contentContainerStyle]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  contentContainer: {
    flex: 1,
  },
});
