AI-powered web application that predicts Glioma, Meningioma, Pituitary, or No Tumor from MRI images using a deep-learning CNN model.

🚀 Features

Upload MRI images via web interface

Real-time tumor prediction

Clean & simple UI

Flask backend + Keras deep learning model

Classifies:
✔️ Glioma
✔️ Meningioma
✔️ Pituitary
✔️ No Tumor

📂 Project Structure
MAJOR_PROJECT/
│── app.py
│── .gitignore
│── templates/
│     └── index.html
│── models/        <-- NOT included in GitHub (ignored)
│     └── model.h5 (add manually)
│── uploads/       <-- Auto-created (ignored)


⚠️ Important: model.h5 is NOT uploaded to GitHub because it's very large.
You must manually place it inside the /models folder.

🔧 Installation & Setup
1️⃣ Clone the repository
git clone https://github.com/<your-username>/Major_Pro_KLEIT.git
cd Major_Pro_KLEIT

2️⃣ Create a virtual environment
python -m venv venv


Activate it:

On Windows:
venv\Scripts\activate

On Mac/Linux:
source venv/bin/activate

3️⃣ Install dependencies
pip install -r requirements.txt

4️⃣ Add your model file

Create a folder:

mkdir models


Then manually put your model.h5 inside:

models/model.h5

▶️ Run the Application
python app.py


Open in browser:

http://127.0.0.1:5000


Upload an MRI image and see the prediction.

📌 Requirements File

Create a requirements.txt using:

pip freeze > requirements.txt

👨‍💻 Technologies Used

Flask

TensorFlow / Keras

NumPy

Pillow

HTML / CSS
