# core/camera_stream.py
import cv2
import threading
import time

class CameraStream:
    """
    This class has one job: constantly fetch the newest picture from the physical camera.
    It runs in the background so it never slows down the heavy AI math.
    """
    def __init__(self, video_source):
        self.video_source = video_source
        self.current_frame = None
        self.keep_running = True
        self.lock = threading.Lock()

    def start(self):
        # We spawn a background worker that will tirelessly pull images from the lens.
        threading.Thread(target=self._update_frame, daemon=True).start()

    def _update_frame(self):
        # We physically open the camera hardware.
        cap = cv2.VideoCapture(self.video_source)
        while self.keep_running:
            ret, frame = cap.read() # Click! Take a picture.
            if ret:
                # We briefly lock the memory box, swap out the old picture for this fresh one, and unlock it.
                with self.lock:
                    self.current_frame = frame.copy()
            time.sleep(0.03) # Wait just a fraction of a second to avoid overloading the USB bus.
        cap.release()

    def get_frame(self):
        # When the AI asks for a picture, we lock the memory box and hand over a perfect copy of the freshest frame.
        with self.lock:
            return self.current_frame.copy() if self.current_frame is not None else None