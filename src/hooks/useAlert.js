import React, { useState, useCallback, createContext, useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Dialog, Portal, Button, Snackbar, useTheme } from 'react-native-paper';

// ─── Context to make alert available anywhere ──────────────────────────────────
const AlertContext = createContext();

export function AlertProvider({ children }) {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogConfig, setDialogConfig] = useState({ title: '', message: '', buttons: [] });
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const showAlert = useCallback((title, message, buttons) => {
    const defaultButtons = [{ text: 'OK', onPress: () => {} }];
    setDialogConfig({
      title,
      message,
      buttons: buttons || defaultButtons,
    });
    setDialogVisible(true);
  }, []);

  const hideAlert = useCallback(() => {
    setDialogVisible(false);
  }, []);

  const showSnackbar = useCallback((message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  const hideSnackbar = useCallback(() => {
    setSnackbarVisible(false);
  }, []);

  return (
    <AlertContext.Provider value={{ showAlert, showSnackbar }}>
      {children}

      {/* Paper Dialog Portal */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={hideAlert} style={styles.dialog}>
          <Dialog.Title style={styles.dialogTitle}>{dialogConfig.title}</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogMessage}>{dialogConfig.message}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            {dialogConfig.buttons.map((btn, idx) => {
              const isCancel = btn.style === 'cancel';
              const isDestructive = btn.style === 'destructive';
              return (
                <Button
                  key={idx}
                  onPress={() => {
                    hideAlert();
                    if (btn.onPress) btn.onPress();
                  }}
                  textColor={isCancel ? '#94a3b8' : isDestructive ? '#fff' : '#fff'}
                  mode={isCancel ? 'text' : isDestructive ? 'text' : 'contained'}
                  buttonColor={isCancel ? undefined : isDestructive ? '#ef4444' : '#0284c7'}
                >
                  {btn.text}
                </Button>
              );
            })}
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Paper Snackbar for toast messages */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={hideSnackbar}
        duration={3000}
        action={{
          label: 'OK',
          onPress: hideSnackbar,
        }}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  dialog: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
  },
  dialogTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  dialogMessage: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  snackbar: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    marginBottom: 16,
  },
});