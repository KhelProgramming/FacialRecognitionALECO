import cv2
from insightface.app import FaceAnalysis

# 1. Initialize professional pipeline
app = FaceAnalysis(name='buffalo_l')
# If you eventually get your GPU drivers working, change ctx_id to 0
app.prepare(ctx_id=0, det_size=(640, 640)) 

cap = cv2.VideoCapture(0) # Use 0 for your laptop camera

print("\n[READY] Running InsightFace Real-Time Test. Press 'q' to quit.")

while True:
    ret, frame = cap.read()
    if not ret: break

    # 2. Run the detection/embedding pipeline
    faces = app.get(frame)

    # 3. Visualize
    for face in faces:
        bbox = face.bbox.astype(int)
        # Draw box
        cv2.rectangle(frame, (bbox[0], bbox[1]), (bbox[2], bbox[3]), (0, 255, 0), 2)
        # Display label
        cv2.putText(frame, "Detected", (bbox[0], bbox[1]-10), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

    cv2.imshow("InsightFace Live Test", frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()