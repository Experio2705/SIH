import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { QRCode } from "@/components/ui/qr-code";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  QrCode, 
  Search, 
  Camera, 
  CheckCircle, 
  Download, 
  Share, 
  MapPin,
  Calendar,
  Tag,
  Shield
} from "lucide-react";
import type { Certificate, User } from "@shared/schema";

interface VerificationResult extends Certificate {
  holder?: string;
}

export default function Verification() {
  const [certificateId, setCertificateId] = useState("");
  const [searchTriggered, setSearchTriggered] = useState(false);
  const { toast } = useToast();

  // Verify certificate query
  const { data: verificationResult, isLoading, error } = useQuery<VerificationResult>({
    queryKey: ["/api/certificates/verify", certificateId],
    enabled: searchTriggered && !!certificateId,
  });

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certificateId.trim()) {
      toast({
        title: "Please enter a certificate ID",
        variant: "destructive"
      });
      return;
    }
    setSearchTriggered(true);
  };

  const handleQRScan = () => {
    // Simulate QR scan with demo certificate ID
    setCertificateId("CERT-2024-001234");
    setSearchTriggered(true);
    toast({
      title: "QR Code scanned successfully",
      description: "Verifying certificate..."
    });
  };

  const stats = [
    { value: "45,678", label: "Total Verifications" },
    { value: "2,341", label: "This Month" },
    { value: "98.7%", label: "Success Rate" }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="verification-title">
          Tag Verification
        </h1>
        <p className="text-muted-foreground" data-testid="verification-subtitle">
          Verify the authenticity of certificates using QR code or Tag ID
        </p>
      </div>

      {/* Verification Methods */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* QR Code Verification */}
        <Card className="text-center">
          <CardContent className="p-8">
            <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <QrCode className="text-primary" size={48} />
            </div>
            <h3 className="text-xl font-semibold mb-4">QR Code Verification</h3>
            <p className="text-muted-foreground mb-6">
              Scan the QR code on the certificate for instant verification
            </p>
            <Button onClick={handleQRScan} data-testid="scan-qr-button">
              <Camera className="h-4 w-4 mr-2" />
              Scan QR Code
            </Button>
          </CardContent>
        </Card>

        {/* Tag ID Verification */}
        <Card className="text-center">
          <CardContent className="p-8">
            <div className="bg-accent/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="text-accent" size={48} />
            </div>
            <h3 className="text-xl font-semibold mb-4">Tag ID Lookup</h3>
            <p className="text-muted-foreground mb-6">
              Enter the certificate ID to verify its authenticity
            </p>
            <form onSubmit={handleVerify} className="space-y-4">
              <Input
                type="text"
                value={certificateId}
                onChange={(e) => setCertificateId(e.target.value)}
                placeholder="Enter Tag ID (e.g., CERT-2024-001234)"
                className="text-center"
                data-testid="input-certificate-id"
              />
              <Button type="submit" className="bg-accent hover:bg-accent/90" data-testid="verify-button">
                <Search className="h-4 w-4 mr-2" />
                Verify Tag
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Verification Result */}
      {searchTriggered && (
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Verification Result</CardTitle>
              {isLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : error ? (
                <Badge variant="destructive" data-testid="verification-failed">
                  <Shield className="h-4 w-4 mr-2" />
                  Not Found
                </Badge>
              ) : verificationResult ? (
                <Badge className="bg-chart-3/10 text-chart-3" data-testid="verification-success">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Verified
                </Badge>
              ) : null}
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-40 w-full" />
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Tag Not Found</h3>
                <p className="text-muted-foreground">
                  The certificate ID you entered could not be found in our database.
                  Please check the ID and try again.
                </p>
              </div>
            ) : verificationResult ? (
              <>
                <div className="grid md:grid-cols-3 gap-8">
                  {/* Tag Details */}
                  <div className="md:col-span-2">
                    <div className="flex items-start space-x-4">
                      <div className="bg-primary/10 w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Tag className="text-primary" size={32} />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold mb-1" data-testid="cert-title">
                          {verificationResult.title}
                        </h4>
                        <p className="text-muted-foreground" data-testid="cert-provider">
                          {verificationResult.provider}
                        </p>
                        
                        <div className="grid md:grid-cols-2 gap-4 mt-4">
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">Tag Holder</Label>
                            <p className="font-medium" data-testid="cert-holder">
                              {verificationResult.holder || "Tag Holder"}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">Issue Date</Label>
                            <p className="font-medium" data-testid="cert-issue-date">
                              {new Date(verificationResult.issueDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">Tag ID</Label>
                            <p className="font-medium" data-testid="cert-id">
                              {verificationResult.certificateId}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">NSQF Level</Label>
                            <p className="font-medium text-primary" data-testid="cert-nsqf">
                              Level {verificationResult.nsqfLevel}
                            </p>
                          </div>
                        </div>

                        {/* Skills Covered */}
                        <div className="mt-4">
                          <Label className="text-sm font-medium text-muted-foreground">Skills Covered</Label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {verificationResult.skills.map((skill, index) => (
                              <Badge key={index} variant="secondary" data-testid={`cert-skill-${index}`}>
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="text-center">
                    <Label className="text-sm font-medium text-muted-foreground block mb-2">
                      Tag QR Code
                    </Label>
                    <QRCode 
                      value={verificationResult.qrCode || verificationResult.certificateId} 
                      size={128} 
                      className="mx-auto mb-4"
                    />
                    <p className="text-xs text-muted-foreground">Scan to verify authenticity</p>
                  </div>
                </div>

                {/* Verification Details */}
                <div className="mt-8 p-4 bg-chart-3/5 rounded-lg border border-chart-3/20">
                  <div className="flex items-center space-x-3 mb-2">
                    <CheckCircle className="text-chart-3" size={20} />
                    <span className="font-semibold text-chart-3">Tag Verified Successfully</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    This certificate is authentic and has been verified against our secure database. 
                    Verification completed on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-4 mt-6">
                  <Button className="flex-1" data-testid="download-report-button">
                    <Download className="h-4 w-4 mr-2" />
                    Download Verification Report
                  </Button>
                  <Button variant="outline" className="flex-1" data-testid="share-verification-button">
                    <Share className="h-4 w-4 mr-2" />
                    Share Verification
                  </Button>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Verification Statistics */}
      <div className="grid md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary mb-2" data-testid={`stat-value-${index}`}>
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground" data-testid={`stat-label-${index}`}>
                {stat.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
