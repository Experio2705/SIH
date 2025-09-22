import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Home, 
  GraduationCap, 
  Building, 
  Presentation, 
  Shield, 
  Globe,
  ChevronDown
} from "lucide-react";
import { LANGUAGES } from "@/lib/constants";

export default function Navigation() {
  const [location] = useLocation();
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGES[0]);

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/learner", label: "Learner", icon: GraduationCap },
    { path: "/employer", label: "Employer", icon: Building },
    { path: "/provider", label: "Provider", icon: Presentation },
    { path: "/verification", label: "Verify", icon: Shield },
  ];

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-primary" data-testid="brand-logo">
                CredentialHub
              </h1>
            </div>
            <div className="hidden md:block">
              <div className="flex items-baseline space-x-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.path;
                  return (
                    <Link key={item.path} href={item.path}>
                      <button
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center space-x-2 ${
                          isActive
                            ? "text-primary bg-primary/10"
                            : "text-muted-foreground hover:text-primary hover:bg-secondary/50"
                        }`}
                        data-testid={`nav-${item.label.toLowerCase()}`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Language Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="flex items-center space-x-2"
                  data-testid="language-toggle"
                >
                  <Globe className="h-4 w-4" />
                  <span>{selectedLanguage.code.toUpperCase()}</span>
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {LANGUAGES.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setSelectedLanguage(lang)}
                    className="flex items-center space-x-2"
                    data-testid={`language-${lang.code}`}
                  >
                    <span>{lang.flag}</span>
                    <span>{lang.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button data-testid="login-button">Login</Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
