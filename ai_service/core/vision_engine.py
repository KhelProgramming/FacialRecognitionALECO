# core/vision_engine.py
import requests
import time
import os
from insightface.app.common import Face

class VisionEngine:
    def __init__(self, shared_ai_model, face_database):
        self.app = shared_ai_model
        self.database = face_database
        
        self.det_model = None
        self.rec_model = None
        for name, model in self.app.models.items():
            if model.taskname == 'detection':
                self.det_model = model
            elif model.taskname == 'recognition':
                self.rec_model = model

        # --- NEW: Build the Translation Dictionary ---
        self.employee_cache = {}
        self._build_phonebook()
        
        # --- NEW: Setup the Pulse Variables ---
        self.last_check = time.time()
        self.known_folder_count = self._get_folder_count()

    # --- NEW: Helper function to count folders ---
    def _get_folder_count(self):
        if not os.path.exists(self.database.dataset_path): 
            return 0
        return len(os.listdir(self.database.dataset_path))

    def _build_phonebook(self):
        print("[VISION ENGINE] Fetching latest employee records from Node.js...")
        try:
            # Reaching out to the exact route defined in your Node.js router!
            response = requests.get('http://localhost:3000/api/employees')
            if response.ok:
                employees = response.json()
                for emp in employees:
                    # Map the ID to their First and Last name
                    emp_id = emp.get('companyId') or str(emp.get('id'))
                    full_name = f"{emp.get('firstName', '')} {emp.get('lastName', '')}".strip()
                    self.employee_cache[emp_id] = full_name
                print(f"[VISION ENGINE] Phonebook updated! ({len(self.employee_cache)} employees cached)")
            else:
                print("[VISION ENGINE] Warning: Could not fetch employees.")
        except Exception as e:
            print(f"[VISION ENGINE] API connection error: {e}")

    def process_frame(self, frame):
        if frame is None: return []

        # --- NEW: The 5-Second Pulse ---
        # It quickly checks the folder count every 5 seconds without lagging the video
        current_time = time.time()
        if current_time - self.last_check > 5.0:
            self.last_check = current_time
            current_count = self._get_folder_count()
            
            # If a new folder appeared, trigger the refresh!
            if current_count != self.known_folder_count:
                print("\n[PULSE] New employee detected! Refreshing AI memory...")
                self.database._load_dataset()
                self._build_phonebook()
                self.known_folder_count = current_count

        try:
            bboxes, kpss = self.det_model.detect(frame, max_num=0, metric='default')
            if bboxes is None or len(bboxes) == 0:
                return []
                
            results = []
            for i in range(len(bboxes)):
                bbox = bboxes[i][:4].astype(int)
                face = Face(bbox=bboxes[i][:4], kps=kpss[i], det_score=bboxes[i][4])
                
                self.rec_model.get(frame, face)
                
                # 1. The database now returns the Employee ID
                detected_id = self.database.recognize(face.embedding)
                
                # 2. Translate the ID to the real name using our phonebook!
                if detected_id == "Consumer":
                    display_name = "Consumer"
                else:
                    # If ID is found, return name. If somehow missing, default to "Unknown Face"
                    display_name = self.employee_cache.get(detected_id, "Unknown Face")
                
                results.append((bbox, display_name))
            return results
        except Exception as e:
            print(f"[AI ERROR] {e}")
            return []