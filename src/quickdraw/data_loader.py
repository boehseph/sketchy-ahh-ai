"""Load prepared Quick, Draw! drawings for CNN training and validation."""

from pathlib import Path
import numpy as np
import torch
from torch.utils.data import DataLoader, Dataset
from nn_config import BATCH_SIZE

DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "prepared"


class DrawingDataset(Dataset):
    def __init__(self, file_path):
        with np.load(file_path) as data:
            self.images = data["images"]
            self.labels = data["labels"]


    def __len__(self):
        return len(self.labels)

    def __getitem__(self, index):
        # Convert one image to floats in [0, 1] and add its grayscale channel.
        image = torch.from_numpy(self.images[index].copy()).float().unsqueeze(0) / 255.0
        label = int(self.labels[index])
        return image, label


def create_data_loaders(batch_size=BATCH_SIZE):
    training_data = DrawingDataset(DATA_DIR / "train.npz")
    validation_data = DrawingDataset(DATA_DIR / "validation.npz")

    train_loader = DataLoader(training_data, batch_size=batch_size, shuffle=True)
    validation_loader = DataLoader(validation_data, batch_size=batch_size, shuffle=False)
    return train_loader, validation_loader


