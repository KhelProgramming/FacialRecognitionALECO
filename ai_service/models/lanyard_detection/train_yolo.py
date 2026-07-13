import os
import argparse
from ultralytics import YOLO
import shutil
import torch

def train_lanyard_detector(epochs=50, batch_size=16, img_size=640):
    # Bale kukunin natin yung absolute path para sure na hindi maliligaw si Python 
    # kapag hinanap nya yung dataset natin.
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    CONFIG_PATH = os.path.join(BASE_DIR, "data.yaml")
    
    print("\n[GPU MODE] Initializing Ultralytics YOLOv8 training sequence...")
    print(f"Loading configuration from: {CONFIG_PATH}")

    # Make sure nag-exist yung data.yaml bago tayo mag-proceed
    if not os.path.exists(CONFIG_PATH):
        print(f"[ERROR] Cannot find {CONFIG_PATH}. Please make sure you created the data.yaml file!")
        return

    # 1. Load the architecture weights
    # Gagamitin natin yung 'yolov8n.pt' (Nano) kasi ito yung pinakamagaan.
    # Super bilis nito sa GPU training, at kaya rin tumakbo smoothly sa CPU mamaya.
    print("Downloading/Loading YOLOv8 Nano base weights...")
    model = YOLO("yolov8n.pt")

    # 2. Trigger the training execution engine
    print(f"Starting training loop for {epochs} epochs on GPU...")
    model.train(
        data=CONFIG_PATH,
        epochs=epochs,
        batch=batch_size,
        imgsz=img_size,
        device=0,          # '0' tells PyTorch to use your first NVIDIA GPU via CUDA
        workers=2,         # Number of background threads to load images faster
        project=os.path.join(BASE_DIR, "runs"), # Dito ise-save yung mga training graphs at logs
        name="lanyard_detector_run",
        exist_ok=True      # Overwrites the folder if we train again so it stays clean
    )

    # 3. Export and locate the best weights file
    print("\n[TRAINING COMPLETE] Locating optimized weights...")
    
    # YOLO automatically saves the best performing model inside this specific path
    best_weights_source = os.path.join(BASE_DIR, "runs", "lanyard_detector_run", "weights", "best.pt")
    
    # Gagawa tayo ng 'weights' folder natin para malinis
    target_weights_dir = os.path.join(BASE_DIR, "weights")
    os.makedirs(target_weights_dir, exist_ok=True)
    
    target_weights_file = os.path.join(target_weights_dir, "best.pt")

    # Kung successful yung training, i-copy natin yung best.pt sa labas para madali kunin
    if os.path.exists(best_weights_source):
        shutil.copy(best_weights_source, target_weights_file)
        print(f"[SUCCESS] Target model file successfully generated and saved to: {target_weights_file}")
    else:
        print("[WARNING] Could not automatically migrate best.pt. Please check the 'runs/' directory manually.")

if __name__ == "__main__":
    # Setup natin yung terminal arguments para madali i-adjust yung epochs at batch size
    parser = argparse.ArgumentParser(description="Secure Gate Project: Lanyard Object Detector Training Utility")
    parser.add_argument("--epochs", type=int, default=50, help="Number of full training epochs over the dataset")
    parser.add_argument("--batch", type=int, default=16, help="Batch sizing parameter for GPU memory loading")
    args = parser.parse_args()

    train_lanyard_detector(epochs=args.epochs, batch_size=args.batch)