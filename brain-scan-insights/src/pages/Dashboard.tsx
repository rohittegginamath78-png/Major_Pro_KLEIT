import { useState, useEffect } from "react";
import { Brain, Calendar, FileImage, TrendingUp, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

interface Scan {
  id: string;
  filename: string;
  result: string;
  confidence: number | null;
  is_mri: boolean;
  file_url: string;
  created_at: string;
}

const Dashboard = () => {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { token, user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchScans();
  }, [page, token]);

  const fetchScans = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/scans?page=${page}&limit=10`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch scans");
      }

      const data = await response.json();
      setScans(data.scans);
      setTotalPages(data.pagination.pages);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load scan history.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getResultColor = (result: string) => {
    if (result.toLowerCase().includes("no tumor")) return "text-emerald-600";
    if (result.toLowerCase().includes("invalid")) return "text-amber-600";
    return "text-destructive";
  };

  const getResultIcon = (result: string) => {
    if (result.toLowerCase().includes("no tumor")) {
      return <TrendingUp className="w-5 h-5 text-emerald-600" />;
    }
    if (result.toLowerCase().includes("invalid")) {
      return <AlertCircle className="w-5 h-5 text-amber-600" />;
    }
    return <Brain className="w-5 h-5 text-destructive" />;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const stats = {
    total: scans.length,
    withTumor: scans.filter((s) => s.is_mri && !s.result.toLowerCase().includes("no tumor")).length,
    noTumor: scans.filter((s) => s.result.toLowerCase().includes("no tumor")).length,
    invalid: scans.filter((s) => !s.is_mri).length,
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Background Effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-40 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Scan <span className="gradient-text">History</span>
          </h1>
          <p className="text-muted-foreground">
            View and manage your MRI scan analysis history
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
              <FileImage className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tumors Detected</CardTitle>
              <Brain className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.withTumor}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">No Tumor</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">{stats.noTumor}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Invalid Scans</CardTitle>
              <AlertCircle className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{stats.invalid}</div>
            </CardContent>
          </Card>
        </div>

        {/* Scans List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Scans</CardTitle>
                <CardDescription>Your MRI analysis history</CardDescription>
              </div>
              <Link to="/analyzer">
                <Button className="btn-gradient">New Analysis</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : scans.length === 0 ? (
              <div className="text-center py-12">
                <Brain className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No scans yet</h3>
                <p className="text-muted-foreground mb-4">Start analyzing MRI scans to see your history here</p>
                <Link to="/analyzer">
                  <Button className="btn-gradient">Analyze First Scan</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {scans.map((scan) => (
                  <div
                    key={scan.id}
                    className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-shrink-0 mt-1">{getResultIcon(scan.result)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold truncate">{scan.filename}</h4>
                          <p className={`text-sm font-medium mt-1 ${getResultColor(scan.result)}`}>
                            {scan.result}
                          </p>
                          {scan.confidence !== null && scan.is_mri && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Confidence: {(scan.confidence * 100).toFixed(1)}%
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(scan.created_at)}</span>
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <img
                            src={`${API_BASE_URL}${scan.file_url}`}
                            alt="Scan preview"
                            className="w-20 h-20 object-cover rounded-lg border"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-6">
                    <Button
                      variant="outline"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

