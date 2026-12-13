// Number Guessing Game — from the Zero to Hero tutorial (Mini Projects).
// Needs a React app. Easiest: paste this component into a KDX Store page,
// or create a tiny Vite React app and put it in src/App.jsx, then run `npm run dev`.
//
// How it works:
// - `secret`  remembers the computer's hidden number (1 to 10)
// - `guesses` remembers how many tries you used
// - `message` remembers what to show you
// - useState = "remember a value; when it changes, repaint"

import { useState } from 'react';

export default function Game() {
    const [secret, setSecret] = useState(() => Math.floor(Math.random() * 10) + 1);
    const [guess, setGuess] = useState('');
    const [message, setMessage] = useState('I picked a number from 1 to 10. Can you guess it? 🤔');
    const [tries, setTries] = useState(0);
    const [won, setWon] = useState(false);

    function checkGuess() {
        const value = Number(guess);
        if (!value || value < 1 || value > 10) {
            setMessage('Type a whole number from 1 to 10 🙂');
            return;
        }
        const newTries = tries + 1;
        setTries(newTries);
        if (value === secret) {
            setMessage(`🎉 You win in ${newTries} ${newTries === 1 ? 'try' : 'tries'}!`);
            setWon(true);
        } else if (value < secret) {
            setMessage('Too low! ⬇️ Try a bigger number.');
        } else {
            setMessage('Too high! ⬆️ Try a smaller number.');
        }
    }

    function playAgain() {
        setSecret(Math.floor(Math.random() * 10) + 1);
        setGuess('');
        setTries(0);
        setWon(false);
        setMessage('New number picked! Guess again 🤔');
    }

    return (
        <div style={{ textAlign: 'center', fontFamily: 'sans-serif', padding: '24px' }}>
            <h1>🎮 Number Guessing Game</h1>
            <p style={{ fontSize: '18px' }}>{message}</p>
            <p>Tries: {tries}</p>
            <input
                type="number"
                min="1"
                max="10"
                value={guess}
                disabled={won}
                onChange={(e) => setGuess(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkGuess()}
                placeholder="Your guess"
                style={{ fontSize: '18px', padding: '10px', width: '120px', textAlign: 'center' }}
            />
            <button
                onClick={won ? playAgain : checkGuess}
                style={{
                    fontSize: '18px', padding: '10px 22px', marginLeft: '8px',
                    borderRadius: '999px', border: 0, cursor: 'pointer',
                    background: '#4338ca', color: 'white', minHeight: '48px',
                }}
            >
                {won ? 'Play Again 🔄' : 'Guess!'}
            </button>
        </div>
    );
}
