import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// SecureStore is supported on iOS/Android but not web
const IS_NATIVE = Platform.OS === 'android' || Platform.OS === 'ios';

/**
 * Get an item from storage.
 * Uses expo-secure-store on native, AsyncStorage on web.
 */
export async function getItem(key) {
  if (IS_NATIVE) {
    try {
      const value = await SecureStore.getItemAsync(key);
      return value;
    } catch (err) {
      console.warn(`[STORAGE] SecureStore.getItem failed for "${key}", falling back to AsyncStorage:`, err.message);
      return await AsyncStorage.getItem(key);
    }
  }
  return await AsyncStorage.getItem(key);
}

/**
 * Set an item in storage.
 */
export async function setItem(key, value) {
  if (IS_NATIVE) {
    try {
      await SecureStore.setItemAsync(key, value);
      return;
    } catch (err) {
      console.warn(`[STORAGE] SecureStore.setItem failed for "${key}", falling back to AsyncStorage:`, err.message);
      await AsyncStorage.setItem(key, value);
      return;
    }
  }
  await AsyncStorage.setItem(key, value);
}

/**
 * Remove an item from storage.
 */
export async function removeItem(key) {
  if (IS_NATIVE) {
    try {
      await SecureStore.deleteItemAsync(key);
      return;
    } catch (err) {
      console.warn(`[STORAGE] SecureStore.deleteItem failed for "${key}", falling back to AsyncStorage:`, err.message);
      await AsyncStorage.removeItem(key);
      return;
    }
  }
  await AsyncStorage.removeItem(key);
}

export default { getItem, setItem, removeItem };