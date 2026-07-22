# core/vision_engine.py
import requests
import time
import os
from insightface.app.common import Face

# ==========================================
# MASTER SWITCH: Temporal 3D Rigidity Check
# ==========================================
ENABLE_TEMPORAL_LIVENESS = True

if ENABLE_TEMPORAL_LIVENESS:
    from utils.temporal_liveness import TemporalLivenessDetector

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

        # Modular instantiation
        self.temporal_liveness = TemporalLivenessDetector() if ENABLE_TEMPORAL_LIVENESS else None

        self.employee_cache = {}
        self._build_phonebook()
        
        self.last_check = time.time()
        self.known_folder_count = self._get_folder_count()

    def _get_folder_count(self):
        if not os.path.exists(self.database.dataset_path): 
            return 0
        return len(os.listdir(self.database.dataset_path))

    def _build_phonebook(self):
        print("[VISION ENGINE] Fetching latest employee records from Node.js...")
        try:
            response = requests.get('http://localhost:3000/api/employees')
            if response.ok:
                employees = response.json()
                for emp in employees:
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

        current_time = time.time()
        if current_time - self.last_check > 5.0:
            self.last_check = current_time
            current_count = self._get_folder_count()
            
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
                    
                # 1. Perform Normal Recognition First
                face = Face(bbox=bboxes[i][:4], kps=kpss[i], det_score=bboxes[i][4])
                self.rec_model.get(frame, face)
                
                detected_id = self.database.recognize(face.embedding)
                
                if detected_id == "Consumer":
                    display_name = "Consumer"
                else:
                    display_name = self.employee_cache.get(detected_id, "Unknown Face")
                
                # 2. --- MODULAR TEMPORAL LIVENESS CHECK ---
                # Only check rigidity if they are an identified employee!
                if ENABLE_TEMPORAL_LIVENESS and self.temporal_liveness and display_name not in ["Consumer", "Unknown Face"]:
                    # Pass the recognized ID and their keypoints to the physics engine
                    liveness_status = self.temporal_liveness.check_liveness(detected_id, kpss[i])
                    
                    if liveness_status == "VERIFYING":
                        # Block the real name so attendance doesn't log yet!
                        display_name = "VERIFYING..."
                    elif liveness_status == "SPOOF":
                        display_name = "SPOOF DETECTED"
                    # If "REAL", it just naturally keeps the display_name from InsightFace!
                
                results.append((bbox, display_name))
                
            return results
        except Exception as e:
            print(f"[AI ERROR] {e}")
            return []