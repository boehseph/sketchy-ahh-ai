"""Download Quick, Draw! bitmap samples for data preparation."""

from pathlib import Path
from urllib.request import urlopen

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
BASE_URL = "https://storage.googleapis.com/quickdraw_dataset/full/numpy_bitmap/"


def download_drawings(category, count):

    url = BASE_URL + category + ".npy"

    with urlopen(url, timeout=60) as response:
        # The header tells us the size and type of the array stored in the file.
        np.lib.format.read_magic(response) 
        shape, fortran_order, dtype = np.lib.format.read_array_header_1_0(response)
        if (len(shape) != 2 or shape[1] != 784 or shape[0] < count or fortran_order or dtype != np.uint8):
            raise ValueError(f"Unexpected array format for {category}: {shape}, {dtype}")

        # Each drawing has 784 pixels, with one byte per pixel.
        raw = response.read(count * 784)
    
    # convert to numpy array
    drawings = np.frombuffer(raw, dtype=np.uint8).reshape(count, 28, 28)
    return drawings


