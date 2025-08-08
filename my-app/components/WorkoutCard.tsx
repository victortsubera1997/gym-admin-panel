import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

interface WorkoutCardProps {
  workout: {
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
  };
  onBook?: () => void;
  onCancel?: () => void;
  showActions?: boolean;
  index?: number;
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

export default function WorkoutCard({ workout, onBook, onCancel, showActions = true, index = 0 }: WorkoutCardProps) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay: index * 100,
        useNativeDriver: true,
      }),
    ]);

    animation.start();
  }, [fadeAnim, scaleAnim, index]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCardPress = () => {
    router.push(`/workout-details?id=${workout._id}`);
  };

  const handleBook = async () => {
    if (!isAuthenticated) {
      Alert.alert('Помилка', 'Необхідно увійти в систему для бронювання');
      return;
    }

    try {
      await api.post(`/api/workouts/${workout._id}/book`);
      Alert.alert('Успіх', 'Тренування заброньовано!');
      onBook?.();
    } catch (error: any) {
      Alert.alert('Помилка', error.response?.data?.message || 'Не вдалося забронювати тренування');
    }
  };

  const handleCancel = async () => {
    try {
      await api.delete(`/api/workouts/${workout._id}/book`);
      Alert.alert('Успіх', 'Бронювання скасовано!');
      onCancel?.();
    } catch (error: any) {
      Alert.alert('Помилка', error.response?.data?.message || 'Не вдалося скасувати бронювання');
    }
  };

  const isFull = workout.currentParticipants >= workout.maxParticipants;
  const isBooked = workout.isBooked;

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity style={styles.cardContent} onPress={handleCardPress} activeOpacity={0.7}>
        <View style={styles.header}>
          <View style={styles.typeContainer}>
            <Text style={styles.typeEmoji}>{workoutTypeEmoji[workout.type as keyof typeof workoutTypeEmoji]}</Text>
            <View style={[styles.typeBadge, { backgroundColor: workoutTypeColor[workout.type as keyof typeof workoutTypeColor] }]}>
              <Text style={styles.typeText}>{workout.type.toUpperCase()}</Text>
            </View>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.dateText}>{formatDate(workout.date)}</Text>
            <Text style={styles.timeText}>{formatTime(workout.date)}</Text>
          </View>
        </View>

        <Text style={styles.title}>{workout.title}</Text>
        
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Тренер:</Text>
            <Text style={styles.detailValue}>{workout.coach}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Тривалість:</Text>
            <Text style={styles.detailValue}>{workout.duration} хв</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Місць:</Text>
            <Text style={[styles.detailValue, isFull && styles.fullText]}>
              {workout.currentParticipants}/{workout.maxParticipants}
            </Text>
          </View>
          {workout.location && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Місце:</Text>
              <Text style={styles.detailValue}>{workout.location}</Text>
            </View>
          )}
          {workout.price > 0 && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Ціна:</Text>
              <Text style={styles.detailValue}>{workout.price} грн</Text>
            </View>
          )}
        </View>

        <View style={styles.difficultyContainer}>
          <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor[workout.difficulty as keyof typeof difficultyColor] }]}>
            <Text style={styles.difficultyText}>
              {workout.difficulty === 'beginner' ? 'Початківець' : 
               workout.difficulty === 'intermediate' ? 'Середній' : 'Просунутий'}
            </Text>
          </View>
        </View>

        {showActions && (
          <View style={styles.actions}>
            {isBooked ? (
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]} 
                onPress={handleCancel}
                onPressIn={(e) => e.stopPropagation()}
              >
                <Text style={styles.buttonText}>Скасувати</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={[styles.button, styles.bookButton, isFull && styles.disabledButton]} 
                onPress={handleBook}
                disabled={isFull}
                onPressIn={(e) => e.stopPropagation()}
              >
                <Text style={styles.buttonText}>
                  {isFull ? 'Заповнено' : 'Забронювати'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeEmoji: {
    fontSize: 24,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  timeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#007AFF',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  details: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6c757d',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  fullText: {
    color: '#F44336',
  },
  difficultyContainer: {
    marginBottom: 12,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  actions: {
    marginTop: 8,
  },
  button: {
    paddingVertical: 10,
    borderRadius: 8,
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
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
