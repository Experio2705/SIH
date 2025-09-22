import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Search, 
  MapPin, 
  Eye, 
  Mail, 
  Bookmark,
  Tag,
  Shield,
  Filter
} from "lucide-react";
import type { User, Certificate } from "@shared/schema";

interface EnrichedLearner extends User {
  certificates: Certificate[];
  avgNsqfLevel: number;
}

export default function EmployerPortal() {
  const [searchFilters, setSearchFilters] = useState({
    skills: "",
    nsqfLevel: "",
    location: ""
  });
  const [appliedFilters, setAppliedFilters] = useState({
    skills: "",
    nsqfLevel: "",
    location: ""
  });

  // Search learners
  const { data: learners, isLoading } = useQuery<EnrichedLearner[]>({
    queryKey: ["/api/search/learners", appliedFilters],
    enabled: true,
  });

  const handleSearch = () => {
    setAppliedFilters(searchFilters);
  };

  const popularSearches = [
    "Full Stack Developer",
    "Data Analyst", 
    "Cybersecurity",
    "Digital Marketing",
    "AI/ML Engineer"
  ];

  const quickFilter = (search: string) => {
    setSearchFilters(prev => ({ ...prev, skills: search }));
    setAppliedFilters(prev => ({ ...prev, skills: search }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="portal-title">
          Employer Portal
        </h1>
        <p className="text-muted-foreground" data-testid="portal-subtitle">
          Find qualified candidates based on verified credentials and skills
        </p>
      </div>

      {/* Search Filters */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Search Candidates</h3>
            <Button variant="ghost" size="sm" data-testid="advanced-filters-button">
              <Filter className="h-4 w-4 mr-2" />
              Advanced Filters
            </Button>
          </div>
          
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="skills">Skills</Label>
              <Input
                id="skills"
                value={searchFilters.skills}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, skills: e.target.value }))}
                placeholder="e.g., React, Python, AWS"
                data-testid="input-skills"
              />
            </div>
            <div>
              <Label htmlFor="nsqfLevel">NSQF Level</Label>
              <Select value={searchFilters.nsqfLevel} onValueChange={(value) => setSearchFilters(prev => ({ ...prev, nsqfLevel: value }))}>
                <SelectTrigger data-testid="select-nsqf-level">
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="5">Level 5+</SelectItem>
                  <SelectItem value="6">Level 6+</SelectItem>
                  <SelectItem value="7">Level 7+</SelectItem>
                  <SelectItem value="8">Level 8+</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={searchFilters.location}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, location: e.target.value }))}
                placeholder="City, State"
                data-testid="input-location"
              />
            </div>
            <div className="flex items-end">
              <Button className="w-full" onClick={handleSearch} data-testid="search-button">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
          </div>

          {/* Quick Filters */}
          <div className="mt-6">
            <p className="text-sm text-muted-foreground mb-3">Popular Searches:</p>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((search) => (
                <Button
                  key={search}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => quickFilter(search)}
                  data-testid={`quick-filter-${search.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {search}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold" data-testid="results-title">
            Search Results ({learners?.length || 0} candidates found)
          </h3>
          <div className="flex items-center space-x-4">
            <Select defaultValue="relevance">
              <SelectTrigger className="w-48" data-testid="sort-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Sort by Relevance</SelectItem>
                <SelectItem value="nsqf">Sort by NSQF Level</SelectItem>
                <SelectItem value="experience">Sort by Experience</SelectItem>
                <SelectItem value="recent">Sort by Recent Activity</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        ) : learners && learners.length > 0 ? (
          <div className="space-y-6">
            {learners.map((learner, index) => (
              <Card key={learner.id} className="hover:shadow-lg transition-shadow" data-testid={`candidate-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 rounded-full border-2 border-primary/20 bg-primary/10 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">
                        {learner.name?.charAt(0) || "L"}
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-xl font-semibold" data-testid={`candidate-name-${index}`}>
                            {learner.name}
                          </h4>
                          <p className="text-muted-foreground" data-testid={`candidate-title-${index}`}>
                            {learner.title}
                          </p>
                          <div className="flex items-center mt-1 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 mr-1" />
                            <span data-testid={`candidate-location-${index}`}>{learner.location}</span>
                            <span className="mx-2">•</span>
                            <span>{learner.certificates.length}+ certificates</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary" data-testid={`candidate-nsqf-${index}`}>
                            {learner.avgNsqfLevel}
                          </div>
                          <div className="text-xs text-muted-foreground">Avg NSQF</div>
                        </div>
                      </div>

                      {/* Skills */}
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {Array.from(new Set(learner.certificates.flatMap(cert => cert.skills))).slice(0, 6).map((skill, skillIndex) => (
                            <Badge key={skillIndex} variant="secondary" className="text-sm" data-testid={`candidate-skill-${index}-${skillIndex}`}>
                              {skill}
                            </Badge>
                          ))}
                          {learner.certificates.flatMap(cert => cert.skills).length > 6 && (
                            <Badge variant="outline" className="text-sm">
                              +{learner.certificates.flatMap(cert => cert.skills).length - 6} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Key Certificates */}
                      <div className="mb-4">
                        <p className="text-sm font-medium mb-2">Recent Certifications:</p>
                        <div className="space-y-2">
                          {learner.certificates.slice(0, 2).map((cert, certIndex) => (
                            <div key={cert.id} className="flex items-center text-sm" data-testid={`candidate-cert-${index}-${certIndex}`}>
                              <Tag className="h-4 w-4 text-primary mr-2" />
                              <span>{cert.title} - {cert.provider} (NSQF {cert.nsqfLevel})</span>
                              <Badge 
                                variant="outline" 
                                className={`ml-auto text-xs ${cert.status === 'verified' ? 'bg-chart-3/10 text-chart-3' : 'bg-chart-4/10 text-chart-4'}`}
                              >
                                {cert.status === 'verified' ? 'Verified' : 'Pending'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex space-x-3">
                        <Button className="flex-1" data-testid={`view-profile-${index}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Profile
                        </Button>
                        <Button variant="outline" className="flex-1" data-testid={`contact-${index}`}>
                          <Mail className="h-4 w-4 mr-2" />
                          Contact
                        </Button>
                        <Button variant="outline" size="icon" data-testid={`bookmark-${index}`}>
                          <Bookmark className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No candidates found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search criteria or check back later for new candidates.
              </p>
              <Button onClick={() => {
                setSearchFilters({ skills: "", nsqfLevel: "", location: "" });
                setAppliedFilters({ skills: "", nsqfLevel: "", location: "" });
              }}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Pagination */}
        {learners && learners.length > 0 && (
          <div className="flex items-center justify-between pt-6">
            <p className="text-sm text-muted-foreground">
              Showing 1-{learners.length} of {learners.length} results
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled data-testid="prev-page">
                Previous
              </Button>
              <Button size="sm" data-testid="page-1">1</Button>
              <Button variant="outline" size="sm" disabled data-testid="next-page">
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
