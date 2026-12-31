"""Check the prediction format the frontend relies on.

Run from the repository root:
    python src/quickdraw/test_predictor.py
"""

import unittest

from server import get_predictor


class PredictorTest(unittest.TestCase):
    def test_returns_three_guesses_best_first(self):
        for model_type in ("cnn", "mlp"):
            with self.subTest(model_type):
                predictor = get_predictor(model_type)
                guesses = predictor.predict([0] * 392 + [255] * 392)
                confidences = [guess["confidence"] for guess in guesses]

                self.assertEqual(len({guess["label"] for guess in guesses}), 3)
                self.assertEqual(confidences, sorted(confidences, reverse=True))


if __name__ == "__main__":
    unittest.main()
