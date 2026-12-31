"""Evaluate the selected CNN and MLP checkpoints on the same test set."""

from datetime import datetime
from pathlib import Path

import numpy as np
import torch
from torch.utils.data import DataLoader

from cnn import QuickDrawCNN
from data_loader import DATA_DIR, DrawingDataset
from mlp import QuickDrawMLP
from nn_config import CATEGORIES
from run_tracking import load_metadata, save_json

ROOT = Path(__file__).resolve().parents[2]
RUNS = {
    "cnn": ROOT / "results/cnn/kernel5_20261125_003111_419607",
    "mlp": ROOT / "results/mlp/mlp_20261125_060433_820196",
}
BATCH_SIZE = 256


def load_model(model_type, run_dir, device):
    # rebuild the model and load its saved weights
    checkpoint_path = run_dir / f"best_{model_type}.pt"
    checkpoint = torch.load(checkpoint_path, map_location=device, weights_only=True)
    if model_type == "cnn":
        model = QuickDrawCNN(len(CATEGORIES), checkpoint["kernel_size"])
    else:
        model = QuickDrawMLP(len(CATEGORIES), checkpoint["hidden_layers"])
    model.load_state_dict(checkpoint["model_state_dict"])
    model.to(device)
    model.eval()
    return model, checkpoint


def main():
    # load the test data and count examples in each category
    metadata = load_metadata(DATA_DIR)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    test_data = DrawingDataset(DATA_DIR / "test.npz")
    counts = np.bincount(test_data.labels, minlength=len(CATEGORIES))
    loader = DataLoader(test_data, batch_size=BATCH_SIZE, shuffle=False)

    results = {
        "test_examples": len(test_data),
        "test_per_category": metadata["test_per_category"],
        "data_metadata": metadata,
        "models": {},
    }

    for name, run_dir in RUNS.items():
        # test one model at a time
        model, checkpoint = load_model(name, run_dir, device)
        correct = torch.zeros(len(CATEGORIES), dtype=torch.int64)

        with torch.no_grad():
            for images, labels in loader:
                predictions = model(images.to(device)).argmax(dim=1).cpu()
                correct += torch.bincount(labels[predictions == labels], minlength=len(CATEGORIES))

        # calculate overall and per-category accuracy
        accuracy = correct.sum().item() / len(test_data)
        per_category = {}
        for i, category in enumerate(CATEGORIES):
            per_category[category] = correct[i].item() / int(counts[i])
        results["models"][name] = {
            "checkpoint": str(run_dir / f"best_{name}.pt"),
            "checkpoint_epoch": checkpoint["epoch"],
            "accuracy": accuracy,
            "per_category_accuracy": per_category,
        }
        print(f"{name.upper()} test accuracy: {accuracy:.2%}")

    # save both models' results in a new folder.
    output_dir = ROOT / "results" / "evaluation" / datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    output_dir.mkdir(parents=True, exist_ok=False)
    output = output_dir / "test_results.json"
    save_json(output, results)
    print(f"Tested {len(test_data)} drawings for each model; results saved to {output}")


if __name__ == "__main__":
    main()
