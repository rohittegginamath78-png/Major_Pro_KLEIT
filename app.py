from flask import Flask, render_template, request, send_from_directory
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array
from PIL import Image
import numpy as np
import os

app = Flask(__name__)

# Load model
model = load_model("models/model.h5")

# Class order EXACT same as training
class_labels = ['glioma','meningioma','notumor','pituitary']

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

IMAGE_SIZE = 128

def preprocess_image(path):
    """
    Matches Google Colab preprocessing EXACTLY:
    load_img → convert to RGB → resize → /255
    """
    img = Image.open(path).convert("RGB")
    img = img.resize((IMAGE_SIZE, IMAGE_SIZE))
    arr = np.array(img).astype("float32") / 255.0

    return np.expand_dims(arr, axis=0)


def predict_tumor(image_path):

    img = preprocess_image(image_path)

    preds = model.predict(img)
    idx = np.argmax(preds)
    confidence = float(np.max(preds))

    label = class_labels[idx]

    # readable label
    if label == "notumor":
        return "No Tumor", confidence
    else:
        return f"Tumor: {label}", confidence


@app.route("/", methods=["GET", "POST"])
def index():
    if request.method == "POST":
        file = request.files.get("file")

        if file:
            file_path = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
            file.save(file_path)

            result, confidence = predict_tumor(file_path)

            return render_template(
                "index.html",
                result=result,
                confidence=f"{confidence*100:.2f}%",
                file_path=f"/uploads/{file.filename}"
            )

    return render_template("index.html", result=None)


@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


if __name__ == "__main__":
    app.run(debug=True)
