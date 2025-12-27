from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from tensorflow.keras.models import load_model
from PIL import Image
import numpy as np
import os

app = Flask(__name__)
CORS(app)   # Allow React frontend to communicate with Flask

# Load models
mri_checker = load_model("models/mri_checker.h5")
tumor_model = load_model("models/model.h5")

# Tumor class labels
class_labels = ['glioma', 'meningioma', 'notumor', 'pituitary']

# Upload folder
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

IMAGE_SIZE = 128


def preprocess_image(path):
    img = Image.open(path).convert("RGB")
    img = img.resize((IMAGE_SIZE, IMAGE_SIZE))
    arr = np.array(img).astype("float32") / 255.0
    return np.expand_dims(arr, axis=0)


def is_mri_image(path, threshold=0.5):
    img = preprocess_image(path)
    pred = float(mri_checker.predict(img)[0][0])
    return pred < threshold   # True = MRI, False = Non-MRI


def predict_tumor(path):
    img = preprocess_image(path)
    preds = tumor_model.predict(img)
    idx = np.argmax(preds)
    confidence = float(np.max(preds))
    label = class_labels[idx]
    
    if label == 'notumor':
        return "No Tumor", confidence
    
    return f"Tumor: {label}", confidence



@app.route("/predict", methods=["POST"])
def predict():
    file = request.files.get("file")

    if not file:
        return jsonify({"error": "No file uploaded"}), 400

    # Save file
    file_path = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
    file.save(file_path)

    # Step 1: Check MRI validity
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


@app.route("/uploads/<filename>")
def uploaded(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)



if __name__ == "__main__":
    app.run(debug=True, port=5000)
