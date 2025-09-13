const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const analysisSchema = new mongoose.Schema({
  id: {
    type: String,
    default: uuidv4,
    unique: true,
    required: true,
    index: true
  },
  resume_id: {
    type: String,
    required: [true, 'Resume ID is required'],
    ref: 'Resume',
    index: true
  },
  overall_score: {
    type: Number,
    required: [true, 'Overall score is required'],
    min: [0, 'Score cannot be less than 0'],
    max: [100, 'Score cannot exceed 100'],
    validate: {
      validator: Number.isInteger,
      message: 'Score must be an integer'
    }
  },
  keyword_score: {
    type: Number,
    required: [true, 'Keyword score is required'],
    min: [0, 'Score cannot be less than 0'],
    max: [100, 'Score cannot exceed 100'],
    validate: {
      validator: Number.isInteger,
      message: 'Score must be an integer'
    }
  },
  format_score: {
    type: Number,
    required: [true, 'Format score is required'],
    min: [0, 'Score cannot be less than 0'],
    max: [100, 'Score cannot exceed 100'],
    validate: {
      validator: Number.isInteger,
      message: 'Score must be an integer'
    }
  },
  length_score: {
    type: Number,
    required: [true, 'Length score is required'],
    min: [0, 'Score cannot be less than 0'],
    max: [100, 'Score cannot exceed 100'],
    validate: {
      validator: Number.isInteger,
      message: 'Score must be an integer'
    }
  },
  suggestions: {
    type: [String],
    default: [],
    validate: {
      validator: function(arr) {
        return arr.length <= 20;
      },
      message: 'Cannot have more than 20 suggestions'
    }
  },
  strengths: {
    type: [String],
    default: [],
    validate: {
      validator: function(arr) {
        return arr.length <= 15;
      },
      message: 'Cannot have more than 15 strengths'
    }
  },
  weaknesses: {
    type: [String],
    default: [],
    validate: {
      validator: function(arr) {
        return arr.length <= 15;
      },
      message: 'Cannot have more than 15 weaknesses'
    }
  },
  analysis_type: {
    type: String,
    enum: {
      values: ['existing_resume', 'text_paste'],
      message: 'Analysis type must be existing_resume or text_paste'
    },
    default: 'existing_resume'
  },
  analysis_metadata: {
    word_count: { type: Number, min: 0 },
    character_count: { type: Number, min: 0 },
    sections_analyzed: [String],
    processing_time_ms: { type: Number, min: 0 }
  },
  created_at: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}, {
  timestamps: true,
  versionKey: false
});

// Compound indexes for better query performance
analysisSchema.index({ resume_id: 1, created_at: -1 });
analysisSchema.index({ overall_score: -1 });
analysisSchema.index({ created_at: -1 });

// Virtual for score category
analysisSchema.virtual('score_category').get(function() {
  if (this.overall_score >= 90) return 'Excellent';
  if (this.overall_score >= 80) return 'Good';
  if (this.overall_score >= 70) return 'Average';
  if (this.overall_score >= 60) return 'Below Average';
  return 'Poor';
});

// Virtual for score color (for UI)
analysisSchema.virtual('score_color').get(function() {
  if (this.overall_score >= 80) return 'green';
  if (this.overall_score >= 60) return 'yellow';
  return 'red';
});

// Method to calculate improvement suggestions
analysisSchema.methods.generateImprovementPlan = function() {
  const plan = [];
  const scores = {
    keyword: this.keyword_score,
    format: this.format_score,
    length: this.length_score
  };

  // Find the lowest scoring area
  const lowestScore = Math.min(...Object.values(scores));
  const lowestArea = Object.keys(scores).find(key => scores[key] === lowestScore);

  switch (lowestArea) {
    case 'keyword':
      plan.push('Focus on improving keyword optimization');
      plan.push('Add more industry-relevant skills');
      plan.push('Include technical competencies');
      break;
    case 'format':
      plan.push('Improve resume formatting and structure');
      plan.push('Ensure consistent formatting throughout');
      plan.push('Add missing contact information');
      break;
    case 'length':
      plan.push('Adjust resume length for optimal impact');
      plan.push('Expand or condense content as needed');
      plan.push('Balance detail with conciseness');
      break;
  }

  return plan;
};

// Static method to get average scores
analysisSchema.statics.getAverageScores = async function() {
  const pipeline = [
    {
      $group: {
        _id: null,
        avgOverallScore: { $avg: '$overall_score' },
        avgKeywordScore: { $avg: '$keyword_score' },
        avgFormatScore: { $avg: '$format_score' },
        avgLengthScore: { $avg: '$length_score' },
        totalAnalyses: { $sum: 1 }
      }
    }
  ];

  const result = await this.aggregate(pipeline);
  return result[0] || {
    avgOverallScore: 0,
    avgKeywordScore: 0,
    avgFormatScore: 0,
    avgLengthScore: 0,
    totalAnalyses: 0
  };
};

// Ensure virtual fields are serialized
analysisSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Analysis', analysisSchema);