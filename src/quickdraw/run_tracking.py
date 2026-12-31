"""Save training run settings, metrics, and the best model."""

from datetime import datetime
import json
from pathlib import Path

import torch

from data_loader import DATA_DIR
from nn_config import (
    BATCH_SIZE,
    CATEGORIES,
    LEARNING_RATE,
    MAX_EPOCHS,
    MODEL_TYPE,
    PATIENCE,
    SAMPLES_PER_CATEGORY,
    SEED,
    TRAIN_COUNT,
    VALIDATION_COUNT,
)

RESULTS_DIR = Path(__file__).resolve().parents[2] / "results"


def save_json(path, data):
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def load_metadata(data_dir):
    with (data_dir / "metadata.json").open(encoding="utf-8") as file:
        return json.load(file)


def save_data_metadata(output_dir):
    metadata = {
        "categories": CATEGORIES,
        "seed": SEED,
        "samples_per_category": SAMPLES_PER_CATEGORY,
        "selection": f"first {SAMPLES_PER_CATEGORY} drawings from each category file",
        "train_per_category": TRAIN_COUNT,
        "validation_per_category": VALIDATION_COUNT,
        "test_per_category": SAMPLES_PER_CATEGORY - TRAIN_COUNT - VALIDATION_COUNT,
    }
    save_json(output_dir / "metadata.json", metadata)


def create_run(architecture, run_prefix, device):
    metadata = load_metadata(DATA_DIR)

    run_name = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    output_dir = RESULTS_DIR / MODEL_TYPE / f"{run_prefix}_{run_name}"
    output_dir.mkdir(parents=True, exist_ok=False)
    settings = {
        "model_type": MODEL_TYPE,
        **architecture,
        "batch_size": BATCH_SIZE,
        "learning_rate": LEARNING_RATE,
        "max_epochs": MAX_EPOCHS,
        "patience": PATIENCE,
        "seed": SEED,
        "device": str(device),
        "data_metadata": metadata,
        "samples_per_category": None,
        "split_selection": "all prepared examples",
    }
    save_json(output_dir / "settings.json", settings)
    return output_dir


def save_history(output_dir, history, epoch, train_loss, train_accuracy, validation_loss, validation_accuracy):
    history.append({
        "epoch": epoch,
        "train_loss": train_loss,
        "train_accuracy": train_accuracy,
        "validation_loss": validation_loss,
        "validation_accuracy": validation_accuracy,
    })
    save_json(output_dir / "history.json", history)


def save_checkpoint(output_dir, model, architecture, epoch, validation_loss):
    checkpoint = {
        "model_state_dict": model.state_dict(),
        "model_type": MODEL_TYPE,
        **architecture,
        "categories": CATEGORIES,
        "epoch": epoch,
        "validation_loss": validation_loss,
    }
    torch.save(checkpoint, output_dir / f"best_{MODEL_TYPE}.pt")
