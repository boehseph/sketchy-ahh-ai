"""Settings for dataset preparation and neural network training."""

CATEGORIES = [
    "airplane", "angel", "ant", "axe", "banana", "bat", "beach", "bed",
    "bee", "book", "cake", "camera", "candle", "car", "cat", "chair",
    "cloud", "compass", "crayon", "diamond", "dog", "donut", "door", "eye",
    "feather", "fence", "flower", "fork", "frog", "hammer", "hat",
    "headphones", "helmet", "horse", "hospital", "key", "ladder", "knife",
    "mailbox", "lollipop", "marker", "monkey", "moon", "mountain", "mouse",
    "mug", "mushroom", "ocean", "octopus", "owl", "pants", "peanut", "piano",
    "pig", "pillow", "pizza", "radio", "rain", "scissors", "shark", "spider",
    "star", "tent", "toothbrush", "train", "tree", "whale",
]

SAMPLES_PER_CATEGORY = 100000
TRAIN_COUNT = 80000
VALIDATION_COUNT = 10000

# Settings for a single training run.
BATCH_SIZE = 67
LEARNING_RATE = 0.01
MODEL_TYPE = "cnn"  # Choose "cnn" or "mlp" before training.
KERNEL_SIZE = 3
HIDDEN_LAYERS = [256, 128, 64]
MAX_EPOCHS = 67
PATIENCE = 3
SEED = 67
