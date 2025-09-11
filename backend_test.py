import requests
import sys
import json
from datetime import datetime

class ResumeBuilderAPITester:
    def __init__(self, base_url="https://resume-forge-36.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_resume_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if endpoint else self.base_url
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"Error: {error_data}")
                except:
                    print(f"Error text: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test API health check"""
        return self.run_test("Health Check", "GET", "", 200)

    def test_get_templates(self):
        """Test getting available templates"""
        return self.run_test("Get Templates", "GET", "templates", 200)

    def test_create_resume(self):
        """Test creating a new resume"""
        sample_resume = {
            "title": "Software Engineer Resume",
            "template": "professional",
            "personal_info": {
                "full_name": "John Doe",
                "email": "john.doe@example.com",
                "phone": "+1 (555) 123-4567",
                "address": "San Francisco, CA",
                "linkedin": "https://linkedin.com/in/johndoe",
                "website": "https://johndoe.com"
            },
            "summary": "Experienced software engineer with 5+ years of experience developing scalable web applications using modern technologies. Passionate about creating efficient, maintainable code and delivering exceptional user experiences.",
            "experiences": [
                {
                    "job_title": "Senior Software Engineer",
                    "company": "Tech Corp",
                    "location": "San Francisco, CA",
                    "start_date": "Jan 2022",
                    "end_date": "Present",
                    "is_current": True,
                    "description": "• Developed and maintained scalable web applications using React and Node.js\n• Improved application performance by 40% through code optimization\n• Led a team of 3 junior developers on critical projects\n• Implemented CI/CD pipelines reducing deployment time by 60%"
                },
                {
                    "job_title": "Software Engineer",
                    "company": "StartupXYZ",
                    "location": "San Francisco, CA",
                    "start_date": "Jun 2020",
                    "end_date": "Dec 2021",
                    "is_current": False,
                    "description": "• Built responsive web applications using React, Redux, and TypeScript\n• Collaborated with design team to implement pixel-perfect UI components\n• Integrated third-party APIs and payment systems\n• Participated in code reviews and agile development processes"
                }
            ],
            "education": [
                {
                    "degree": "Bachelor of Science in Computer Science",
                    "school": "Stanford University",
                    "location": "Stanford, CA",
                    "graduation_date": "May 2020",
                    "gpa": "3.8/4.0"
                }
            ],
            "skills": [
                {"name": "JavaScript", "level": "Expert"},
                {"name": "React", "level": "Expert"},
                {"name": "Node.js", "level": "Advanced"},
                {"name": "Python", "level": "Intermediate"},
                {"name": "SQL", "level": "Advanced"},
                {"name": "AWS", "level": "Intermediate"},
                {"name": "Docker", "level": "Intermediate"},
                {"name": "Git", "level": "Expert"}
            ]
        }
        
        success, response = self.run_test("Create Resume", "POST", "resumes", 200, sample_resume)
        if success and 'id' in response:
            self.created_resume_id = response['id']
            print(f"Created resume with ID: {self.created_resume_id}")
        return success, response

    def test_get_resumes(self):
        """Test getting all resumes"""
        return self.run_test("Get All Resumes", "GET", "resumes", 200)

    def test_get_resume_by_id(self):
        """Test getting a specific resume by ID"""
        if not self.created_resume_id:
            print("❌ No resume ID available for testing")
            return False, {}
        
        return self.run_test("Get Resume by ID", "GET", f"resumes/{self.created_resume_id}", 200)

    def test_update_resume(self):
        """Test updating an existing resume"""
        if not self.created_resume_id:
            print("❌ No resume ID available for testing")
            return False, {}
        
        updated_data = {
            "title": "Updated Software Engineer Resume",
            "template": "modern",
            "personal_info": {
                "full_name": "John Doe Updated",
                "email": "john.doe.updated@example.com",
                "phone": "+1 (555) 123-4567",
                "address": "San Francisco, CA",
                "linkedin": "https://linkedin.com/in/johndoe",
                "website": "https://johndoe.com"
            },
            "summary": "Updated summary: Experienced software engineer with 5+ years of experience.",
            "experiences": [
                {
                    "job_title": "Senior Software Engineer",
                    "company": "Tech Corp",
                    "location": "San Francisco, CA",
                    "start_date": "Jan 2022",
                    "end_date": "Present",
                    "is_current": True,
                    "description": "Updated description"
                }
            ],
            "education": [
                {
                    "degree": "Bachelor of Science in Computer Science",
                    "school": "Stanford University",
                    "location": "Stanford, CA",
                    "graduation_date": "May 2020",
                    "gpa": "3.8/4.0"
                }
            ],
            "skills": [
                {"name": "JavaScript", "level": "Expert"},
                {"name": "React", "level": "Expert"}
            ]
        }
        
        return self.run_test("Update Resume", "PUT", f"resumes/{self.created_resume_id}", 200, updated_data)

    def test_analyze_resume(self):
        """Test analyzing a resume"""
        if not self.created_resume_id:
            print("❌ No resume ID available for testing")
            return False, {}
        
        return self.run_test("Analyze Resume", "POST", f"analyze/{self.created_resume_id}", 200)

    def test_get_analysis_history(self):
        """Test getting analysis history for a resume"""
        if not self.created_resume_id:
            print("❌ No resume ID available for testing")
            return False, {}
        
        return self.run_test("Get Analysis History", "GET", f"analyze/{self.created_resume_id}/history", 200)

    def test_delete_resume(self):
        """Test deleting a resume"""
        if not self.created_resume_id:
            print("❌ No resume ID available for testing")
            return False, {}
        
        return self.run_test("Delete Resume", "DELETE", f"resumes/{self.created_resume_id}", 200)

    def test_get_nonexistent_resume(self):
        """Test getting a non-existent resume (should return 404)"""
        fake_id = "non-existent-id-12345"
        return self.run_test("Get Non-existent Resume", "GET", f"resumes/{fake_id}", 404)

def main():
    print("🚀 Starting Resume Builder API Tests")
    print("=" * 50)
    
    tester = ResumeBuilderAPITester()
    
    # Run all tests in sequence
    test_results = []
    
    # Basic API tests
    test_results.append(tester.test_health_check())
    test_results.append(tester.test_get_templates())
    
    # Resume CRUD tests
    test_results.append(tester.test_create_resume())
    test_results.append(tester.test_get_resumes())
    test_results.append(tester.test_get_resume_by_id())
    test_results.append(tester.test_update_resume())
    
    # Analysis tests
    test_results.append(tester.test_analyze_resume())
    test_results.append(tester.test_get_analysis_history())
    
    # Error handling tests
    test_results.append(tester.test_get_nonexistent_resume())
    
    # Cleanup
    test_results.append(tester.test_delete_resume())
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("❌ Some tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())