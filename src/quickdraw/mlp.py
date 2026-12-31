"""A configurable fully connected classifier for Quick, Draw! drawings."""

from torch import nn

class QuickDrawMLP(nn.Module):
    def __init__(self, num_classes, hidden_layers):
        super().__init__()

        self.flatten = nn.Flatten()
        layers = []
        input_size = 28 * 28

        for nodes in hidden_layers:
            layers.append(nn.Linear(input_size, nodes))
            layers.append(nn.ReLU())
            input_size = nodes

        layers.append(nn.Linear(input_size, num_classes))
        self.network = nn.Sequential(*layers)

    def forward(self, images):
        images = self.flatten(images)
        return self.network(images)
