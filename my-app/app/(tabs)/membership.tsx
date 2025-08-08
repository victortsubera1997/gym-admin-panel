import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

interface MembershipData {
  type: string;
  startDate: string;
  endDate: string;
  remainingWorkouts: number;
}

const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('uk-UA');
};

export default function MembershipScreen() {
  const { token, isAuthenticated } = useAuth();
  const [membershipData, setMembershipData] = useState<MembershipData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !isAuthenticated) {
      console.log('No token or not authenticated, skipping fetch');
      setMembershipData(null);
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        console.log('Fetching profile with token:', token);
        const res = await api.get('/api/auth/profile');
        const user = res.data.user;

        console.log('MembershipScreen user data:', user);

        if (user.membership) {
          setMembershipData({
            type: user.membership.name || 'Абонемент',
            startDate: formatDate(user.membershipStart),
            endDate: formatDate(user.membershipEnd),
            remainingWorkouts: user.membership.visits ?? 0,
          });
          console.log('Membership data set:', {
            type: user.membership.name,
            startDate: user.membershipStart,
            endDate: user.membershipEnd,
            remainingWorkouts: user.membership.visits,
          });
        } else {
          console.log('User has no membership');
          setMembershipData(null);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setMembershipData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, isAuthenticated]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!membershipData) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>Мій абонемент</Text>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Абонемент відсутній</Text>
          <Text style={styles.emptySubtext}>Оформіть абонемент для доступу до тренувань</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Мій абонемент</Text>

      <View style={styles.card}>
        <Text style={styles.title}>{membershipData.type}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Початок:</Text>
          <Text style={styles.value}>{membershipData.startDate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Кінець:</Text>
          <Text style={styles.value}>{membershipData.endDate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Залишилось тренувань:</Text>
          <Text style={[styles.value, styles.workoutsCount]}>{membershipData.remainingWorkouts}</Text>
        </View>
      </View>

      {membershipData.remainingWorkouts <= 0 && (
        <View style={styles.warningCard}>
          <Text style={styles.warningText}>⚠️ Тренування закінчились. Оновіть абонемент.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
    gap: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  card: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '600',
  },
  workoutsCount: {
    color: '#007AFF',
    fontSize: 18,
    fontWeight: '700',
  },
  emptyCard: {
    padding: 30,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#adb5bd',
    textAlign: 'center',
  },
  warningCard: {
    padding: 16,
    backgroundColor: '#fff3cd',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  warningText: {
    color: '#856404',
    fontWeight: '600',
    fontSize: 16,
  },
});