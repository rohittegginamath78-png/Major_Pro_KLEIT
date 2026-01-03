import { Link } from "react-router-dom";
import { Brain, Github, Mail, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card/50 backdrop-blur-sm border-t border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-gradient-primary">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold gradient-text">NeuroScan AI</span>
            </Link>
            <p className="text-muted-foreground text-sm max-w-md">
              Advanced brain MRI tumor detection powered by deep learning. Helping healthcare professionals 
              with early detection and diagnosis assistance.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { name: "Home", path: "/" },
                { name: "Analyzer", path: "/analyzer" },
                { name: "About", path: "/about" },
                { name: "Contact", path: "/contact" },
              ].map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-muted-foreground hover:text-primary text-sm transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Connect</h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="mailto:2ke22cs117@kleit.ac.in"
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm transition-colors duration-200"
                >
                  <Mail className="w-4 h-4" />
                  2ke22cs117@kleit.ac.in
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm transition-colors duration-200"
                >
                  <Github className="w-4 h-4" />
                  GitHub Repository
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border/50">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} NeuroScan AI. All rights reserved.
            </p>
            <p className="text-muted-foreground text-sm flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-destructive fill-destructive" /> for healthcare
            </p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-muted/50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-muted-foreground text-center">
            <strong>Medical Disclaimer:</strong> This tool is for educational and research purposes only. 
            It is not intended to replace professional medical diagnosis. Always consult qualified healthcare providers.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
