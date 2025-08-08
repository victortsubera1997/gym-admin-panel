import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

interface WorkoutDetails {
  _id: string;
  title: string;
  description?: string;
  type: string;
  coach: string;
  date: string;
  duration: number;
  maxParticipants: number;
  currentParticipants: number;
  difficulty: string;
  price: number;
  location?: string;
  equipment?: string[];
  participants?: Array<{
    userId: {
      _id: string;
      name: string;
      phone: string;
    };
    bookedAt: string;
  }>;
}

const workoutTypeEmoji = {
  cardio: '💨',
  strength: '💪',
  functional: '🔥',
  yoga: '🧘',
  pilates: '🤸',
  boxing: '🥊',
  swimming: '🏊',
};

const workoutTypeColor = {
  cardio: '#FF6B6B',
  strength: '#4ECDC4',
  functional: '#45B7D1',
  yoga: '#96CEB4',
  pilates: '#FFEAA7',
  boxing: '#DDA0DD',
  swimming: '#87CEEB',
};

const difficultyColor = {
  beginner: '#4CAF50',
  intermediate: '#FF9800',
  advanced: '#F44336',
};

export default function WorkoutDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [workout, setWorkout] = useState<WorkoutDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBooked, setIsBooked] = useState(false);

  useEffect(() => {
    fetchWorkoutDetails();
  }, [id]);

  const fetchWorkoutDetails = async () => {
    try {
      const response = await api.get(`/api/workouts/${id}`);
      const workoutData = response.data.workout;
      setWorkout(workoutData);
      
      // Перевіряємо чи користувач забронював це тренування
      if (isAuthenticated && user) {
        const userBooked = workoutData.participants?.some(
          (p: any) => p.userId._id === user.id
        );
        setIsBooked(userBooked);
      }
    } catch (error) {
      console.error('Error fetching workout details:', error);
      Alert.alert('Помилка', 'Не вдалося завантажити деталі тренування');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async () => {
    if (!isAuthenticated) {
      Alert.alert('Помилка', 'Необхідно увійти в систему для бронювання');
      return;
    }

    try {
      await api.post(`/api/workouts/${id}/book`);
      Alert.alert('Успіх', 'Тренування заброньовано!');
      setIsBooked(true);
      fetchWorkoutDetails(); // Оновлюємо дані
    } catch (error: any) {
      Alert.alert('Помилка', error.response?.data?.message || 'Не вдалося забронювати тренування');
    }
  };

  const handleCancel = async () => {
    try {
      await api.delete(`/api/workouts/${id}/book`);
      Alert.alert('Успіх', 'Бронювання скасовано!');
      setIsBooked(false);
      fetchWorkoutDetails(); // Оновлюємо дані
    } catch (error: any) {
      Alert.alert('Помилка', error.response?.data?.message || 'Не вдалося скасувати бронювання');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!workout) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Тренування не знайдено</Text>
      </View>
    );
  }

  const isFull = workout.currentParticipants >= workout.maxParticipants;
  const isPast = new Date(workout.date) < new Date();

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Назад</Text>
        </TouchableOpacity>
      </View>

      {/* Workout Info */}
      <View style={styles.content}>
        <View style={styles.titleSection}>
          <View style={styles.typeContainer}>
            <Text style={styles.typeEmoji}>
              {workoutTypeEmoji[workout.type as keyof typeof workoutTypeEmoji]}
            </Text>
            <View style={[
              styles.typeBadge,
              { backgroundColor: workoutTypeColor[workout.type as keyof typeof workoutTypeColor] }
            ]}>
              <Text style={styles.typeText}>{workout.type.toUpperCase()}</Text>
            </View>
          </View>
          <Text style={styles.title}>{workout.title}</Text>
          {workout.description && (
            <Text style={styles.description}>{workout.description}</Text>
          )}
        </View>

        {/* Time and Date */}
        <View style={styles.timeSection}>
          <View style={styles.timeCard}>
            <Text style={styles.timeLabel}>Дата та час</Text>
            <Text style={styles.timeValue}>{formatDate(workout.date)}</Text>
            <Text style={styles.timeSubValue}>{formatTime(workout.date)}</Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.detailsSection}>
          <View style={styles.detailCard}>
            <Text style={styles.detailLabel}>Тренер</Text>
            <Text style={styles.detailValue}>{workout.coach}</Text>
          </View>
          
          <View style={styles.detailCard}>
            <Text style={styles.detailLabel}>Тривалість</Text>
            <Text style={styles.detailValue}>{workout.duration} хвилин</Text>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.detailLabel}>Місць</Text>
            <Text style={[styles.detailValue, isFull && styles.fullText]}>
              {workout.currentParticipants}/{workout.maxParticipants}
            </Text>
          </View>

          {workout.location && (
            <View style={styles.detailCard}>
              <Text style={styles.detailLabel}>Місце проведення</Text>
              <Text style={styles.detailValue}>{workout.location}</Text>
            </View>
          )}

          {workout.price > 0 && (
            <View style={styles.detailCard}>
              <Text style={styles.detailLabel}>Ціна</Text>
              <Text style={styles.detailValue}>{workout.price} грн</Text>
            </View>
          )}
        </View>

        {/* Difficulty */}
        <View style={styles.difficultySection}>
          <Text style={styles.sectionTitle}>Рівень складності</Text>
          <View style={[
            styles.difficultyBadge,
            { backgroundColor: difficultyColor[workout.difficulty as keyof typeof difficultyColor] }
          ]}>
            <Text style={styles.difficultyText}>
              {workout.difficulty === 'beginner' ? 'Початківець' : 
               workout.difficulty === 'intermediate' ? 'Середній' : 'Просунутий'}
            </Text>
          </View>
        </View>

        {/* Equipment */}
        {workout.equipment && workout.equipment.length > 0 && (
          <View style={styles.equipmentSection}>
            <Text style={styles.sectionTitle}>Обладнання</Text>
            <View style={styles.equipmentList}>
              {workout.equipment.map((item, index) => (
                <View key={index} style={styles.equipmentItem}>
                  <Text style={styles.equipmentText}>• {item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Participants */}
        {workout.participants && workout.participants.length > 0 && (
          <View style={styles.participantsSection}>
            <Text style={styles.sectionTitle}>Учасники ({workout.participants.length})</Text>
            <View style={styles.participantsList}>
              {workout.participants.map((participant, index) => (
                <View key={index} style={styles.participantItem}>
                  <Text style={styles.participantName}>{participant.userId.name}</Text>
                  <Text style={styles.participantPhone}>{participant.userId.phone}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Action Button */}
      {!isPast && (
        <View style={styles.actionSection}>
          {isBooked ? (
            <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={handleCancel}>
              <Text style={styles.actionButtonText}>Скасувати бронювання</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[styles.actionButton, styles.bookButton, isFull && styles.disabledButton]} 
              onPress={handleBook}
              disabled={isFull}
            >
              <Text style={styles.actionButtonText}>
                {isFull ? 'Тренування заповнено' : 'Забронювати тренування'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6c757d',
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 24,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  typeEmoji: {
    fontSize: 32,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  typeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#6c757d',
    lineHeight: 24,
  },
  timeSection: {
    marginBottom: 24,
  },
  timeCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  timeLabel: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 8,
  },
  timeValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  timeSubValue: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  detailsSection: {
    marginBottom: 24,
  },
  detailCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  fullText: {
    color: '#F44336',
  },
  difficultySection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  difficultyText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  equipmentSection: {
    marginBottom: 24,
  },
  equipmentList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
  },
  equipmentItem: {
    marginBottom: 8,
  },
  equipmentText: {
    fontSize: 14,
    color: '#2c3e50',
  },
  participantsSection: {
    marginBottom: 24,
  },
  participantsList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
  },
  participantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f4',
  },
  participantName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
  },
  participantPhone: {
    fontSize: 14,
    color: '#6c757d',
  },
  actionSection: {
    padding: 20,
    paddingBottom: 40,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButton: {
    backgroundColor: '#007AFF',
  },
  cancelButton: {
    backgroundColor: '#F44336',
  },
  disabledButton: {
    backgroundColor: '#6c757d',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
