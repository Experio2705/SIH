import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { NSQF_LEVELS, POPULAR_SKILLS } from "@/lib/constants";
import { 
  GraduationCap, 
  Tag, 
  Book, 
  Star, 
  Plus, 
  Presentation,
  BarChart,
  Calendar,
  Download,
  MoreVertical,
  Users,
  TrendingUp
} from "lucide-react";
import type { Certificate, Course, StudentProgress, User } from "@shared/schema";

// Mock provider ID for demo
const MOCK_PROVIDER_ID = "provider-1";

interface ProviderStats {
  totalStudents: number;
  certificatesIssued: number;
  activeCourses: number;
  averageRating: number;
}

interface EnrichedProgress extends StudentProgress {
  student?: User;
  course?: Course;
}

export default function ProviderPortal() {
  const [issueCertDialog, setIssueCertDialog] = useState(false);
  const [createCourseDialog, setCreateCourseDialog] = useState(false);
  const [certForm, setCertForm] = useState({
    title: "",
    provider: "",
    issueDate: "",
    nsqfLevel: "",
    skills: [] as string[],
    userId: ""
  });
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    nsqfLevel: "",
    duration: "",
    skills: [] as string[]
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch provider stats
  const { data: stats } = useQuery<ProviderStats>({
    queryKey: ["/api/stats/provider", MOCK_PROVIDER_ID],
  });

  // Fetch courses
  const { data: courses, isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses/provider", MOCK_PROVIDER_ID],
  });

  // Fetch certificates for provider
  const { data: certificates, isLoading: certificatesLoading } = useQuery<Certificate[]>({
    queryKey: ["/api/certificates", MOCK_PROVIDER_ID],
  });

  // Issue certificate mutation
  const issueCertificate = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/certificates", {
        ...data,
        nsqfLevel: parseInt(data.nsqfLevel),
        status: "verified",
        provider: "Training Institute" // Mock provider name
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
      toast({ title: "Tag issued successfully!" });
      setIssueCertDialog(false);
      setCertForm({ title: "", provider: "", issueDate: "", nsqfLevel: "", skills: [], userId: "" });
    },
    onError: () => {
      toast({ title: "Failed to issue certificate", variant: "destructive" });
    }
  });

  // Create course mutation
  const createCourse = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/courses", {
        ...data,
        providerId: MOCK_PROVIDER_ID,
        nsqfLevel: parseInt(data.nsqfLevel)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses/provider"] });
      toast({ title: "Course created successfully!" });
      setCreateCourseDialog(false);
      setCourseForm({ title: "", description: "", nsqfLevel: "", duration: "", skills: [] });
    },
    onError: () => {
      toast({ title: "Failed to create course", variant: "destructive" });
    }
  });

  const addSkillToCert = (skill: string) => {
    if (!certForm.skills.includes(skill)) {
      setCertForm(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
  };

  const addSkillToCourse = (skill: string) => {
    if (!courseForm.skills.includes(skill)) {
      setCourseForm(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
  };

  const handleIssueCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.title || !certForm.nsqfLevel || !certForm.issueDate) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    issueCertificate.mutate(certForm);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.title || !courseForm.nsqfLevel) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    createCourse.mutate(courseForm);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="portal-title">
          Training Provider Portal
        </h1>
        <p className="text-muted-foreground" data-testid="portal-subtitle">
          Manage your training programs and issue verified certificates
        </p>
      </div>

      {/* Dashboard Overview */}
      <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center">
                <GraduationCap className="text-primary text-xl" size={24} />
              </div>
              <span className="text-2xl font-bold text-primary" data-testid="stat-students">
                {stats?.totalStudents || 0}
              </span>
            </div>
            <h3 className="font-semibold">Total Students</h3>
            <p className="text-sm text-muted-foreground">+12% this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-accent/10 w-12 h-12 rounded-lg flex items-center justify-center">
                <Tag className="text-accent text-xl" size={24} />
              </div>
              <span className="text-2xl font-bold text-accent" data-testid="stat-certificates">
                {stats?.certificatesIssued || 0}
              </span>
            </div>
            <h3 className="font-semibold">Certificates Issued</h3>
            <p className="text-sm text-muted-foreground">+8% this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-chart-3/10 w-12 h-12 rounded-lg flex items-center justify-center">
                <Book className="text-chart-3 text-xl" size={24} />
              </div>
              <span className="text-2xl font-bold text-chart-3" data-testid="stat-courses">
                {stats?.activeCourses || 0}
              </span>
            </div>
            <h3 className="font-semibold">Active Courses</h3>
            <p className="text-sm text-muted-foreground">3 new this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-chart-4/10 w-12 h-12 rounded-lg flex items-center justify-center">
                <Star className="text-chart-4 text-xl" size={24} />
              </div>
              <span className="text-2xl font-bold text-chart-4" data-testid="stat-rating">
                {stats?.averageRating || 4.8}
              </span>
            </div>
            <h3 className="font-semibold">Average Rating</h3>
            <p className="text-sm text-muted-foreground">Based on 342 reviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="bg-primary/10 w-16 h-16 rounded-lg flex items-center justify-center mb-4">
              <Plus className="text-primary text-2xl" size={32} />
            </div>
            <h3 className="font-semibold mb-2">Issue New Tag</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create and issue certificates for completed courses
            </p>
            <Dialog open={issueCertDialog} onOpenChange={setIssueCertDialog}>
              <DialogTrigger asChild>
                <Button variant="link" className="p-0 h-auto text-primary" data-testid="issue-certificate-button">
                  Issue Tag →
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Issue New Tag</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleIssueCertificate} className="space-y-6">
                  <div>
                    <Label htmlFor="title">Tag Title *</Label>
                    <Input
                      id="title"
                      value={certForm.title}
                      onChange={(e) => setCertForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., Full Stack Web Development"
                      data-testid="input-cert-title"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="userId">Student ID</Label>
                    <Input
                      id="userId"
                      value={certForm.userId}
                      onChange={(e) => setCertForm(prev => ({ ...prev, userId: e.target.value }))}
                      placeholder="Enter student ID or email"
                      data-testid="input-student-id"
                    />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="issueDate">Issue Date *</Label>
                      <Input
                        id="issueDate"
                        type="date"
                        value={certForm.issueDate}
                        onChange={(e) => setCertForm(prev => ({ ...prev, issueDate: e.target.value }))}
                        data-testid="input-cert-date"
                      />
                    </div>
                    <div>
                      <Label htmlFor="nsqfLevel">NSQF Level *</Label>
                      <Select value={certForm.nsqfLevel} onValueChange={(value) => setCertForm(prev => ({ ...prev, nsqfLevel: value }))}>
                        <SelectTrigger data-testid="select-cert-nsqf">
                          <SelectValue placeholder="Select NSQF Level" />
                        </SelectTrigger>
                        <SelectContent>
                          {NSQF_LEVELS.map((level) => (
                            <SelectItem key={level.value} value={level.value.toString()}>
                              {level.label} - {level.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Skills Covered</Label>
                    <div className="mt-2">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {certForm.skills.map((skill, index) => (
                          <Badge key={index} variant="default" className="cursor-pointer" 
                                 onClick={() => setCertForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }))}>
                            {skill} ×
                          </Badge>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_SKILLS.filter(skill => !certForm.skills.includes(skill)).slice(0, 8).map((skill) => (
                          <Button
                            key={skill}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addSkillToCert(skill)}
                          >
                            + {skill}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-4 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setIssueCertDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1"
                      disabled={issueCertificate.isPending}
                      data-testid="submit-certificate"
                    >
                      {issueCertificate.isPending ? "Issuing..." : "Issue Tag"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="bg-accent/10 w-16 h-16 rounded-lg flex items-center justify-center mb-4">
              <Presentation className="text-accent text-2xl" size={32} />
            </div>
            <h3 className="font-semibold mb-2">Create New Course</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add a new training program with NSQF mapping
            </p>
            <Dialog open={createCourseDialog} onOpenChange={setCreateCourseDialog}>
              <DialogTrigger asChild>
                <Button variant="link" className="p-0 h-auto text-accent" data-testid="create-course-button">
                  Create Course →
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Course</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateCourse} className="space-y-6">
                  <div>
                    <Label htmlFor="courseTitle">Course Title *</Label>
                    <Input
                      id="courseTitle"
                      value={courseForm.title}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., Advanced Web Development"
                      data-testid="input-course-title"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={courseForm.description}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief course description"
                      data-testid="input-course-description"
                    />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="courseNsqf">NSQF Level *</Label>
                      <Select value={courseForm.nsqfLevel} onValueChange={(value) => setCourseForm(prev => ({ ...prev, nsqfLevel: value }))}>
                        <SelectTrigger data-testid="select-course-nsqf">
                          <SelectValue placeholder="Select NSQF Level" />
                        </SelectTrigger>
                        <SelectContent>
                          {NSQF_LEVELS.map((level) => (
                            <SelectItem key={level.value} value={level.value.toString()}>
                              {level.label} - {level.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="duration">Duration</Label>
                      <Input
                        id="duration"
                        value={courseForm.duration}
                        onChange={(e) => setCourseForm(prev => ({ ...prev, duration: e.target.value }))}
                        placeholder="e.g., 6 months"
                        data-testid="input-course-duration"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Skills Taught</Label>
                    <div className="mt-2">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {courseForm.skills.map((skill, index) => (
                          <Badge key={index} variant="default" className="cursor-pointer" 
                                 onClick={() => setCourseForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }))}>
                            {skill} ×
                          </Badge>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_SKILLS.filter(skill => !courseForm.skills.includes(skill)).slice(0, 8).map((skill) => (
                          <Button
                            key={skill}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addSkillToCourse(skill)}
                          >
                            + {skill}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-4 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setCreateCourseDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1"
                      disabled={createCourse.isPending}
                      data-testid="submit-course"
                    >
                      {createCourse.isPending ? "Creating..." : "Create Course"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="bg-chart-3/10 w-16 h-16 rounded-lg flex items-center justify-center mb-4">
              <BarChart className="text-chart-3 text-2xl" size={32} />
            </div>
            <h3 className="font-semibold mb-2">View Analytics</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Track student progress and certificate performance
            </p>
            <Button variant="link" className="p-0 h-auto text-chart-3" data-testid="view-analytics-button">
              View Analytics →
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Management Tabs */}
      <Card>
        <Tabs defaultValue="certificates" className="w-full">
          <div className="border-b border-border">
            <TabsList className="h-auto p-0 bg-transparent">
              <TabsTrigger 
                value="certificates" 
                className="px-6 py-4 data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                data-testid="tab-certificates"
              >
                Recent Certificates
              </TabsTrigger>
              <TabsTrigger 
                value="courses" 
                className="px-6 py-4 data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                data-testid="tab-courses"
              >
                Course Management
              </TabsTrigger>
              <TabsTrigger 
                value="students" 
                className="px-6 py-4 data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                data-testid="tab-students"
              >
                Student Progress
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="certificates" className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Recently Issued Certificates</h3>
              <Button onClick={() => setIssueCertDialog(true)} data-testid="issue-new-certificate">
                <Plus className="h-4 w-4 mr-2" />
                Issue New Tag
              </Button>
            </div>

            {certificatesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Mock recent certificates */}
                <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-secondary/30 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center">
                      <Tag className="text-primary" size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold">Full Stack Web Development</h4>
                      <p className="text-sm text-muted-foreground">Issued to: Demo Student</p>
                      <div className="flex items-center mt-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3 mr-1" />
                        <span>March 15, 2024</span>
                        <span className="mx-2">•</span>
                        <span className="text-primary">NSQF Level 6</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className="bg-chart-3/10 text-chart-3">Verified</Badge>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="courses" className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Course Management</h3>
              <Button onClick={() => setCreateCourseDialog(true)} data-testid="add-new-course">
                <Plus className="h-4 w-4 mr-2" />
                Add New Course
              </Button>
            </div>

            {coursesLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-48 w-full" />
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {/* Mock courses */}
                <Card className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold">Full Stack Web Development</h4>
                      <Badge className="bg-chart-3/10 text-chart-3">Active</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">NSQF Level 6 • 6 months duration</p>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary">45</div>
                        <div className="text-xs text-muted-foreground">Enrolled</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">32</div>
                        <div className="text-xs text-muted-foreground">Completed</div>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full" data-testid="manage-course-1">
                      Manage Course
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold">Cybersecurity Fundamentals</h4>
                      <Badge className="bg-chart-3/10 text-chart-3">Active</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">NSQF Level 5 • 4 months duration</p>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary">28</div>
                        <div className="text-xs text-muted-foreground">Enrolled</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">21</div>
                        <div className="text-xs text-muted-foreground">Completed</div>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full" data-testid="manage-course-2">
                      Manage Course
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="students" className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Student Progress Tracking</h3>
              <Select defaultValue="all">
                <SelectTrigger className="w-48" data-testid="course-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  <SelectItem value="fullstack">Full Stack Development</SelectItem>
                  <SelectItem value="cybersecurity">Cybersecurity</SelectItem>
                  <SelectItem value="analytics">Data Analytics</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              {/* Mock student progress */}
              <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="text-primary" size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold">Demo Student</h4>
                    <p className="text-sm text-muted-foreground">Full Stack Web Development</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-sm font-medium">85% Complete</div>
                    <Progress value={85} className="w-32 h-2 mt-1" />
                  </div>
                  <Button variant="outline" size="sm" data-testid="view-student-details">
                    View Details
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                    <Users className="text-accent" size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold">Another Student</h4>
                    <p className="text-sm text-muted-foreground">Cybersecurity Fundamentals</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-sm font-medium">92% Complete</div>
                    <Progress value={92} className="w-32 h-2 mt-1" />
                  </div>
                  <Button variant="outline" size="sm" data-testid="view-student-details-2">
                    View Details
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
