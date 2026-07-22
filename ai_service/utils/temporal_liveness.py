# utils/temporal_liveness.py
import numpy as np
import math

class TemporalLivenessDetector:
    def __init__(self, history_size=10, variance_threshold=0.002):
        self.history_size = history_size
        # The threshold is much smaller now because we are checking a ratio (around 1.0)
        self.variance_threshold = variance_threshold
        self.face_histories = {}

    def check_liveness(self, face_id, kpss):
        if kpss is None or len(kpss) < 3:
            return "REAL" 

        # 0: Left Eye | 1: Right Eye | 2: Nose
        left_eye = kpss[0]
        right_eye = kpss[1]
        nose = kpss[2]

        # Get distances for BOTH sides of the face
        left_dist = math.hypot(left_eye[0] - nose[0], left_eye[1] - nose[1])
        right_dist = math.hypot(right_eye[0] - nose[0], right_eye[1] - nose[1])
        
        # FIX 2: THE 3D RATIO. Tilting a 2D photo keeps this ratio identical!
        # (Added 1e-6 to prevent dividing by zero errors)
        ratio = left_dist / (right_dist + 1e-6)

        if face_id not in self.face_histories:
            self.face_histories[face_id] = []

        self.face_histories[face_id].append(ratio)

        if len(self.face_histories[face_id]) > self.history_size:
            self.face_histories[face_id].pop(0)

        # FIX 1: THE VERIFICATION LOCK
        # Refuse to guess until we have exactly 10 frames of data
        if len(self.face_histories[face_id]) < self.history_size:
            return "VERIFYING"

        variance = np.var(self.face_histories[face_id])
        print(f"[3D RIGIDITY] {face_id} | Ratio Var: {variance:.5f} | Min: {self.variance_threshold}")

        if variance > self.variance_threshold:
            return "REAL"
        else:
            return "SPOOF"