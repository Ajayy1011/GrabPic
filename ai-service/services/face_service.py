import cv2
import numpy as np
import os
import logging
from typing import List, Dict, Any, Optional

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("face_service")

class FaceService:
    def __init__(self, model_name: str = "buffalo_l"):
        self.model_name = model_name
        self.app = None
        self.is_ready = False
        self._initialize_model()

    def _initialize_model(self):
        try:
            logger.info(f"Initializing InsightFace FaceAnalysis with model '{self.model_name}'...")
            import insightface
            from insightface.app import FaceAnalysis

            # Prepare FaceAnalysis with CPUExecutionProvider
            self.app = FaceAnalysis(
                name=self.model_name,
                providers=['CPUExecutionProvider']
            )
            self.app.prepare(ctx_id=0, det_size=(640, 640))
            self.is_ready = True
            logger.info("InsightFace model loaded and initialized successfully!")
        except Exception as e:
            logger.error(f"Failed to load InsightFace model: {str(e)}")
            self.is_ready = False
            self.app = None

    def process_image(self, image_bytes: bytes) -> List[Dict[str, Any]]:
        """
        Process raw image bytes, detect all faces, and extract bounding boxes, confidence, and 512-D normalized embeddings.
        """
        if not self.is_ready or self.app is None:
            # Try reinitializing
            self._initialize_model()
            if not self.is_ready or self.app is None:
                raise RuntimeError("Face analysis model is not ready or failed to initialize.")

        if not image_bytes:
            raise ValueError("Empty image data received.")

        # Decode image bytes to OpenCV numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("Could not decode image. Unsupported or corrupted format.")

        # Perform face detection and recognition
        faces = self.app.get(img)
        
        results = []
        for face in faces:
            # Extract embedding (512-D float)
            raw_embedding = face.embedding
            norm = np.linalg.norm(raw_embedding)
            normed_embedding = (raw_embedding / (norm + 1e-10)).tolist() if norm > 0 else raw_embedding.tolist()

            # Extract bounding box [x1, y1, x2, y2]
            bbox = face.bbox.astype(int).tolist() if hasattr(face, 'bbox') else [0, 0, 0, 0]
            confidence = float(face.det_score) if hasattr(face, 'det_score') else 0.0

            results.append({
                "embedding": normed_embedding,
                "bounding_box": {
                    "x1": max(0, bbox[0]),
                    "y1": max(0, bbox[1]),
                    "x2": max(0, bbox[2]),
                    "y2": max(0, bbox[3])
                },
                "confidence": round(confidence, 4)
            })

        logger.info(f"Detected {len(results)} face(s) in image.")
        return results

# Global singleton instance
face_service_instance = FaceService()
