
// ======================================================
// TYPESPRINT - TYPING SPEED AND ACCURACY TEST
// ======================================================


// -------------------- 1. PRACTICE PASSAGES --------------------

// Array containing five practice passages.
// A random passage is selected for every attempt.

const passages = [

    "Technology has changed the way people communicate, learn, and work. A computer can process information quickly, but careful input is still important. Good typing skills help students complete assignments faster and reduce mistakes. Regular practice improves both speed and accuracy over time.",

    "Reading every day is a simple habit that can improve vocabulary and concentration. It also helps people understand new ideas and express their thoughts clearly. Students who read regularly often become better writers. Even a few minutes of focused reading can make a difference.",

    "The internet gives us access to useful information, learning materials, and communication tools. However, users should think carefully before sharing personal details online. Strong passwords and safe browsing habits protect digital accounts. Technology is most helpful when it is used responsibly.",

    "Time management helps students balance classes, practice, and personal activities. A clear plan makes large tasks feel easier to complete. Short breaks can refresh the mind and improve focus. The best routine is one that is realistic, consistent, and easy to follow.",

    "A successful team listens to different opinions and works toward a shared goal. Every member has strengths that can help the group. Clear communication prevents confusion and saves time. When people support one another, difficult tasks become easier to manage."

];


// -------------------- 2. HTML ELEMENT REFERENCES --------------------

// Selecting HTML elements using their IDs.

const durationSelect = document.getElementById("duration");

const timerDisplay = document.getElementById("timer");

const passageDisplay = document.getElementById("passage");

const passageCount = document.getElementById("passage-count");

const typingInput = document.getElementById("typing-input");

const statusDisplay = document.getElementById("status");

const restartButton = document.getElementById("restart-btn");

const resultCard = document.getElementById("result-card");

const scoresBody = document.getElementById("scores-body");


// -------------------- 3. TEST VARIABLES --------------------

// Variables used to manage the typing test.

let selectedPassage = "";

let startTime = null;

let timerInterval = null;

let testDuration = Number(durationSelect.value);

let testFinished = false;


// -------------------- 4. LOCAL STORAGE --------------------

// Key used to save scores in browser storage.

const STORAGE_KEY = "typesprintScores";


// Function to retrieve saved scores.

function loadScores() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        return savedData ? JSON.parse(savedData) : [];

    }

    catch (error) {

        console.warn("Could not read saved scores:", error);

        return [];

    }

}


// Function to save scores.

function saveScores(scores) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(scores)
        );

        return true;

    }

    catch (error) {

        console.warn("Could not save scores:", error);

        return false;

    }

}


// -------------------- 5. RANDOM PASSAGE SELECTION --------------------

// Select a random passage from the array.

function choosePassage() {

    const randomIndex = Math.floor(
        Math.random() * passages.length
    );

    selectedPassage = passages[randomIndex];

    passageCount.textContent = `Passage ${randomIndex + 1}`;

    renderPassage("");

}


// -------------------- 6. DISPLAY PASSAGE CHARACTERS --------------------

// Every character is placed inside its own span element.
// Correct characters become green.
// Incorrect characters become red.

function renderPassage(typedText) {

    passageDisplay.innerHTML = "";

    [...selectedPassage].forEach((character, index) => {

        const span = document.createElement("span");

        span.textContent = character;


        // Check whether the current character is correct.

        if (index < typedText.length) {

            if (typedText[index] === character) {

                span.classList.add("correct");

            }

            else {

                span.classList.add("incorrect");

            }

        }


        // Highlight the next character to be typed.

        else if (
            index === typedText.length &&
            !testFinished
        ) {

            span.classList.add("current");

        }


        // Add the character to the passage container.

        passageDisplay.appendChild(span);

    });

}


// -------------------- 7. TIMER FUNCTIONALITY --------------------

// Start the timer only once, when the first key is pressed.

function startTimer() {

    if (startTime !== null || testFinished) {

        return;

    }


    // Record the actual starting time.

    startTime = Date.now();


    statusDisplay.textContent =
        "Test in progress. Keep typing!";


    // Update the timer every 100 milliseconds.

    timerInterval = setInterval(updateTimer, 100);

}


// Function to update the countdown.

function updateTimer() {

    if (startTime === null || testFinished) {

        return;

    }


    // Calculate actual elapsed time.

    const elapsedMilliseconds = Date.now() - startTime;

    const elapsedSeconds = elapsedMilliseconds / 1000;


    // Calculate remaining time.

    const remainingSeconds = Math.max(
        0,
        testDuration - elapsedSeconds
    );


    // Display remaining seconds.

    timerDisplay.textContent = Math.ceil(remainingSeconds);


    // Finish the test when time reaches zero.

    if (remainingSeconds <= 0) {

        finishTest();

    }

}


// -------------------- 8. KEYBOARD EVENTS --------------------

// Detect the first key press and start the timer.

typingInput.addEventListener("keydown", (event) => {

    // Ignore modifier-only keys.

    const isModifier = [
        "Shift",
        "Control",
        "Alt",
        "Meta",
        "CapsLock"
    ].includes(event.key);


    if (
        !isModifier &&
        startTime === null &&
        !testFinished
    ) {

        startTimer();

    }

});


// -------------------- 9. PREVENT PASTING --------------------

// Prevent users from pasting text into the textarea.

typingInput.addEventListener("paste", (event) => {

    event.preventDefault();

    statusDisplay.textContent =
        "Pasting is disabled. Please type the passage.";

});


// -------------------- 10. INPUT EVENT --------------------

// Detect changes in the typing area.
// This also handles Backspace corrections.

typingInput.addEventListener("input", () => {

    if (testFinished) {

        return;

    }


    const typedText = typingInput.value;


    // Prevent typing more characters than the passage.

    if (typedText.length > selectedPassage.length) {

        typingInput.value = typedText.slice(
            0,
            selectedPassage.length
        );

    }


    // Update character highlighting.

    renderPassage(typingInput.value);

});


// -------------------- 11. CALCULATE WPM AND ACCURACY --------------------

function calculateResults(elapsedSeconds) {

    const typedText = typingInput.value;

    let correctCharacters = 0;


    // Compare each typed character with the passage.

    for (
        let i = 0;
        i < typedText.length;
        i++
    ) {

        if (typedText[i] === selectedPassage[i]) {

            correctCharacters++;

        }

    }


    // Total characters remaining in the typing area.

    const totalTypedCharacters = typedText.length;


    // Convert elapsed seconds into minutes.

    const minutesElapsed = Math.max(
        elapsedSeconds / 60,
        1 / 60
    );


    // WPM = (Correct characters / 5) / Minutes elapsed.

    const wpm =
        (correctCharacters / 5) / minutesElapsed;


    // Accuracy = Correct characters / Total characters * 100.

    const accuracy = totalTypedCharacters === 0

        ? 0

        : (
            correctCharacters /
            totalTypedCharacters
        ) * 100;


    // Return calculated results.

    return {

        wpm: Number(wpm.toFixed(1)),

        accuracy: Number(accuracy.toFixed(1)),

        correctCharacters,

        totalTypedCharacters

    };

}


// -------------------- 12. FINISH THE TEST --------------------

// This function runs when the countdown reaches zero.

function finishTest() {

    if (testFinished) {

        return;

    }


    testFinished = true;


    // Stop the countdown.

    clearInterval(timerInterval);


    // Disable the typing area.

    typingInput.disabled = true;


    timerDisplay.textContent = "0";


    statusDisplay.textContent =
        "Time is up! Your result is ready.";


    // Calculate actual elapsed time.

    const actualElapsed = startTime === null

        ? 0

        : Math.min(
            (Date.now() - startTime) / 1000,
            testDuration
        );


    // Calculate final results.

    const result = calculateResults(actualElapsed);


    // Display the results.

    document.getElementById("result-wpm").textContent =
        result.wpm.toFixed(1);


    document.getElementById("result-accuracy").textContent =
        `${result.accuracy.toFixed(1)}%`;


    document.getElementById("result-correct").textContent =
        result.correctCharacters;


    document.getElementById("result-total").textContent =
        result.totalTypedCharacters;


    // Make the result card visible.

    resultCard.classList.remove("hidden");


    // Save the result.

    storeResult(result);

}


// -------------------- 13. SAVE RESULTS IN LOCAL STORAGE --------------------

// Store the result and retain only the best five
// scores for each test duration.

function storeResult(result) {

    const scores = loadScores();


    // Create a new score object.

    const newScore = {

        date: new Date().toLocaleDateString(),

        duration: testDuration,

        wpm: result.wpm,

        accuracy: result.accuracy

    };


    scores.push(newScore);


    // Keep the best five scores separately
    // for 30, 60 and 120-second tests.

    const durations = [30, 60, 120];

    let limitedScores = [];


    durations.forEach((duration) => {

        const bestForDuration = scores

            .filter((score) => score.duration === duration)

            .sort((a, b) => b.wpm - a.wpm)

            .slice(0, 5);


        limitedScores = limitedScores.concat(
            bestForDuration
        );

    });


    // Save the limited score list.

    const saved = saveScores(limitedScores);


    // Display storage status.

    document.getElementById("save-message").textContent = saved

        ? "Your score has been saved in this browser."

        : "Your result is shown, but this browser did not allow it to be saved.";


    // Refresh the leaderboard.

    displayScores();

}


// -------------------- 14. DISPLAY TOP 5 SCORES --------------------

// Display the five highest WPM scores.

function displayScores() {

    const scores = loadScores()

        .sort((a, b) => b.wpm - a.wpm)

        .slice(0, 5);


    scoresBody.innerHTML = "";


    // Display message if no scores are available.

    if (scores.length === 0) {

        scoresBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-row">
                    No scores yet. Complete a test to see your results.
                </td>
            </tr>
        `;

        return;

    }


    // Create a table row for every score.

    scores.forEach((score, index) => {

        const row = document.createElement("tr");


        // Values displayed in the leaderboard.

        const values = [

            `#${index + 1}`,

            score.date,

            `${score.duration}s`,

            Number(score.wpm).toFixed(1),

            `${Number(score.accuracy).toFixed(1)}%`

        ];


        // Create table cells.

        values.forEach((value) => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // Add the row to the leaderboard.

        scoresBody.appendChild(row);

    });

}


// -------------------- 15. RESTART TEST --------------------

// Reset the application without reloading the page.

function restartTest() {


    // Stop any existing timer.

    clearInterval(timerInterval);


    // Reset test variables.

    startTime = null;

    timerInterval = null;

    testFinished = false;


    // Read selected duration.

    testDuration = Number(durationSelect.value);


    // Clear typing area.

    typingInput.value = "";


    // Enable typing area.

    typingInput.disabled = false;


    // Reset timer display.

    timerDisplay.textContent = testDuration;


    // Reset status message.

    statusDisplay.textContent =
        "Ready when you are. Start typing to begin.";


    // Hide previous results.

    resultCard.classList.add("hidden");


    // Select a new random passage.

    choosePassage();


    // Focus on typing area.

    typingInput.focus();

}


// -------------------- 16. EVENT LISTENERS --------------------


// Restart when duration is changed.

durationSelect.addEventListener(
    "change",
    restartTest
);


// Restart when restart button is clicked.

restartButton.addEventListener(
    "click",
    restartTest
);


// -------------------- 17. INITIAL SETUP --------------------

// Load previously saved scores.

displayScores();


// Prepare the first typing test.

restartTest();


// ======================================================
// END OF TYPESPRINT PROJECT
// ======================================================
