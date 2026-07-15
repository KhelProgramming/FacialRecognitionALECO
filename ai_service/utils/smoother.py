# utils/smoother.py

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