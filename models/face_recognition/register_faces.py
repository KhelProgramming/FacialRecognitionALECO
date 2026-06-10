import os 
import pickle
import argparse
import cv2


def register_cpu_modes(dataset_dir, output_db_dir):
    # bale ang ginagawa lang netong function is mag lo-loop through sya sa dataset folder
    # then mag e-extract lang ng dimensions ng mukha gamit face_recognition library then
    # save as a pickle file

    # model is: hog

    try: 
        import face_recognition
    except ImportError:
        return "face_recognition library not found. Please install it using 'pip install face_recognition'"

    known_encodings =[] 
    known_names = []

    # bale digdi kaya ang expected structure nya is: dataset_dir/employee_name/image.jpg
    for person_name in os.listdir(dataset_dir):
        person_dir = os.path.join(dataset_dir, person_name)

        if not os.path.isdir(person_dir):
            continue

        print(f"Processing {person_name}...")

        for img_name in os.listdir(person_dir):
            img_path = os.path.join(person_dir, img_name)
            image = cv2.imread(img_path)

            if image is None:
                print(f"Warning: Failed to load image {img_path}")
                continue
            
            # conversion lang muna ng rgb image kasi yung cv2 naka bgr format and ang face_recognition naka rgb so...
            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

            # detect muna ng mukha gamit hog model pero we can just change this later on to mediapipe
            face_locations = face_recognition.face_locations(rgb_image, model="hog")

            encodings = face_recognition.face_encodings(rgb_image, face_locations)

            if len(encodings) > 0:
                known_encodings.append(encodings[0])
                known_names.append(person_name)
                print(f"Successfully registered {person_name}")
            else:
                print(f"Warning: No face detected in {img_path}")
            
    
    os.makedirs(output_db_dir, exist_ok=True)
    output_file = os.path.join(output_db_dir, "cpu_face_encodings.pkl")

    with open(output_file, "wb") as f:
        pickle.dump({"encodings": known_encodings, "names": known_names}, f)

    print(f"Database saved to {output_file}")


def register_gpu_modes(dataset_dir, output_db_dir):
    try: 
        from deepface import DeepFace
    except ImportError:
        print("deepface library not found. Please install it using 'pip install deepface'")
        return

    try:
        # 1. Safely grab the first employee folder name (e.g., 'johann_buere')
        all_folders = [f for f in os.listdir(dataset_dir) if os.path.isdir(os.path.join(dataset_dir, f))]
        if not all_folders:
            print(f"[ERROR] No employee folders found inside {dataset_dir}")
            return
            
        first_folder_name = all_folders[0]
        first_folder_path = os.path.join(dataset_dir, first_folder_name)
        
        # 2. Safely grab the first image file inside that employee's folder
        all_images = [img for img in os.listdir(first_folder_path) if img.lower().endswith(('.png', '.jpg', '.jpeg'))]
        if not all_images:
            print(f"[ERROR] No images found inside folder: {first_folder_path}")
            return
            
        first_image_name = all_images[0]
        
        # 3. Combine them to get the absolute path to a real image file
        first_img_path = os.path.join(first_folder_path, first_image_name)
        
        print(f"Validating GPU mode using sample image: {first_img_path}")

        # 4. Run the representation profile
        DeepFace.represent(
            img_path=first_img_path,
            model_name="ArcFace",
            detector_backend="retinaface",
            enforce_detection=False
        )
    
        # 5. Build the master representations file directly inside the dataset folder
        _ = DeepFace.find(
            img_path=first_img_path,
            db_path=dataset_dir,
            model_name="ArcFace",
            detector_backend="retinaface",
            enforce_detection=False,
            silent=True
        )

        print(f"\n[SUCCESS] GPU representation database successfully created directly inside: {dataset_dir}")
    
    except Exception as e:
        print(f"\n[ERROR] Failed to generate GPU representation: {e}")

# Main block executor wrapper to prevent the initialization sequences from automatically running if imported elsewhere
if __name__ == "__main__":
    # Instantiate the command line argument manager container to listen for explicit incoming user execution flags
    parser = argparse.ArgumentParser(
        description="Secure Gate Project: Dual-Mode Face Registration Utility"
    )
    # Configure an option --mode that strictly accepts either "cpu" or "gpu", defaulting to "cpu" if left unspecified
    parser.add_argument(
        "--mode",
        type=str,
        default="cpu",
        choices=["cpu", "gpu"],
        help="Target optimization layout ('cpu' or 'gpu')",
    )
    args = (
        parser.parse_args()
    )  # Process all provided terminal inputs and bind them neatly to properties inside the args object

    BASE_DIR = os.path.dirname(
        os.path.abspath(__file__)
    )  # Extract the absolute path of the directory containing this specific script file
    DATASET_PATH = os.path.join(
        BASE_DIR, "dataset"
    )  # Set up an explicit, hard path pointing to the 'dataset/' subfolder dynamically
    DB_PATH = os.path.join(
        BASE_DIR, "employee_db"
    )  # Set up an explicit, hard path pointing to the 'employee_db/' subfolder dynamically

    # Check if the dataset directory does not exist yet, or check if it is completely empty of employee records
    if not os.path.exists(DATASET_PATH) or len(os.listdir(DATASET_PATH)) == 0:
        # Dynamically build a sample template path structure to visually teach the user how to align files
        os.makedirs(
            os.path.join(DATASET_PATH, "sample_employee"), exist_ok=True
        )
        print(
            f"Dataset folder was missing or empty. Created a structure at: {DATASET_PATH}"
        )  # Print path feedback
        print(
            "Please drop your employee folders containing their photos inside it before running again."
        )  # Guide instructions
    else:
        # Route execution explicitly based on what flag configuration was passed in during the initial terminal invocation
        if args.mode == "cpu":
            register_cpu_modes(
                DATASET_PATH, DB_PATH
            )  # Execute the CPU pipeline loop path using the assigned directories
        elif args.mode == "gpu":
            register_gpu_modes(
                DATASET_PATH, DB_PATH
            )  # Execute the GPU pipeline path using the dataset directory tree