import urllib.request
import os
import cv2
import numpy as np

os.makedirs("test_assets", exist_ok=True)

# Download 2 high quality sample CC0/Public Domain faces
# Person A:
url_a = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80"
path_a = "test_assets/alice_selfie.jpg"

# Person B:
url_b = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80"
path_b = "test_assets/bob_selfie.jpg"

# Group Photo (Both Alice and Bob / others):
url_group = "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&auto=format&fit=crop&q=80"
path_group = "test_assets/event_group_photo.jpg"

# Scenery Photo (Zero faces):
url_scenery = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80"
path_scenery = "test_assets/event_scenery.jpg"

def download_file(url, target_path):
    print(f"Downloading {url} -> {target_path}")
    req = urllib.request.Request(
        url, 
        headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
    )
    with urllib.request.urlopen(req, timeout=15) as response, open(target_path, 'wb') as out_file:
        out_file.write(response.read())

try:
    download_file(url_a, path_a)
    download_file(url_b, path_b)
    download_file(url_scenery, path_scenery)
    
    # Also create a composite event photo containing Alice
    img_a = cv2.imread(path_a)
    if img_a is not None:
        # Save a duplicate/event version of Alice photo
        cv2.imwrite("test_assets/event_photo_with_alice.jpg", img_a)
        print("Generated event_photo_with_alice.jpg")
        
    img_b = cv2.imread(path_b)
    if img_b is not None:
        cv2.imwrite("test_assets/event_photo_with_bob.jpg", img_b)
        print("Generated event_photo_with_bob.jpg")

    # Create composite photo with both Alice and Bob side-by-side
    if img_a is not None and img_b is not None:
        h = min(img_a.shape[0], img_b.shape[0])
        w_a = int(img_a.shape[1] * (h / img_a.shape[0]))
        w_b = int(img_b.shape[1] * (h / img_b.shape[0]))
        resized_a = cv2.resize(img_a, (w_a, h))
        resized_b = cv2.resize(img_b, (w_b, h))
        composite = np.hstack((resized_a, resized_b))
        cv2.imwrite("test_assets/event_photo_alice_and_bob.jpg", composite)
        print("Generated composite event_photo_alice_and_bob.jpg")

    print("All test assets downloaded & prepared successfully!")
except Exception as e:
    print(f"Asset preparation error: {e}")
