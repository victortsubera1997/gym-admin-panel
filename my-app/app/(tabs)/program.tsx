import React from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string | number;
  type: 'strength' | 'cardio' | 'flexibility';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const program: Exercise[] = [
  { 
    id: '1', 
    name: 'Присідання зі штангою', 
    sets: 4, 
    reps: 12, 
    type: 'strength',
    difficulty: 'intermediate'
  },
  { 
    id: '2', 
    name: 'Жим лежачи', 
    sets: 3, 
    reps: 10, 
    type: 'strength',
    difficulty: 'intermediate'
  },
  { 
    id: '3', 
    name: 'Тяга штанги в нахилі', 
    sets: 4, 
    reps: 12, 
    type: 'strength',
    difficulty: 'intermediate'
  },
  { 
    id: '4', 
    name: 'Підтягування', 
    sets: 3, 
    reps: 8, 
    type: 'strength',
    difficulty: 'advanced'
  },
  { 
    id: '5', 
    name: 'Планка', 
    sets: 3, 
    reps: '1 хв', 
    type: 'strength',
    difficulty: 'beginner'
  },
  { 
    id: '6', 
    name: 'Біг на місці', 
    sets: 1, 
    reps: '5 хв', 
    type: 'cardio',
    difficulty: 'beginner'
  },
];

const exerciseTypeEmoji = {
  strength: '💪',
  cardio: '💨',
  flexibility: '🧘',
};

const difficultyColor = {
  beginner: '#4CAF50',
  intermediate: '#FF9800',
  advanced: '#F44336',
};

export default function ProgramScreen() {
  const renderExerciseItem = ({ item }: { item: Exercise }) => (
    <View style={styles.exerciseCard}>
      <View style={styles.exerciseHeader}>
        <Text style={styles.exerciseTypeEmoji}>{exerciseTypeEmoji[item.type]}</Text>
        <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor[item.difficulty] }]}>
          <Text style={styles.difficultyText}>
            {item.difficulty === 'beginner' ? 'Початківець' : 
             item.difficulty === 'intermediate' ? 'Середній' : 'Просунутий'}
          </Text>
        </View>
      </View>

      <Text style={styles.exerciseTitle}>{item.name}</Text>
      
      <View style={styles.exerciseDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Підходи:</Text>
          <Text style={styles.detailValue}>{item.sets}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Повторення:</Text>
          <Text style={styles.detailValue}>{item.reps}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Тип:</Text>
          <Text style={styles.detailValue}>
            {item.type === 'strength' ? 'Силове' : 
             item.type === 'cardio' ? 'Кардіо' : 'Гнучкість'}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.heading}>Моя програма тренувань</Text>
        <Text style={styles.subtitle}>Персональна програма для вашого рівня</Text>
      </View>

      <FlatList
        data={program}
        keyExtractor={(item) => item.id}
        renderItem={renderExerciseItem}
        scrollEnabled={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyTitle}>Програма відсутня</Text>
            <Text style={styles.emptyText}>Зверніться до тренера для створення персональної програми</Text>
          </View>
        }
      />

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{program.length}</Text>
          <Text style={styles.statLabel}>Вправи</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {program.reduce((sum, exercise) => sum + exercise.sets, 0)}
          </Text>
          <Text style={styles.statLabel}>Підходів</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {program.filter(ex => ex.type === 'strength').length}
          </Text>
          <Text style={styles.statLabel}>Силові</Text>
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
  exerciseCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    margin: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseTypeEmoji: {
    fontSize: 24,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  exerciseDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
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
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
  },
});