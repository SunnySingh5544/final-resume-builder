const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : '*',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// MongoDB connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Connect to database
connectDB();

// Resume Schema
const resumeSchema = new mongoose.Schema({
  id: {
    type: String,
    default: uuidv4,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  template: {
    type: String,
    enum: ['professional', 'modern', 'creative'],
    default: 'professional'
  },
  personal_info: {
    full_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    website: { type: String, trim: true }
  },
  summary: {
    type: String,
    trim: true
  },
  experiences: [{
    id: { type: String, default: uuidv4 },
    job_title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    start_date: { type: String, required: true },
    end_date: { type: String, required: true },
    is_current: { type: Boolean, default: false },
    description: { type: String, trim: true }
  }],
  education: [{
    id: { type: String, default: uuidv4 },
    degree: { type: String, required: true, trim: true },
    school: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    graduation_date: { type: String, required: true },
    gpa: { type: String, trim: true }
  }],
  skills: [{
    id: { type: String, default: uuidv4 },
    name: { type: String, required: true, trim: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Intermediate' }
  }],
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Analysis Schema
const analysisSchema = new mongoose.Schema({
  id: {
    type: String,
    default: uuidv4,
    unique: true,
    required: true
  },
  resume_id: {
    type: String,
    required: true,
    ref: 'Resume'
  },
  overall_score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  keyword_score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  format_score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  length_score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  suggestions: [String],
  strengths: [String],
  weaknesses: [String],
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Models
const Resume = mongoose.model('Resume', resumeSchema);
const Analysis = mongoose.model('Analysis', analysisSchema);

// Routes

// Health check
app.get('/api/', (req, res) => {
  res.json({ 
    message: 'Resume Builder API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Get templates
app.get('/api/templates', (req, res) => {
  const templates = [
    {
      id: 'professional',
      name: 'Professional',
      description: 'Clean and traditional layout perfect for corporate roles',
      preview: '/templates/professional-preview.png'
    },
    {
      id: 'modern',
      name: 'Modern',
      description: 'Contemporary design with subtle colors and modern typography',
      preview: '/templates/modern-preview.png'
    },
    {
      id: 'creative',
      name: 'Creative',
      description: 'Stand out with this creative layout for design and creative roles',
      preview: '/templates/creative-preview.png'
    }
  ];
  
  res.json({ templates });
});

// Create resume
app.post('/api/resumes', async (req, res) => {
  try {
    const resumeData = {
      ...req.body,
      id: uuidv4(),
      created_at: new Date(),
      updated_at: new Date()
    };

    // Add IDs to nested arrays if not present
    if (resumeData.experiences) {
      resumeData.experiences = resumeData.experiences.map(exp => ({
        ...exp,
        id: exp.id || uuidv4()
      }));
    }

    if (resumeData.education) {
      resumeData.education = resumeData.education.map(edu => ({
        ...edu,
        id: edu.id || uuidv4()
      }));
    }

    if (resumeData.skills) {
      resumeData.skills = resumeData.skills.map(skill => ({
        ...skill,
        id: skill.id || uuidv4()
      }));
    }

    const resume = new Resume(resumeData);
    await resume.save();

    res.status(201).json(resume);
  } catch (error) {
    console.error('Error creating resume:', error);
    res.status(400).json({ 
      message: 'Error creating resume', 
      error: error.message 
    });
  }
});

// Get all resumes
app.get('/api/resumes', async (req, res) => {
  try {
    const resumes = await Resume.find()
      .sort({ updated_at: -1 })
      .limit(100);
    
    res.json(resumes);
  } catch (error) {
    console.error('Error fetching resumes:', error);
    res.status(500).json({ 
      message: 'Error fetching resumes', 
      error: error.message 
    });
  }
});

// Get resume by ID
app.get('/api/resumes/:id', async (req, res) => {
  try {
    const resume = await Resume.findOne({ id: req.params.id });
    
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    
    res.json(resume);
  } catch (error) {
    console.error('Error fetching resume:', error);
    res.status(500).json({ 
      message: 'Error fetching resume', 
      error: error.message 
    });
  }
});

// Update resume
app.put('/api/resumes/:id', async (req, res) => {
  try {
    const existingResume = await Resume.findOne({ id: req.params.id });
    
    if (!existingResume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const updateData = {
      ...req.body,
      id: req.params.id,
      updated_at: new Date()
    };

    // Add IDs to nested arrays if not present
    if (updateData.experiences) {
      updateData.experiences = updateData.experiences.map(exp => ({
        ...exp,
        id: exp.id || uuidv4()
      }));
    }

    if (updateData.education) {
      updateData.education = updateData.education.map(edu => ({
        ...edu,
        id: edu.id || uuidv4()
      }));
    }

    if (updateData.skills) {
      updateData.skills = updateData.skills.map(skill => ({
        ...skill,
        id: skill.id || uuidv4()
      }));
    }

    const updatedResume = await Resume.findOneAndUpdate(
      { id: req.params.id },
      updateData,
      { new: true, runValidators: true }
    );

    res.json(updatedResume);
  } catch (error) {
    console.error('Error updating resume:', error);
    res.status(400).json({ 
      message: 'Error updating resume', 
      error: error.message 
    });
  }
});

// Delete resume
app.delete('/api/resumes/:id', async (req, res) => {
  try {
    const result = await Resume.deleteOne({ id: req.params.id });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Also delete associated analyses
    await Analysis.deleteMany({ resume_id: req.params.id });
    
    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Error deleting resume:', error);
    res.status(500).json({ 
      message: 'Error deleting resume', 
      error: error.message 
    });
  }
});

// Analyze resume
app.post('/api/analyze/:id', async (req, res) => {
  try {
    const resume = await Resume.findOne({ id: req.params.id });
    
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // ATS Analysis Algorithm
    let keywordScore = 0;
    let formatScore = 85; // Base format score
    let lengthScore = 0;

    // Calculate keyword score based on skills and experiences
    if (resume.skills && resume.skills.length > 0) {
      keywordScore += Math.min(50, resume.skills.length * 10);
    }

    if (resume.experiences && resume.experiences.length > 0) {
      keywordScore += Math.min(50, resume.experiences.length * 15);
      
      // Bonus for detailed descriptions
      const hasDetailedDescriptions = resume.experiences.some(exp => 
        exp.description && exp.description.length > 100
      );
      if (hasDetailedDescriptions) keywordScore += 10;
    }

    keywordScore = Math.min(100, keywordScore);

    // Calculate length score
    const summaryLength = resume.summary ? resume.summary.length : 0;
    if (summaryLength > 50 && summaryLength < 500) {
      lengthScore = 90;
    } else if (summaryLength >= 500) {
      lengthScore = 70;
    } else {
      lengthScore = 60;
    }

    // Format score adjustments
    if (resume.personal_info.email) formatScore += 5;
    if (resume.personal_info.phone) formatScore += 5;
    if (resume.personal_info.linkedin) formatScore += 5;

    formatScore = Math.min(100, formatScore);

    // Overall score
    const overallScore = Math.round((keywordScore + formatScore + lengthScore) / 3);

    // Generate suggestions, strengths, and weaknesses
    const suggestions = [];
    const strengths = [];
    const weaknesses = [];

    // Skills analysis
    if (!resume.skills || resume.skills.length < 5) {
      suggestions.push('Add more relevant skills to improve keyword matching');
      weaknesses.push('Limited skill keywords');
    } else {
      strengths.push('Good variety of skills listed');
    }

    // Experience analysis
    if (!resume.experiences || resume.experiences.length < 2) {
      suggestions.push('Add more work experience details');
      weaknesses.push('Limited work experience');
    } else {
      strengths.push('Solid work experience history');
    }

    // Summary analysis
    if (!resume.summary || resume.summary.length < 50) {
      suggestions.push('Expand your professional summary');
      weaknesses.push('Brief professional summary');
    } else {
      strengths.push('Comprehensive professional summary');
    }

    // Contact info analysis
    if (!resume.personal_info.linkedin) {
      suggestions.push('Add LinkedIn profile URL');
      weaknesses.push('Missing LinkedIn profile');
    } else {
      strengths.push('LinkedIn profile provided');
    }

    // Generic suggestions for lower scores
    if (overallScore < 80) {
      suggestions.push('Use action verbs to describe achievements');
      suggestions.push('Quantify your accomplishments with numbers');
      suggestions.push('Tailor keywords to match job descriptions');
    }

    // Create analysis record
    const analysisData = {
      id: uuidv4(),
      resume_id: req.params.id,
      overall_score: overallScore,
      keyword_score: keywordScore,
      format_score: formatScore,
      length_score: lengthScore,
      suggestions: suggestions,
      strengths: strengths,
      weaknesses: weaknesses,
      created_at: new Date()
    };

    const analysis = new Analysis(analysisData);
    await analysis.save();

    res.json(analysis);
  } catch (error) {
    console.error('Error analyzing resume:', error);
    res.status(500).json({ 
      message: 'Error analyzing resume', 
      error: error.message 
    });
  }
});

// Get analysis history
app.get('/api/analyze/:id/history', async (req, res) => {
  try {
    const analyses = await Analysis.find({ resume_id: req.params.id })
      .sort({ created_at: -1 })
      .limit(10);
    
    res.json(analyses);
  } catch (error) {
    console.error('Error fetching analysis history:', error);
    res.status(500).json({ 
      message: 'Error fetching analysis history', 
      error: error.message 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down server...');
  await mongoose.connection.close();
  process.exit(0);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Resume Builder API running on port ${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/`);
});

module.exports = app;