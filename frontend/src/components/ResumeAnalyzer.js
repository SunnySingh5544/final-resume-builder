import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { 
  Upload, 
  BarChart3, 
  CheckCircle, 
  AlertTriangle,
  XCircle,
  FileText,
  ArrowLeft,
  TrendingUp,
  Target,
  Lightbulb
} from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ResumeAnalyzer = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('resumeId');

  const [selectedResume, setSelectedResume] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [textResume, setTextResume] = useState('');
  const [analysisMode, setAnalysisMode] = useState(resumeId ? 'existing' : 'text');

  useEffect(() => {
    fetchResumes();
    if (resumeId) {
      setSelectedResume(resumeId);
      analyzeResume(resumeId);
    }
  }, [resumeId]);

  const fetchResumes = async () => {
    try {
      const response = await axios.get(`${API}/resumes`);
      setResumes(response.data);
    } catch (error) {
      console.error('Error fetching resumes:', error);
    }
  };

  const analyzeResume = async (id = selectedResume) => {
    if (!id) {
      alert('Please select a resume to analyze');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API}/analyze/${id}`);
      setAnalysis(response.data);
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Error analyzing resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const analyzeTextResume = async () => {
    if (!textResume.trim()) {
      alert('Please paste your resume text');
      return;
    }

    // For demo purposes, create a simple analysis based on text content
    setLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      const words = textResume.split(/\s+/).length;
      const lines = textResume.split('\n').length;
      const hasEmail = textResume.includes('@');
      const hasPhone = /\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(textResume);
      const skillKeywords = ['javascript', 'python', 'react', 'node', 'sql', 'aws', 'docker', 'git'].filter(skill => 
        textResume.toLowerCase().includes(skill)
      );

      const lengthScore = Math.min(100, (words / 400) * 100);
      const formatScore = hasEmail && hasPhone ? 90 : 70;
      const keywordScore = Math.min(100, skillKeywords.length * 15);
      const overallScore = Math.round((lengthScore + formatScore + keywordScore) / 3);

      const mockAnalysis = {
        overall_score: overallScore,
        keyword_score: keywordScore,
        format_score: formatScore,
        length_score: Math.round(lengthScore),
        strengths: [
          hasEmail && 'Contact information provided',
          hasPhone && 'Phone number included',
          skillKeywords.length > 2 && 'Good variety of technical skills',
          words > 200 && 'Adequate resume length'
        ].filter(Boolean),
        weaknesses: [
          !hasEmail && 'Missing email address',
          !hasPhone && 'Missing phone number',
          skillKeywords.length < 3 && 'Limited technical keywords',
          words < 200 && 'Resume appears too short'
        ].filter(Boolean),
        suggestions: [
          overallScore < 70 && 'Consider adding more relevant keywords',
          skillKeywords.length < 3 && 'Include more technical skills and tools',
          words < 300 && 'Expand your experience descriptions',
          'Use action verbs to describe achievements',
          'Quantify your accomplishments with numbers',
          'Tailor keywords to match specific job descriptions'
        ].filter(Boolean)
      };

      setAnalysis(mockAnalysis);
      setLoading(false);
    }, 2000);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const ScoreCircle = ({ score, size = 120 }) => {
    const radius = (size - 20) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444'}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
              {score}
            </div>
            <div className="text-xs text-slate-500">Score</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => navigate('/dashboard')}
                className="text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
              <div className="h-6 w-px bg-slate-300"></div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Resume Analyzer
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline"
                onClick={() => navigate('/builder')}
                className="text-slate-700 border-slate-200 hover:bg-slate-50"
              >
                <FileText className="mr-2 h-4 w-4" />
                Create Resume
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Resume Analyzer</h1>
          <p className="text-slate-600">Get instant ATS feedback and optimization suggestions for your resume</p>
        </div>

        {!analysis ? (
          <div className="space-y-8">
            {/* Analysis Mode Selection */}
            <Card className="p-6 border-0 bg-white shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Choose Analysis Method</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <Card 
                  className={`p-4 cursor-pointer transition-all duration-300 ${
                    analysisMode === 'existing' 
                      ? 'ring-2 ring-purple-500 bg-purple-50 border-purple-200' 
                      : 'border-slate-200 hover:border-purple-300 hover:bg-purple-50/50'
                  }`}
                  onClick={() => setAnalysisMode('existing')}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">Existing Resume</h3>
                      <p className="text-sm text-slate-600">Analyze a resume you've already created</p>
                    </div>
                  </div>
                </Card>

                <Card 
                  className={`p-4 cursor-pointer transition-all duration-300 ${
                    analysisMode === 'text' 
                      ? 'ring-2 ring-purple-500 bg-purple-50 border-purple-200' 
                      : 'border-slate-200 hover:border-purple-300 hover:bg-purple-50/50'
                  }`}
                  onClick={() => setAnalysisMode('text')}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Upload className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">Paste Resume Text</h3>
                      <p className="text-sm text-slate-600">Paste your resume content for analysis</p>
                    </div>
                  </div>
                </Card>
              </div>
            </Card>

            {/* Existing Resume Selection */}
            {analysisMode === 'existing' && (
              <Card className="p-6 border-0 bg-white shadow-sm">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Select Resume to Analyze</h2>
                {resumes.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-600 mb-4">No resumes found</p>
                    <Button 
                      onClick={() => navigate('/builder')}
                      className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white"
                    >
                      Create Your First Resume
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid gap-4">
                      {resumes.map((resume) => (
                        <Card 
                          key={resume.id}
                          className={`p-4 cursor-pointer transition-all duration-300 ${
                            selectedResume === resume.id 
                              ? 'ring-2 ring-purple-500 bg-purple-50 border-purple-200' 
                              : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50'
                          }`}
                          onClick={() => setSelectedResume(resume.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-slate-900">{resume.title}</h3>
                              <p className="text-sm text-slate-600">{resume.personal_info.full_name}</p>
                              <Badge variant="outline" className="mt-2 text-xs capitalize">
                                {resume.template}
                              </Badge>
                            </div>
                            <div className="text-sm text-slate-500">
                              Updated {new Date(resume.updated_at).toLocaleDateString()}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>

                    <div className="flex justify-center pt-4">
                      <Button 
                        onClick={() => analyzeResume()}
                        disabled={!selectedResume || loading}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8"
                      >
                        {loading ? (
                          <div className="spinner mr-2"></div>
                        ) : (
                          <BarChart3 className="mr-2 h-4 w-4" />
                        )}
                        {loading ? 'Analyzing...' : 'Analyze Resume'}
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* Text Resume Input */}
            {analysisMode === 'text' && (
              <Card className="p-6 border-0 bg-white shadow-sm">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Paste Your Resume Content</h2>
                <div className="space-y-4">
                  <Textarea
                    value={textResume}
                    onChange={(e) => setTextResume(e.target.value)}
                    placeholder="Paste your resume text here...

John Doe
Email: john@example.com
Phone: (555) 123-4567

PROFESSIONAL SUMMARY
Experienced software engineer with 5+ years of experience...

WORK EXPERIENCE
Software Engineer - Tech Corp (2020-Present)
• Developed web applications using React and Node.js
• Improved application performance by 30%

EDUCATION
Bachelor of Science in Computer Science
Stanford University (2018)

SKILLS
JavaScript, React, Node.js, Python, SQL"
                    rows={15}
                    className="font-mono text-sm"
                  />
                  
                  <div className="flex justify-center">
                    <Button 
                      onClick={analyzeTextResume}
                      disabled={!textResume.trim() || loading}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8"
                    >
                      {loading ? (
                        <div className="spinner mr-2"></div>
                      ) : (
                        <BarChart3 className="mr-2 h-4 w-4" />
                      )}
                      {loading ? 'Analyzing...' : 'Analyze Resume'}
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        ) : (
          /* Analysis Results */
          <div className="space-y-8">
            {/* Overall Score */}
            <Card className="p-8 text-center border-0 bg-white shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">ATS Compatibility Score</h2>
              <div className="flex justify-center mb-6">
                <ScoreCircle score={analysis.overall_score} size={160} />
              </div>
              <Badge className={`text-lg px-4 py-2 ${getScoreBadgeColor(analysis.overall_score)}`}>
                {analysis.overall_score >= 80 ? 'Excellent' : 
                 analysis.overall_score >= 60 ? 'Good' : 'Needs Improvement'}
              </Badge>
              <p className="text-slate-600 mt-4 max-w-2xl mx-auto">
                {analysis.overall_score >= 80 
                  ? 'Your resume is well-optimized for ATS systems and should perform well in automated screenings.'
                  : analysis.overall_score >= 60
                  ? 'Your resume has good ATS compatibility but could benefit from some improvements.'
                  : 'Your resume needs significant improvements to pass through ATS systems effectively.'
                }
              </p>
            </Card>

            {/* Detailed Scores */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 text-center border-0 bg-white shadow-sm">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Keywords</h3>
                <div className={`text-3xl font-bold mb-2 ${getScoreColor(analysis.keyword_score)}`}>
                  {analysis.keyword_score}%
                </div>
                <p className="text-sm text-slate-600">Relevant keywords and skills matching</p>
              </Card>

              <Card className="p-6 text-center border-0 bg-white shadow-sm">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Format</h3>
                <div className={`text-3xl font-bold mb-2 ${getScoreColor(analysis.format_score)}`}>
                  {analysis.format_score}%
                </div>
                <p className="text-sm text-slate-600">Structure and formatting quality</p>
              </Card>

              <Card className="p-6 text-center border-0 bg-white shadow-sm">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Length</h3>
                <div className={`text-3xl font-bold mb-2 ${getScoreColor(analysis.length_score)}`}>
                  {analysis.length_score}%
                </div>
                <p className="text-sm text-slate-600">Content length and completeness</p>
              </Card>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 border-0 bg-white shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900">Strengths</h3>
                </div>
                <div className="space-y-3">
                  {analysis.strengths.length > 0 ? (
                    analysis.strengths.map((strength, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <p className="text-slate-700">{strength}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 italic">No specific strengths identified</p>
                  )}
                </div>
              </Card>

              <Card className="p-6 border-0 bg-white shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <XCircle className="h-5 w-5 text-red-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900">Areas for Improvement</h3>
                </div>
                <div className="space-y-3">
                  {analysis.weaknesses.length > 0 ? (
                    analysis.weaknesses.map((weakness, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <p className="text-slate-700">{weakness}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 italic">No specific weaknesses identified</p>
                  )}
                </div>
              </Card>
            </div>

            {/* Suggestions */}
            <Card className="p-6 border-0 bg-white shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Lightbulb className="h-5 w-5 text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900">Optimization Suggestions</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {analysis.suggestions.map((suggestion, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg">
                    <Lightbulb className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <p className="text-slate-700">{suggestion}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => {
                  setAnalysis(null);
                  setTextResume('');
                  setSelectedResume(null);
                }}
                variant="outline"
                className="text-slate-700 border-slate-200 hover:bg-slate-50"
              >
                Analyze Another Resume
              </Button>
              {selectedResume && (
                <Button 
                  onClick={() => navigate(`/builder/${selectedResume}`)}
                  className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Edit Resume
                </Button>
              )}
              <Button 
                onClick={() => navigate('/builder')}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
              >
                Create New Resume
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeAnalyzer;