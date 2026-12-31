import { DRAWING_SECONDS, ROUND_COUNT } from '../constants/game'
import examples from '../data/examples.json'
import Doodle from './Doodle'

const COVER_WORDS = ['octopus', 'star', 'pizza', 'cat', 'banana', 'owl', 'whale', 'scissors', 'mushroom'] as const

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="landing">
      <main>
        <div>
          <h1>Sketchy Ahh&nbsp;AI</h1>
          <p className="landing-question">Can two neural networks read your terrible drawings?</p>
          <p className="landing-text">
            Draw {ROUND_COUNT} things in under {DRAWING_SECONDS} seconds each. A CNN and an MLP, trained and tested
            on <a href="https://github.com/googlecreativelab/quickdraw-dataset">6.7 million real doodles</a>, race
            to guess what you're drawing.
          </p>
          <button className="button button-primary" type="button" onClick={onStart}>Start drawing</button>
        </div>
        <div className="landing-doodles" aria-hidden="true">
          {COVER_WORDS.map((word) => <Doodle key={word} path={examples[word][0]} />)}
        </div>
      </main>

      <footer>
        <p>Made by Boeh Remtulla, Anushka Tankala and Aaryan Biradar.</p>
        <p>Inspired by Google's <a href="https://quickdraw.withgoogle.com/">Quick, Draw!</a> Not affiliated with Google.</p>
        <p>
          Doodles from the <a href="https://github.com/googlecreativelab/quickdraw-dataset">Quick, Draw! Dataset</a> by
          Google, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, resized and recolored.
        </p>
      </footer>
    </div>
  )
}

export default Landing
