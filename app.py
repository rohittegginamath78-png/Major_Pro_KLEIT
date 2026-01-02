from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.applications.efficientnet import preprocess_input
from PIL import Image
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# Load models
mri_checker = load_model("models/mri_checker.h5")      # trained at 128x128
tumor_model = load_model("models/model.h5")            # EfficientNet (224x224)

# Tumor class labels
class_labels = ['glioma', 'meningioma', 'notumor', 'pituitary']

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER


# ---------------- MRI CHECKER ----------------
def preprocess_mri_checker(path):
    img = Image.open(path).convert("RGB")
    img = img.resize((128, 128))
    arr = np.array(img).astype("float32") / 255.0
    return np.expand_dims(arr, axis=0)


def is_mri_image(path, threshold=0.5):
    img = preprocess_mri_checker(path)
    pred = float(mri_checker.predict(img)[0][0])
    return pred < threshold   # True = MRI


# ---------------- TUMOR MODEL (EfficientNet) ----------------
def preprocess_tumor_model(path):
    img = Image.open(path).convert("RGB")
    img = img.resize((224, 224))
    arr = np.array(img).astype("float32")
    arr = preprocess_input(arr)
    return np.expand_dims(arr, axis=0)


def predict_tumor(path):
    img = preprocess_tumor_model(path)
    preds = tumor_model.predict(img)[0]

    idx = int(np.argmax(preds))
    confidence = float(preds[idx])
    label = class_labels[idx]

    if label == "notumor":
        return "No Tumor", confidence

    return f"Tumor: {label}", confidence


# ---------------- API ----------------
@app.route("/predict", methods=["POST"])
def predict():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file uploaded"}), 400

    file_path = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
    file.save(file_path)

    # Step 1: MRI validation
    if not is_mri_image(file_path):
        return jsonify({
            "result": "Invalid Image — Not an MRI scan",
            "is_mri": False,
            "confidence": None,
            "file_url": f"/uploads/{file.filename}"
        }), 200

    # Step 2: Tumor prediction
    result, confidence = predict_tumor(file_path)

    return jsonify({
        "result": result,
        "confidence": round(confidence, 4),
        "is_mri": True,
        "file_url": f"/uploads/{file.filename}"
    }), 200

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "backend running"})


@app.route("/uploads/<filename>")
def uploaded(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
