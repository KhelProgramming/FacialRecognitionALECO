import socket
import concurrent.futures

def check_ip_for_camera(ip, port=554, timeout=0.5):
    """
    Attempts to connect to Port 554 (RTSP) on a given IP.
    Returns the IP if successful, None if it fails.
    """
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
            s.connect((ip, port))
            return ip
    except:
        return None

def auto_detect_cctv_ip(base_ip="192.168.1."):
    print(f"\n[NETWORK] Scanning subnet {base_ip}x for active CCTV cameras...")
    
    # Generate a list of all 254 possible IP addresses on the local network
    ips_to_check = [f"{base_ip}{i}" for i in range(1, 255)]
    found_cameras = []

    # Use multi-threading so it scans all 254 IPs in less than 2 seconds
    with concurrent.futures.ThreadPoolExecutor(max_workers=50) as executor:
        results = executor.map(check_ip_for_camera, ips_to_check)
        
        for result in results:
            if result:
                found_cameras.append(result)

    if found_cameras:
        detected_ip = found_cameras[0]
        print(f"[SUCCESS] Camera detected at IP: {detected_ip}")
        return detected_ip
    else:
        print("[ERROR] No cameras found on the network.")
        return None

def build_rtsp_stream_url():
    # 1. Automatically find the camera's IP
    # Note: If your IT office uses a different network format (like 10.0.0.x), change it here!
    camera_ip = auto_detect_cctv_ip(base_ip="192.168.1.") 
    
    if not camera_ip:
        print("Falling back to local laptop webcam (0)...")
        return 0 # Fallback to local webcam so your code doesn't crash

    # 2. Add your specific camera credentials here
    USERNAME = "admin"
    PASSWORD = "YourSecretPassword123"
    
    # 3. Assemble the final string (This example uses the Hikvision format)
    rtsp_url = f"rtsp://{USERNAME}:{PASSWORD}@{camera_ip}:554/Streaming/Channels/101"
    
    print(f"[NETWORK] Auto-generated RTSP Link: {rtsp_url}")
    return rtsp_url

if __name__ == "__main__":
    # Test the scanner
    final_video_source = build_rtsp_stream_url()