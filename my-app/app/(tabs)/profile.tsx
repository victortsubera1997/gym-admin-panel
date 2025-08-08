import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import QRCode from 'react-native-qrcode-svg';
import api from '../../utils/api';

const BACKEND_URL = 'http://192.168.100.103:5050';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [qrValue, setQrValue] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setQrValue(`${user.id}-${Date.now()}`);
    }
  }, [user]);

  const handleCheckin = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await api.post('/api/auth/checkin', {
        userId: user.id,
        timestamp: new Date().toISOString(),
      });
      
      Alert.alert('Успіх', 'Ви успішно зареєструвалися на тренування!');
    } catch (error: any) {
      Alert.alert('Помилка', error.response?.data?.message || 'Не вдалося зареєструватися');
    } finally {
      setLoading(false);
    }
  };

  const handleSettings = () => {
    router.push('/profile-settings');
  };

  const handleMembership = () => {
    router.push('/(tabs)/membership');
  };

  const handleSchedule = () => {
    router.push('/(tabs)/schedule');
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.authMessage}>
          <Text style={styles.authEmoji}>🔐</Text>
          <Text style={styles.authTitle}>Потрібна авторизація</Text>
          <Text style={styles.authText}>Увійдіть у систему для доступу до профілю</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Профіль</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
          <Text style={styles.settingsButtonText}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* User Info */}
      <View style={styles.userSection}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.name || 'Користувач'}</Text>
        <Text style={styles.userPhone}>{user?.phone || 'Телефон не вказано'}</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Швидкі дії</Text>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={handleMembership}>
            <Text style={styles.actionButtonEmoji}>💳</Text>
            <Text style={styles.actionButtonText}>Мій абонемент</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleSchedule}>
            <Text style={styles.actionButtonEmoji}>📅</Text>
            <Text style={styles.actionButtonText}>Розклад</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleSettings}>
            <Text style={styles.actionButtonEmoji}>⚙️</Text>
            <Text style={styles.actionButtonText}>Налаштування</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* QR Code Section */}
      <View style={styles.qrSection}>
        <Text style={styles.sectionTitle}>QR-код для входу</Text>
        <Text style={styles.qrDescription}>
          Покажіть цей QR-код на ресепшені для входу в зал
        </Text>
        
        <View style={styles.qrContainer}>
          <QRCode
            value={qrValue}
            size={200}
            color="#000000"
            backgroundColor="#ffffff"
          />
        </View>

        <TouchableOpacity 
          style={[styles.checkinButton, loading && styles.disabledButton]} 
          onPress={handleCheckin}
          disabled={loading}
        >
          <Text style={styles.checkinButtonText}>
            {loading ? 'Реєстрація...' : 'Зареєструватися'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats Section */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Статистика</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Тренувань цього місяця</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>85%</Text>
            <Text style={styles.statLabel}>Відвідуваність</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Заброньовані тренування</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>28</Text>
            <Text style={styles.statLabel}>Днів залишилося</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  settingsButtonText: {
    fontSize: 18,
  },
  userSection: {
    alignItems: 'center',
    padding: 20,
    marginBottom: 20,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 14,
    color: '#6c757d',
  },
  actionsSection: {
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#2c3e50',
    textAlign: 'center',
  },
  qrSection: {
    padding: 20,
    marginBottom: 20,
  },
  qrDescription: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 20,
  },
  qrContainer: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  checkinButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#6c757d',
  },
  checkinButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  statsSection: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
  },
  authMessage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  authEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  authTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
  },
  authText: {
    fontSize: 14,
    color: '#adb5bd',
    textAlign: 'center',
  },
});
