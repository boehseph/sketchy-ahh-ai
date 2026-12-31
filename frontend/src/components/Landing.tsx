import doodles from '../assets/doodles.svg'
import { DRAWING_SECONDS, ROUND_COUNT } from '../constants/game'

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="landing">
      <main>
        <div className="landing-title">
          <img src={doodles} alt="" />
          <h1>Sketchy Ahh AI</h1>
        </div>
        <p className="landing-question">Can two neural networks recognize your doodles?</p>
        <p className="landing-text">
          Draw {ROUND_COUNT} things in under {DRAWING_SECONDS} seconds each. A CNN and an MLP, trained and tested
          on <a href="https://github.com/googlecreativelab/quickdraw-dataset">6.7 million real doodles</a>, race
          to guess what you're drawing.
        </p>
        <button className="block-button block-button-yellow" type="button" onClick={onStart}>Let's Draw!</button>
      </main>

      <footer>
        <p>Made by Boeh Remtulla, Anushka Tankala and Aaryan Biradar.</p>
        <p>Inspired by Google's <a href="https://quickdraw.withgoogle.com/">Quick, Draw!</a> Not affiliated with Google.</p>
        <p>
          Doodles from the <a href="https://github.com/googlecreativelab/quickdraw-dataset">Quick, Draw! Dataset</a> by
          Google, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, resized and colored.
        </p>
      </footer>
    </div>
  )
}

export default Landing
