import { Link } from "react-router-dom";
import { Brain, Scan, Shield, Zap, ArrowRight, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

const Home = () => {
  const features = [
    {
      icon: Brain,
      title: "AI-Powered Detection",
      description: "Advanced deep learning model trained on thousands of MRI scans for accurate tumor detection.",
    },
    {
      icon: Zap,
      title: "Instant Results",
      description: "Get analysis results in seconds with confidence scores for informed decision-making.",
    },
    {
      icon: Shield,
      title: "Privacy First",
      description: "Your medical images are processed securely and never stored permanently on our servers.",
    },
  ];

  const tumorTypes = [
    { name: "Glioma", color: "from-red-500 to-orange-500" },
    { name: "Meningioma", color: "from-purple-500 to-pink-500" },
    { name: "Pituitary", color: "from-blue-500 to-cyan-500" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float animation-delay-200" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in">
              <Activity className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">AI-Powered Medical Imaging</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-fade-in animation-delay-100">
              Brain MRI{" "}
              <span className="gradient-text">Tumor Detection</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in animation-delay-200">
              Advanced deep learning technology to assist in detecting brain tumors from MRI scans. 
              Fast, accurate, and designed to support medical professionals.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in animation-delay-300">
              <Link to="/analyzer">
                <Button size="lg" className="btn-gradient shadow-glow hover:shadow-glow-lg transition-all duration-300 text-lg px-8 py-6">
                  Analyze MRI Scan
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/about">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  Learn More
                </Button>
              </Link>
            </div>

            {/* Tumor Types Preview */}
            <div className="mt-16 flex flex-wrap items-center justify-center gap-4 animate-fade-in animation-delay-400">
              <span className="text-sm text-muted-foreground">Detects:</span>
              {tumorTypes.map((tumor) => (
                <div
                  key={tumor.name}
                  className={`px-4 py-2 rounded-full bg-gradient-to-r ${tumor.color} text-white text-sm font-medium shadow-lg`}
                >
                  {tumor.name}
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual */}
          <div className="mt-20 relative animate-fade-in-up animation-delay-300">
            <div className="glass-card rounded-2xl p-8 max-w-4xl mx-auto">
              <div className="flex items-center justify-center gap-8 flex-wrap">
                <div className="text-center">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-primary flex items-center justify-center mb-4 mx-auto shadow-glow animate-float">
                    <Scan className="w-12 h-12 text-primary-foreground" />
                  </div>
                  <p className="font-semibold">Upload MRI</p>
                  <p className="text-sm text-muted-foreground">JPEG, PNG supported</p>
                </div>
                <ArrowRight className="w-8 h-8 text-muted-foreground hidden sm:block" />
                <div className="text-center">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-accent flex items-center justify-center mb-4 mx-auto shadow-glow animate-float animation-delay-100">
                    <Brain className="w-12 h-12 text-primary-foreground" />
                  </div>
                  <p className="font-semibold">AI Analysis</p>
                  <p className="text-sm text-muted-foreground">Deep learning model</p>
                </div>
                <ArrowRight className="w-8 h-8 text-muted-foreground hidden sm:block" />
                <div className="text-center">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center mb-4 mx-auto shadow-lg animate-float animation-delay-200">
                    <Shield className="w-12 h-12 text-white" />
                  </div>
                  <p className="font-semibold">Get Results</p>
                  <p className="text-sm text-muted-foreground">With confidence score</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose <span className="gradient-text">NeuroScan AI</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our cutting-edge technology combines medical imaging expertise with advanced machine learning.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="glass-card rounded-2xl p-8 hover:shadow-glass-lg transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center mb-6 shadow-glow">
                  <feature.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="glass-card rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-primary opacity-5" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Analyze Your MRI Scan?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Upload your brain MRI scan and get instant AI-powered analysis with detailed results and recommendations.
              </p>
              <Link to="/analyzer">
                <Button size="lg" className="btn-gradient shadow-glow hover:shadow-glow-lg transition-all duration-300 text-lg px-8">
                  Start Free Analysis
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
