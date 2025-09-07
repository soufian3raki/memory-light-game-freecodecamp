const sounds = {
    1: new Audio('https://cdn.freecodecamp.org/curriculum/take-home-projects/memory-light-game/sound-1.mp3'),
    2: new Audio('https://cdn.freecodecamp.org/curriculum/take-home-projects/memory-light-game/sound-2.mp3'),
    3: new Audio('https://cdn.freecodecamp.org/curriculum/take-home-projects/memory-light-game/sound-3.mp3'),
    4: new Audio('https://cdn.freecodecamp.org/curriculum/take-home-projects/memory-light-game/sound-4.mp3')
};
Object.values(sounds).forEach(a => { a.preload = 'auto'; a.load(); });

const pads = [null, document.getElementById('pad1'), document.getElementById('pad2'), document.getElementById('pad3'), document.getElementById('pad4')];
const countEl = document.getElementById('count');
const startBtn = document.getElementById('start');
const resetBtn = document.getElementById('reset');
const strictCheckbox = document.getElementById('strict');
const statusEl = document.getElementById('status');

let sequence = [];
let playerIndex = 0;
let playingSequence = false;
let step = 0;
const WIN_TARGET = 20;
let timeoutIds = [];

function randStep() { return Math.floor(Math.random() * 4) + 1; }
function setStatus(t) { statusEl.textContent = t; }
function setCount(v) { countEl.textContent = (v < 10 ? '0' + v : v.toString()); }

function newGame() {
    clearAllTimeouts();
    sequence = [];
    step = 0;
    addStep();
    setStatus('New sequence — watch');
    playSequence();
}

function resetGame() { clearAllTimeouts(); sequence = []; step = 0; playerIndex = 0; setCount('--'); setStatus('Reset — hit Start'); }

function addStep() { sequence.push(randStep()); step = sequence.length; setCount(step); }

function clearAllTimeouts() { timeoutIds.forEach(id => clearTimeout(id)); timeoutIds = []; }

function playSound(i) {
    const s = sounds[i];
    if (!s) return;
    s.currentTime = 0;
    const p = s.play();
    if (p && p.catch) { p.catch(() => { }); }
}

function lightPad(i) { const el = pads[i]; if (!el) return; el.classList.add('glow'); playSound(i); timeoutIds.push(setTimeout(() => el.classList.remove('glow'), 350)); }

function playSequence() {
    playingSequence = true; playerIndex = 0; setStatus('Playing sequence'); setCount(step);
    let delay = 500;
    sequence.forEach((val, idx) => {
        timeoutIds.push(setTimeout(() => { lightPad(val); }, delay));
        delay += 700;
    });
    timeoutIds.push(setTimeout(() => { playingSequence = false; setStatus('Your turn'); }, delay));
}

function handlePlayerPress(i) {
    if (playingSequence) return;
    lightPad(i);
    if (sequence[playerIndex] === i) {
        playerIndex++;
        if (playerIndex === sequence.length) {
            if (sequence.length >= WIN_TARGET) {
                setStatus('You win! 🎉');
                setCount('WIN');
                timeoutIds.push(setTimeout(() => {
                    alert('Congratulations — you beat the game! Starting new game.');
                    newGame();
                }, 600));
                return;
            }
            setStatus('Good — next round');
            timeoutIds.push(setTimeout(() => {
                addStep();
                playSequence();
            }, 700));
        } else {
            setStatus(`Good — ${playerIndex}/${sequence.length}`);
        }
    } else {
        const strict = strictCheckbox.checked;
        setStatus('Wrong!');
        setCount('!!');
        timeoutIds.push(setTimeout(() => {
            if (strict) {
                alert('Wrong! Strict mode is ON — starting a new random game.');
                newGame();
            } else {
                alert('Wrong! Try again — replaying sequence.');
                setStatus('Replaying sequence');
                playerIndex = 0;
                playSequence();
                setCount(sequence.length);
            }
        }, 600));
    }
}

pads.forEach((pad, idx) => {
    if (!pad) return;
    pad.addEventListener('click', () => handlePlayerPress(idx));
    pad.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handlePlayerPress(idx); } });
});

startBtn.addEventListener('click', () => {
    clearAllTimeouts();
    if (sequence.length === 0) { newGame(); } else {
        setStatus('Starting sequence');
        playerIndex = 0;
        playSequence();
    }
});

resetBtn.addEventListener('click', () => { if (confirm('Reset game to zero?')) resetGame(); });

window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') { const idx = Number(e.key); handlePlayerPress(idx); }
});

resetGame();
