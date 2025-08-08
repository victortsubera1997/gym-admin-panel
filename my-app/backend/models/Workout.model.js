import mongoose from 'mongoose';

const workoutSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['cardio', 'strength', 'functional', 'yoga', 'pilates', 'boxing', 'swimming'],
    required: true,
  },
  coach: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  duration: {
    type: Number, // в хвилинах
    required: true,
    min: 15,
    max: 180,
  },
  maxParticipants: {
    type: Number,
    required: true,
    min: 1,
    max: 50,
  },
  currentParticipants: {
    type: Number,
    default: 0,
    min: 0,
  },
  price: {
    type: Number,
    default: 0, // 0 = безкоштовно
    min: 0,
  },
  location: {
    type: String,
    trim: true,
  },
  equipment: [{
    type: String,
    trim: true,
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'intermediate',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    bookedAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
});

// Індекси для швидкого пошуку
workoutSchema.index({ date: 1, type: 1 });
workoutSchema.index({ coach: 1 });
workoutSchema.index({ isActive: 1 });

// Віртуальне поле для перевірки доступності
workoutSchema.virtual('isAvailable').get(function() {
  return this.currentParticipants < this.maxParticipants && this.isActive;
});

// Метод для бронювання тренування
workoutSchema.methods.bookWorkout = function(userId) {
  if (!this.isAvailable) {
    throw new Error('Тренування недоступне для бронювання');
  }
  
  const alreadyBooked = this.participants.some(p => p.userId.toString() === userId.toString());
  if (alreadyBooked) {
    throw new Error('Ви вже забронювали це тренування');
  }
  
  this.participants.push({ userId });
  this.currentParticipants += 1;
  return this.save();
};

// Метод для скасування бронювання
workoutSchema.methods.cancelWorkout = function(userId) {
  const participantIndex = this.participants.findIndex(p => p.userId.toString() === userId.toString());
  if (participantIndex === -1) {
    throw new Error('Ви не забронювали це тренування');
  }
  
  this.participants.splice(participantIndex, 1);
  this.currentParticipants -= 1;
  return this.save();
};

const Workout = mongoose.model('Workout', workoutSchema);

export default Workout;
