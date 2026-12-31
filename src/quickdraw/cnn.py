"""A small LeNet-inspired classifier for Quick, Draw! images."""

from torch import nn

from nn_config import KERNEL_SIZE


class QuickDrawCNN(nn.Module):
    def __init__(self, num_classes, kernel_size=KERNEL_SIZE):
        super().__init__()
        padding = kernel_size // 2

        self.conv1 = nn.Conv2d(1, 6, kernel_size, padding=padding)
        self.conv2 = nn.Conv2d(6, 16, kernel_size, padding=padding)
        self.relu = nn.ReLU()
        self.pool = nn.MaxPool2d(2)
        self.flatten = nn.Flatten()
        self.fc1 = nn.Linear(16 * 7 * 7, 120)
        self.output = nn.Linear(120, num_classes)

    def forward(self, images):
        images = self.pool(self.relu(self.conv1(images)))
        images = self.pool(self.relu(self.conv2(images)))
        images = self.flatten(images)
        images = self.relu(self.fc1(images))
        return self.output(images)
