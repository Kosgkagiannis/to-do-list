import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <ScrollView style={styles.scroll}>
            <Text style={styles.message}>
              {this.state.error?.message || 'Unknown error'}
            </Text>
            <Text style={styles.stack}>
              {this.state.error?.stack || ''}
            </Text>
          </ScrollView>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#F7F8FA',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#D32F2F',
    marginBottom: 16,
  },
  scroll: {
    width: '100%',
  },
  message: {
    fontSize: 15,
    color: '#333',
    marginBottom: 12,
  },
  stack: {
    fontSize: 11,
    color: '#888',
    fontFamily: 'monospace',
  },
});