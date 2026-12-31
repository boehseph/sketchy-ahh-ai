"""Local HTTP API for comparing CNN and MLP drawing predictions.

Run from the repository root:
    python src/quickdraw/server.py

Set QUICKDRAW_CNN_MODEL_PATH or QUICKDRAW_MLP_MODEL_PATH to use different checkpoints.
"""

import json
import os
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Optional

from predictor import QuickDrawPredictor

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CNN_MODEL_PATH = PROJECT_ROOT / "results" / "cnn" / "kernel5_20261125_003111_419607" / "best_cnn.pt"
DEFAULT_MLP_MODEL_PATH = PROJECT_ROOT / "results" / "mlp" / "mlp_20261125_060433_820196" / "best_mlp.pt"
cnn_predictor: Optional[QuickDrawPredictor] = None
mlp_predictor: Optional[QuickDrawPredictor] = None


def get_predictor(model_type: str) -> QuickDrawPredictor:
    """Load each selected model on its first request."""
    global cnn_predictor, mlp_predictor

    if model_type == "cnn":
        if cnn_predictor is None:
            path = Path(os.environ.get("QUICKDRAW_CNN_MODEL_PATH", DEFAULT_CNN_MODEL_PATH))
            cnn_predictor = QuickDrawPredictor(path)
        return cnn_predictor

    if model_type == "mlp":
        if mlp_predictor is None:
            path = Path(os.environ.get("QUICKDRAW_MLP_MODEL_PATH", DEFAULT_MLP_MODEL_PATH))
            mlp_predictor = QuickDrawPredictor(path)
        return mlp_predictor

    raise ValueError(f"Unsupported model type: {model_type}")


class PredictionHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: HTTPStatus, body: dict) -> None:
        encoded_body = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(encoded_body)))
        self.send_header("Access-Control-Allow-Origin", "http://localhost:5173")
        self.end_headers()
        self.wfile.write(encoded_body)

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "http://localhost:5173")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self) -> None:
        if self.path != "/api/predict":
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            payload = json.loads(self.rfile.read(content_length))
            pixels = payload["pixels"]
            predictions = {
                "cnn": get_predictor("cnn").predict(pixels),
                "mlp": get_predictor("mlp").predict(pixels),
            }
            self._send_json(HTTPStatus.OK, predictions)
        except (KeyError, TypeError, ValueError, json.JSONDecodeError) as error:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
        except FileNotFoundError as error:
            self._send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": str(error)})
        except Exception:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "The models could not classify this drawing."})

    def log_message(self, format: str, *args: object) -> None:
        """Keep normal development output focused on prediction errors."""


def main() -> None:
    server = ThreadingHTTPServer(("127.0.0.1", 8000), PredictionHandler)
    print("Quick Draw comparison API running at http://127.0.0.1:8000")
    server.serve_forever()


if __name__ == "__main__":
    main()
