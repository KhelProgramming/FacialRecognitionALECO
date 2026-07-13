import os
import pickle
import argparse
import cv2

class FaceRegistrar:
    def __init__(self, dataset_dir, output_db_dir):
        self.dataset_dir = dataset_dir
        self.output_db_dir = output_db_dir

    def _get_all_image_paths(self):
        """Helper function to recursively find all images in nested folders."""
        image_paths = []
        for root, _, files in os.walk(self.dataset_dir):
            for file in files:
                if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                    image_paths.append(os.path.join(root, file))
        return image_paths

    def register_cpu(self):
        try:
            import face_recognition
        except ImportError:
            print("[ERROR] face_recognition library not found.")
            return

        print(f"\n[INFO] Starting CPU Registration in {self.dataset_dir}...")
        known_encodings = []
        known_names = []
        
        image_paths = self._get_all_image_paths()

        for img_path in image_paths:
            # Extract the employee name (the folder name containing the image)
            person_name = os.path.basename(os.path.dirname(img_path))
            print(f"Processing {person_name}...")

            image = cv2.imread(img_path)
            if image is None:
                continue
            
            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            face_locations = face_recognition.face_locations(rgb_image, model="hog")
            encodings = face_recognition.face_encodings(rgb_image, face_locations)

            if len(encodings) > 0:
                known_encodings.append(encodings[0])
                known_names.append(person_name)
                print(f"  -> Successfully registered {person_name}")
            
        os.makedirs(self.output_db_dir, exist_ok=True)
        output_file = os.path.join(self.output_db_dir, "cpu_face_encodings.pkl")

        with open(output_file, "wb") as f:
            pickle.dump({"encodings": known_encodings, "names": known_names}, f)
        print(f"\n[SUCCESS] CPU Database saved to {output_file}")

    def register_gpu(self):
        try:
            from deepface import DeepFace
        except ImportError:
            print("[ERROR] deepface library not found.")
            return

        print(f"\n[INFO] Starting GPU Registration in {self.dataset_dir}...")
        image_paths = self._get_all_image_paths()

        if not image_paths:
            print(f"[ERROR] No images found anywhere inside: {self.dataset_dir}")
            return
            
        first_img_path = image_paths[0]
        print(f"[INFO] Validating GPU mode using sample image: {first_img_path}")

        try:
            # 1. Run the representation profile
            DeepFace.represent(
                img_path=first_img_path,
                model_name="ArcFace",
                detector_backend="retinaface",
                enforce_detection=False
            )
        
            # 2. Build the master representations file directly inside the dataset folder
            _ = DeepFace.find(
                img_path=first_img_path,
                db_path=self.dataset_dir,
                model_name="ArcFace",
                detector_backend="retinaface",
                enforce_detection=False,
                silent=True
            )
            print(f"\n[SUCCESS] GPU database successfully created inside: {self.dataset_dir}")
        except Exception as e:
            print(f"\n[ERROR] Failed to generate GPU representation: {e}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Secure Gate Project: Dual-Mode Face Registration Utility")
    parser.add_argument("--mode", type=str, default="cpu", choices=["cpu", "gpu"])
    args = parser.parse_args()

    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    DATASET_PATH = os.path.join(BASE_DIR, "dataset")
    DB_PATH = os.path.join(BASE_DIR, "employee_db")

    if not os.path.exists(DATASET_PATH) or len(os.listdir(DATASET_PATH)) == 0:
        os.makedirs(os.path.join(DATASET_PATH, "Corplan", "IT", "sample_employee"), exist_ok=True)
        print(f"Dataset folder empty. Created a structure at: {DATASET_PATH}")
    else:
        registrar = FaceRegistrar(DATASET_PATH, DB_PATH)
        if args.mode == "cpu":
            registrar.register_cpu()
        elif args.mode == "gpu":
            registrar.register_gpu()