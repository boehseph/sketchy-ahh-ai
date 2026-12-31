# Sketchy Ahh AI

A drawing game where two neural networks, a CNN and an MLP, race to recognize your doodles. You get six words and 20 seconds for each.

Made by Boeh Remtulla, Anushka Tankala and Aaryan Biradar. It began as our final project for COMP 4102 at Carleton University.

Both models were trained in PyTorch on 67 categories and run in the browser, so there is no server and drawings never leave your device.

## Run the website locally

You need [Node.js](https://nodejs.org) 24 or newer.

```sh
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. Run `npm test` in the same folder to check that everything works.

## Change the models

1. Set up Python from the repository root (macOS/Linux):

   ```sh
   python3 -m venv .venv
   source .venv/bin/activate
   python -m pip install -r requirements.txt
   ```

2. Download the drawings. This only needs doing once:

   ```sh
   python src/quickdraw/prepare_data.py
   ```

3. Choose the settings in `src/quickdraw/nn_config.py`, then train. The result is saved in a new folder in `results/`:

   ```sh
   python src/quickdraw/train.py
   ```

4. Put that folder's name in `RUNS` in `src/quickdraw/evaluate_best.py`, then save the models for the website:

   ```sh
   python src/quickdraw/export_web.py
   ```

5. Run `npm test` in `frontend`. It checks that the website gives the same answers as PyTorch.

Git ignores new folders in `results/`. Add the one you chose with `git add -f results/cnn/FOLDER_NAME`.

If you change the list of categories, also update the words in `frontend/src/constants/game.ts` and the example drawings in `frontend/src/data/examples.json`. The tests fail until they match.

## Update the live website

Push to `main`. GitHub tests the site and puts the new version online within a few minutes. If a test fails, the old version stays up. You can follow along in the repository's Actions tab.

## Credits

Inspired by Google's [Quick, Draw!](https://quickdraw.withgoogle.com) Not affiliated with Google.

Doodles from the [Quick, Draw! Dataset](https://github.com/googlecreativelab/quickdraw-dataset) by Google, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), resized and colored.
