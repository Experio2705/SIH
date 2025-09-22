import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { NSQF_LEVELS, POPULAR_SKILLS } from "@/lib/constants";
import { 
  Upload, 
  Share, 
  Tag, 
  Shield, 
  Database, 
  Calendar, 
  MapPin,
  MoreVertical,
  Plus,
  Edit
} from "lucide-react";
import type { Certificate, User } from "@shared/schema";

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = "learner-1";

export default function LearnerDashboard() {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    provider: "",
    issueDate: "",
    nsqfLevel: "",
    skills: [] as string[]
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user data
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/users", MOCK_USER_ID],
    enabled: !!MOCK_USER_ID,
  });

  // Fetch certificates
  const { data: certificates, isLoading: certificatesLoading } = useQuery<Certificate[]>({
    queryKey: ["/api/certificates/user", MOCK_USER_ID],
    enabled: !!MOCK_USER_ID,
  });

  // Upload certificate mutation
  const uploadCertificate = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/certificates", {
        ...data,
        userId: MOCK_USER_ID,
        nsqfLevel: parseInt(data.nsqfLevel),
        status: "pending"
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/certificates/user", MOCK_USER_ID] });
      toast({ title: "Tag uploaded successfully!" });
      setIsUploadDialogOpen(false);
      setUploadForm({ title: "", provider: "", issueDate: "", nsqfLevel: "", skills: [] });
    },
    onError: () => {
      toast({ title: "Failed to upload certificate", variant: "destructive" });
    }
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title || !uploadForm.provider || !uploadForm.issueDate || !uploadForm.nsqfLevel) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    uploadCertificate.mutate(uploadForm);
  };

  const addSkill = (skill: string) => {
    if (!uploadForm.skills.includes(skill)) {
      setUploadForm(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
  };

  const removeSkill = (skill: string) => {
    setUploadForm(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  // Calculate statistics
  const stats = {
    totalCertificates: certificates?.length || 0,
    uniqueSkills: new Set(certificates?.flatMap(cert => cert.skills)).size || 0,
    avgNsqfLevel: certificates?.length 
      ? Math.round((certificates.reduce((sum, cert) => sum + cert.nsqfLevel, 0) / certificates.length) * 10) / 10
      : 0
  };

  if (userLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <Skeleton className="h-96 w-full" />
          </div>
          <div className="lg:col-span-2">
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="dashboard-title">
          Learner Dashboard
        </h1>
        <p className="text-muted-foreground" data-testid="dashboard-subtitle">
          Manage your credentials and professional profile
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Profile Section */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-primary/20 bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">
                    {user?.name?.charAt(0) || "L"}
                  </span>
                </div>
                <h3 className="text-xl font-semibold" data-testid="user-name">
                  {user?.name || "Learner"}
                </h3>
                <p className="text-muted-foreground" data-testid="user-title">
                  {user?.title || "Professional"}
                </p>
                <div className="flex items-center justify-center mt-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mr-2" />
                  <span className="text-sm text-muted-foreground" data-testid="user-location">
                    {user?.location || "India"}
                  </span>
                </div>
              </div>
              
              {/* Profile Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="stat-certificates">
                    {stats.totalCertificates}
                  </div>
                  <div className="text-xs text-muted-foreground">Certificates</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent" data-testid="stat-skills">
                    {stats.uniqueSkills}
                  </div>
                  <div className="text-xs text-muted-foreground">Skills</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-chart-3" data-testid="stat-avg-nsqf">
                    {stats.avgNsqfLevel}
                  </div>
                  <div className="text-xs text-muted-foreground">Avg NSQF</div>
                </div>
              </div>

              {/* Top Skills */}
              <div className="mb-6">
                <h4 className="font-semibold mb-3">Top Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set(certificates?.flatMap(cert => cert.skills.slice(0, 4)) || [])).slice(0, 4).map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs" data-testid={`skill-${index}`}>
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button className="w-full" data-testid="edit-profile-button">
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Add New Tag</h3>
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload or add a new certification to your profile
                </p>
                <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="link" className="p-0 h-auto text-primary" data-testid="add-certificate-button">
                      Get Started →
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Tag</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUploadSubmit} className="space-y-6">
                      <div>
                        <Label htmlFor="title">Tag Title *</Label>
                        <Input
                          id="title"
                          value={uploadForm.title}
                          onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g., Full Stack Web Development"
                          data-testid="input-certificate-title"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="provider">Training Provider *</Label>
                        <Input
                          id="provider"
                          value={uploadForm.provider}
                          onChange={(e) => setUploadForm(prev => ({ ...prev, provider: e.target.value }))}
                          placeholder="e.g., Indian Institute of Technology"
                          data-testid="input-certificate-provider"
                        />
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="issueDate">Issue Date *</Label>
                          <Input
                            id="issueDate"
                            type="date"
                            value={uploadForm.issueDate}
                            onChange={(e) => setUploadForm(prev => ({ ...prev, issueDate: e.target.value }))}
                            data-testid="input-issue-date"
                          />
                        </div>
                        <div>
                          <Label htmlFor="nsqfLevel">NSQF Level *</Label>
                          <Select value={uploadForm.nsqfLevel} onValueChange={(value) => setUploadForm(prev => ({ ...prev, nsqfLevel: value }))}>
                            <SelectTrigger data-testid="select-nsqf-level">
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
                            {uploadForm.skills.map((skill, index) => (
                              <Badge key={index} variant="default" className="cursor-pointer" onClick={() => removeSkill(skill)}>
                                {skill} ×
                              </Badge>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {POPULAR_SKILLS.filter(skill => !uploadForm.skills.includes(skill)).slice(0, 8).map((skill) => (
                              <Button
                                key={skill}
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => addSkill(skill)}
                                data-testid={`skill-${skill.toLowerCase().replace(/\s+/g, '-')}`}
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
                          onClick={() => setIsUploadDialogOpen(false)}
                          data-testid="cancel-upload-button"
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit" 
                          className="flex-1"
                          disabled={uploadCertificate.isPending}
                          data-testid="submit-certificate-button"
                        >
                          {uploadCertificate.isPending ? "Adding..." : "Add Tag"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Share Profile</h3>
                  <Share className="h-5 w-5 text-accent" />
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Generate a shareable link for employers
                </p>
                <Button variant="link" className="p-0 h-auto text-accent" data-testid="share-profile-button">
                  Generate Link →
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Certificates Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle data-testid="certificates-section-title">My Certificates</CardTitle>
                <Button onClick={() => setIsUploadDialogOpen(true)} data-testid="upload-certificate-button">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload New
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {certificatesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : certificates && certificates.length > 0 ? (
                <div className="space-y-4">
                  {certificates.map((certificate, index) => {
                    const getIcon = (skills: string[]) => {
                      if (skills.some(skill => skill.toLowerCase().includes('security') || skill.toLowerCase().includes('cyber'))) {
                        return Shield;
                      }
                      if (skills.some(skill => skill.toLowerCase().includes('data') || skill.toLowerCase().includes('analytics'))) {
                        return Database;
                      }
                      return Tag;
                    };
                    
                    const Icon = getIcon(certificate.skills);
                    const iconColor = certificate.status === 'verified' ? 'text-chart-3' : 'text-primary';
                    
                    return (
                      <div
                        key={certificate.id}
                        className="flex items-start space-x-4 p-4 rounded-lg border border-border hover:bg-secondary/30 transition-colors"
                        data-testid={`certificate-${index}`}
                      >
                        <div className={`w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`${iconColor} text-xl`} size={24} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-lg" data-testid={`certificate-title-${index}`}>
                                {certificate.title}
                              </h4>
                              <p className="text-muted-foreground" data-testid={`certificate-provider-${index}`}>
                                {certificate.provider}
                              </p>
                              <div className="flex items-center mt-2 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4 mr-2" />
                                <span data-testid={`certificate-date-${index}`}>
                                  Issued: {new Date(certificate.issueDate).toLocaleDateString()}
                                </span>
                                <span className="mx-2">•</span>
                                <span className="text-primary font-medium" data-testid={`certificate-nsqf-${index}`}>
                                  NSQF Level {certificate.nsqfLevel}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge 
                                variant={certificate.status === 'verified' ? 'default' : 'secondary'}
                                className={certificate.status === 'verified' ? 'bg-chart-3/10 text-chart-3' : 'bg-chart-4/10 text-chart-4'}
                                data-testid={`certificate-status-${index}`}
                              >
                                {certificate.status === 'verified' ? 'Verified' : 'Pending'}
                              </Badge>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="mt-3">
                            <div className="flex flex-wrap gap-2">
                              {certificate.skills.slice(0, 4).map((skill, skillIndex) => (
                                <Badge 
                                  key={skillIndex} 
                                  variant="outline" 
                                  className="text-xs"
                                  data-testid={`certificate-skill-${index}-${skillIndex}`}
                                >
                                  {skill}
                                </Badge>
                              ))}
                              {certificate.skills.length > 4 && (
                                <Badge variant="outline" className="text-xs">
                                  +{certificate.skills.length - 4} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No certificates yet</h3>
                  <p className="text-muted-foreground mb-4">Start building your professional profile by adding your first certificate.</p>
                  <Button onClick={() => setIsUploadDialogOpen(true)} data-testid="first-certificate-button">
                    <Upload className="h-4 w-4 mr-2" />
                    Add Your First Tag
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
