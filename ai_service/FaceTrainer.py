import os
import pickle
import face_recognition
import cv2

class FaceTrainer:
    def __init__(self, dataset_path="dataset", encodings_file="encodings.pickle"):
        # We inject the paths so this module remains independent and reusable
        self.dataset_path = dataset_path
        self.encodings_file = encodings_file
        self.known_encodings = []
        self.known_names = []

    def _get_image_paths(self):
        """Private method to locate all image files in the dynamic folders."""
        image_paths = []
        # Walk through dataset/department/division/first_last/
        for root, dirs, files in os.walk(self.dataset_path):
            for file in files:
                if file.endswith(('.png', '.jpg', '.jpeg')):
                    image_paths.append(os.path.join(root, file))
        return image_paths

    def train(self):
        """Main method to process images and extract facial encodings."""
        print("[INFO] Initializing facial feature extraction...")
        image_paths = self._get_image_paths()

        for (i, path) in enumerate(image_paths):
            # Extract the person's name from the folder structure
            # Example path: dataset/Corplan/IT/michael_belga/12345_photo.jpg
            name = path.split(os.path.sep)[-2]
            print(f"[PROCESS] Processing image {i + 1}/{len(image_paths)} for: {name}")

            # Load the image using OpenCV and convert it to RGB (face_recognition requires RGB)
            image = cv2.imread(path)
            if image is None:
                continue
            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

            # Detect the (x, y) coordinates of the bounding boxes corresponding to each face
            boxes = face_recognition.face_locations(rgb_image, model="hog")

            # Compute the facial embedding for the face
            encodings = face_recognition.face_encodings(rgb_image, boxes)

            # Loop over the encodings and store them
            for encoding in encodings:
                self.known_encodings.append(encoding)
                self.known_names.append(name)

    def save_model(self):
        """Serializes and saves the trained data to a file."""
        print(f"[INFO] Saving {len(self.known_encodings)} encodings to disk...")
        data = {"encodings": self.known_encodings, "names": self.known_names}
        
        with open(self.encodings_file, "wb") as f:
            pickle.dump(data, f)
        print("[SUCCESS] AI training complete.")

# If this file is run directly, execute the training sequence
if __name__ == "__main__":
    trainer = FaceTrainer()
    trainer.train()
    trainer.save_model()