// import React from 'react';
// import {
//   KeyboardAvoidingView,
//   TouchableWithoutFeedback,
//   Keyboard,
//   Platform,
//   StyleSheet,
//   View,
//   ViewStyle,
//   StyleProp,
//   ScrollView
// } from 'react-native';
// import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

// interface KeyboardAvoidingWrapperProps {
//   children: React.ReactNode;
//   style?: StyleProp<ViewStyle>;
//   contentContainerStyle?: StyleProp<ViewStyle>;
//   scrollable?: boolean;
//   keyboardVerticalOffset?: number;
// }

// export default function KeyboardAvoidingWrapper({
//   children,
//   style,
//   contentContainerStyle,
//   scrollable = true,
//   keyboardVerticalOffset = Platform.OS === 'ios' ? 64 : 0,
// }: KeyboardAvoidingWrapperProps) {
//   if (scrollable) {
//     if (Platform.OS === 'android') {
//       return (
//         <ScrollView
//           style={[styles.container, style]}
//           contentContainerStyle={[
//             styles.scrollContent,
//             contentContainerStyle,
//           ]}
//           keyboardShouldPersistTaps="handled"
//           keyboardDismissMode="on-drag"
//           showsVerticalScrollIndicator={false}
//         >
//           <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
//             <View style={styles.scrollInnerContainer}>{children}</View>
//           </TouchableWithoutFeedback>
//         </ScrollView>
//       );
//     }

//     return (
//       <KeyboardAwareScrollView
//         style={[styles.container, style]}
//         contentContainerStyle={[
//           styles.scrollContent,
//           contentContainerStyle,
//         ]}
//         keyboardShouldPersistTaps="handled"
//         keyboardDismissMode="on-drag"
//         showsVerticalScrollIndicator={false}
//         enableOnAndroid={false}
//         bounces={false}
//       >
//         <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
//           <View style={styles.scrollInnerContainer}>{children}</View>
//         </TouchableWithoutFeedback>
//       </KeyboardAwareScrollView>
//     );
//   }

//   return (
//     <KeyboardAvoidingView
//       behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//       style={[styles.container, style]}
//       keyboardVerticalOffset={keyboardVerticalOffset}
//     >
//       <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
//         <View style={[styles.innerContainer, contentContainerStyle]}>
//           {children}
//         </View>
//       </TouchableWithoutFeedback>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   scrollContent: {
//     flexGrow: 1,
//   },
//   innerContainer: {
//     flex: 1,
//   },
//   scrollInnerContainer: {
//     // No flex: 1 here to prevent clipping content in scroll view
//   },
// });



import React from 'react';
import {
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  ScrollView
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
  keyboardVerticalOffset = Platform.OS === 'ios' ? 90 : 0, // Header spacing adjustment
}: KeyboardAvoidingWrapperProps) {

  if (scrollable) {
    return (
      // Native KeyboardAvoidingView components act as the safest cross-platform container
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.container, style]}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={[
            styles.scrollContent,
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={styles.scrollInnerContainer}>
              {children}
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, style]}
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={[styles.innerContainer, contentContainerStyle]}>
          {children}
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  innerContainer: {
    flex: 1,
  },
  scrollInnerContainer: {
    flex: 1, // Standardizing dynamic height distribution
  },
});
