import { DRAWING_SECONDS, ROUND_COUNT } from '../constants/game'
import examples from '../data/examples.json'
import Doodle from './Doodle'

/** Where each doodle sits on the page: left, top and width, in percent. */
const COVER = [
  ['octopus', 0, 4, 30],
  ['star', 35, 0, 16],
  ['pizza', 60, 2, 36],
  ['cat', 3, 52, 33],
  ['banana', 36, 29, 22],
  ['owl', 41, 62, 26],
  ['whale', 71, 56, 29],
] as const

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="landing">
      <main>
        <h1>Sketchy Ahh AI</h1>
        <div className="landing-text">
          <p>
            We give you {ROUND_COUNT} words and {DRAWING_SECONDS} seconds to draw each one. Two neural networks, a CNN
            and an MLP, guess while you draw.
          </p>
          <p>
            We trained and tested them on <a href="https://github.com/googlecreativelab/quickdraw-dataset">6.7 million
            drawings</a> by people who played Google's Quick, Draw!
          </p>
          <button className="button button-primary" type="button" onClick={onStart}>Start drawing</button>
        </div>
        <div className="landing-doodles" aria-hidden="true">
          {COVER.map(([word, left, top, width]) => (
            <Doodle key={word} path={examples[word][0]} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }} />
          ))}
        </div>
      </main>

      <footer>
        <p>Boeh Remtulla, Anushka Tankala and Aaryan Biradar made this for COMP 4102 at Carleton University.</p>
        <p>It's based on Google's <a href="https://quickdraw.withgoogle.com/">Quick, Draw!</a> We aren't affiliated with Google.</p>
        <p>
          Doodles from the <a href="https://github.com/googlecreativelab/quickdraw-dataset">Quick, Draw! Dataset</a> by
          Google, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, resized and recolored.
        </p>
      </footer>
    </div>
  )
}

export default Landing
