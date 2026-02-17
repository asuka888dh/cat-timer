class Timer {
    constructor(duration, onTick, onComplete) {
        this.initialDuration = duration;
        this.remainingTime = duration;
        this.isRunning = false;
        this.timerId = null;
        this.onTick = onTick;
        this.onComplete = onComplete;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.timerId = setInterval(() => {
            this.remainingTime--;
            this.onTick(this.remainingTime);
            if (this.remainingTime <= 0) {
                this.complete();
            }
        }, 1000);
    }

    pause() {
        if (!this.isRunning) return;
        this.isRunning = false;
        clearInterval(this.timerId);
    }

    reset(newDuration) {
        this.pause();
        this.initialDuration = newDuration || this.initialDuration;
        this.remainingTime = this.initialDuration;
        this.onTick(this.remainingTime);
    }

    complete() {
        this.pause();
        this.onComplete();
    }
}

// Sound Utility using Web Audio API
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playAlarm() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
    // Simple melody: C5, E5, G5 repeated
    const now = audioCtx.currentTime;
    oscillator.frequency.setValueAtTime(523.25, now);
    oscillator.frequency.setValueAtTime(659.25, now + 0.2);
    oscillator.frequency.setValueAtTime(783.99, now + 0.4);
    oscillator.frequency.setValueAtTime(523.25, now + 0.6);

    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.8);
}


// UI Controller
const timeDisplay = document.getElementById('time-display');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const inputMinutes = document.getElementById('input-minutes');
const catContainer = document.querySelector('.cat-svg').parentNode; // Get container to add classes to parent if needed, or target SVG wrapper? 
// Actually styling is on .cat-container or body. Let's add classes to body or cat-container.
const appContainer = document.querySelector('.cat-container');


// Default 25 mins
let duration = 25 * 60;

const updateDisplay = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    timeDisplay.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    document.title = `${m}:${s.toString().padStart(2, '0')} - Cat Timer`;
};

const onComplete = () => {
    appContainer.classList.remove('running');
    appContainer.classList.add('alarm');
    startBtn.textContent = 'Start';
    // Play sound loop/alert
    const alarmInterval = setInterval(playAlarm, 1000);

    // Auto stop alarm after 5 seconds or on click
    const stopAlarm = () => {
        clearInterval(alarmInterval);
        appContainer.classList.remove('alarm');
        document.removeEventListener('click', stopAlarm);
    };

    setTimeout(stopAlarm, 5000);
    document.addEventListener('click', stopAlarm);
};

const timer = new Timer(
    duration,
    updateDisplay,
    onComplete
);

startBtn.addEventListener('click', () => {
    if (timer.isRunning) {
        timer.pause();
        startBtn.textContent = 'Start';
        appContainer.classList.remove('running');
    } else {
        // If starting from initial state or reset state, check input
        if (timer.remainingTime === timer.initialDuration) {
            const mins = parseInt(inputMinutes.value);
            if (mins && mins > 0) {
                timer.reset(mins * 60);
            }
        }

        timer.start();
        startBtn.textContent = 'Pause';
        appContainer.classList.add('running');
        appContainer.classList.add('breathing');
    }
});

resetBtn.addEventListener('click', () => {
    const mins = parseInt(inputMinutes.value) || 25;
    timer.reset(mins * 60);
    startBtn.textContent = 'Start';
    appContainer.classList.remove('running');
    appContainer.classList.remove('alarm');
});

inputMinutes.addEventListener('change', () => {
    if (!timer.isRunning) {
        const mins = parseInt(inputMinutes.value);
        if (mins > 0) {
            timer.reset(mins * 60);
        }
    }
});

// Initial display
updateDisplay(duration);
appContainer.classList.add('breathing'); // Always breathe initially
