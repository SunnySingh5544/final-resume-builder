import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Download, 
  Edit3, 
  ArrowLeft,
  FileText,
  Mail,
  Phone,
  MapPin,
  Globe,
  Linkedin,
  Calendar,
  BarChart3
} from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ResumePreview = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchResume();
    }
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await axios.get(`${API}/resumes/${id}`);
      setResume(response.data);
    } catch (error) {
      console.error('Error fetching resume:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    // For demo purposes, we'll use the browser's print functionality
    // In a production app, you'd implement proper PDF generation
    window.print();
  };

  const formatDate = (dateString) => {
    if (dateString.toLowerCase() === 'present') return 'Present';
    return dateString;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-slate-600">Loading resume...</p>
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <FileText className="h-16 w-16 mx-auto mb-4 text-slate-300" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Resume not found</h2>
          <p className="text-slate-600 mb-6">The resume you're looking for doesn't exist or has been deleted.</p>
          <Button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const ProfessionalTemplate = () => (
    <div className="resume-preview template-professional bg-white">
      {/* Header */}
      <div className="text-center mb-8 pb-6 border-b-2 border-slate-800">
        <h1 className="text-4xl font-bold text-slate-900 mb-3">
          {resume.personal_info.full_name}
        </h1>
        <div className="flex flex-wrap justify-center gap-4 text-slate-600">
          {resume.personal_info.email && (
            <div className="flex items-center">
              <Mail className="h-4 w-4 mr-2" />
              {resume.personal_info.email}
            </div>
          )}
          {resume.personal_info.phone && (
            <div className="flex items-center">
              <Phone className="h-4 w-4 mr-2" />
              {resume.personal_info.phone}
            </div>
          )}
          {resume.personal_info.address && (
            <div className="flex items-center">
              <MapPin className="h-4 w-4 mr-2" />
              {resume.personal_info.address}
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-4 mt-2 text-slate-600">
          {resume.personal_info.linkedin && (
            <div className="flex items-center">
              <Linkedin className="h-4 w-4 mr-2" />
              <a href={resume.personal_info.linkedin} className="text-blue-600 hover:underline">
                LinkedIn
              </a>
            </div>
          )}
          {resume.personal_info.website && (
            <div className="flex items-center">
              <Globe className="h-4 w-4 mr-2" />
              <a href={resume.personal_info.website} className="text-blue-600 hover:underline">
                Portfolio
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Professional Summary */}
      {resume.summary && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-3 pb-1 border-b border-slate-300">
            PROFESSIONAL SUMMARY
          </h2>
          <p className="text-slate-700 leading-relaxed">
            {resume.summary}
          </p>
        </div>
      )}

      {/* Experience */}
      {resume.experiences.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4 pb-1 border-b border-slate-300">
            PROFESSIONAL EXPERIENCE
          </h2>
          <div className="space-y-6">
            {resume.experiences.map((exp, index) => (
              <div key={exp.id || index}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{exp.job_title}</h3>
                    <p className="text-slate-700 font-medium">{exp.company} • {exp.location}</p>
                  </div>
                  <div className="text-slate-600 text-sm">
                    {formatDate(exp.start_date)} - {formatDate(exp.end_date)}
                  </div>
                </div>
                {exp.description && (
                  <div className="text-slate-700 whitespace-pre-line leading-relaxed">
                    {exp.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {resume.education.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4 pb-1 border-b border-slate-300">
            EDUCATION
          </h2>
          <div className="space-y-4">
            {resume.education.map((edu, index) => (
              <div key={edu.id || index}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{edu.degree}</h3>
                    <p className="text-slate-700">{edu.school} • {edu.location}</p>
                    {edu.gpa && (
                      <p className="text-slate-600 text-sm">GPA: {edu.gpa}</p>
                    )}
                  </div>
                  <div className="text-slate-600 text-sm">
                    {edu.graduation_date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {resume.skills.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4 pb-1 border-b border-slate-300">
            TECHNICAL SKILLS
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {resume.skills.map((skill, index) => (
              <div key={skill.id || index} className="flex justify-between">
                <span className="text-slate-700">{skill.name}</span>
                <span className="text-slate-600 text-sm">{skill.level}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const ModernTemplate = () => (
    <div className="resume-preview template-modern bg-white">
      {/* Header with sidebar */}
      <div className="grid grid-cols-3 gap-8 mb-8">
        <div className="col-span-2">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            {resume.personal_info.full_name}
          </h1>
          {resume.summary && (
            <p className="text-slate-600 leading-relaxed text-lg">
              {resume.summary}
            </p>
          )}
        </div>
        <div className="bg-slate-50 p-6 rounded-lg">
          <h3 className="font-semibold text-slate-900 mb-4">CONTACT</h3>
          <div className="space-y-3 text-sm">
            {resume.personal_info.email && (
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-slate-500" />
                <span className="text-slate-700">{resume.personal_info.email}</span>
              </div>
            )}
            {resume.personal_info.phone && (
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-2 text-slate-500" />
                <span className="text-slate-700">{resume.personal_info.phone}</span>
              </div>
            )}
            {resume.personal_info.address && (
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-2 text-slate-500" />
                <span className="text-slate-700">{resume.personal_info.address}</span>
              </div>
            )}
            {resume.personal_info.linkedin && (
              <div className="flex items-center">
                <Linkedin className="h-4 w-4 mr-2 text-slate-500" />
                <a href={resume.personal_info.linkedin} className="text-blue-600 hover:underline">
                  LinkedIn
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 space-y-8">
          {/* Experience */}
          {resume.experiences.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Experience</h2>
              <div className="space-y-6">
                {resume.experiences.map((exp, index) => (
                  <div key={exp.id || index} className="relative pl-6 border-l-2 border-slate-200">
                    <div className="absolute w-3 h-3 bg-slate-400 rounded-full -left-2 top-1"></div>
                    <div className="mb-2">
                      <h3 className="text-xl font-semibold text-slate-900">{exp.job_title}</h3>
                      <p className="text-slate-600 font-medium">{exp.company} • {exp.location}</p>
                      <p className="text-slate-500 text-sm">
                        {formatDate(exp.start_date)} - {formatDate(exp.end_date)}
                      </p>
                    </div>
                    {exp.description && (
                      <div className="text-slate-700 whitespace-pre-line leading-relaxed">
                        {exp.description}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {/* Skills */}
          {resume.skills.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Skills</h3>
              <div className="space-y-3">
                {resume.skills.map((skill, index) => (
                  <div key={skill.id || index}>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-700 font-medium">{skill.name}</span>
                      <span className="text-slate-500 text-sm">{skill.level}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-slate-600 h-2 rounded-full" 
                        style={{ 
                          width: skill.level === 'Expert' ? '100%' : 
                                 skill.level === 'Advanced' ? '80%' : 
                                 skill.level === 'Intermediate' ? '60%' : '40%' 
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {resume.education.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Education</h3>
              <div className="space-y-4">
                {resume.education.map((edu, index) => (
                  <div key={edu.id || index}>
                    <h4 className="font-semibold text-slate-900">{edu.degree}</h4>
                    <p className="text-slate-600">{edu.school}</p>
                    <p className="text-slate-500 text-sm">{edu.graduation_date}</p>
                    {edu.gpa && (
                      <p className="text-slate-500 text-sm">GPA: {edu.gpa}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const CreativeTemplate = () => (
    <div className="resume-preview template-creative bg-white">
      {/* Header with accent */}
      <div className="relative mb-8">
        <div className="bg-gradient-to-r from-emerald-600 to-blue-600 h-2 w-full mb-6"></div>
        <div className="grid grid-cols-4 gap-8">
          <div className="col-span-3">
            <h1 className="text-5xl font-bold text-slate-900 mb-3">
              {resume.personal_info.full_name}
            </h1>
            {resume.summary && (
              <p className="text-slate-600 leading-relaxed text-lg">
                {resume.summary}
              </p>
            )}
          </div>
          <div className="bg-slate-50 p-6 rounded-xl">
            <div className="space-y-3 text-sm">
              {resume.personal_info.email && (
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
                    <Mail className="h-4 w-4 text-emerald-600" />
                  </div>
                  <span className="text-slate-700">{resume.personal_info.email}</span>
                </div>
              )}
              {resume.personal_info.phone && (
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <Phone className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="text-slate-700">{resume.personal_info.phone}</span>
                </div>
              )}
              {resume.personal_info.address && (
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <MapPin className="h-4 w-4 text-purple-600" />
                  </div>
                  <span className="text-slate-700">{resume.personal_info.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content in creative layout */}
      <div className="space-y-8">
        {/* Experience with creative styling */}
        {resume.experiences.length > 0 && (
          <div>
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-lg flex items-center justify-center mr-4">
                <Briefcase className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Professional Experience</h2>
            </div>
            <div className="space-y-6">
              {resume.experiences.map((exp, index) => (
                <div key={exp.id || index} className="relative pl-8">
                  <div className="absolute left-0 top-2 w-4 h-4 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-full"></div>
                  <div className="bg-slate-50 p-6 rounded-xl">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">{exp.job_title}</h3>
                        <p className="text-emerald-600 font-semibold">{exp.company}</p>
                        <p className="text-slate-600">{exp.location}</p>
                      </div>
                      <Badge className="bg-gradient-to-r from-emerald-600 to-blue-600 text-white">
                        {formatDate(exp.start_date)} - {formatDate(exp.end_date)}
                      </Badge>
                    </div>
                    {exp.description && (
                      <div className="text-slate-700 whitespace-pre-line leading-relaxed">
                        {exp.description}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education and Skills side by side */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Education */}
          {resume.education.length > 0 && (
            <div>
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center mr-4">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Education</h2>
              </div>
              <div className="space-y-4">
                {resume.education.map((edu, index) => (
                  <div key={edu.id || index} className="bg-slate-50 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-slate-900">{edu.degree}</h3>
                    <p className="text-purple-600 font-semibold">{edu.school}</p>
                    <p className="text-slate-600">{edu.location}</p>
                    <div className="flex justify-between mt-2">
                      <span className="text-slate-500 text-sm">{edu.graduation_date}</span>
                      {edu.gpa && (
                        <span className="text-slate-500 text-sm">GPA: {edu.gpa}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {resume.skills.length > 0 && (
            <div>
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-lg flex items-center justify-center mr-4">
                  <Lightbulb className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Skills</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {resume.skills.map((skill, index) => (
                  <div key={skill.id || index} className="bg-slate-50 p-4 rounded-xl text-center">
                    <h4 className="font-semibold text-slate-900">{skill.name}</h4>
                    <Badge variant="outline" className="mt-2 text-xs">
                      {skill.level}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderTemplate = () => {
    switch (resume.template) {
      case 'modern':
        return <ModernTemplate />;
      case 'creative':
        return <CreativeTemplate />;
      case 'professional':
      default:
        return <ProfessionalTemplate />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Navigation - hide in print */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 no-print">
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
              <h1 className="text-lg font-semibold text-slate-900">{resume.title}</h1>
              <Badge variant="outline" className="capitalize">
                {resume.template}
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline"
                onClick={() => navigate(`/analyzer?resumeId=${id}`)}
                className="text-slate-700 border-slate-200 hover:bg-slate-50"
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                Analyze
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate(`/builder/${id}`)}
                className="text-slate-700 border-slate-200 hover:bg-slate-50"
              >
                <Edit3 className="mr-2 h-4 w-4" />
                Edit
              </Button>
              <Button 
                onClick={downloadPDF}
                className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white"
              >
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Resume Preview */}
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-xl rounded-lg overflow-hidden">
          {renderTemplate()}
        </div>
      </div>
    </div>
  );
};

export default ResumePreview;