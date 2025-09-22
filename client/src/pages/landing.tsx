import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Tag, 
  ShieldCheck, 
  Layers, 
  Search, 
  Languages, 
  Network,
  ArrowRight
} from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: Tag,
      title: "Unified Profile",
      description: "Consolidate all your certificates and credentials in one comprehensive digital profile.",
      color: "primary"
    },
    {
      icon: ShieldCheck,
      title: "Instant Verification",
      description: "QR code and certificate ID verification system for authentic credential validation.",
      color: "accent"
    },
    {
      icon: Layers,
      title: "NSQF Mapping",
      description: "Automatic mapping to National Skills Qualifications Framework levels and standards.",
      color: "chart-3"
    },
    {
      icon: Search,
      title: "Smart Search",
      description: "Advanced filtering by skills, certificates, NSQF levels, and experience for employers.",
      color: "chart-4"
    },
    {
      icon: Languages,
      title: "Multilingual Support",
      description: "Full platform available in multiple Indian languages for inclusive access.",
      color: "chart-5"
    },
    {
      icon: Network,
      title: "API Integration",
      description: "Seamless integration with training providers and certification bodies nationwide.",
      color: "primary"
    }
  ];

  const stats = [
    { value: "50,000+", label: "Verified Learners" },
    { value: "2,500+", label: "Training Providers" },
    { value: "15,000+", label: "Employers" },
    { value: "100,000+", label: "Certificates Issued" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 to-accent/5 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-accent/80"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight" data-testid="hero-title">
            Your Digital Credentials,<br/>
            <span className="text-accent">Unified & Verified</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-90" data-testid="hero-subtitle">
            The comprehensive platform for managing, verifying, and showcasing micro-credentials across India's skill development ecosystem.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-white text-primary px-8 py-4 text-lg font-semibold hover:bg-gray-100 shadow-lg"
              data-testid="cta-learner"
            >
              Get Started as Learner
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-2 border-white text-white px-8 py-4 text-lg font-semibold hover:bg-white hover:text-primary"
              data-testid="cta-employer"
            >
              Find Talent
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="features-title">
              Platform Features
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto" data-testid="features-subtitle">
              Everything you need to manage and verify micro-credentials in one unified platform
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card 
                  key={index} 
                  className="bg-background border border-border hover:shadow-lg transition-shadow"
                  data-testid={`feature-${index}`}
                >
                  <CardContent className="p-8">
                    <div className={`bg-${feature.color}/10 w-16 h-16 rounded-lg flex items-center justify-center mb-6`}>
                      <Icon className={`text-2xl text-${feature.color}`} size={32} />
                    </div>
                    <h3 className="text-xl font-semibold mb-4" data-testid={`feature-title-${index}`}>
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground" data-testid={`feature-description-${index}`}>
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-accent text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index} data-testid={`stat-${index}`}>
                <div className="text-4xl font-bold mb-2" data-testid={`stat-value-${index}`}>
                  {stat.value}
                </div>
                <div className="text-lg opacity-90" data-testid={`stat-label-${index}`}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
