# core/database.py
import os
import cv2
import numpy as np

class FaceDatabase:
    def __init__(self, dataset_path, ai_model, similarity_threshold=0.45):
        self.dataset_path = dataset_path
        self.ai_model = ai_model
        self.similarity_threshold = similarity_threshold
        
        self.known_embeddings = []
        # CHANGED: This now holds IDs (like CORPLAN-00006), not human names.
        self.known_ids = [] 
        self._load_dataset()

    def _load_dataset(self):
        print("\n[DATABASE] Scanning dataset for known faces...")
        
        # --- NEW: Clear the old memory before reloading to prevent duplicates! ---
        self.known_embeddings = []
        self.known_ids = []
        
        if not os.path.exists(self.dataset_path):
            print(f"[WARNING] Dataset path '{self.dataset_path}' not found.")
            return

        for root, dirs, files in os.walk(self.dataset_path):
            for file in files:
                if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                    # CHANGED: We assume the folder name is the Employee ID!
                    employee_id = os.path.basename(root)
                    
                    image_path = os.path.join(root, file)
                    img = cv2.imread(image_path)
                    
                    if img is None: 
                        continue
                    
                    faces = self.ai_model.get(img)
                    if faces:
                        self.known_embeddings.append(faces[0].embedding)
                        self.known_ids.append(employee_id)
        
        print(f"[DATABASE] Loaded {len(self.known_ids)} facial signatures into global memory.")

    def recognize(self, target_embedding):
        if not self.known_embeddings:
            return "Consumer"
        
        target_embedding = target_embedding.flatten()
        similarities = []
        
        for known_emb in self.known_embeddings:
            sim = np.dot(target_embedding, known_emb) / (np.linalg.norm(target_embedding) * np.linalg.norm(known_emb))
            similarities.append(sim)
            
        max_sim_index = np.argmax(similarities)
        
        if similarities[max_sim_index] > self.similarity_threshold:
            # Returns the ID (e.g., "CORPLAN-00006")
            return self.known_ids[max_sim_index]
            
        return "Consumer"