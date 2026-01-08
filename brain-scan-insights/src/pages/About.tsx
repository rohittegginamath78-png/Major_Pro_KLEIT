import { Brain, Target, Shield, AlertTriangle, CheckCircle, Stethoscope } from "lucide-react";

const About = () => {
  const tumorTypes = [
    {
      name: "Glioma",
      description:
        "Gliomas are tumors that arise from glial cells, which support nerve cells in the brain. They can be low-grade (slow-growing) or high-grade (aggressive). Common symptoms include headaches, seizures, and cognitive changes.",
      severity: "high",
      color: "from-red-500 to-orange-500",
    },
    {
      name: "Meningioma",
      description:
        "Meningiomas develop in the meninges, the protective membranes surrounding the brain and spinal cord. Most are benign and slow-growing. Treatment options depend on size, location, and growth rate.",
      severity: "medium",
      color: "from-purple-500 to-pink-500",
    },
    {
      name: "Pituitary Tumor",
      description:
        "Pituitary tumors form in the pituitary gland at the base of the brain. They can affect hormone production, leading to various symptoms. Many are benign and treatable with medication or surgery.",
      severity: "medium",
      color: "from-blue-500 to-cyan-500",
    },
  ];

  const modelFeatures = [
    {
      icon: Brain,
      title: "Deep Learning Architecture",
      description: "Our model uses convolutional neural networks (CNNs) trained on thousands of annotated MRI scans.",
    },
    {
      icon: Target,
      title: "Multi-Class Classification",
      description: "Capable of identifying three types of brain tumors plus healthy brain scans with high accuracy.",
    },
    {
      icon: Shield,
      title: "MRI Validation",
      description: "Built-in verification ensures only valid brain MRI scans are processed for tumor detection.",
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Background Effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-40 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Stethoscope className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Medical AI Technology</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-6">
            About <span className="gradient-text">NeuroScan AI</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Understanding our AI-powered brain tumor detection system and the medical conditions it helps identify.
          </p>
        </div>

        {/* Mission Section */}
        <section className="mb-20 animate-fade-in animation-delay-100">
          <div className="glass-card rounded-3xl p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-4">Our Mission</h2>
                <p className="text-muted-foreground mb-4">
                  NeuroScan AI is designed to assist healthcare professionals in the early detection of brain tumors. 
                  By leveraging advanced deep learning algorithms, we aim to provide quick, reliable preliminary 
                  assessments that can support clinical decision-making.
                </p>
                <p className="text-muted-foreground">
                  Our tool analyzes brain MRI scans in seconds, providing confidence scores and educational 
                  information about potential findings. This can help prioritize cases and streamline the 
                  diagnostic workflow.
                </p>
              </div>
              <div className="flex justify-center">
                <div className="relative">
                  <div className="w-48 h-48 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-glow-lg animate-float">
                    <Brain className="w-24 h-24 text-primary-foreground" />
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-2xl bg-gradient-accent flex items-center justify-center shadow-lg animate-float animation-delay-200">
                    <Shield className="w-12 h-12 text-primary-foreground" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-20">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
            How Our <span className="gradient-text">Model Works</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {modelFeatures.map((feature, index) => (
              <div
                key={feature.title}
                className="glass-card rounded-2xl p-8 animate-fade-in-up"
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
        </section>

        {/* Tumor Types */}
        <section className="mb-20">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
            Brain Tumor <span className="gradient-text">Types Detected</span>
          </h2>
          <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-12">
            Our model can identify the following types of brain tumors commonly found in MRI scans.
          </p>

          <div className="space-y-6">
            {tumorTypes.map((tumor, index) => (
              <div
                key={tumor.name}
                className="glass-card rounded-2xl p-6 md:p-8 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex flex-col md:flex-row md:items-start gap-6">
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${tumor.color} flex items-center justify-center flex-shrink-0 shadow-lg`}
                  >
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold">{tumor.name}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          tumor.severity === "high"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {tumor.severity === "high" ? "Higher Risk" : "Variable Risk"}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{tumor.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Important Notice */}
        <section className="animate-fade-in">
          <div className="glass-card rounded-3xl p-8 md:p-12 border-amber-500/30 bg-amber-500/5">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-8 h-8 text-amber-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-4 text-amber-600">Important Medical Disclaimer</h3>
                <div className="space-y-3 text-muted-foreground">
                  <p className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    This tool is designed for educational and research purposes only.
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    Results should not be used as a substitute for professional medical diagnosis.
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    Always consult qualified healthcare professionals for medical advice.
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    The model's accuracy depends on image quality and proper MRI scan formatting.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
