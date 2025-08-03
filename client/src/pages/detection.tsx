import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileImage, AlertTriangle, CheckCircle, RotateCcw } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AIResponse } from "@shared/schema";
import { useEffect } from "react";

export default function Detection() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<AIResponse | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  const detectionMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("userId", user!.id);

      const response = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Detection failed");
      }

      return response.json();
    },
    onSuccess: (data: AIResponse) => {
      setResult(data);
      // Invalidate detection history to refresh the data
      queryClient.invalidateQueries({ queryKey: ["/api/detections", user?.id] });
      
      toast({
        title: "Analysis Complete",
        description: data.tumorDetected 
          ? "Tumor detected. Please consult with a medical professional."
          : "No tumor detected in the scan.",
        variant: data.tumorDetected ? "destructive" : "default",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Detection Failed",
        description: error.message || "Failed to analyze the MRI scan",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a JPEG, JPG, or PNG image file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      
      // Clear previous result
      setResult(null);
    }
  };

  const handleUpload = () => {
    if (selectedFile && user) {
      detectionMutation.mutate(selectedFile);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      const fakeEvent = {
        target: { files: [file] }
      } as any;
      handleFileSelect(fakeEvent);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Brain Tumor Detection</h1>
        <p className="text-gray-600">Upload an MRI scan for AI-powered tumor analysis</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Upload Section */}
        <Card className="medical-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="h-5 w-5 text-blue-600" />
              <span>Upload MRI Scan</span>
            </CardTitle>
            <CardDescription>
              Select a high-quality MRI scan image (JPEG, JPG, or PNG format)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className={`scan-preview p-8 text-center transition-colors ${
                selectedFile ? "border-blue-400 bg-blue-100" : "hover:border-blue-300"
              }`}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              {previewUrl ? (
                <div className="space-y-4">
                  <img
                    src={previewUrl}
                    alt="MRI Scan Preview"
                    className="max-w-full max-h-64 mx-auto rounded-lg shadow-sm"
                  />
                  <p className="text-sm text-gray-600">{selectedFile?.name}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <FileImage className="h-16 w-16 text-blue-400 mx-auto" />
                  <div>
                    <p className="text-lg font-medium text-gray-700">
                      Drop your MRI scan here
                    </p>
                    <p className="text-sm text-gray-500">
                      or click to browse files
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <Label htmlFor="file-upload">Select File</Label>
              <Input
                ref={fileInputRef}
                id="file-upload"
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                onChange={handleFileSelect}
                className="cursor-pointer"
              />
              
              <div className="flex space-x-2">
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || detectionMutation.isPending}
                  className="flex-1 medical-gradient"
                >
                  {detectionMutation.isPending ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    "Detect Tumor"
                  )}
                </Button>
                
                <Button
                  onClick={handleReset}
                  variant="outline"
                  disabled={detectionMutation.isPending}
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Reset
                </Button>
              </div>
            </div>

            {detectionMutation.isPending && (
              <div className="space-y-2">
                <Label>Analysis Progress</Label>
                <Progress value={65} className="w-full" />
                <p className="text-sm text-gray-600">Processing MRI scan with AI model...</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card className="medical-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {result?.tumorDetected ? (
                <AlertTriangle className="h-5 w-5 text-red-600" />
              ) : result ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <FileImage className="h-5 w-5 text-gray-400" />
              )}
              <span>Analysis Results</span>
            </CardTitle>
            <CardDescription>
              {result ? "AI analysis completed" : "Results will appear here after analysis"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-4">
                <Alert className={result.tumorDetected ? "detection-positive" : "detection-negative"}>
                  <AlertDescription className="font-medium">
                    {result.tumorDetected ? "⚠️ Tumor Detected" : "✅ No Tumor Detected"}
                  </AlertDescription>
                </Alert>

                {result.tumorDetected && (
                  <div className="space-y-3 p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-red-800">Tumor Type</Label>
                        <p className="text-red-700">{result.tumorType || "Unknown"}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-red-800">Location</Label>
                        <p className="text-red-700">{result.location || "Unknown"}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <Label className="text-sm font-medium text-gray-800">Summary</Label>
                  <p className="text-gray-700 mt-1">{result.summary}</p>
                </div>

                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Important:</strong> This is a preliminary AI analysis. Always consult with 
                    a qualified medical professional for proper diagnosis and treatment planning.
                  </AlertDescription>
                </Alert>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileImage className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p>Upload an MRI scan to see analysis results</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
