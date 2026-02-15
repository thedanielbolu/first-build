class PomodoroTimer {
    constructor() {
        this.timeLeft = 25 * 60; // 25 minutes in seconds
        this.totalTime = 25 * 60;
        this.timerId = null;
        this.isRunning = false;

        // ROM elements
        this.timeDisplay = document.getElementById('time');
        this.statusDisplay = document.getElementById('status');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.customTimeInput = document.getElementById('custom-time');
        this.circle = document.querySelector('.progress-ring__circle');

        // Circle properties
        this.radius = this.circle.r.baseVal.value;
        this.circumference = 2 * Math.PI * this.radius;

        // Initialize
        this.init();
    }

    init() {
        // Set up SVG circle
        this.circle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.circle.style.strokeDashoffset = this.circumference;

        // Initial render
        this.setProgress(100); // Start full 
        this.updateDisplay();

        // Event listeners
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.customTimeInput.addEventListener('change', () => this.updateCustomTime());
    }

    updateCustomTime() {
        let minutes = parseInt(this.customTimeInput.value);
        if (isNaN(minutes) || minutes < 1) minutes = 1;
        if (minutes > 60) minutes = 60;

        this.customTimeInput.value = minutes;
        this.totalTime = minutes * 60;

        if (!this.isRunning) {
            this.timeLeft = this.totalTime;
            this.updateDisplay();
        }
    }

    playAlarm() {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
        oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);

        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
    }

    setProgress(percent) {
        // Just for visual clarity: 100% means full circle (offset 0)
        // 0% means empty circle (offset = circumference)
        // But we want it to decrease, so we start at 0 offset (full) and go to circumference

        // Correct logic:
        // offset = circumference - (percent / 100) * circumference
        const offset = this.circumference - (percent / 100) * this.circumference;
        this.circle.style.strokeDashoffset = offset;
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        this.timeDisplay.textContent = timeString;
        document.title = `${timeString} - Focus Timer`;

        // Update ring
        // Calculate percentage remaining
        const percent = (this.timeLeft / this.totalTime) * 100;
        this.setProgress(percent);
    }

    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.statusDisplay.textContent = 'Focusing...';
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;

        this.timerId = setInterval(() => {
            if (this.timeLeft > 0) {
                this.timeLeft--;
                this.updateDisplay();
            } else {
                this.complete();
            }
        }, 1000);
    }

    pause() {
        if (!this.isRunning) return;

        this.isRunning = false;
        clearInterval(this.timerId);
        this.statusDisplay.textContent = 'Paused';
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
    }

    reset() {
        this.pause();
        this.timeLeft = this.totalTime;
        this.statusDisplay.textContent = 'Focus';
        this.updateDisplay();
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
    }

    complete() {
        this.pause();
        this.statusDisplay.textContent = 'Finished!';
        this.timeLeft = 0;
        this.updateDisplay();
        this.playAlarm();
    }
}

// Initialize the timer when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});
