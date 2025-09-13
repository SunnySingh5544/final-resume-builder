const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const resumeSchema = new mongoose.Schema({
  id: {
    type: String,
    default: uuidv4,
    unique: true,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Resume title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  template: {
    type: String,
    enum: {
      values: ['professional', 'modern', 'creative'],
      message: 'Template must be professional, modern, or creative'
    },
    default: 'professional'
  },
  personal_info: {
    full_name: { 
      type: String, 
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: { 
      type: String, 
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: { 
      type: String, 
      trim: true,
      match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
    },
    address: { 
      type: String, 
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters']
    },
    linkedin: { 
      type: String, 
      trim: true,
      match: [/^https?:\/\/(www\.)?linkedin\.com\/.*$/, 'Please enter a valid LinkedIn URL']
    },
    website: { 
      type: String, 
      trim: true,
      match: [/^https?:\/\/.*$/, 'Please enter a valid website URL']
    }
  },
  summary: {
    type: String,
    trim: true,
    maxlength: [1000, 'Summary cannot exceed 1000 characters']
  },
  experiences: [{
    id: { 
      type: String, 
      default: uuidv4,
      required: true 
    },
    job_title: { 
      type: String, 
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [100, 'Job title cannot exceed 100 characters']
    },
    company: { 
      type: String, 
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters']
    },
    location: { 
      type: String, 
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    start_date: { 
      type: String, 
      required: [true, 'Start date is required'],
      trim: true
    },
    end_date: { 
      type: String, 
      required: [true, 'End date is required'],
      trim: true
    },
    is_current: { 
      type: Boolean, 
      default: false 
    },
    description: { 
      type: String, 
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    }
  }],
  education: [{
    id: { 
      type: String, 
      default: uuidv4,
      required: true 
    },
    degree: { 
      type: String, 
      required: [true, 'Degree is required'],
      trim: true,
      maxlength: [150, 'Degree cannot exceed 150 characters']
    },
    school: { 
      type: String, 
      required: [true, 'School name is required'],
      trim: true,
      maxlength: [150, 'School name cannot exceed 150 characters']
    },
    location: { 
      type: String, 
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    graduation_date: { 
      type: String, 
      required: [true, 'Graduation date is required'],
      trim: true
    },
    gpa: { 
      type: String, 
      trim: true,
      maxlength: [10, 'GPA cannot exceed 10 characters']
    }
  }],
  skills: [{
    id: { 
      type: String, 
      default: uuidv4,
      required: true 
    },
    name: { 
      type: String, 
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters']
    },
    level: { 
      type: String, 
      enum: {
        values: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
        message: 'Skill level must be Beginner, Intermediate, Advanced, or Expert'
      },
      default: 'Intermediate' 
    }
  }],
  created_at: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes for better performance
resumeSchema.index({ id: 1 });
resumeSchema.index({ created_at: -1 });
resumeSchema.index({ updated_at: -1 });
resumeSchema.index({ 'personal_info.email': 1 });

// Pre-save middleware to update updated_at
resumeSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// Pre-update middleware
resumeSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  this.set({ updated_at: new Date() });
  next();
});

// Virtual for formatted dates
resumeSchema.virtual('formatted_created_at').get(function() {
  return this.created_at.toISOString();
});

resumeSchema.virtual('formatted_updated_at').get(function() {
  return this.updated_at.toISOString();
});

// Ensure virtual fields are serialized
resumeSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Resume', resumeSchema);