import cv2
import os
import threading
import time
import numpy as np
from insightface.app import FaceAnalysis

class FaceRecognitionSystem:
    def __init__(self, dataset_path, camera_index=1, similarity_threshold=0.45):
        """
        Initializes the modular Face Recognition application.
        """
        self.dataset_path = dataset_path
        self.camera_index = camera_index
        self.similarity_threshold = similarity_threshold
        
        # Memory banks for known faces
        self.known_embeddings = []
        self.known_names = []
        
        # Thread-safe data sharing
        self.current_frame = None
        self.display_frame = None
        self.latest_faces = []
        
        self.is_running = True
        self.is_ai_thinking = False
        self.data_lock = threading.Lock()
        
        # Step 1 & 2: Initialize AI and memorize the dataset
        self.ai_model = self._initialize_ai()
        self._load_dataset()

    def _initialize_ai(self):
        print("\n[SYSTEM] Initializing GPU-Optimized AI Brain...")
        
        # Using your exact safe GPU settings to prevent cuDNN crashes
        safe_gpu_settings = {
            'device_id': 0,
            'cudnn_conv_algo_search': 'DEFAULT', 
            'cudnn_conv_use_max_workspace': '0'
        }
        
        app = FaceAnalysis(
            name='buffalo_l', 
            providers=['CUDAExecutionProvider', 'CPUExecutionProvider'],
            provider_options=[safe_gpu_settings, {}]
        )
        app.prepare(ctx_id=0, det_size=(640, 640))
        print("[SYSTEM] AI Brain Loaded Successfully!")
        return app

    def _load_dataset(self):
        print("\n[SYSTEM] Scanning dataset for known faces...")
        if not os.path.exists(self.dataset_path):
            print(f"[WARNING] Dataset path '{self.dataset_path}' not found.")
            return

        # Walk through dataset/company_name/department/employee_name
        for root, dirs, files in os.walk(self.dataset_path):
            for file in files:
                if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                    # Extract the lowest folder name (e.g., "michael_belga")
                    folder_name = os.path.basename(root)
                    # Clean it up for display (e.g., "Michael Belga")
                    clean_name = folder_name.replace("_", " ").title()
                    
                    image_path = os.path.join(root, file)
                    img = cv2.imread(image_path)
                    
                    if img is None: 
                        continue
                    
                    # Extract the facial embedding
                    faces = self.ai_model.get(img)
                    if faces:
                        # We take the most prominent face in the dataset image
                        self.known_embeddings.append(faces[0].embedding)
                        self.known_names.append(clean_name)
        
        print(f"[SYSTEM] Loaded {len(self.known_names)} facial signatures into memory.")

    def _compute_similarity(self, target_embedding):
        """
        Compares a new face to all known faces using Cosine Similarity.
        """
        if not self.known_embeddings:
            return "Unknown"
        
        target_embedding = target_embedding.flatten()
        similarities = []
        
        for known_emb in self.known_embeddings:
            # The mathematical formula to see how identical two arrays of numbers are
            sim = np.dot(target_embedding, known_emb) / (np.linalg.norm(target_embedding) * np.linalg.norm(known_emb))
            similarities.append(sim)
            
        max_sim_index = np.argmax(similarities)
        
        if similarities[max_sim_index] > self.similarity_threshold:
            return self.known_names[max_sim_index]
        return "Unknown"

    def _ai_worker(self):
        print("[SYSTEM] AI Processing Thread Active.")
        while self.is_running:
            # Safely grab the newest frame from the camera
            with self.data_lock:
                frame = self.current_frame.copy() if self.current_frame is not None else None

            if frame is not None and not self.is_ai_thinking:
                self.is_ai_thinking = True
                try:
                    detected_faces = self.ai_model.get(frame)
                    processed_faces = []
                    
                    for face in detected_faces:
                        bbox = face.bbox.astype(int)
                        # Ask the matchmaker who this is
                        name = self._compute_similarity(face.embedding)
                        processed_faces.append((bbox, name))
                        
                    # Safely pass the recognized faces back
                    with self.data_lock:
                        self.latest_faces = processed_faces
                        
                except Exception as e:
                    print(f"[AI ERROR] {e}")
                self.is_ai_thinking = False
            
            # Keep the background thread relaxed so it doesn't max out the CPU
            time.sleep(0.05) 

    def _camera_worker(self):
        print("[SYSTEM] Camera Thread Active.")
        cap = cv2.VideoCapture(self.camera_index)
        
        while self.is_running:
            ret, frame = cap.read()
            if not ret: 
                continue
            
            with self.data_lock:
                self.current_frame = frame.copy()
                faces_to_draw = list(self.latest_faces)
            
            # Draw the boxes and names directly onto a fresh display frame
            display_img = frame.copy()
            for (bbox, name) in faces_to_draw:
                # Green for recognized, Red for Unknown
                box_color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)
                
                cv2.rectangle(display_img, (bbox[0], bbox[1]), (bbox[2], bbox[3]), box_color, 2)
                cv2.putText(display_img, name, (bbox[0], bbox[1]-10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, box_color, 2)
            
            with self.data_lock:
                self.display_frame = display_img
            
            time.sleep(0.03) 
        
        cap.release()

    def run(self):
        """
        Ignites the threads and opens the live pop-out window.
        """
        threading.Thread(target=self._camera_worker, daemon=True).start()
        threading.Thread(target=self._ai_worker, daemon=True).start()
        
        print("\n[SYSTEM] Opening Live View. Click on the video window and press 'q' to quit.")
        
        while self.is_running:
            with self.data_lock:
                frame_to_show = self.display_frame.copy() if self.display_frame is not None else None
            
            if frame_to_show is not None:
                # This opens the standalone desktop GUI window
                cv2.imshow("Secure Face Recognition (GPU Accelerated)", frame_to_show)
            
            # Listen for the 'q' key to shut everything down gracefully
            if cv2.waitKey(1) & 0xFF == ord('q'):
                print("\n[SYSTEM] Shutting down application...")
                self.is_running = False
                break
        
        cv2.destroyAllWindows()


if __name__ == "__main__":
    # Points to your ai_service/dataset/ directory
    DATASET_DIR = os.path.join(os.path.dirname(__file__), "dataset")
    
    # Initialize the class-based application
    app = FaceRecognitionSystem(dataset_path=DATASET_DIR, camera_index=0)
    app.run()