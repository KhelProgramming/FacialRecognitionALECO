# core/vision_engine.py
from insightface.app.common import Face

class VisionEngine:
    """
    This is the processing factory. It takes a raw video frame, slices it up to find faces, 
    extracts their features, and asks the database who they are.
    """
    def __init__(self, shared_ai_model, face_database):
        self.app = shared_ai_model
        self.database = face_database
        
        # Inside the main AI Brain, there are separate mini-brains for finding faces (detection) 
        # and understanding faces (recognition). We isolate them here for speed.
        self.det_model = None
        self.rec_model = None
        for name, model in self.app.models.items():
            if model.taskname == 'detection':
                self.det_model = model
            elif model.taskname == 'recognition':
                self.rec_model = model

    def process_frame(self, frame):
        """
        This function takes a picture and returns a list of coordinates and names (e.g., [([x1, y1, x2, y2], "John Doe")]).
        """
        if frame is None: return []

        try:
            # First, the detection model searches the picture and returns boxes around every face it sees.
            bboxes, kpss = self.det_model.detect(frame, max_num=0, metric='default')
            if bboxes is None or len(bboxes) == 0:
                return [] # No faces found, return an empty list.
                
            results = []
            for i in range(len(bboxes)):
                # We bundle the face coordinates and landmark points into a Face object.
                bbox = bboxes[i][:4].astype(int)
                face = Face(bbox=bboxes[i][:4], kps=kpss[i], det_score=bboxes[i][4])
                
                # We feed this specific face patch to the recognition model to extract its mathematical embedding.
                self.rec_model.get(frame, face)
                # We then ask the database to check this embedding and tell us the person's name.
                name = self.database.recognize(face.embedding)
                
                # We bundle the coordinates and the name together and add it to our final list of results.
                results.append((bbox, name))
            return results
        except Exception as e:
            print(f"[AI ERROR] {e}")
            return []