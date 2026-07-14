import cv2
import os
import threading
import time
import requests
import numpy as np
from flask import Flask, Response
from flask_cors import CORS
from insightface.app import FaceAnalysis
from insightface.app.common import Face
import socketio 

app = Flask(__name__)
CORS(app)

# --- NEW: Robust Auto-Reconnect Logic ---
sio = socketio.Client()

def connect_to_server():
    while True:
        try:
            if not sio.connected:
                print("[WEBSOCKET] Attempting to connect to Node.js...")
                sio.connect('http://localhost:3000')
                print("[WEBSOCKET] Connected!")
            # If connected, just sleep and check again later so it doesn't crash the thread
            time.sleep(5) 
        except Exception as e:
            print(f"[WEBSOCKET] Connection failed: {e}. Retrying in 5s...")
            time.sleep(5)

# Start connection in an isolated background thread
threading.Thread(target=connect_to_server, daemon=True).start()

class BoundingBoxSmoother:
    """
    Acts as a 'Lock' to prevent box jitter and stops text blinking 
    by remembering the last known identity of the tracked box.
    """
    def __init__(self, smoothing_factor=0.7):
        self.smoothing_factor = smoothing_factor
        self.tracked_faces = {} 

    def update(self, current_detections):
        smoothed_detections = []
        
        if not current_detections:
            self.tracked_faces.clear()
            return []

        for i, (bbox, incoming_name) in enumerate(current_detections):
            if i not in self.tracked_faces:
                self.tracked_faces[i] = {'bbox': bbox, 'name': incoming_name}
                smoothed_detections.append((bbox, incoming_name))
            else:
                prev = self.tracked_faces[i]
                smoothed_bbox = []
                
                for j in range(4): 
                    new_val = (prev['bbox'][j] * self.smoothing_factor) + (bbox[j] * (1.0 - self.smoothing_factor))
                    smoothed_bbox.append(new_val)
                
                final_name = prev['name']
                if incoming_name != "":
                    final_name = incoming_name
                
                self.tracked_faces[i] = {'bbox': smoothed_bbox, 'name': final_name}
                
                final_bbox = [int(x) for x in smoothed_bbox]
                smoothed_detections.append((final_bbox, final_name))
                
        return smoothed_detections


class FaceDatabase:
    def __init__(self, dataset_path, ai_model, similarity_threshold=0.45):
        self.dataset_path = dataset_path
        self.ai_model = ai_model
        self.similarity_threshold = similarity_threshold
        
        self.known_embeddings = []
        self.known_names = []
        self._load_dataset()

    def _load_dataset(self):
        print("\n[DATABASE] Scanning dataset for known faces...")
        if not os.path.exists(self.dataset_path):
            print(f"[WARNING] Dataset path '{self.dataset_path}' not found.")
            return

        for root, dirs, files in os.walk(self.dataset_path):
            for file in files:
                if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                    folder_name = os.path.basename(root)
                    clean_name = folder_name.replace("_", " ").title()
                    
                    image_path = os.path.join(root, file)
                    img = cv2.imread(image_path)
                    
                    if img is None: 
                        continue
                    
                    faces = self.ai_model.get(img)
                    if faces:
                        self.known_embeddings.append(faces[0].embedding)
                        self.known_names.append(clean_name)
        
        print(f"[DATABASE] Loaded {len(self.known_names)} facial signatures into global memory.")

    def recognize(self, target_embedding):
        if not self.known_embeddings:
            return "Unknown"
        
        target_embedding = target_embedding.flatten()
        similarities = []
        
        for known_emb in self.known_embeddings:
            sim = np.dot(target_embedding, known_emb) / (np.linalg.norm(target_embedding) * np.linalg.norm(known_emb))
            similarities.append(sim)
            
        max_sim_index = np.argmax(similarities)
        
        if similarities[max_sim_index] > self.similarity_threshold:
            return self.known_names[max_sim_index]
        return "Unknown"


class SecureGateScanner:
    def __init__(self, camera_location, video_source, shared_ai_model, face_database, node_api_url="http://localhost:3000/api/attendance"):
        self.camera_location = camera_location
        self.video_source = video_source
        self.node_api_url = node_api_url
        self.app = shared_ai_model 
        self.database = face_database 
        
        self.current_frame = None
        self.annotated_frame = None
        self.latest_faces = [] 
        self.is_ai_thinking = False
        self.keep_running = True
        self.last_logged_time = {}
        
        self.box_smoother = BoundingBoxSmoother(smoothing_factor=0.7)
        self.data_lock = threading.Lock()

    def _notify_nodejs(self, name):
        current_time = time.time()
        # THE FIX: 5 second cooldown so they can quickly trigger the next camera
        if name in self.last_logged_time and (current_time - self.last_logged_time[name]) < 5:
            return
            
        self.last_logged_time[name] = current_time
        
        try:
            # THE FIX: Emit directly to Node via WebSockets
            payload = {"fullName": name.replace("_", " "), "cameraLocation": self.camera_location}
            sio.emit('camera_detect', payload)
        except Exception as e:
            print(f"[SOCKET WARNING] Could not notify Node.js for {self.camera_location}: {e}")

    def _ai_background_worker(self):
        print(f"\n[INFO] {self.camera_location} AI Thread: Running.")
        
        det_model = None
        rec_model = None
        for name, model in self.app.models.items():
            if model.taskname == 'detection':
                det_model = model
            elif model.taskname == 'recognition':
                rec_model = model

        while self.keep_running:
            with self.data_lock:
                frame_to_process = self.current_frame.copy() if self.current_frame is not None else None

            if frame_to_process is not None and not self.is_ai_thinking:
                self.is_ai_thinking = True
                
                try:
                    bboxes, kpss = det_model.detect(frame_to_process, max_num=0, metric='default')
                    
                    if bboxes is None or len(bboxes) == 0:
                        with self.data_lock:
                            self.latest_faces = []
                        self.is_ai_thinking = False
                        time.sleep(0.03)
                        continue
                        
                    current_detections = []
                    for i in range(len(bboxes)):
                        bbox = bboxes[i][:4].astype(int)
                        current_detections.append([bbox, ""])
                    
                    with self.data_lock:
                        self.latest_faces = [tuple(x) for x in current_detections]

                    for i in range(len(bboxes)):
                        face = Face(bbox=bboxes[i][:4], kps=kpss[i], det_score=bboxes[i][4])
                        
                        rec_model.get(frame_to_process, face)
                        name = self.database.recognize(face.embedding)
                        current_detections[i][1] = name
                        
                        if name != "Unknown":
                            self._notify_nodejs(name)
                            
                    with self.data_lock:
                        self.latest_faces = [tuple(x) for x in current_detections]
                        
                except Exception as e:
                    print(f"[AI ERROR] {e}")
                
                self.is_ai_thinking = False
            time.sleep(0.03)

    def _camera_worker(self):
        cap = cv2.VideoCapture(self.video_source)
        print(f"\n[READY] {self.camera_location} Camera Active.")
        while self.keep_running:
            ret, frame = cap.read()
            if not ret: continue
            
            with self.data_lock:
                self.current_frame = frame.copy()
                faces_to_draw = list(self.latest_faces)
            
            smooth_faces = self.box_smoother.update(faces_to_draw)
            
            for (bbox, name) in smooth_faces:
                box_color = (0, 0, 255) if name == "Unknown" else (0, 255, 0)
                cv2.rectangle(frame, (bbox[0], bbox[1]), (bbox[2], bbox[3]), box_color, 2)
                if name != "":
                    cv2.putText(frame, name, (bbox[0], bbox[1]-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, box_color, 2)
            
            self.annotated_frame = frame
            time.sleep(0.03)
        cap.release()

    def generate_mjpeg_stream(self):
        while self.keep_running:
            if self.annotated_frame is not None:
                ret, buffer = cv2.imencode('.jpg', self.annotated_frame)
                if ret:
                    yield (b'--frame\r\n'
                           b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
            time.sleep(0.03)

    def start(self):
        threading.Thread(target=self._camera_worker, daemon=True).start()
        threading.Thread(target=self._ai_background_worker, daemon=True).start()


scanners = {}

@app.route('/video_feed/<location>')
def video_feed(location):
    location = location.upper()
    if location not in scanners: return "Offline", 404
    return Response(scanners[location].generate_mjpeg_stream(), mimetype='multipart/x-mixed-replace; boundary=frame')


if __name__ == "__main__":
    DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset")
    print("Loading main AI Brain... Please wait.")
    
    providers = ['TensorrtExecutionProvider', 'CUDAExecutionProvider', 'CPUExecutionProvider']
    safe_gpu_settings = {'device_id': 0, 'cudnn_conv_algo_search': 'DEFAULT', 'cudnn_conv_use_max_workspace': '0'}
    
    global_ai_model = FaceAnalysis(name='buffalo_l', providers=providers, provider_options=[{}, safe_gpu_settings, {}])
    global_ai_model.prepare(ctx_id=0, det_size=(320, 320)) 
    print("AI Brain Loaded!")
    
    global_database = FaceDatabase(DATASET_PATH, global_ai_model)
    
    outer = SecureGateScanner("OUTER", 0, global_ai_model, global_database)
    scanners["OUTER"] = outer
    outer.start()

    inner = SecureGateScanner("INNER", 1, global_ai_model, global_database)
    scanners["INNER"] = inner
    inner.start()
    
    app.run(host='0.0.0.0', port=5000, threaded=True, use_reloader=False)
