from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.applications.efficientnet import preprocess_input
from PIL import Image
import numpy as np
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# Load models
mri_checker = load_model("models/mri_checker.h5")      # trained at 128x128
tumor_model = load_model("models/model.h5")            # EfficientNet (224x224)

# Tumor class labels
class_labels = ['glioma', 'meningioma', 'notumor', 'pituitary']

UPLOAD_FOLDER = "uploads"
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif', 'bmp'}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = MAX_FILE_SIZE


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def validate_image_file(path):
    """Validate if image file is corrupted or too small"""
    try:
        img = Image.open(path)
        img.verify()
        # Reopen after verify as it closes the file
        img = Image.open(path)
        
        if img.size[0] < 32 or img.size[1] < 32:
            return False, "Image dimensions too small (minimum 32x32 required)"
        
        return True, None
    except Exception as e:
        return False, f"Corrupted or invalid image file: {str(e)}"


# ---------------- MRI CHECKER ----------------
def preprocess_mri_checker(path):
    img = Image.open(path).convert("RGB")
    img = img.resize((128, 128))
    arr = np.array(img).astype("float32") / 255.0
    return np.expand_dims(arr, axis=0)


def is_mri_image(path, threshold=0.5):
    try:
        img = preprocess_mri_checker(path)
        pred = float(mri_checker.predict(img)[0][0])
        return pred < threshold   # True = MRI
    except Exception as e:
        raise Exception(f"MRI validation failed: {str(e)}")


# ---------------- TUMOR MODEL (EfficientNet) ----------------
def preprocess_tumor_model(path):
    img = Image.open(path).convert("RGB")
    img = img.resize((224, 224))
    arr = np.array(img).astype("float32")
    arr = preprocess_input(arr)
    return np.expand_dims(arr, axis=0)


def predict_tumor(path):
    try:
        img = preprocess_tumor_model(path)
        preds = tumor_model.predict(img)[0]

        idx = int(np.argmax(preds))
        confidence = float(preds[idx])
        label = class_labels[idx]

        if label == "notumor":
            return "No Tumor", confidence

        return f"Tumor: {label}", confidence
    except Exception as e:
        raise Exception(f"Tumor prediction failed: {str(e)}")


# ---------------- API ----------------
@app.route("/predict", methods=["POST"])
def predict():
    try:
        file = request.files.get("file")
        if not file:
            return jsonify({"error": "No file uploaded"}), 400

        if file.filename == '':
            return jsonify({"error": "Empty filename"}), 400

        # Validate file extension
        if not allowed_file(file.filename):
            return jsonify({
                "error": "Invalid file type. Allowed: JPG, JPEG, PNG, GIF, BMP"
            }), 400

        # Secure filename and save
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        file.save(file_path)

        # Validate image integrity
        is_valid, error_msg = validate_image_file(file_path)
        if not is_valid:
            os.remove(file_path)  # Clean up corrupted file
            return jsonify({"error": error_msg}), 400

        # Step 1: MRI validation
        if not is_mri_image(file_path):
            return jsonify({
                "result": "Invalid Image — Not an MRI scan. Please upload a brain MRI image.",
                "is_mri": False,
                "confidence": None,
                "file_url": f"/uploads/{filename}"
            }), 200

        # Step 2: Tumor prediction
        result, confidence = predict_tumor(file_path)

        return jsonify({
            "result": result,
            "confidence": round(confidence, 4),
            "is_mri": True,
            "file_url": f"/uploads/{filename}"
        }), 200

    except Exception as e:
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "backend running"})


@app.route("/uploads/<filename>")
def uploaded(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
