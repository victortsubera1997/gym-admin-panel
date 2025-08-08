import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function TestScreen() {
  const { user, isAuthenticated, token } = useAuth();
  const [testResults, setTestResults] = useState<string[]>([]);

  const addResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`]);
  };

  const testAPI = async () => {
    try {
      addResult('Testing API connection...');
      const response = await api.get('/api/ping');
      addResult(`✅ API Ping: ${response.data.ok ? 'OK' : 'Failed'}`);
    } catch (error) {
      addResult(`❌ API Ping failed: ${error}`);
    }
  };

  const testProfile = async () => {
    try {
      addResult('Testing profile fetch...');
      const response = await api.get('/api/auth/profile');
      addResult(`✅ Profile: ${response.data.user?.name || 'No name'}`);
    } catch (error) {
      addResult(`❌ Profile failed: ${error}`);
    }
  };

  const testMemberships = async () => {
    try {
      addResult('Testing memberships...');
      const response = await api.get('/api/memberships');
      addResult(`✅ Memberships: ${response.data.memberships?.length || 0} found`);
    } catch (error) {
      addResult(`❌ Memberships failed: ${error}`);
    }
  };

  const testUsers = async () => {
    try {
      addResult('Testing users (admin)...');
      const response = await api.get('/api/auth/users');
      addResult(`✅ Users: ${response.data.users?.length || 0} found`);
    } catch (error) {
      addResult(`❌ Users failed: ${error}`);
    }
  };

  const runAllTests = async () => {
    setTestResults([]);
    addResult('Starting all tests...');
    await testAPI();
    await testProfile();
    await testMemberships();
    await testUsers();
    addResult('All tests completed!');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>🔧 Debug Test Screen</Text>
        <Text style={styles.subtitle}>Test all API functions</Text>
      </View>

      <View style={styles.authInfo}>
        <Text style={styles.infoTitle}>Authentication Status:</Text>
        <Text style={styles.infoText}>Is Authenticated: {isAuthenticated ? '✅ Yes' : '❌ No'}</Text>
        <Text style={styles.infoText}>User: {user?.name || 'None'}</Text>
        <Text style={styles.infoText}>Token: {token ? '✅ Present' : '❌ Missing'}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={runAllTests}>
          <Text style={styles.buttonText}>🧪 Run All Tests</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={testAPI}>
          <Text style={styles.buttonText}>🌐 Test API</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={testProfile}>
          <Text style={styles.buttonText}>👤 Test Profile</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={testMemberships}>
          <Text style={styles.buttonText}>💳 Test Memberships</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={testUsers}>
          <Text style={styles.buttonText}>👥 Test Users (Admin)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Test Results:</Text>
        {testResults.map((result, index) => (
          <Text key={index} style={styles.resultText}>{result}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '500',
  },
  authInfo: {
    backgroundColor: '#ffffff',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 4,
  },
  buttonContainer: {
    padding: 20,
    gap: 12,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    backgroundColor: '#ffffff',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  resultText: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
});
