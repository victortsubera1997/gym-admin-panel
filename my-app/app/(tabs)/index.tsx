import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [membership, setMembership] = useState<{ name: string; expiresAt: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await api.get('/api/auth/profile');
        const userData = res.data.user;

        if (userData.membership) {
          setMembership({
            name: userData.membership.name || 'Абонемент',
            expiresAt: userData.membershipEnd ? new Date(userData.membershipEnd).toLocaleDateString('uk-UA') : '-',
          });
        } else {
          setMembership(null);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setMembership(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeEmoji}>🏋️‍♂️</Text>
          <Text style={styles.welcomeTitle}>Ласкаво просимо!</Text>
          <Text style={styles.welcomeText}>Будь ласка, увійдіть у систему для доступу до вашого профілю</Text>
          <Pressable style={styles.loginButton} onPress={() => router.push('/auth/login')}>
            <Text style={styles.loginButtonText}>Увійти</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Привіт, {user?.name || user?.phone}! 👋</Text>
        <Text style={styles.subtitle}>Готові до тренування?</Text>
      </View>

      {membership ? (
        <View style={styles.membershipCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardEmoji}>🎫</Text>
            <Text style={styles.cardTitle}>Ваш абонемент</Text>
          </View>
          <Text style={styles.membershipName}>{membership.name}</Text>
          <View style={styles.expiryRow}>
            <Text style={styles.expiryLabel}>Дійсний до:</Text>
            <Text style={styles.expiryDate}>{membership.expiresAt}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.noMembershipCard}>
          <Text style={styles.cardEmoji}>❌</Text>
          <Text style={styles.cardTitle}>Абонемент відсутній</Text>
          <Text style={styles.noMembershipText}>Оформіть абонемент для доступу до тренувань</Text>
        </View>
      )}

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Швидкі дії</Text>
        
        <View style={styles.actionButtons}>
          <Pressable style={styles.actionButton} onPress={() => router.push('/schedule')}>
            <Text style={styles.actionEmoji}>📅</Text>
            <Text style={styles.actionText}>Розклад тренувань</Text>
          </Pressable>
          
          <Pressable style={styles.actionButton} onPress={() => router.push('/membership')}>
            <Text style={styles.actionEmoji}>💳</Text>
            <Text style={styles.actionText}>Мій абонемент</Text>
          </Pressable>
          
          <Pressable style={styles.actionButton} onPress={() => router.push('/profile')}>
            <Text style={styles.actionEmoji}>👤</Text>
            <Text style={styles.actionText}>Профіль</Text>
          </Pressable>
        </View>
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
  greeting: {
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
  welcomeCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  welcomeEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  loginButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 12,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  membershipCard: {
    margin: 20,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  noMembershipCard: {
    margin: 20,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    alignItems: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
  },
  membershipName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 8,
  },
  expiryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expiryLabel: {
    fontSize: 14,
    color: '#6c757d',
  },
  expiryDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  noMembershipText: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 8,
  },
  quickActions: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2c3e50',
    textAlign: 'center',
  },
});