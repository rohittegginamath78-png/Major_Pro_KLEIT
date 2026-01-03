from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from tensorflow.keras.models import load_model
from tensorflow.keras.applications.efficientnet import preprocess_input
from PIL import Image
import numpy as np
import os
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta
import bcrypt
from werkzeug.utils import secure_filename
import json

app = Flask(__name__)
CORS(app, supports_credentials=True)

# JWT Configuration
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=24)
jwt = JWTManager(app)

# MongoDB Configuration
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb+srv://rohittegginamath78:MNLyKFzMf87DpS2x@cluster0.ihjqj.mongodb.net/")
client = MongoClient(MONGODB_URI)
db = client["neuroscan_ai"]
users_collection = db["users"]
scans_collection = db["scans"]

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


# ---------------- AUTHENTICATION ----------------
@app.route("/api/auth/register", methods=["POST"])
def register():
    try:
        data = request.get_json()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "").strip()
        name = data.get("name", "").strip()

        if not email or not password or not name:
            return jsonify({"error": "Name, email, and password are required"}), 400

        if len(password) < 6:
            return jsonify({"error": "Password must be at least 6 characters"}), 400

        # Check if user already exists
        if users_collection.find_one({"email": email}):
            return jsonify({"error": "Email already registered"}), 400

        # Hash password
        hashed_password = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())

        # Create user
        user = {
            "name": name,
            "email": email,
            "password": hashed_password.decode("utf-8"),
            "created_at": datetime.utcnow(),
            "role": "user"
        }
        result = users_collection.insert_one(user)
        user_id = str(result.inserted_id)

        # Create access token
        access_token = create_access_token(identity=user_id)

        return jsonify({
            "message": "User registered successfully",
            "access_token": access_token,
            "user": {
                "id": user_id,
                "name": name,
                "email": email
            }
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/auth/login", methods=["POST"])
def login():
    try:
        data = request.get_json()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "").strip()

        if not email or not password:
            return jsonify({"error": "Email and password are required"}), 400

        # Find user
        user = users_collection.find_one({"email": email})
        if not user:
            return jsonify({"error": "Invalid email or password"}), 401

        # Verify password
        if not bcrypt.checkpw(password.encode("utf-8"), user["password"].encode("utf-8")):
            return jsonify({"error": "Invalid email or password"}), 401

        # Create access token
        access_token = create_access_token(identity=str(user["_id"]))

        return jsonify({
            "message": "Login successful",
            "access_token": access_token,
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/auth/me", methods=["GET"])
@jwt_required()
def get_current_user():
    try:
        user_id = get_jwt_identity()
        user = users_collection.find_one({"_id": ObjectId(user_id)})
        
        if not user:
            return jsonify({"error": "User not found"}), 404

        return jsonify({
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"],
                "created_at": user["created_at"].isoformat()
            }
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------- API ----------------
@app.route("/api/predict", methods=["POST"])
@jwt_required()
def predict():
    try:
        user_id = get_jwt_identity()
        file = request.files.get("file")
        
        if not file:
            return jsonify({"error": "No file uploaded"}), 400

        # Secure filename
        filename = secure_filename(file.filename)
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S_")
        unique_filename = timestamp + filename
        file_path = os.path.join(app.config["UPLOAD_FOLDER"], unique_filename)
        file.save(file_path)

        # Step 1: MRI validation
        is_mri = is_mri_image(file_path)
        result = "Invalid Image — Not an MRI scan"
        confidence = None

        if is_mri:
            # Step 2: Tumor prediction
            result, confidence = predict_tumor(file_path)
            confidence = round(confidence, 4)

        # Store scan result in database
        scan_record = {
            "user_id": ObjectId(user_id),
            "filename": unique_filename,
            "original_filename": filename,
            "result": result,
            "confidence": confidence,
            "is_mri": is_mri,
            "file_url": f"/uploads/{unique_filename}",
            "created_at": datetime.utcnow()
        }
        scan_id = scans_collection.insert_one(scan_record).inserted_id

        return jsonify({
            "result": result,
            "confidence": confidence,
            "is_mri": is_mri,
            "file_url": f"/uploads/{unique_filename}",
            "scan_id": str(scan_id)
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/scans", methods=["GET"])
@jwt_required()
def get_user_scans():
    try:
        user_id = get_jwt_identity()
        
        # Get pagination parameters
        page = int(request.args.get("page", 1))
        limit = int(request.args.get("limit", 10))
        skip = (page - 1) * limit

        # Fetch scans
        scans = list(scans_collection.find(
            {"user_id": ObjectId(user_id)}
        ).sort("created_at", -1).skip(skip).limit(limit))

        # Get total count
        total = scans_collection.count_documents({"user_id": ObjectId(user_id)})

        # Format scans
        scans_list = []
        for scan in scans:
            scans_list.append({
                "id": str(scan["_id"]),
                "filename": scan.get("original_filename", scan["filename"]),
                "result": scan["result"],
                "confidence": scan.get("confidence"),
                "is_mri": scan["is_mri"],
                "file_url": scan["file_url"],
                "created_at": scan["created_at"].isoformat()
            })

        return jsonify({
            "scans": scans_list,
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "pages": (total + limit - 1) // limit
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/scans/<scan_id>", methods=["GET"])
@jwt_required()
def get_scan(scan_id):
    try:
        user_id = get_jwt_identity()
        scan = scans_collection.find_one({
            "_id": ObjectId(scan_id),
            "user_id": ObjectId(user_id)
        })

        if not scan:
            return jsonify({"error": "Scan not found"}), 404

        return jsonify({
            "id": str(scan["_id"]),
            "filename": scan.get("original_filename", scan["filename"]),
            "result": scan["result"],
            "confidence": scan.get("confidence"),
            "is_mri": scan["is_mri"],
            "file_url": scan["file_url"],
            "created_at": scan["created_at"].isoformat()
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "backend running"})


# Note: ObjectId and datetime are converted to strings/ISO format in response handlers


@app.route("/uploads/<filename>")
def uploaded(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
