import os
import time
import threading
import socketio
from flask import Flask, Response
from flask_cors import CORS
from insightface.app import FaceAnalysis

from core.database import FaceDatabase
from core.vision_engine import VisionEngine
from core.camera_stream import CameraStream
from core.gate_controller import GateController

# First, we set up our web server. This Flask app will act as the host for our live video feeds.
app = Flask(__name__)
# We allow Cross-Origin Resource Sharing so our React dashboard can grab the video feed without security blocks.
CORS(app)
# Next, we prepare a WebSocket client. This allows us to shout real-time "Match Found!" events to our Node.js backend.
sio = socketio.Client()

# We need a phonebook to keep track of our cameras. This global dictionary maps locations (like "OUTER") to their active GateController.
scanners = {}

def connect_to_server():
    """
    This background worker has one job: make sure our megaphone to the Node.js backend never drops.
    If the connection is lost, it quietly tries to reconnect every 5 seconds.
    """
    while True:
        try:
            if not sio.connected:
                sio.connect('http://localhost:3000')
            time.sleep(5) 
        except Exception:
            time.sleep(5)

# Start the connection worker in its own thread so it doesn't pause the rest of the program.
threading.Thread(target=connect_to_server, daemon=True).start()

@app.route('/video_feed/<location>')
def video_feed(location):
    """
    When the React dashboard asks for a video feed, it visits this route (e.g., /video_feed/OUTER).
    This function checks our phonebook, grabs the right GateController, and streams its annotated frames back to the browser.
    """
    location = location.upper()
    if location not in scanners: 
        return "Offline", 404
    return Response(scanners[location].generate_mjpeg_stream(), mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == "__main__":
    print("Loading main AI Brain...")

    # We tell the system to use the GPU first (CUDA) to process the heavy math, and fall back to the CPU if needed.
    providers = ['TensorrtExecutionProvider', 'CUDAExecutionProvider', 'CPUExecutionProvider']
    safe_gpu_settings = {'device_id': 0, 'cudnn_conv_algo_search': 'DEFAULT', 'cudnn_conv_use_max_workspace': '0'}
    
    # Here, we wake up the actual AI Brain (InsightFace) and give it the GPU settings.
    global_ai_model = FaceAnalysis(name='buffalo_l', providers=providers, provider_options=[{}, safe_gpu_settings, {}])
    # We restrict its vision to 320x320 pixels to keep it lightning-fast on our GTX 1650.
    global_ai_model.prepare(ctx_id=0, det_size=(320, 320))
    
    # We hand the AI Brain over to the FaceDatabase so it can scan our dataset folder and memorize all employee faces.
    database = FaceDatabase(os.path.join(os.path.dirname(__file__), "dataset"), global_ai_model)
    # We then bundle the Brain and the Memorized Faces together into a single VisionEngine.
    vision_engine = VisionEngine(global_ai_model, database)
    
    # --- OUTER CAMERA SETUP ---
    # We plug in the physical camera (Index 0) and start a thread to continuously grab raw frames.
    outer_cam = CameraStream(0)
    outer_cam.start()
    # We attach the camera, the vision engine, and our socket megaphone to an Outer GateController.
    outer_gate = GateController("OUTER", outer_cam, vision_engine, sio)
    outer_gate.start()
    # Finally, we log it into our phonebook so the Flask server can find it.
    scanners["OUTER"] = outer_gate

    # --- INNER CAMERA SETUP ---
    # We repeat the exact same process for the secondary physical camera (Index 1).
    inner_cam = CameraStream(1)
    inner_cam.start()
    inner_gate = GateController("INNER", inner_cam, vision_engine, sio)
    inner_gate.start()
    scanners["INNER"] = inner_gate
    
    print("Cameras and AI active!")
    # With all threads running, we lock the main thread into serving the Flask web pages forever.
    app.run(host='0.0.0.0', port=5000, threaded=True, use_reloader=False)