import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import WorkoutCard from '../../components/WorkoutCard';

interface Workout {
  _id: string;
  title: string;
  type: string;
  coach: string;
  date: string;
  duration: number;
  maxParticipants: number;
  currentParticipants: number;
  difficulty: string;
  price: number;
  location?: string;
  isBooked?: boolean;
}

export default function ScheduleScreen() {
  const { isAuthenticated } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const fetchWorkouts = async () => {
    try {
      const response = await api.get('/api/workouts');
      const workoutsWithBookingStatus = response.data.workouts.map((workout: any) => ({
        ...workout,
        isBooked: workout.participants?.some((p: any) => p.userId === useAuth().user?.id)
      }));
      setWorkouts(workoutsWithBookingStatus);
    } catch (error) {
      console.error('Error fetching workouts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkouts();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWorkouts();
  };

  const filteredWorkouts = workouts.filter(workout => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'booked') return workout.isBooked;
    return workout.type === selectedFilter;
  });

  const handleBookWorkout = () => {
    fetchWorkouts(); // Оновлюємо список після бронювання
  };

  const handleCancelWorkout = () => {
    fetchWorkouts(); // Оновлюємо список після скасування
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.authMessage}>
          <Text style={styles.authEmoji}>🔐</Text>
          <Text style={styles.authTitle}>Потрібна авторизація</Text>
          <Text style={styles.authText}>Увійдіть у систему для перегляду розкладу тренувань</Text>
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
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Розклад тренувань</Text>
        <Text style={styles.subtitle}>Оберіть тренування та запишіться</Text>
      </View>

      {/* Фільтри */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            { key: 'all', label: 'Всі' },
            { key: 'booked', label: 'Мої' },
            { key: 'cardio', label: 'Кардіо' },
            { key: 'strength', label: 'Силові' },
            { key: 'functional', label: 'Функціональні' },
            { key: 'yoga', label: 'Йога' },
          ]}
          renderItem={({ item }) => (
            <View style={[
              styles.filterButton,
              selectedFilter === item.key && styles.filterButtonActive
            ]}>
              <Text style={[
                styles.filterButtonText,
                selectedFilter === item.key && styles.filterButtonTextActive
              ]}>
                {item.label}
              </Text>
            </View>
          )}
          keyExtractor={item => item.key}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      <FlatList
        data={filteredWorkouts}
        keyExtractor={(item) => item._id}
        renderItem={({ item, index }) => (
          <WorkoutCard
            workout={item}
            onBook={handleBookWorkout}
            onCancel={handleCancelWorkout}
            index={index}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyTitle}>Немає тренувань</Text>
            <Text style={styles.emptyText}>
              {selectedFilter === 'booked' 
                ? 'У вас немає заброньованих тренувань'
                : 'На цьому тижні немає запланованих тренувань'
              }
            </Text>
          </View>
        }
      />
    </View>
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
  filtersContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  filtersList: {
    paddingRight: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6c757d',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#adb5bd',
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