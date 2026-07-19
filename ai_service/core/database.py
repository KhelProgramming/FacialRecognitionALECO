# core/database.py
import os
import cv2
import numpy as np

class FaceDatabase:
    """
    This class is the memory bank. It scans folders of employee pictures and turns their faces into math.
    Later, it checks new faces to see if their math matches anyone in the memory bank.
    """
    def __init__(self, dataset_path, ai_model, similarity_threshold=0.45):
        self.dataset_path = dataset_path
        self.ai_model = ai_model
        # This is our strictness level. The higher the number, the closer the face must match to be accepted.
        self.similarity_threshold = similarity_threshold
        
        # We keep two lists: one for the math vectors, and one for the names that belong to those vectors.
        self.known_embeddings = []
        self.known_names = []
        self._load_dataset()

    def _load_dataset(self):
        """
        This function physically walks through the dataset folders, finding pictures, 
        and asking the AI to convert them into a 128-number sequence (an embedding).
        """
        print("\n[DATABASE] Scanning dataset for known faces...")
        if not os.path.exists(self.dataset_path):
            print(f"[WARNING] Dataset path '{self.dataset_path}' not found.")
            return

        for root, dirs, files in os.walk(self.dataset_path):
            for file in files:
                if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                    # We figure out the person's name based on the folder they are in (e.g., "john_doe" -> "John Doe")
                    folder_name = os.path.basename(root)
                    clean_name = folder_name.replace("_", " ").title()
                    
                    # We load the image and ask the AI model to locate the face.
                    image_path = os.path.join(root, file)
                    img = cv2.imread(image_path)
                    
                    if img is None: 
                        continue
                    
                    faces = self.ai_model.get(img)
                    if faces:
                        # If a face is found, we extract its mathematical signature and save it to our lists.
                        self.known_embeddings.append(faces[0].embedding)
                        self.known_names.append(clean_name)
        
        print(f"[DATABASE] Loaded {len(self.known_names)} facial signatures into global memory.")

    def recognize(self, target_embedding):
        """
        This takes a fresh face signature from the live camera and checks if it matches anyone in the bank.
        It calculates the angle distance (cosine similarity) between the new face and every known face.
        """
        if not self.known_embeddings:
            return "Consumer"
        
        target_embedding = target_embedding.flatten()
        similarities = []
        
        # We compare the new face's math against everyone on record.
        for known_emb in self.known_embeddings:
            sim = np.dot(target_embedding, known_emb) / (np.linalg.norm(target_embedding) * np.linalg.norm(known_emb))
            similarities.append(sim)
            
        # We find the highest similarity score (the closest match).
        max_sim_index = np.argmax(similarities)
        
        # If the closest match is higher than our strictness threshold, we have a winner!
        if similarities[max_sim_index] > self.similarity_threshold:
            return self.known_names[max_sim_index]
        return "Consumer"