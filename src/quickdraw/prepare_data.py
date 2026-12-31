"""Prepare a small, reproducible Quick, Draw! classification dataset."""

import numpy as np
from download_data import ROOT, download_drawings
from nn_config import CATEGORIES, SAMPLES_PER_CATEGORY, TRAIN_COUNT, VALIDATION_COUNT, SEED
from run_tracking import save_data_metadata

def main():
    random = np.random.default_rng(SEED)
    splits = { # image 28x28 pixels, true labels, and source indices
        "train": {"images": [], "labels": [], "source_indices": []},
        "validation": {"images": [], "labels": [], "source_indices": []},
        "test": {"images": [], "labels": [], "source_indices": []},
    }

    for label, category in enumerate(CATEGORIES):
        # download preview and save to file
        print(f"Downloading {category}...", flush=True)
        images = download_drawings(category, SAMPLES_PER_CATEGORY)

        # shuffle the indices
        indices = random.permutation(SAMPLES_PER_CATEGORY)
        category_splits = {
            "train": indices[:TRAIN_COUNT],
            "validation": indices[TRAIN_COUNT:TRAIN_COUNT + VALIDATION_COUNT],
            "test": indices[TRAIN_COUNT + VALIDATION_COUNT:],
        }

        # add the data to the splits
        for name, selected in category_splits.items():
            splits[name]["images"].append(images[selected])
            splits[name]["labels"].append(np.full(len(selected), label, dtype=np.int64))
            splits[name]["source_indices"].append(selected)

    # create output directory if it doesn't exist
    output_dir = ROOT / "data" / "prepared"
    output_dir.mkdir(parents=True, exist_ok=True)

    for name, data in splits.items():
        # concatenate into 1 numpy array
        images = np.concatenate(data["images"])
        labels = np.concatenate(data["labels"])
        source_indices = np.concatenate(data["source_indices"])

        np.savez(output_dir / f"{name}.npz",
                 images=images,
                 labels=labels,
                 source_indices=source_indices)
        print(f"Saved {name}: {len(labels)} drawings, images shape {images.shape}")

    save_data_metadata(output_dir)
    print(f"Saved label mapping and settings to {output_dir / 'metadata.json'}")


if __name__ == "__main__":
    main()
