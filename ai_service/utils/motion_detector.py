import cv2

class MotionDetector:
    """
    A lightweight gatekeeper that checks for pixel changes between frames.
    """
    def __init__(self, sensitivity=3000):
        # The number of pixels that need to change to trigger the AI
        self.sensitivity = sensitivity 
        self.previous_frame = None

    def has_motion(self, frame):
        # Convert to grayscale and blur it to ignore tiny camera static
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        gray = cv2.GaussianBlur(gray, (21, 21), 0)

        # If this is the very first frame, save it and wake up the AI just in case
        if self.previous_frame is None:
            self.previous_frame = gray
            return True 

        # Subtract the previous frame from the current frame
        frame_delta = cv2.absdiff(self.previous_frame, gray)
        
        # Any pixel that changed by more than 25 shades of gray becomes pure white (255)
        thresh = cv2.threshold(frame_delta, 25, 255, cv2.THRESH_BINARY)[1]
        
        # Save the current frame for the next check
        self.previous_frame = gray

        # Count the white pixels
        motion_score = cv2.countNonZero(thresh)
        
        # Return True if the motion score beats our sensitivity limit
        return motion_score > self.sensitivity