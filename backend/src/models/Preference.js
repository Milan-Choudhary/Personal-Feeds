import mongoose from 'mongoose';

const preferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    categories: {
      type: [String],
      default: []
    },
    readingTime: {
      type: String,
      enum: ['short', 'medium', 'long', 'any'],
      default: 'any'
    },
    favoriteTopics: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export const Preference = mongoose.model('Preference', preferenceSchema);

