import cv2
import os
import time
from datetime import datetime
import urllib.request
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
from camera_scanner import build_rtsp_stream_url

def download_model(model_path):
    # This automatically grabs the lightweight Face Detection AI model from Google
    url = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"
    if not os.path.exists(model_path):
        print(f"[INFO] Downloading MediaPipe Face Detector model to {model_path}...")
        urllib.request.urlretrieve(url, model_path)
        print("[INFO] Download complete!")

def run_mediapipe_collector():
    print("\n[INFO] Initializing New MediaPipe Tasks API...")
    
    save_dir = "raw_cctv_frames"
    os.makedirs(save_dir, exist_ok=True)
    
    # 1. Ensure the AI model file exists before booting
    model_path = "blaze_face_short_range.tflite"
    download_model(model_path)

    # 2. Configure the new Tasks API for Live Video
    base_options = python.BaseOptions(model_asset_path=model_path)
    options = vision.FaceDetectorOptions(
        base_options=base_options,
        running_mode=vision.RunningMode.VIDEO,
        min_detection_confidence=0.5
    )
    
    # 3. Boot up the Face Detector
    detector = vision.FaceDetector.create_from_options(options)

    # Automatically scan the network and build the video link
    video_source = build_rtsp_stream_url()
    cap = cv2.VideoCapture(video_source)
    
    if not cap.isOpened():
        print("[ERROR] Could not open camera.")
        return

    last_save_time = 0.0
    save_cooldown = 1.0  
    frame_count = 0
    process_every_n_frames = 5 

    print("\n[READY] MediaPipe Tasks Collector Running. Press 'q' to stop.")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1
        current_time = time.time()
        
        # Skip frames to keep the video feed buttery smooth
        if frame_count % process_every_n_frames == 0:
            
            # The new API requires an official 'mp.Image' object
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
            
            # The VIDEO mode requires a strict mathematical timestamp
            timestamp_ms = int(current_time * 1000)
            
            # Scan the frame
            detection_result = detector.detect_for_video(mp_image, timestamp_ms)

            # If faces are found and cooldown is cleared
            if len(detection_result.detections) > 0 and (current_time - last_save_time) >= save_cooldown:
                
                timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S")
                filename = os.path.join(save_dir, f"capture_{timestamp_str}.jpg")
                cv2.imwrite(filename, frame)
                print(f"[SAVED] MediaPipe captured face: {filename}")
                
                last_save_time = current_time

            # Draw bounding boxes (The new API gives exact pixel coordinates!)
            for detection in detection_result.detections:
                bbox = detection.bounding_box
                x, y = bbox.origin_x, bbox.origin_y
                w, h = bbox.width, bbox.height
                cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 255), 2)

        cv2.imshow("IT Office - Tasks API Collector", frame)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()
    print("[INFO] Collector safely shut down.")

if __name__ == "__main__":
    run_mediapipe_collector()