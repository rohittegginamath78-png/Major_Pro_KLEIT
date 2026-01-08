import { useState, useRef, useEffect } from "react";
import {
  Upload,
  Brain,
  AlertCircle,
  CheckCircle,
  Loader2,
  ImageIcon,
  X,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import DisclaimerModal from "@/components/DisclaimerModal";

const API_BASE_URL = "http://127.0.0.1:5000";

interface AnalysisResult {
  result: string;
  confidence: number | null;
  is_mri: boolean;
  file_url: string;
  error?: string;
}

const Analyzer = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Show disclaimer on first visit to Analyzer page
  useEffect(() => {
    const hasSeenDisclaimer = localStorage.getItem("disclaimerAccepted");
    if (!hasSeenDisclaimer) {
      setShowDisclaimer(true);
    } else {
      setDisclaimerAccepted(true);
    }
  }, []);

  const handleDisclaimerAccept = () => {
    setDisclaimerAccepted(true);
    setShowDisclaimer(false);
    localStorage.setItem("disclaimerAccepted", "true");
    toast({
      title: "Disclaimer Accepted",
      description: "You can now proceed with image analysis.",
    });
  };

  const handleDisclaimerClose = () => {
    setShowDisclaimer(false);
    // User can still use the tool but should be reminded
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSize = 50 * 1024 * 1024; // 50MB

      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file (JPG, PNG, GIF, BMP).",
          variant: "destructive",
        });
        return;
      }

      if (file.size > maxSize) {
        toast({
          title: "File too large",
          description:
            "Maximum file size is 50MB. Please upload a smaller image.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const maxSize = 50 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: "File too large",
          description: "Maximum file size is 50MB.",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const analyzeImage = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      const data: AnalysisResult = await response.json();

      // Handle error response from backend
      if (data.error) {
        setResult(data);
        toast({
          title: "Analysis Error",
          description: data.error,
          variant: "destructive",
        });
        setIsAnalyzing(false);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setResult(data);

      if (!data.is_mri) {
        toast({
          title: "Invalid Image",
          description:
            data.result ||
            "The uploaded image does not appear to be a brain MRI scan.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Analysis Complete",
          description: "Your MRI scan has been analyzed successfully.",
        });
      }
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Unknown error occurred";
      setResult({
        result: "Analysis failed",
        confidence: null,
        is_mri: false,
        file_url: "",
        error: errorMsg,
      });
      toast({
        title: "Analysis Failed",
        description: errorMsg.includes("fetch")
          ? "Failed to connect to the analysis server. Please ensure the Flask backend is running on port 5000."
          : errorMsg,
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getTumorTip = (result: string): string => {
    if (result.toLowerCase().includes("glioma")) {
      return "Gliomas originate in glial cells. Regular MRI monitoring helps track growth. Consult a neurologist for treatment options.";
    }
    if (result.toLowerCase().includes("meningioma")) {
      return "Meningiomas form in brain membranes and can be slow-growing. Many are benign, but monitoring is essential.";
    }
    if (result.toLowerCase().includes("pituitary")) {
      return "Pituitary tumors may affect hormone balance. An endocrinologist can help manage hormonal effects alongside neurological care.";
    }
    if (result.toLowerCase().includes("no tumor")) {
      return "No tumor detected in this scan. If symptoms persist, consider follow-up imaging or consult a healthcare provider.";
    }
    return "";
  };

  const getResultColor = (result: string) => {
    if (!result) return "";
    if (result.toLowerCase().includes("no tumor")) return "text-emerald-600";
    if (result.toLowerCase().includes("invalid")) return "text-amber-600";
    return "text-destructive";
  };

  const getResultIcon = (result: string) => {
    if (result.toLowerCase().includes("no tumor")) {
      return <CheckCircle className="w-8 h-8 text-emerald-600" />;
    }
    if (result.toLowerCase().includes("invalid")) {
      return <AlertCircle className="w-8 h-8 text-amber-600" />;
    }
    return <AlertCircle className="w-8 h-8 text-destructive" />;
  };

  return (
    <>
      <DisclaimerModal
        isOpen={showDisclaimer}
        onClose={handleDisclaimerClose}
        onAccept={handleDisclaimerAccept}
      />

      <div className="min-h-screen pt-24 pb-16">
        {/* Background Effects */}
        <div className="fixed inset-0 -z-10">
          <div className="absolute top-40 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-40 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Disclaimer Banner */}
          {!disclaimerAccepted && (
            <div className="mb-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 animate-fade-in">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-600">
                  Medical Disclaimer Required
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Please review our medical disclaimer by clicking "I Understand
                  & Accept" in the popup to proceed with safe usage.
                </p>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Brain MRI <span className="gradient-text">Analyzer</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Upload your brain MRI scan and our AI will analyze it for
              potential tumors. Results are provided with confidence scores.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload Section */}
            <div className="animate-fade-in animation-delay-100">
              <div
                className={`glass-card rounded-2xl p-8 transition-all duration-300 ${
                  !selectedFile
                    ? "border-2 border-dashed border-primary/30 hover:border-primary/50"
                    : ""
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                {!selectedFile ? (
                  <div
                    className="flex flex-col items-center justify-center py-12 cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center mb-6 shadow-glow">
                      <Upload className="w-10 h-10 text-primary-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">
                      Upload MRI Scan
                    </h3>
                    <p className="text-muted-foreground text-sm text-center mb-4">
                      Drag and drop your image here, or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Supports: JPG, PNG, JPEG
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-primary" />
                        Preview
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearSelection}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Clear
                      </Button>
                    </div>
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                      <img
                        src={previewUrl!}
                        alt="MRI Preview"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {selectedFile.name}
                    </p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Analyze Button */}
              {selectedFile && (
                <Button
                  onClick={analyzeImage}
                  disabled={isAnalyzing}
                  className="w-full mt-6 btn-gradient shadow-glow hover:shadow-glow-lg transition-all duration-300 py-6 text-lg animate-fade-in"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5 mr-2" />
                      Analyze MRI
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Results Section */}
            <div className="animate-fade-in animation-delay-200">
              <div className="glass-card rounded-2xl p-8 h-full">
                <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  Analysis Results
                </h3>

                {!result && !isAnalyzing && (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Brain className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">
                      Upload and analyze an MRI scan to see results here
                    </p>
                  </div>
                )}

                {isAnalyzing && (
                  <div className="flex flex-col items-center justify-center py-16">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full bg-gradient-primary animate-pulse-glow flex items-center justify-center">
                        <Brain className="w-10 h-10 text-primary-foreground animate-pulse" />
                      </div>
                      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin-slow" />
                    </div>
                    <p className="mt-6 text-muted-foreground animate-pulse">
                      Analyzing your MRI scan...
                    </p>
                  </div>
                )}

                {result && !isAnalyzing && (
                  <div className="space-y-6 animate-pop-in">
                    {/* Invalid MRI Warning */}
                    {!result.is_mri && (
                      <div className="p-6 rounded-xl bg-red-50 dark:bg-red-950/20 border-2 border-red-500 dark:border-red-500">
                        <div className="flex items-start gap-4">
                          <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-lg font-bold text-red-600 dark:text-red-400 mb-2">
                              Invalid Image
                            </p>
                            <p className="text-sm text-red-700 dark:text-red-300">
                              Please upload a valid MRI scan.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Result Card - Only show if valid MRI */}
                    {result.is_mri && (
                      <>
                        <div className="p-6 rounded-xl bg-muted/50">
                          <div className="flex items-start gap-4">
                            {getResultIcon(result.result)}
                            <div className="flex-1">
                              <p className="text-sm text-muted-foreground mb-1">
                                Detection Result
                              </p>
                              <p
                                className={`text-xl font-bold ${getResultColor(
                                  result.result
                                )}`}
                              >
                                {result.result}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Confidence Score */}
                        {result.confidence !== null && (
                          <div className="p-6 rounded-xl bg-muted/50">
                            <p className="text-sm text-muted-foreground mb-3">
                              Confidence Score
                            </p>
                            <div className="flex items-center gap-4">
                              <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-primary rounded-full transition-all duration-1000"
                                  style={{
                                    width: `${result.confidence * 100}%`,
                                  }}
                                />
                              </div>
                              <span className="font-bold text-lg">
                                {(result.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Tumor Tip */}
                        {getTumorTip(result.result) && (
                          <div className="p-6 rounded-xl bg-primary/5 border border-primary/20">
                            <div className="flex items-start gap-3">
                              <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="font-medium text-sm text-primary mb-1">
                                  Medical Information
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {getTumorTip(result.result)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* Disclaimer */}
                    <p className="text-xs text-muted-foreground text-center pt-4 border-t border-border">
                      This analysis is for informational purposes only and
                      should not replace professional medical advice.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Analyzer;
