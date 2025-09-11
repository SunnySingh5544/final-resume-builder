import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { 
  Plus, 
  Trash2, 
  Save, 
  Eye, 
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Lightbulb,
  ArrowLeft
} from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [resumeData, setResumeData] = useState({
    title: '',
    template: 'professional',
    personal_info: {
      full_name: '',
      email: '',
      phone: '',
      address: '',
      linkedin: '',
      website: ''
    },
    summary: '',
    experiences: [],
    education: [],
    skills: []
  });

  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    fetchTemplates();
    if (isEditing) {
      fetchResume();
    }
  }, [id]);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get(`${API}/templates`);
      setTemplates(response.data.templates);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchResume = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/resumes/${id}`);
      setResumeData(response.data);
    } catch (error) {
      console.error('Error fetching resume:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (section, field, value) => {
    if (section === 'personal_info') {
      setResumeData(prev => ({
        ...prev,
        personal_info: {
          ...prev.personal_info,
          [field]: value
        }
      }));
    } else {
      setResumeData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const addExperience = () => {
    const newExperience = {
      id: Date.now().toString(),
      job_title: '',
      company: '',
      location: '',
      start_date: '',
      end_date: '',
      is_current: false,
      description: ''
    };
    setResumeData(prev => ({
      ...prev,
      experiences: [...prev.experiences, newExperience]
    }));
  };

  const updateExperience = (index, field, value) => {
    setResumeData(prev => ({
      ...prev,
      experiences: prev.experiences.map((exp, i) => 
        i === index ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const removeExperience = (index) => {
    setResumeData(prev => ({
      ...prev,
      experiences: prev.experiences.filter((_, i) => i !== index)
    }));
  };

  const addEducation = () => {
    const newEducation = {
      id: Date.now().toString(),
      degree: '',
      school: '',
      location: '',
      graduation_date: '',
      gpa: ''
    };
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, newEducation]
    }));
  };

  const updateEducation = (index, field, value) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.map((edu, i) => 
        i === index ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const removeEducation = (index) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const addSkill = () => {
    const newSkill = {
      id: Date.now().toString(),
      name: '',
      level: 'Intermediate'
    };
    setResumeData(prev => ({
      ...prev,
      skills: [...prev.skills, newSkill]
    }));
  };

  const updateSkill = (index, field, value) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.map((skill, i) => 
        i === index ? { ...skill, [field]: value } : skill
      )
    }));
  };

  const removeSkill = (index) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const saveResume = async () => {
    try {
      setLoading(true);
      
      if (!resumeData.title) {
        alert('Please enter a resume title');
        return;
      }

      if (isEditing) {
        await axios.put(`${API}/resumes/${id}`, resumeData);
      } else {
        const response = await axios.post(`${API}/resumes`, resumeData);
        navigate(`/builder/${response.data.id}`);
      }
      
      alert('Resume saved successfully!');
    } catch (error) {
      console.error('Error saving resume:', error);
      alert('Error saving resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-slate-600">Loading resume...</p>
        </div>
      </div>
    );
  }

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
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                  ResumeForge
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {isEditing && (
                <Button 
                  variant="outline"
                  onClick={() => navigate(`/preview/${id}`)}
                  className="text-slate-700 border-slate-200 hover:bg-slate-50"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Preview
                </Button>
              )}
              <Button 
                onClick={saveResume}
                disabled={loading}
                className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white"
              >
                {loading ? (
                  <div className="spinner mr-2"></div>
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {isEditing ? 'Update' : 'Save'} Resume
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {isEditing ? 'Edit Resume' : 'Create New Resume'}
          </h1>
          <p className="text-slate-600">Build your professional resume step by step</p>
        </div>

        <div className="space-y-8">
          {/* Basic Info */}
          <Card className="p-6 border-0 bg-white shadow-sm">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Resume Details</h2>
                <p className="text-sm text-slate-600">Basic information about your resume</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="title">Resume Title *</Label>
                <Input
                  id="title"
                  value={resumeData.title}
                  onChange={(e) => handleInputChange('', 'title', e.target.value)}
                  placeholder="e.g. Software Engineer Resume"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="template">Template</Label>
                <select
                  id="template"
                  value={resumeData.template}
                  onChange={(e) => handleInputChange('', 'template', e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  {templates.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name} - {template.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Personal Information */}
          <Card className="p-6 border-0 bg-white shadow-sm">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Personal Information</h2>
                <p className="text-sm text-slate-600">Your contact details and basic info</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  value={resumeData.personal_info.full_name}
                  onChange={(e) => handleInputChange('personal_info', 'full_name', e.target.value)}
                  placeholder="John Doe"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={resumeData.personal_info.email}
                  onChange={(e) => handleInputChange('personal_info', 'email', e.target.value)}
                  placeholder="john@example.com"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={resumeData.personal_info.phone}
                  onChange={(e) => handleInputChange('personal_info', 'phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={resumeData.personal_info.address}
                  onChange={(e) => handleInputChange('personal_info', 'address', e.target.value)}
                  placeholder="City, State, Country"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input
                  id="linkedin"
                  value={resumeData.personal_info.linkedin}
                  onChange={(e) => handleInputChange('personal_info', 'linkedin', e.target.value)}
                  placeholder="https://linkedin.com/in/johndoe"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="website">Website/Portfolio</Label>
                <Input
                  id="website"
                  value={resumeData.personal_info.website}
                  onChange={(e) => handleInputChange('personal_info', 'website', e.target.value)}
                  placeholder="https://johndoe.com"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="mt-6">
              <Label htmlFor="summary">Professional Summary</Label>
              <Textarea
                id="summary"
                value={resumeData.summary}
                onChange={(e) => handleInputChange('', 'summary', e.target.value)}
                placeholder="Write a brief summary of your professional background and key achievements..."
                rows={4}
                className="mt-1"
              />
            </div>
          </Card>

          {/* Experience */}
          <Card className="p-6 border-0 bg-white shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Work Experience</h2>
                  <p className="text-sm text-slate-600">Your professional work history</p>
                </div>
              </div>
              <Button onClick={addExperience} variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Experience
              </Button>
            </div>

            <div className="space-y-6">
              {resumeData.experiences.map((experience, index) => (
                <Card key={experience.id} className="p-4 bg-slate-50 border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-medium text-slate-900">Experience #{index + 1}</h3>
                    <Button
                      onClick={() => removeExperience(index)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Job Title</Label>
                      <Input
                        value={experience.job_title}
                        onChange={(e) => updateExperience(index, 'job_title', e.target.value)}
                        placeholder="Software Engineer"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Company</Label>
                      <Input
                        value={experience.company}
                        onChange={(e) => updateExperience(index, 'company', e.target.value)}
                        placeholder="Tech Corp"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Location</Label>
                      <Input
                        value={experience.location}
                        onChange={(e) => updateExperience(index, 'location', e.target.value)}
                        placeholder="San Francisco, CA"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Duration</Label>
                      <div className="flex space-x-2 mt-1">
                        <Input
                          value={experience.start_date}
                          onChange={(e) => updateExperience(index, 'start_date', e.target.value)}
                          placeholder="Jan 2020"
                          className="flex-1"
                        />
                        <Input
                          value={experience.end_date}
                          onChange={(e) => updateExperience(index, 'end_date', e.target.value)}
                          placeholder="Dec 2022"
                          className="flex-1"
                          disabled={experience.is_current}
                        />
                      </div>
                      <div className="flex items-center mt-2">
                        <input
                          type="checkbox"
                          id={`current-${index}`}
                          checked={experience.is_current}
                          onChange={(e) => {
                            updateExperience(index, 'is_current', e.target.checked);
                            if (e.target.checked) {
                              updateExperience(index, 'end_date', 'Present');
                            }
                          }}
                          className="mr-2"
                        />
                        <Label htmlFor={`current-${index}`} className="text-sm">Currently working here</Label>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Label>Job Description</Label>
                    <Textarea
                      value={experience.description}
                      onChange={(e) => updateExperience(index, 'description', e.target.value)}
                      placeholder="• Developed web applications using React and Node.js
• Collaborated with cross-functional teams to deliver features
• Improved application performance by 30%"
                      rows={4}
                      className="mt-1"
                    />
                  </div>
                </Card>
              ))}

              {resumeData.experiences.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <Briefcase className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <p>No work experience added yet</p>
                  <Button onClick={addExperience} variant="outline" className="mt-4">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Experience
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Education */}
          <Card className="p-6 border-0 bg-white shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Education</h2>
                  <p className="text-sm text-slate-600">Your educational background</p>
                </div>
              </div>
              <Button onClick={addEducation} variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Education
              </Button>
            </div>

            <div className="space-y-6">
              {resumeData.education.map((education, index) => (
                <Card key={education.id} className="p-4 bg-slate-50 border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-medium text-slate-900">Education #{index + 1}</h3>
                    <Button
                      onClick={() => removeEducation(index)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Degree</Label>
                      <Input
                        value={education.degree}
                        onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                        placeholder="Bachelor of Science in Computer Science"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>School/University</Label>
                      <Input
                        value={education.school}
                        onChange={(e) => updateEducation(index, 'school', e.target.value)}
                        placeholder="Stanford University"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Location</Label>
                      <Input
                        value={education.location}
                        onChange={(e) => updateEducation(index, 'location', e.target.value)}
                        placeholder="Stanford, CA"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Graduation Date</Label>
                      <Input
                        value={education.graduation_date}
                        onChange={(e) => updateEducation(index, 'graduation_date', e.target.value)}
                        placeholder="May 2020"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>GPA (Optional)</Label>
                      <Input
                        value={education.gpa}
                        onChange={(e) => updateEducation(index, 'gpa', e.target.value)}
                        placeholder="3.8/4.0"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </Card>
              ))}

              {resumeData.education.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <GraduationCap className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <p>No education added yet</p>
                  <Button onClick={addEducation} variant="outline" className="mt-4">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your Education
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Skills */}
          <Card className="p-6 border-0 bg-white shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Lightbulb className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Skills</h2>
                  <p className="text-sm text-slate-600">Your professional skills and expertise</p>
                </div>
              </div>
              <Button onClick={addSkill} variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Skill
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {resumeData.skills.map((skill, index) => (
                <Card key={skill.id} className="p-4 bg-slate-50 border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-medium text-slate-900">Skill #{index + 1}</h3>
                    <Button
                      onClick={() => removeSkill(index)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Skill Name</Label>
                      <Input
                        value={skill.name}
                        onChange={(e) => updateSkill(index, 'name', e.target.value)}
                        placeholder="JavaScript, React, Python, etc."
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Proficiency Level</Label>
                      <select
                        value={skill.level}
                        onChange={(e) => updateSkill(index, 'level', e.target.value)}
                        className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {resumeData.skills.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <Lightbulb className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                <p>No skills added yet</p>
                <Button onClick={addSkill} variant="outline" className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Skill
                </Button>
              </div>
            )}
          </Card>

          {/* Save Button */}
          <div className="flex justify-center pt-8">
            <Button 
              onClick={saveResume}
              disabled={loading}
              size="lg"
              className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white px-12"
            >
              {loading ? (
                <div className="spinner mr-2"></div>
              ) : (
                <Save className="mr-2 h-5 w-5" />
              )}
              {isEditing ? 'Update Resume' : 'Save Resume'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;