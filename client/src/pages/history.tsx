import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { History as HistoryIcon, Calendar, RefreshCw, Eye } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Detection } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { format } from "date-fns";

export default function History() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  const { data: detections, isLoading, error } = useQuery<Detection[]>({
    queryKey: ["/api/detections", user?.id],
    enabled: !!user?.id,
  });

  const reDetectMutation = useMutation({
    mutationFn: async (detection: Detection) => {
      // Fetch the original image and re-run detection
      const imageResponse = await fetch(detection.imageUrl);
      const imageBlob = await imageResponse.blob();
      const file = new File([imageBlob], "re-detect.jpg", { type: imageBlob.type });

      const formData = new FormData();
      formData.append("image", file);
      formData.append("userId", user!.id);

      const response = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Re-detection failed");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/detections", user?.id] });
      toast({
        title: "Re-detection Complete",
        description: "The scan has been re-analyzed with updated results.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Re-detection Failed",
        description: error.message || "Failed to re-analyze the scan",
        variant: "destructive",
      });
    },
  });

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-6xl">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p>Loading detection history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-6xl">
        <Card className="medical-card">
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              <p>Failed to load detection history</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
            <HistoryIcon className="h-8 w-8 text-blue-600" />
            <span>Detection History</span>
          </h1>
          <p className="text-gray-600 mt-2">Review your previous MRI scan analyses</p>
        </div>
        
        <Button
          onClick={() => setLocation("/detection")}
          className="medical-gradient"
        >
          New Detection
        </Button>
      </div>

      <Card className="medical-card">
        <CardHeader>
          <CardTitle>Scan History</CardTitle>
          <CardDescription>
            {detections?.length ? 
              `${detections.length} scan${detections.length === 1 ? '' : 's'} analyzed` : 
              "No scans analyzed yet"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!detections?.length ? (
            <div className="text-center py-12">
              <HistoryIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Detection History</h3>
              <p className="text-gray-600 mb-4">
                You haven't analyzed any MRI scans yet. Upload your first scan to get started.
              </p>
              <Button
                onClick={() => setLocation("/detection")}
                className="medical-gradient"
              >
                Upload First Scan
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Preview</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detections.map((detection) => (
                    <TableRow key={detection.id} className="hover:bg-gray-50">
                      <TableCell>
                        <img
                          src={detection.imageUrl}
                          alt="MRI Scan"
                          className="h-12 w-12 rounded-lg object-cover border border-gray-200"
                        />
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={detection.tumorDetected ? "destructive" : "default"}
                          className={detection.tumorDetected ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}
                        >
                          {detection.tumorDetected ? "Tumor Detected" : "No Tumor"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {detection.tumorDetected ? (
                          <div className="space-y-1">
                            <p className="font-medium text-sm">{detection.tumorType}</p>
                            <p className="text-sm text-gray-600">{detection.location}</p>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-600">Normal scan</p>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {detection.createdAt ? 
                              format(new Date(detection.createdAt), "MMM d, yyyy") : 
                              "Unknown"
                            }
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          {detection.createdAt ? 
                            format(new Date(detection.createdAt), "h:mm a") : 
                            ""
                          }
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => reDetectMutation.mutate(detection)}
                            disabled={reDetectMutation.isPending}
                            className="text-xs"
                          >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Re-detect
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
