"""Shared training and validation operations for the classifiers."""

import torch


def run_epoch(model, loader, loss_function, device, optimizer=None):
    training = optimizer is not None
    model.train(training)

    # reset metrics
    total_loss = 0.0
    correct = 0
    total = 0

    with torch.set_grad_enabled(training):
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)

            if training:
                optimizer.zero_grad()
            scores = model(images)
            loss = loss_function(scores, labels)
            if training:
                loss.backward()
                optimizer.step()

            count = labels.size(0)
            total_loss += loss.item() * count
            # count correct predictions
            correct += (scores.argmax(dim=1) == labels).sum().item()
            total += count

    if total == 0:
        raise ValueError("Cannot run an epoch on an empty dataset")
    return total_loss / total, correct / total
