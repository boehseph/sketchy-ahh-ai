"""Train either the CNN or fully connected Quick, Draw! model."""

import torch
from torch import nn

from cnn import QuickDrawCNN
from data_loader import create_data_loaders
from mlp import QuickDrawMLP
from nn_config import (
    BATCH_SIZE,
    CATEGORIES,
    HIDDEN_LAYERS,
    KERNEL_SIZE,
    LEARNING_RATE,
    MAX_EPOCHS,
    MODEL_TYPE,
    PATIENCE,
    SEED,
)
from training import run_epoch
from run_tracking import create_run, save_checkpoint, save_history


def train_model():

    categories = CATEGORIES

    torch.manual_seed(SEED)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    if MODEL_TYPE == "cnn":
        model = QuickDrawCNN(num_classes=len(categories), kernel_size=KERNEL_SIZE)
        architecture = {"kernel_size": KERNEL_SIZE}
        run_prefix = f"kernel{KERNEL_SIZE}"
    else:
        model = QuickDrawMLP(num_classes=len(categories), hidden_layers=HIDDEN_LAYERS)
        architecture = {"hidden_layers": HIDDEN_LAYERS}
        run_prefix = "mlp"

    train_loader, validation_loader = create_data_loaders(BATCH_SIZE)
    model = model.to(device)
    loss_function = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=LEARNING_RATE)

    output_dir = create_run(architecture, run_prefix, device)

    best_loss = float("inf")
    epochs_without_improvement = 0
    history = []
    for epoch in range(1, MAX_EPOCHS + 1):
        train_loss, train_accuracy = run_epoch(model, train_loader, loss_function, device, optimizer)
        validation_loss, validation_accuracy = run_epoch(model, validation_loader, loss_function, device)
        save_history(output_dir, history, epoch, train_loss, train_accuracy, validation_loss, validation_accuracy)
        print(f"Epoch {epoch}: train loss {train_loss:.4f}, accuracy {train_accuracy:.3f}; "
              f"validation loss {validation_loss:.4f}, accuracy {validation_accuracy:.3f}", flush=True)

        if validation_loss < best_loss:
            best_loss = validation_loss
            epochs_without_improvement = 0
            save_checkpoint(output_dir, model, architecture, epoch, validation_loss)
        else:
            epochs_without_improvement += 1

        if epochs_without_improvement >= PATIENCE:
            print(f"Early stopping after {epoch} epochs.")
            break

    print(f"Results saved in {output_dir}")
    return output_dir


if __name__ == "__main__":
    train_model()
