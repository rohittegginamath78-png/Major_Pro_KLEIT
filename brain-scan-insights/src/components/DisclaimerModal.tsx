import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

const DisclaimerModal = ({
  isOpen,
  onClose,
  onAccept,
}: DisclaimerModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="glass-card rounded-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-primary/10 bg-gradient-to-r from-destructive/10 to-orange-500/10">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-destructive" />
            <h2 className="text-xl font-bold">Medical Disclaimer</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4">
            <p className="text-sm font-semibold text-destructive mb-2">
              ⚠️ Important Notice
            </p>
            <p className="text-sm text-muted-foreground">
              This AI model is an educational tool designed for demonstration
              purposes only. It should NOT be used for actual medical diagnosis.
            </p>
          </div>

          <section>
            <h3 className="font-semibold mb-3">What This Tool Does</h3>
            <p className="text-sm text-muted-foreground mb-3">
              NeuroScan AI uses a deep learning model (EfficientNetB3) to
              analyze brain MRI images and provide automated predictions for
              potential tumor presence. The model has been trained on a dataset
              of medical images and achieves high accuracy in controlled testing
              environments.
            </p>
          </section>

          <section>
            <h3 className="font-semibold mb-3">Limitations & Disclaimers</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="text-destructive font-bold">•</span>
                <span>
                  <strong>Not a Medical Device:</strong> This tool is NOT
                  FDA-approved and is not certified as a medical device. It
                  cannot replace professional medical diagnosis.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-destructive font-bold">•</span>
                <span>
                  <strong>Educational Purpose Only:</strong> This application is
                  intended for academic and demonstration purposes to showcase
                  AI capabilities in medical imaging.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-destructive font-bold">•</span>
                <span>
                  <strong>Model Accuracy:</strong> While the model achieves
                  96.85% accuracy on test data, real-world performance may vary
                  due to differences in image quality, patient demographics, and
                  imaging protocols.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-destructive font-bold">•</span>
                <span>
                  <strong>False Positives/Negatives:</strong> The model may
                  produce incorrect predictions. False negatives (missed tumors)
                  can be particularly dangerous in medical contexts.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-destructive font-bold">•</span>
                <span>
                  <strong>No Patient Data Protection:</strong> While we aim to
                  protect privacy, uploaded images may be temporarily stored for
                  processing and debugging. Do not upload patient data
                  containing identifying information.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-destructive font-bold">•</span>
                <span>
                  <strong>No Liability:</strong> The developers and institution
                  assume no liability for any medical decisions made based on
                  this tool's output.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-3">What You Must Do Instead</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="text-primary font-bold">✓</span>
                <span>
                  <strong>Consult Medical Professionals:</strong> Always consult
                  with qualified radiologists and healthcare providers for
                  actual medical diagnosis and treatment decisions.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-bold">✓</span>
                <span>
                  <strong>Use as Supplementary Tool:</strong> This tool may only
                  be used as a supplementary reference, never as the primary
                  diagnostic method.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-bold">✓</span>
                <span>
                  <strong>Professional Review:</strong> Any results should be
                  independently verified by qualified medical professionals
                  before clinical use.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-bold">✓</span>
                <span>
                  <strong>Patient Safety First:</strong> Patient safety and
                  well-being must always take priority over any automated
                  prediction.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold mb-3">Data Privacy</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Images uploaded to this service are processed locally and stored
              temporarily for analysis. Do not upload images containing
              personally identifiable information (PII) or sensitive patient
              data. We recommend using de-identified medical images for testing
              purposes only.
            </p>
          </section>

          <section className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h3 className="font-semibold mb-2">Legal Agreement</h3>
            <p className="text-xs text-muted-foreground">
              By using this tool, you acknowledge and agree to the terms of this
              disclaimer. You assume full responsibility for any use of this
              application and agree to hold harmless the developers,
              institutions, and maintainers of NeuroScan AI from any claims,
              damages, or losses arising from its use.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex gap-3 p-6 border-t border-primary/10 bg-gradient-to-r from-background to-primary/5">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Decline & Exit
          </Button>
          <Button
            onClick={onAccept}
            className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90"
          >
            I Understand & Accept
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerModal;
