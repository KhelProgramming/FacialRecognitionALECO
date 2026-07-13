import cv2
import time
import os
import numpy as np
from insightface.app import FaceAnalysis
from insightface.app.common import Face

class AISmokeTester:
    def __init__(self, test_image_path, iterations=50):
        """
        Initializes the profiler, extracts sub-models, and prepares the memory bank.
        """
        self.test_image_path = test_image_path
        self.iterations = iterations
        self.app = self._initialize_ai()
        
        # Extract internal sub-models for isolated testing
        self.det_model = None
        self.rec_model = None
        for name, model in self.app.models.items():
            if model.taskname == 'detection':
                self.det_model = model
            elif model.taskname == 'recognition':
                self.rec_model = model
        
        # Load the test frame
        self.img = cv2.imread(self.test_image_path)
        if self.img is None:
            print(f"[WARNING] Image '{test_image_path}' not found.")
            print("[WARNING] Generating a dummy static frame for testing instead.")
            self.img = np.random.randint(0, 255, (640, 640, 3), dtype=np.uint8)
        
        # Generate a massive dummy memory bank (1,000 employees) to test matching load
        self.dummy_embeddings = [np.random.rand(512).astype(np.float32) for _ in range(1000)]
        self.target_embedding = np.random.rand(512).astype(np.float32)
        
    def _initialize_ai(self):
        print("\n[SYSTEM] Booting AI Brain for Smoke Test...")
        safe_gpu_settings = {
            'device_id': 0,
            'cudnn_conv_algo_search': 'DEFAULT', 
            'cudnn_conv_use_max_workspace': '0'
        }
        app = FaceAnalysis(
            name='buffalo_s', 
            providers=['CUDAExecutionProvider', 'CPUExecutionProvider'],
            provider_options=[safe_gpu_settings, {}]
        )
        app.prepare(ctx_id=0, det_size=(320, 320))
        return app

    def run_test(self):
        print(f"\n[TEST] Running {self.iterations} iterations per stage. Warming up GPU...")
        
        # 0. WARMUP (GPUs are slow on the very first frame)
        self.app.get(self.img)
        
        # 1. TEST DETECTION
        start = time.perf_counter()
        for _ in range(self.iterations):
            bboxes, kpss = self.det_model.detect(self.img, max_num=0, metric='default')
        det_time = (time.perf_counter() - start) / self.iterations
        
        # Prepare a face object for the embedding test
        if bboxes is not None and len(bboxes) > 0:
            face = Face(bbox=bboxes[0], kps=kpss[0])
        else:
            # Mock a face if the dummy image contains no actual faces
            face = Face(bbox=np.array([100, 100, 200, 200], dtype=np.float32), 
                        kps=np.random.rand(5, 2).astype(np.float32))
        
        # 2. TEST EMBEDDING
        start = time.perf_counter()
        for _ in range(self.iterations):
            self.rec_model.get(self.img, face)
        embed_time = (time.perf_counter() - start) / self.iterations
        
        # 3. TEST MATCHING (Cosine Similarity loop)
        start = time.perf_counter()
        for _ in range(self.iterations):
            target = self.target_embedding.flatten()
            similarities = []
            for known_emb in self.dummy_embeddings:
                # The raw math matching function
                sim = np.dot(target, known_emb) / (np.linalg.norm(target) * np.linalg.norm(known_emb))
                similarities.append(sim)
            _ = np.argmax(similarities)
        match_time = (time.perf_counter() - start) / self.iterations
        
        self._print_report(det_time, embed_time, match_time)

    def _print_report(self, det, embed, match):
        total = det + embed + match
        
        print("\n" + "="*50)
        print(" 🚀 AI PIPELINE PROFILER RESULTS (Per Frame)")
        print("="*50)
        print(f" 1. Detection Time : {det*1000:>7.2f} ms ({det/total*100:.1f}%)")
        print(f" 2. Embedding Time : {embed*1000:>7.2f} ms ({embed/total*100:.1f}%)")
        print(f" 3. Matching Time  : {match*1000:>7.2f} ms ({match/total*100:.1f}%) [1000 faces]")
        print("-" * 50)
        print(f" TOTAL LATENCY     : {total*1000:>7.2f} ms")
        print(f" MAX FRAME RATE    : {1/total:>7.1f} FPS")
        print("="*50)
        
        print("\n[ENGINEERING ANALYSIS]")
        if det > embed and det > match:
            print("-> Detection is your current bottleneck.")
            print("   Fix: Lowering 'det_size' in app.prepare() to (320, 320) will drastically speed this up with a slight hit to long-distance accuracy.")
        elif embed > det and embed > match:
            print("-> Embedding is your bottleneck.")
            print("   Fix: This is expected. Buffalo_l extracts a massive 512-point vector for high accuracy. To speed this up, you would need to swap to a lighter model architecture.")
        else:
            print("-> Matching is your bottleneck.")
            print("   Fix: Your dataset is incredibly large. Standard Python for-loops are slowing you down. You will need to fully vectorize the numpy math or use a database like FAISS.")
        print("\n")

if __name__ == "__main__":
    # Point this to a real image from your dataset to make the test authentic
    # Feel free to change the path if you grab a different image!
    TEST_IMAGE = os.path.join(os.path.dirname(__file__), "dataset", "Corplan", "IT", "michael_belga", "1783245039547_U.png") 
    
    profiler = AISmokeTester(test_image_path=TEST_IMAGE, iterations=50)
    profiler.run_test()