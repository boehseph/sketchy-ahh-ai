"""Load a Quick Draw CNN or MLP checkpoint and classify a drawing."""

from pathlib import Path
from typing import Dict, List, Union

import numpy as np
import torch

from cnn import QuickDrawCNN
from mlp import QuickDrawMLP


class QuickDrawPredictor:
    """Reusable prediction wrapper for CNN and MLP checkpoints created by train.py."""

    def __init__(self, checkpoint_path: Path):
        if not checkpoint_path.is_file():
            raise FileNotFoundError(f"Model checkpoint was not found: {checkpoint_path}")

        try:
            checkpoint = torch.load(checkpoint_path, map_location="cpu", weights_only=True)
        except TypeError:
            checkpoint = torch.load(checkpoint_path, map_location="cpu")

        self.categories = checkpoint["categories"]
        model_type = checkpoint["model_type"]
        if model_type == "cnn":
            self.model = QuickDrawCNN(
                num_classes=len(self.categories),
                kernel_size=checkpoint["kernel_size"],
            )
        elif model_type == "mlp":
            self.model = QuickDrawMLP(
                num_classes=len(self.categories),
                hidden_layers=checkpoint["hidden_layers"],
            )
        else:
            raise ValueError(f"Unsupported model type: {model_type}")

        self.model.load_state_dict(checkpoint["model_state_dict"])
        self.model.eval()

    def predict(self, pixels: list[int]) -> List[Dict[str, Union[float, str]]]:
        """Return the three most likely categories, best first."""
        if len(pixels) != 28 * 28:
            raise ValueError("Expected exactly 784 pixels for a 28 × 28 drawing.")
        if any(not isinstance(pixel, int) or not 0 <= pixel <= 255 for pixel in pixels):
            raise ValueError("Each pixel must be an integer from 0 to 255.")

        image = np.asarray(pixels, dtype=np.float32).reshape(1, 1, 28, 28) / 255.0
        with torch.no_grad():
            scores = self.model(torch.from_numpy(image))
            probabilities = torch.softmax(scores, dim=1)[0]
            top = probabilities.topk(3)

        return [
            {"label": self.categories[index], "confidence": confidence}
            for confidence, index in zip(top.values.tolist(), top.indices.tolist())
        ]
