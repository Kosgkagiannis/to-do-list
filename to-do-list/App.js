import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { TodoProvider, useTodos } from './src/context/TodoContext';
import AuthGate from './src/components/AuthGate';
import MainScreen from './src/components/MainScreen';
import ErrorBoundary from './src/components/ErrorBoundary';


function AppContent() {
  const { isAuthenticated, authLoading, authError, login } = useTodos();

  return (
    <SafeAreaView style={styles.container}>
      <AuthGate
        isAuthenticated={isAuthenticated}
        authLoading={authLoading}
        authError={authError}
        onLogin={login}
      >
        <MainScreen />
      </AuthGate>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TodoProvider>
        <AppContent />
      </TodoProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
});