"""Save the selected models in the format the website loads.

Run from the repository root after changing RUNS in evaluate_best.py:
    python src/quickdraw/export_web.py
"""

import base64
import json

import numpy as np
import torch
from torch import fx, nn

from evaluate_best import ROOT, RUNS, load_model
from nn_config import CATEGORIES

MODELS_PATH = ROOT / "frontend" / "src" / "data" / "models.json"
CHECK_PATH = ROOT / "frontend" / "tests" / "model-check.json"


def encode(tensor):
    return base64.b64encode(tensor.detach().numpy().astype("<f4").tobytes()).decode("ascii")


def describe_layer(layer):
    """Return the settings and weights the website needs, or None for layers that only matter in training."""
    if isinstance(layer, nn.Dropout):
        return None
    if isinstance(layer, nn.Flatten):
        return {"type": "flatten"}
    if isinstance(layer, nn.ReLU):
        return {"type": "relu"}
    if isinstance(layer, nn.Linear) and layer.bias is not None:
        return {"type": "linear", "outputs": layer.out_features,
                "weight": encode(layer.weight), "bias": encode(layer.bias)}
    if isinstance(layer, nn.MaxPool2d) and layer.kernel_size == layer.stride == 2 and layer.padding == 0:
        return {"type": "pool"}
    if (isinstance(layer, nn.Conv2d) and layer.bias is not None and layer.stride == (1, 1)
            and layer.dilation == (1, 1) and layer.groups == 1 and layer.padding_mode == "zeros"
            and layer.kernel_size[0] == layer.kernel_size[1] and layer.padding[0] == layer.padding[1]):
        return {"type": "conv", "outputs": layer.out_channels, "kernel": layer.kernel_size[0],
                "padding": layer.padding[0], "weight": encode(layer.weight), "bias": encode(layer.bias)}
    raise ValueError(f"The website can't run {layer} yet. Add it here and in frontend/src/utils/neuralNetwork.ts.")


def describe_model(model):
    """List the layers in the order the model runs them."""
    layers = []
    previous = None
    for node in fx.symbolic_trace(model).graph.nodes:
        if node.op == "call_module" and node.args == (previous,):
            layers.append(describe_layer(model.get_submodule(node.target)))
        elif node.op not in ("placeholder", "output"):
            raise ValueError(f"The website can only run layers one after another, but found: {node.format_node()}")
        previous = node
    return [layer for layer in layers if layer]


def main():
    models = {name: load_model(name, run_dir, "cpu")[0] for name, run_dir in RUNS.items()}
    exported = {name: describe_model(model) for name, model in models.items()}
    MODELS_PATH.write_text(json.dumps({"categories": CATEGORIES, **exported}) + "\n", encoding="utf-8")

    # Save a few answers from PyTorch, so npm test can check that the website gives the same ones.
    images = np.random.default_rng(0).integers(0, 256, size=(3, 28, 28), dtype=np.uint8)
    images[1, :14] = 0
    images[2, :, 7:21] = 0
    batch = torch.from_numpy(images).float().unsqueeze(1) / 255.0
    with torch.no_grad():
        answers = {name: model(batch).softmax(dim=1).tolist() for name, model in models.items()}
    CHECK_PATH.write_text(json.dumps({"images": images.reshape(3, -1).tolist(), **answers}) + "\n", encoding="utf-8")
    print(f"Saved {', '.join(models)} to {MODELS_PATH}")


if __name__ == "__main__":
    main()
