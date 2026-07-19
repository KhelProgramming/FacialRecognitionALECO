import cv2
import time
import threading
from utils.smoother import BoundingBoxSmoother
from utils.motion_detector import MotionDetector

class GateController:
    """
    This is the conductor. It sits between the raw camera, the AI vision engine, the drawing board, 
    and the Node.js backend. It coordinates everything moving at once.
    """
    def __init__(self, location, camera_stream, vision_engine, sio_client):
        self.location = location
        self.camera = camera_stream
        self.vision = vision_engine
        self.sio = sio_client
        
        self.annotated_frame = None
        self.latest_faces = []
        self.smoother = BoundingBoxSmoother(smoothing_factor=0.7)
        self.motion_detector = MotionDetector(sensitivity=3000)
        self.frame_count = 0
        self.skip_rate = 5
        self.keep_running = True
        self.lock = threading.Lock()
        
        # This keeps track of who recently scanned in, so we don't spam the Node server with the same person every millisecond.
        self.last_logged_time = {}

    def start(self):
        # We fire up two separate workers. One does the heavy AI thinking, and the other furiously draws on the video feed.
        threading.Thread(target=self._ai_worker, daemon=True).start()
        threading.Thread(target=self._render_worker, daemon=True).start()

    def _notify_nodejs(self, name):
        """
        When the AI finds someone, this function checks if we've already logged them in the last 5 seconds.
        If not, it shouts the data through the socket to the Node.js backend to log their attendance.
        """
        current_time = time.time()
        if name in self.last_logged_time and (current_time - self.last_logged_time[name]) < 5:
            return
        self.last_logged_time[name] = current_time
        try:
            self.sio.emit('camera_detect', {"fullName": name.replace("_", " "), "cameraLocation": self.location})
        except Exception as e:
            print(f"[SOCKET WARNING] {e}")

    def _ai_worker(self):
        """
        The Thinking Thread: It repeatedly grabs a frame, hands it to the VisionEngine to find faces, 
        saves the results for the drawing thread, and notifies Node.js if someone is recognized.
        """
        while self.keep_running:
            frame = self.camera.get_frame()
            if frame is not None:
                self.frame_count += 1

                # --- 1. THE FRAME SKIPPER ---
                # The % symbol divides the count by 5 and checks the remainder.
                if self.frame_count % self.skip_rate != 0:
                    time.sleep(0.01) # Sleep for a microsecond and move on
                    continue

                # --- 2. THE MOTION GUARD ---
                if not self.motion_detector.has_motion(frame):
                # No movement? Go back to sleep and skip the AI entirely!
                    time.sleep(0.05)
                    continue
                
                # --- 3. THE HEAVY AI LIFTING ---
                detections = self.vision.process_frame(frame)
            
                with self.lock:
                    self.latest_faces = detections
                
                for bbox, name in detections:
                    if name and name != "Consumer":
                        self._notify_nodejs(name)
            time.sleep(0.05) 

    def _render_worker(self):
        """
        The Drawing Thread: It constantly grabs fresh frames, grabs the latest face coordinates from the AI thread, 
        smooths out their jittery movement, and paints boxes and names on top of the image.
        """
        while self.keep_running:
            frame = self.camera.get_frame()
            if frame is None:
                time.sleep(0.03)
                continue

            # Safely grab the most recent face coordinates found by the AI thread.
            with self.lock:
                faces_to_draw = list(self.latest_faces)

            # Pass the boxes through a smoother so they glide nicely instead of shaking around.
            smooth_faces = self.smoother.update(faces_to_draw)

            # Get out the paint! For every face, we draw a box and write their name.
            for (bbox, name) in smooth_faces:
                box_color = (0, 0, 255) if name == "Consumer" else (0, 255, 0)
                cv2.rectangle(frame, (bbox[0], bbox[1]), (bbox[2], bbox[3]), box_color, 2)
                if name != "":
                    cv2.putText(frame, name, (bbox[0], bbox[1]-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, box_color, 2)

            # We save this final masterpiece so the Flask server can send it to the React dashboard.
            self.annotated_frame = frame
            time.sleep(0.03)

    def generate_mjpeg_stream(self):
        """
        This is a generator that feeds the React UI. It endlessly loops, squishing our drawn-on frame into a JPEG, 
        and yielding it as a byte stream. The browser stitches these JPEGs together to create a live video.
        """
        while self.keep_running:
            if self.annotated_frame is not None:
                ret, buffer = cv2.imencode('.jpg', self.annotated_frame)
                if ret:
                    # We output the image using the strict MJPEG boundary format required by browsers.
                    yield (b'--frame\r\n'
                           b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
            time.sleep(0.03)