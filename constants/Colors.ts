const tintColorLight = '#2f95dc';
const tintColorDark = '#fff';

export default {
  light: {
    text: '#000',
    background: '#fff',
    tint: tintColorLight,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
    // Brand colors (shared)
    primary: '#f6bc3d',
    secondary: '#db4076',
    // Shared states
    error: '#ff4444',
    warning: '#ff9800',
    warningBg: 'rgba(255, 152, 0, 0.1)',
    textOnPrimary: '#000000',
  },
  dark: {
    text: '#fff',
    background: '#000',
    tint: tintColorDark,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
    // Brand colors (shared)
    primary: '#f6bc3d',
    secondary: '#db4076',
    // Shared states
    error: '#ff4444',
    warning: '#ff9800',
    warningBg: 'rgba(255, 152, 0, 0.1)',
    textOnPrimary: '#000000',
  },
};