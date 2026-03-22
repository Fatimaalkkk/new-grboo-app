/* ---------- Helpers ---------- */
// This section contains helper functions used in the app

const $ = (id) => document.getElementById(id);
// Short way to get element by ID
// Instead of writing document.getElementById every time

function safeSetText(id, text) {
  const el = $(id);
  // Get the element using its ID

  if (el) el.textContent = text;
  // If the element exists, change its text safely
  // This prevents errors if element is missing
}

function isSpeechSupported() {
  return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  // Check if the browser supports speech (text-to-speech)
  // Returns true or false
}

function speak(text, onDone, maxWaitMs = 7000) {
  // Main function that makes the app speak text
  // text = what to say
  // onDone = function to run after speaking finishes
  // maxWaitMs = maximum wait time (default 7 seconds)

  if (!isSpeechSupported()) {
    // If speech is not supported

    if (typeof onDone === "function") onDone();
    // Run onDone function directly

    return;
    // Stop function here
  }

  // Stop any old speech
  window.speechSynthesis.cancel();
  // Cancels any previous speaking to avoid overlap

  const u = new SpeechSynthesisUtterance(text);
  // Create a new speech object with the text

  u.lang = "ar-AE";
  // Set language to Arabic (UAE)

  u.rate = 1.0;
  // Normal speaking speed

  u.pitch = 1.0;
  // Normal voice pitch

  // pick voice if ready
  if (!preferredVoice) preferredVoice = pickArabicVoice();
  // If no voice selected before, choose Arabic voice

  if (preferredVoice) u.voice = preferredVoice;
  // If voice exists, use it

  let finished = false;
  // Variable to track if speaking is finished

  const done = () => {
    // Function that runs when speaking ends

    if (finished) return;
    // If already finished, do nothing

    finished = true;
    // Mark as finished

    if (typeof onDone === "function") onDone();
    // Run the onDone function if it exists
  };

  u.onend = done;
  // When speech finishes normally, run done()

  u.onerror = done;
  // If error happens, still run done()

  window.speechSynthesis.speak(u);
  // Start speaking

  // safety timeout (if onend doesn’t fire)
  setTimeout(done, maxWaitMs);
  // If speech doesn’t end correctly, force finish after max time
}


/* ---------- Voice (Arabic - UAE) ----------
   NOTE: Browser voices differ. We try to pick Arabic voice.
*/
// This section controls Arabic voice selection
// Different browsers have different voices

let preferredVoice = null;
// This variable will store the selected Arabic voice

function pickArabicVoice() {
  // Function to choose the best Arabic voice

  if (!isSpeechSupported()) return null;
  // If speech is not supported, return nothing

  const voices = window.speechSynthesis.getVoices();
  // Get list of all available voices from browser

  if (!voices || voices.length === 0) return null;
  // If no voices found, return nothing

  // Prefer ar-AE, then any Arabic
  let v =
    voices.find(v => (v.lang || "").toLowerCase().includes("ar-ae")) ||
    voices.find(v => (v.lang || "").toLowerCase().startsWith("ar")) ||
    voices[0];
  // First: try to find UAE Arabic voice
  // If not found: choose any Arabic voice
  // If still not found: choose first available voice

  return v || null;
  // Return the selected voice
}

function levelNext() {
  // This function moves to the next question in level test

  const msg = $("leveltest-msg");
  // Get message area element

  const item = levelQuestions[levelIndex];
  // Get current question object

  if (!levelSelected) {
    // If user did not choose an answer

    if (msg) msg.textContent = "اختر إجابة أولاً";
    // Show message: Choose an answer first

    speak("اختر إجابة أولاً");
    // Say the message out loud

    return;
    // Stop function
  }

  if (levelSelected === item.answer) {
    // If selected answer is correct

    levelCorrect++;
    // Increase correct counter

    playSfx("correct");
    // Play correct sound effect

    speak("كفو! صحيح");
    // Say positive feedback
  } else {
    // If answer is wrong

    playSfx("wrong");
    // Play wrong sound effect

    speak("غلط. الإجابة الصحيحة هي " + item.answer);
    // Say correct answer out loud
  }

  levelIndex++;
  // Move to next question

  const percent = Math.round((levelCorrect / levelQuestions.length) * 100);
  // Calculate percentage score

  safeSetText("leveltest-percentage", String(percent));
  // Update percentage on screen

  if (levelIndex >= levelQuestions.length) {
    // If all questions finished

    finishLevelTest();
    // Show final result
  } else {
    renderLevelQuestion();
    // Show next question
  }
}


// Update voice list when ready
if (isSpeechSupported()) {
  // If speech is supported

  window.speechSynthesis.onvoiceschanged = () => {
    preferredVoice = pickArabicVoice();
    // When voices load, choose Arabic voice
  };
}



/* ---------- Dynamic Loader ---------- */
// This function loads different app screens dynamically

function loadScreen(screenName) {
  // screenName = name of the page we want to open

  fetch(`screens/${screenName}.html`)
  // Go to the "screens" folder and get the correct HTML file

    .then(res => res.text())
    // Convert response into text (HTML content)

    .then(html => {
      $("app").innerHTML = html;
      // Put the loaded HTML inside the main app container

      // Screen speak (simple + friendly)
      if (screenName === "splash") {
        initSplash();
        // If splash screen, run splash initialization
      } else if (screenName === "home") {
        speak("هلا! اختار القسم اللي تباه تتعلمه");
        // Speak welcome message for home
      } else if (screenName === "animals") {
        speak("مرحبا في قسم الحيوانات");
        // Speak animals section message
      } else if (screenName === "plants") {
        speak("مرحبا في قسم النباتات");
        // Speak plants section message
      } else if (screenName === "foods") {
        speak("مرحبا في قسم الأكلات");
        // Speak foods section message
      } else if (screenName === "words") {
        speak("سمعو شو يقولون الأولين و قلدوهم");
        // Speak words section message
      } else if (screenName === "heritage") {
        speak("مرحبا في قسم التراث");
        // Speak heritage section message
      } else if (screenName === "stories") {
        speak("تابع القصص واستمتع");
        // Speak stories section message
      } else if (screenName === "coloring") {
        speak("اختار صورة ولونها");
        // Speak coloring section message
      } else if (screenName === "leveltest") {
        speak("هذا اختبار المستوى");
        // Speak level test message
      } else if (screenName === "emirates") {
        speak("مرحبا في قسم الإمارات السبع");
        // Speak emirates section message
      }

      // Special init per screen
      if (screenName === "leveltest") {
        resetLevelTestUI();
        // Reset level test UI when opening it
      }

      if (screenName === "emirates") {
        updateEmiratesScoreboard();
        // Update emirates score display when opening it
      }
    })

    .catch(err => {
      // If error happens while loading file

      $("app").innerHTML =
        `<p style="color:red">Error: Failed to load ${screenName}.html</p>`;
      // Show red error message on screen

      console.log(err);
      // Print error in console for debugging
    });
}



/* ---------- Splash Logic ----------
   Your splash.html already has welcome-audio + start-btn
*/
// This section controls what happens in the splash screen

function initSplash() {
  // This function runs when splash screen loads

  const btn = document.getElementById("start-btn");
  // Get the start button element

  if (!btn) {
    console.log("❌ start-btn not found (splash not loaded yet?)");
    return;
    // If button not found, stop function
  }

  // Important: unlock voices on first user click
  btn.onclick = () => {
    // When user clicks start button

    console.log("✅ Start clicked");
    // Print message in console

    // 1) force voices to load (Safari/Chrome sometimes needs this)
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      // Stop any previous speech

      window.speechSynthesis.getVoices();
      // Force browser to load voice list
    }

    // 2) speak
    speak("يلا نبدأ", () => {
      // Say "Let's start"

      // 3) then navigate
      if (shouldForceLevelTest()) 
        loadScreen("leveltest");
      else 
        loadScreen("home");
      // After speaking, move to level test OR home
    });
  };
}


/* =========================================================
   LEVEL TEST (Pre/Post)
   ========================================================= */

// LocalStorage keys used to save test data
const LS_KEYS = {
  preDone: "grboo_pre_done",        // # Saves if pre-test is completed
  prePercent: "grboo_pre_percent",  // # Saves pre-test percentage
  postPercent: "grboo_post_percent",// # Saves post-test percentage
  lastResultMsg: "grboo_last_result_msg" // # Saves last test type (pre/post)
};

function shouldForceLevelTest() {
  // # Check if user must take pre-test
  return localStorage.getItem(LS_KEYS.preDone) !== "1";
}

const levelQuestions = [
  {
    q: "أي حيوان يعيش في الصحراء؟",   // # Question text
    options: ["غزال", "بطريق", "دب"], // # Answer choices
    answer: "غزال"                    // # Correct answer
  },
  {
    q: "أي شجرة تعطينا التمر؟",
    options: ["نخلة", "تفاح", "صنوبر"],
    answer: "نخلة"
  },
  {
    q: "ما اسم حلوى إماراتية مشهورة؟",
    options: ["لقيمات", "بيتزا", "سوشي"],
    answer: "لقيمات"
  },
  {
    q: "علم الإمارات كم لون فيه؟",
    options: ["4", "2", "6"],
    answer: "4"
  },
  {
    q: "شو معنى كلمة فلج؟",
    options: ["قناة مائية", "جبل", "بحر"],
    answer: "قناة مائية"
  }
];

let levelIndex = 0;     // # Current question index
let levelCorrect = 0;   // # Number of correct answers
let levelSelected = null; // # Selected answer

/* Reset UI when screen loads */
function resetLevelTestUI() {
  levelIndex = 0;       // # Reset question index
  levelCorrect = 0;     // # Reset correct counter
  levelSelected = null; // # Clear selected answer

  safeSetText("leveltest-progress", `1/${levelQuestions.length}`); // # Show first question progress
  safeSetText("leveltest-percentage", "0"); // # Reset percentage to 0

  const qText = $("leveltest-question-text"); // # Question text element
  const opts = $("leveltest-options");        // # Options container
  const msg = $("leveltest-msg");             // # Message container
  const nextBtn = $("leveltest-next-btn");    // # Next button
  const result = $("leveltest-result");       // # Result container

  if (qText) qText.textContent = "اضغط ابدأ"; // # Show start message
  if (opts) opts.innerHTML = "";              // # Clear old options
  if (msg) msg.textContent = "";              // # Clear messages

  if (result) {
    result.classList.add("hidden"); // # Hide result box
    result.innerHTML = "";          // # Clear result content
  }

  if (nextBtn) {
    nextBtn.textContent = "ابدأ";   // # Change button text to Start
    nextBtn.onclick = startLevelTest; // # Set button click to start test
  }
}

/* Start Test */
function startLevelTest() {
  levelIndex = 0;       // # Start from first question
  levelCorrect = 0;     // # Reset correct answers
  levelSelected = null; // # Clear selection

  const nextBtn = $("leveltest-next-btn");

  if (nextBtn) {
    nextBtn.textContent = "التالي"; // # Change button text to Next
    nextBtn.onclick = levelNext;    // # Set button to go next
  }

  renderLevelQuestion(); // # Show first question
}

/* Speak Question */
function levelSpeakQuestion() {
  const item = levelQuestions[levelIndex]; // # Get current question
  if (item) speak(item.q);                 // # Speak question text
}

/* Show Question */
function renderLevelQuestion() {
  const item = levelQuestions[levelIndex]; // # Get current question
  if (!item) return;                       // # Stop if no question

  safeSetText("leveltest-progress", `${levelIndex + 1}/${levelQuestions.length}`); // # Update progress

  const percent = Math.round((levelCorrect / levelQuestions.length) * 100); // # Calculate percentage
  safeSetText("leveltest-percentage", String(percent)); // # Update percentage display

  const qText = $("leveltest-question-text");
  const opts = $("leveltest-options");
  const msg = $("leveltest-msg");

  if (qText) qText.textContent = item.q; // # Show question text
  if (msg) msg.textContent = "";         // # Clear message

  levelSelected = null; // # Reset selected answer

  if (opts) {
    opts.innerHTML = ""; // # Clear old options

    item.options.forEach(opt => {
      const btn = document.createElement("button"); // # Create button
      btn.type = "button";
      btn.className = "leveltest-option-btn";       // # Add style class
      btn.textContent = opt;                        // # Set button text

      btn.onclick = () => {
        levelSelected = opt; // # Save selected answer
        speak(opt);          // # Speak selected option

        const all = opts.querySelectorAll(".leveltest-option-btn");
        all.forEach(b => b.classList.remove("selected")); // # Remove old highlight
        btn.classList.add("selected");                   // # Highlight selected
      };

      opts.appendChild(btn); // # Add button to screen
    });
  }

  const nextBtn = $("leveltest-next-btn");
  if (nextBtn) {
    nextBtn.textContent =
      (levelIndex === levelQuestions.length - 1) ? "إرسال" : "التالي";
    // # Change button text to Submit on last question
  }

  speak(item.q); // # Automatically speak question
}

/* Next / Submit */
function levelNext() {
  const msg = $("leveltest-msg");
  const item = levelQuestions[levelIndex];

  if (!levelSelected) {
    if (msg) msg.textContent = "اختر إجابة أولاً"; // # Show warning
    speak("اختر إجابة أولاً"); // # Speak warning
    return;
  }

  if (levelSelected === item.answer) {
    levelCorrect++; // # Increase correct count
    playSfx("correct"); // # Play correct sound
    speak("كفو! صحيح"); // # Speak positive feedback
  } else {
    playSfx("wrong"); // # Play wrong sound
    speak("غلط. الإجابة الصحيحة هي " + item.answer); // # Speak correct answer
  }

  levelIndex++; // # Move to next question

  const percent = Math.round((levelCorrect / levelQuestions.length) * 100);
  safeSetText("leveltest-percentage", String(percent)); // # Update percentage

  if (levelIndex >= levelQuestions.length) {
    finishLevelTest(); // # End test
  } else {
    renderLevelQuestion(); // # Show next question
  }
}

/* Finish */
function finishLevelTest() {
  const percent = Math.round((levelCorrect / levelQuestions.length) * 100); // # Final score

  const preDone = localStorage.getItem(LS_KEYS.preDone) === "1";

  if (!preDone) {
    localStorage.setItem(LS_KEYS.preDone, "1"); // # Mark pre-test done
    localStorage.setItem(LS_KEYS.prePercent, String(percent)); // # Save pre-test score
    localStorage.setItem(LS_KEYS.lastResultMsg, "pre"); // # Save test type
  } else {
    localStorage.setItem(LS_KEYS.postPercent, String(percent)); // # Save post-test score
    localStorage.setItem(LS_KEYS.lastResultMsg, "post"); // # Save test type
  }

  const opts = $("leveltest-options");
  const msg = $("leveltest-msg");
  const qText = $("leveltest-question-text");

  if (opts) opts.innerHTML = ""; // # Clear options
  if (msg) msg.textContent = ""; // # Clear message
  if (qText) qText.textContent = "انتهى الاختبار"; // # Show finished message

  const resultBox = $("leveltest-result");
  if (!resultBox) return;

  resultBox.classList.remove("hidden"); // # Show result box

  resultBox.innerHTML = `
    <div style="font-size:24px;font-weight:900;margin-bottom:10px;">
      درجتك ${percent}%
    </div>
    <div style="margin-bottom:14px;">
      ${percent >= 80 ? "🎉 Excellent!" : "💡 Try again and learn more"}
    </div>
    <button class="leveltest-action-btn" onclick="loadScreen('home')">Home</button>
  `;

  speak("انتهى الاختبار. درجتك " + percent + " بالمية"); // # Speak final score
}



/* ---------- Boot App ---------- */
// # Start the app when the page fully loads
window.addEventListener("load", () => loadScreen("splash"));
// # When the website loads, open the splash screen first


/* =========================================================
   Sections: Animals, Plants, Foods, Words, Heritage, Stories
   ========================================================= */
// # This part contains the code for different learning sections


/* =========================================================
   ANIMALS SECTION (Scoreboard + Voice Game + Quiz)
   ========================================================= */
// # This part is for Animals page features: score + voice game + quiz

let animalsCorrect = 0;
// # Number of correct answers in Animals

let animalsWrong = 0;
// # Number of wrong answers in Animals

let animalsStreak = 0;
// # How many correct answers in a row (for fireworks reward)

function updateAnimalsScoreboard() {
  // # Update the score numbers on the Animals page

  const total = animalsCorrect + animalsWrong;
  // # Total attempts = correct + wrong

  const percent = total > 0 ? Math.round((animalsCorrect / total) * 100) : 0;
  // # Calculate understanding percentage (avoid divide by zero)

  safeSetText("correct", animalsCorrect);
  // # Show correct number in <span id="correct">

  safeSetText("wrong", animalsWrong);
  // # Show wrong number in <span id="wrong">

  safeSetText("percentage", percent + "%");
  // # Show percentage in <span id="percentage">
}

const animalsData = [
  { name: "طير", img: "assets/teer_animal.png", info: "الطير يطير في السماء وله أجنحة." },
  // # Animal 1 data: name + image + information

  { name: "غزال", img: "assets/gazal_animal.png", info: "الغزال يعيش في الصحراء وهو سريع جداً." },
  // # Animal 2 data

  { name: "ناقة", img: "assets/naga_animal.png", info: "الناقة تسمى سفينة الصحراء وتتحمل العطش." },
  // # Animal 3 data

  { name: "عقرب", img: "assets/agrab_animal.png", info: "العقرب يعيش في الصحراء ولدغته مؤلمة." }
  // # Animal 4 data
];

function sayAnimal(name) {
  // # Speak the animal name
  speak("هذا " + name);
  // # Example: "هذا طير"
}

function infoAnimal(name) {
  // # Find the animal info and speak it

  const obj = animalsData.find(a => a.name === name);
  // # Search animalsData to find the animal by name

  if (obj) speak(obj.info);
  // # If found, speak the info text
}


/* Voice game (Animals) */
function startVoiceGame() {
  // # Start voice game: child says the animal name

  const area = $("voice-game");
  // # Get the place where we show the game

  if (!area) return;
  // # Stop if area not found

  const random = animalsData[Math.floor(Math.random() * animalsData.length)];
  // # Pick a random animal from the list

  area.innerHTML = `
    <div class="kids-card" style="max-width:650px;margin:0 auto;">
      <img src="${random.img}" width="200" alt="${random.name}">
      <p style="font-size:20px;font-weight:900;margin-top:10px;">قول اسم هذا الحيوان</p>
      <button class="kids-small-btn" type="button" onclick="speak('قول اسم هذا الحيوان')">🔊 اسمع</button>
    </div>
  `;
  // # Show the random animal image + instruction + listen button

  speak("قول اسم هذا الحيوان");
  // # Speak the instruction

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  // # Get speech recognition feature (different browsers use different names)

  if (!Recognition) {
    alert("المتصفح لا يدعم التعرف على الصوت");
    // # Show alert if speech recognition is not supported
    return;
  }

  const recognition = new Recognition();
  // # Create speech recognition object

  recognition.lang = "ar-AE";
  // # Set recognition language to Arabic (UAE)

  recognition.start();
  // # Start listening

  recognition.onresult = (event) => {
    // # When the user speaks and we get the result

    const result = event.results[0][0].transcript.trim();
    // # Get spoken text and remove extra spaces

    if (result.includes(random.name)) {
      // # If spoken words include the correct animal name

      animalsCorrect++;
      // # Increase correct count

      animalsStreak++;
      // # Increase streak count

      speak("كفو صحيح");
      // # Speak positive feedback

      if (animalsStreak >= 5) {
        showFireworks();
        // # Show reward popup after 5 correct in a row
        animalsStreak = 0;
        // # Reset streak after reward
      }
    } else {
      // # If answer is wrong

      animalsWrong++;
      // # Increase wrong count

      animalsStreak = 0;
      // # Reset streak

      speak("جرب مرة ثانية");
      // # Ask child to try again
    }

    updateAnimalsScoreboard();
    // # Update the scoreboard numbers
  };

  recognition.onerror = () => speak("ما سمعت. حاول مرة ثانية");
  // # If recognition fails, tell the child to try again
}


/* Quiz (Animals) */
function startAnimalsQuiz() {
  // # Start animals quiz (choose the correct picture)

  const area = $("voice-game");
  // # Use same area to show quiz content

  if (!area) return;
  // # Stop if area not found

  const random = animalsData[Math.floor(Math.random() * animalsData.length)];
  // # Pick random animal as the question

  speak("وين " + random.name + "؟");
  // # Speak the quiz question: "Where is ...?"

  let options = animalsData.map(a => `
    <div class="kids-card" style="cursor:pointer;" onclick="checkAnimalsQuiz('${a.name}','${random.name}')">
      <img src="${a.img}" width="160" alt="${a.name}">
      <button class="kids-small-btn" type="button" onclick="event.stopPropagation(); speak('${a.name}')">🔊 ${a.name}</button>
    </div>
  `).join("");
  // # Create clickable image options for all animals
  // # stopPropagation stops the card click when pressing the small speak button

  area.innerHTML = `
    <div class="kids-card" style="max-width:780px;margin:0 auto;">
      <p style="font-size:20px;font-weight:900;">وين ${random.name}؟ اضغط على صورته</p>
      <button class="kids-small-btn" type="button" onclick="speak('وين ${random.name}؟ اضغط على صورته')">🔊 اسمع السؤال</button>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:12px;">
        ${options}
      </div>
    </div>
  `;
  // # Show question text + listen button + grid of answer images
}

function checkAnimalsQuiz(chosen, correctName) {
  // # Check if the chosen answer is correct

  if (chosen === correctName) {
    // # Correct answer

    animalsCorrect++;
    // # Increase correct

    animalsStreak++;
    // # Increase streak

    speak("كفو صحيح");
    // # Speak feedback

    if (animalsStreak >= 5) {
      showFireworks();
      // # Reward after 5 correct in a row
      animalsStreak = 0;
      // # Reset streak
    }
  } else {
    // # Wrong answer

    animalsWrong++;
    // # Increase wrong

    animalsStreak = 0;
    // # Reset streak

    speak("جرب مرة ثانية");
    // # Ask to try again
  }

  updateAnimalsScoreboard();
  // # Update scoreboard after each answer
}


/* Fireworks popup for Animals */
function showFireworks() {
  // # Show celebration popup when child does very well

  const popup = $("fireworks-popup");
  // # Get the popup element

  if (!popup) return;
  // # Stop if popup not found

  popup.classList.remove("hidden");
  // # Show the popup by removing hidden class

  speak("مافيك حيله، كفو شكلك فاهم");
  // # Speak celebration message

  const audio = new Audio("assets/congrats.mp3");
  // # Create sound effect audio file

  audio.play().catch(() => {});
  // # Play the sound (ignore error if blocked)

  setTimeout(() => popup.classList.add("hidden"), 2500);
  // # Hide the popup again after 2.5 seconds
}


/* =========================================================
   PLANTS SECTION
   ========================================================= */
// # This section controls the Plants learning page

let plantsCorrect = 0;
// # Number of correct answers in Plants section

let plantsWrong = 0;
// # Number of wrong answers in Plants section

let plantsStreak = 0;
// # Number of correct answers in a row (for reward popup)


const plantsData = [
  { 
    name: "الغاف", 
    // # Plant name

    info: "شجرة الغاف تعتبر رمز وطني لدولة الإمارات وتعيش في الصحراء", 
    // # Information about the plant

    img: "assets/algaf_tree.png" 
    // # Image path
  },
  { 
    name: "النخيل", 
    info: "شجرة النخيل تعطي التمر وهي من أشهر الأشجار في الإمارات", 
    img: "assets/alnkl_tree.png" 
  },
  { 
    name: "السدر", 
    info: "شجرة السدر تستخدم أوراقها في الطب الشعبي ولها ثمار تسمى النبق", 
    img: "assets/alsdr_tree.png" 
  },
  { 
    name: "الحرمَل", 
    info: "نبات الحرمَل يعيش في الصحراء ويستخدم في بعض العلاجات التقليدية", 
    img: "assets/alhrmal_tree.png" 
  }
];


function updatePlantsScore() {
  // # Update the scoreboard numbers on Plants page

  const total = plantsCorrect + plantsWrong;
  // # Total attempts

  const percentage = total > 0 
    ? Math.round((plantsCorrect / total) * 100) 
    : 0;
  // # Calculate understanding percentage (avoid divide by zero)

  safeSetText("plants-correct", plantsCorrect);
  // # Show correct count

  safeSetText("plants-wrong", plantsWrong);
  // # Show wrong count

  safeSetText("plants-percentage", percentage + "%");
  // # Show percentage
}


/* Voice Game (Plants) */
function startPlantsVoiceGame() {
  // # Start voice game where child says plant name

  const gameArea = $("plants-game-area");
  // # Get the game area container

  if (!gameArea) return;
  // # Stop if not found

  const randomPlant = plantsData[Math.floor(Math.random() * plantsData.length)];
  // # Pick random plant from list

  gameArea.innerHTML = `
    <div class="kids-card" style="max-width:650px;margin:0 auto;">
      <img src="${randomPlant.img}" width="200" alt="${randomPlant.name}">
      <p style="font-size:20px;font-weight:900;margin-top:10px;">قول اسم هذا النبات</p>
      <button class="kids-small-btn" type="button" onclick="speak('قول اسم هذا النبات')">🔊 اسمع</button>
    </div>
  `;
  // # Show plant image + instruction

  speak("قول اسم هذا النبات");
  // # Speak instruction

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  // # Get speech recognition feature

  if (!Recognition) {
    alert("المتصفح لا يدعم التعرف على الصوت");
    // # Show alert if not supported
    return;
  }

  const recognition = new Recognition();
  // # Create recognition object

  recognition.lang = "ar-AE";
  // # Set language to Arabic (UAE)

  recognition.start();
  // # Start listening

  recognition.onresult = (event) => {
    // # When speech is detected

    const speechResult = event.results[0][0].transcript.trim();
    // # Get spoken text

    if (speechResult.includes(randomPlant.name)) {
      // # If correct answer

      plantsCorrect++;
      // # Increase correct count

      plantsStreak++;
      // # Increase streak

      speak("كفو صحيح");
      // # Positive feedback

      if (plantsStreak >= 5) {
        showPlantsFireworks();
        // # Show reward after 5 correct in a row
        plantsStreak = 0;
      }

    } else {
      // # If wrong answer

      plantsWrong++;
      // # Increase wrong count

      plantsStreak = 0;
      // # Reset streak

      speak("جرب مرة ثانية");
      // # Ask to try again
    }

    updatePlantsScore();
    // # Update scoreboard
  };

  recognition.onerror = () => speak("ما سمعت. حاول مرة ثانية");
  // # If speech recognition fails
}


/* Quiz (Plants) */
function startPlantsQuiz() {
  // # Start image-based quiz for plants

  const gameArea = $("plants-game-area");
  if (!gameArea) return;

  const randomPlant = plantsData[Math.floor(Math.random() * plantsData.length)];
  // # Pick random plant for question

  speak("وين " + randomPlant.name + "؟");
  // # Speak quiz question

  const optionsHTML = plantsData.map(p => `
    <div class="kids-card" style="cursor:pointer;" onclick="checkPlantQuizAnswer('${p.name}','${randomPlant.name}')">
      <img src="${p.img}" width="160" alt="${p.name}">
      <button class="kids-small-btn" type="button" onclick="event.stopPropagation(); speak('${p.name}')">🔊 ${p.name}</button>
    </div>
  `).join("");
  // # Build clickable image options

  gameArea.innerHTML = `
    <div class="kids-card" style="max-width:780px;margin:0 auto;">
      <p style="font-size:20px;font-weight:900;">وين ${randomPlant.name}؟ اضغط على صورته</p>
      <button class="kids-small-btn" type="button" onclick="speak('وين ${randomPlant.name}؟ اضغط على صورته')">🔊 اسمع السؤال</button>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:12px;">
        ${optionsHTML}
      </div>
    </div>
  `;
  // # Show question + options grid
}


function checkPlantQuizAnswer(selected, correctName) {
  // # Check if selected answer is correct

  if (selected === correctName) {
    plantsCorrect++;
    plantsStreak++;
    speak("كفو صحيح");

    if (plantsStreak >= 5) {
      showPlantsFireworks();
      plantsStreak = 0;
    }

  } else {
    plantsWrong++;
    plantsStreak = 0;
    speak("جرب مرة ثانية");
  }

  updatePlantsScore();
  // # Update scoreboard after answer
}


/* Fireworks popup (Plants) */
function showPlantsFireworks() {
  const popup = $("plants-fireworks-popup");
  // # Get celebration popup element

  if (!popup) return;

  popup.classList.remove("hidden");
  // # Show popup

  speak("مافيك حيله، كفو شكلك فاهم");
  // # Speak celebration message

  setTimeout(() => popup.classList.add("hidden"), 2500);
  // # Hide popup after 2.5 seconds
}

/* =========================================================
   FOODS SECTION
   ========================================================= */
// # This section controls the Foods learning page

let foodsCorrect = 0;
// # Number of correct answers in Foods section

let foodsWrong = 0;
// # Number of wrong answers in Foods section

let foodsStreak = 0;
// # Number of correct answers in a row (for reward popup)


const foodsData = [
  { 
    name: "لقيمات", 
    // # Food name

    img: "assets/gemat.png", 
    // # Image path

    info: "اللقيمات من الحلويات المشهورة في الإمارات وتؤكل بالعسل أو الدبس" 
    // # Information text
  },
  { 
    name: "بلاليط", 
    img: "assets/blalet.png", 
    info: "البلاليط وجبة إماراتية من الشعرية الحلوة تقدم غالباً مع البيض" 
  },
  { 
    name: "هريس", 
    img: "assets/hress.png", 
    info: "الهريس من أشهر الأكلات الشعبية ويُطبخ من القمح واللحم أو الدجاج" 
  },
  { 
    name: "جباب", 
    img: "assets/chbaba.png", 
    info: "الجباب خبز إماراتي رقيق يؤكل غالباً مع الجبن أو العسل" 
  }
];


function updateFoodsScoreboard() {
  // # Update scoreboard numbers on Foods page

  const total = foodsCorrect + foodsWrong;
  // # Total attempts

  const percent = total > 0 
    ? Math.round((foodsCorrect / total) * 100) 
    : 0;
  // # Calculate understanding percentage

  safeSetText("foods-correct", foodsCorrect);
  // # Show correct count

  safeSetText("foods-wrong", foodsWrong);
  // # Show wrong count

  safeSetText("foods-percentage", percent + "%");
  // # Show percentage
}


/* Voice Game (Foods) */
function startFoodsVoiceGame() {
  // # Start voice game where child says food name

  const area = $("foods-game-area");
  // # Get game area container

  if (!area) return;
  // # Stop if not found

  const chosen = foodsData[Math.floor(Math.random() * foodsData.length)];
  // # Pick random food from list

  area.innerHTML = `
    <div class="kids-card" style="max-width:650px;margin:0 auto;">
      <img src="${chosen.img}" width="200" alt="${chosen.name}">
      <p style="font-size:20px;font-weight:900;margin-top:10px;">قول اسم هذه الأكلة</p>
      <button class="kids-small-btn" type="button" onclick="speak('قول اسم هذه الأكلة')">🔊 اسمع</button>
    </div>
  `;
  // # Show food image + instruction

  speak("قول اسم هذه الأكلة");
  // # Speak instruction

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  // # Get speech recognition feature

  if (!Recognition) {
    alert("المتصفح لا يدعم التعرف على الصوت");
    // # Show alert if speech recognition not supported
    return;
  }

  const recognition = new Recognition();
  // # Create recognition object

  recognition.lang = "ar-AE";
  // # Set recognition language

  recognition.start();
  // # Start listening

  recognition.onresult = (event) => {
    // # When speech is detected

    const said = event.results[0][0].transcript.trim();
    // # Get spoken text

    if (said.includes(chosen.name)) {
      // # If correct answer

      foodsCorrect++;
      // # Increase correct count

      foodsStreak++;
      // # Increase streak

      speak("كفو صحيح");
      // # Positive feedback

      if (foodsStreak >= 5) {
        showFoodsFireworks();
        // # Show reward popup
        foodsStreak = 0;
      }

    } else {
      // # If wrong answer

      foodsWrong++;
      // # Increase wrong count

      foodsStreak = 0;
      // # Reset streak

      speak("جرب مرة ثانية");
      // # Ask to try again
    }

    updateFoodsScoreboard();
    // # Update scoreboard
  };

  recognition.onerror = () => speak("ما سمعت. حاول مرة ثانية");
  // # If speech recognition fails
}


/* Quiz (Foods) */
function startFoodsQuiz() {
  // # Start image-based quiz for foods

  const area = $("foods-game-area");
  if (!area) return;

  const randomFood = foodsData[Math.floor(Math.random() * foodsData.length)];
  // # Pick random food for question

  speak("وين " + randomFood.name + "؟");
  // # Speak quiz question

  const options = foodsData.map(f => `
    <div class="kids-card" style="cursor:pointer;" onclick="checkFoodsQuiz('${f.name}','${randomFood.name}')">
      <img src="${f.img}" width="160" alt="${f.name}">
      <button class="kids-small-btn" type="button" onclick="event.stopPropagation(); speak('${f.name}')">🔊 ${f.name}</button>
    </div>
  `).join("");
  // # Build clickable image options

  area.innerHTML = `
    <div class="kids-card" style="max-width:780px;margin:0 auto;">
      <p style="font-size:20px;font-weight:900;">وين ${randomFood.name}؟ اضغط على صورته</p>
      <button class="kids-small-btn" type="button" onclick="speak('وين ${randomFood.name}؟ اضغط على صورته')">🔊 اسمع السؤال</button>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:12px;">
        ${options}
      </div>
    </div>
  `;
  // # Show quiz question + options grid
}


function checkFoodsQuiz(chosen, correctName) {
  // # Check if selected food is correct

  if (chosen === correctName) {
    foodsCorrect++;
    foodsStreak++;
    speak("كفو صحيح");

    if (foodsStreak >= 5) {
      showFoodsFireworks();
      foodsStreak = 0;
    }

  } else {
    foodsWrong++;
    foodsStreak = 0;
    speak("جرب مرة ثانية");
  }

  updateFoodsScoreboard();
  // # Update scoreboard after answer
}


/* Fireworks popup (Foods) */
function showFoodsFireworks() {
  const popup = $("foods-fireworks-popup");
  // # Get popup element

  if (!popup) return;

  popup.classList.remove("hidden");
  // # Show popup

  speak("مافيك حيله، كفو شكلك فاهم");
  // # Speak celebration message

  setTimeout(() => popup.classList.add("hidden"), 2500);
  // # Hide popup after 2.5 seconds
}

/* =========================================================
   WORDS SECTION (Practice speaking)
   ========================================================= */
// # This section lets kids practice speaking words

let wordsCorrect = 0; 
// # Count correct pronunciations

let wordsWrong = 0;   
// # Count wrong pronunciations

let wordsStreak = 0;  
// # Count correct in a row (for fireworks reward)

function updateWordsScoreboard() {
  // # Update words scoreboard numbers on the screen

  const total = wordsCorrect + wordsWrong;
  // # Total tries

  const percentage = total > 0 ? Math.round((wordsCorrect / total) * 100) : 0;
  // # Calculate percentage safely

  safeSetText("words-correct", wordsCorrect);
  // # Show correct number

  safeSetText("words-wrong", wordsWrong);
  // # Show wrong number

  safeSetText("words-percentage", percentage + "%");
  // # Show percentage text
}

function startWordPractice(expectedWord) {
  // # Start word speaking practice for a specific expected word

  speak("قول الكلمة: " + expectedWord);
  // # Tell the child what to say

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  // # Get speech recognition (different name in some browsers)

  if (!Recognition) {
    alert("المتصفح لا يدعم التعرف على الصوت");
    // # Show alert if speech recognition not supported
    return;
  }

  const recognition = new Recognition();
  // # Create speech recognition object

  recognition.lang = "ar-AE";
  // # Set recognition language to Arabic (UAE)

  recognition.start();
  // # Start listening

  recognition.onresult = function(event) {
    // # Runs when the browser gets speech result

    const result = event.results[0][0].transcript.trim();
    // # Get spoken words and clean spaces

    if (result.includes(expectedWord)) {
      // # If child said the expected word correctly

      wordsCorrect++;
      // # Increase correct count

      wordsStreak++;
      // # Increase streak

      speak("كفو صحيح");
      // # Speak positive feedback

      if (wordsStreak >= 5) {
        showWordsFireworks();
        // # Reward after 5 correct in a row
        wordsStreak = 0;
        // # Reset streak after reward
      }
    } else {
      // # If child said wrong word

      wordsWrong++;
      // # Increase wrong count

      wordsStreak = 0;
      // # Reset streak

      speak("جرب مرة ثانية");
      // # Ask child to try again
    }

    updateWordsScoreboard();
    // # Update the scoreboard after each try
  };

  recognition.onerror = function() {
    speak("ما سمعت حاول مرة ثانية");
    // # If recognition fails, tell child to try again
  };
}

function showWordsFireworks() {
  // # Show celebration popup for Words section

  const popup = $("words-fireworks-popup");
  // # Get popup element

  if (!popup) return;
  // # Stop if popup not found

  popup.classList.remove("hidden");
  // # Show popup

  speak("مافيك حيله، كفو شكلك فاهم");
  // # Speak celebration message

  const audio = new Audio("assets/congrats.mp3");
  // # Create celebration sound

  audio.play().catch(() => {});
  // # Play sound (ignore error if blocked)

  setTimeout(() => popup.classList.add("hidden"), 2500);
  // # Hide popup after 2.5 seconds
}



/* =========================================================
   HERITAGE SECTION (Facts)
   ========================================================= */
// # This section shows heritage facts (one fact each click)

const heritageFacts = {
  zayed: [
    "الشيخ زايد هو مؤسس دولة الإمارات.",
    // # Fact 1 about Sheikh Zayed

    "الشيخ زايد اهتم بالبيئة وزرع ملايين الأشجار.",
    // # Fact 2 about Sheikh Zayed

    "الشيخ زايد حصل على لقب رجل البيئة."
    // # Fact 3 about Sheikh Zayed
  ],
  mohammed: [
    "الشيخ محمد بن زايد هو رئيس دولة الإمارات الحالي.",
    // # Fact 1 about Sheikh Mohammed

    "هو قائد أعلى للقوات المسلحة الإماراتية.",
    // # Fact 2 about Sheikh Mohammed

    "الشيخ محمد بن زايد يهتم بالتعليم ويشجع الشباب."
    // # Fact 3 about Sheikh Mohammed
  ],
  flag: [
    "علم الإمارات يحتوي على أربعة ألوان: الأخضر والأبيض والأسود والأحمر.",
    // # Fact 1 about UAE flag

    "العلم يرمز إلى الوحدة والفخر الوطني.",
    // # Fact 2 about UAE flag

    "يرفع العلم في كل المناسبات الوطنية."
    // # Fact 3 about UAE flag
  ]
};

let heritageIndex = { zayed: 0, mohammed: 0, flag: 0 };
// # Track which fact to show next for each item

function showHeritageFact(item) {
  // # Speak the next fact for the chosen heritage item

  const facts = heritageFacts[item];
  // # Get facts list for that item

  if (!facts) return;
  // # Stop if item does not exist

  const index = heritageIndex[item];
  // # Get current fact index

  speak(facts[index]);
  // # Speak the fact

  heritageIndex[item] = (index + 1) % facts.length;
  // # Move to next fact (loop back to start)
}



/* =========================================================
   EMIRATES SECTION (Logic only)
   ========================================================= */
// # This section controls the Emirates learning page (quiz + info)

let emiratesCorrect = 0;
// # Correct answers in Emirates quiz

let emiratesWrong = 0;
// # Wrong answers in Emirates quiz

const emiratesData = [
  { emirate: "أبوظبي", sheikh: "الشيخ محمد بن زايد", img: "assets/sheik_mbz.png", info: "أبوظبي هي عاصمة دولة الإمارات." },
  // # Emirates item 1: name + ruler + image + info

  { emirate: "دبي", sheikh: "الشيخ محمد بن راشد", img: "assets/sheik_mbr.png", info: "دبي مشهورة بالأبراج والتجارة." },
  { emirate: "الشارقة", sheikh: "الشيخ سلطان", img: "assets/sheik_sultan.png", info: "الشارقة مشهورة بالثقافة والمتاحف." },
  { emirate: "عجمان", sheikh: "الشيخ حميد", img: "assets/sheik_humaid.png", info: "عجمان إمارة جميلة على البحر." },
  { emirate: "أم القيوين", sheikh: "الشيخ سعود", img: "assets/sheik_saud_uaq.png", info: "أم القيوين إمارة هادئة ومميزة." },
  { emirate: "رأس الخيمة", sheikh: "الشيخ سعود بن صقر", img: "assets/sheik_saud_rak.png", info: "رأس الخيمة فيها جبال وطبيعة جميلة." },
  { emirate: "الفجيرة", sheikh: "الشيخ حمد", img: "assets/sheik_hamad.png", info: "الفجيرة تقع على بحر عمان." }
];

function updateEmiratesScoreboard() {
  // # Update emirates scoreboard numbers

  const total = emiratesCorrect + emiratesWrong;
  // # Total tries

  const pct = total > 0 ? Math.round((emiratesCorrect / total) * 100) : 0;
  // # Calculate percentage

  safeSetText("emirates-correct", emiratesCorrect);
  // # Show correct count

  safeSetText("emirates-wrong", emiratesWrong);
  // # Show wrong count

  safeSetText("emirates-percentage", pct + "%");
  // # Show percentage
}

function sayEmirate(name) {
  // # Speak emirate name
  speak("هذه إمارة " + name);
}

function infoEmirate(name) {
  // # Speak ruler + info for chosen emirate

  const item = emiratesData.find(e => e.emirate === name);
  // # Find emirate object

  if (!item) return;
  // # Stop if not found

  speak("إمارة " + item.emirate + ". حاكمها " + item.sheikh + ". " + item.info);
  // # Speak full information
}


/* Mini quiz for Emirates */
function startEmiratesQuiz() {
  // # Start emirates quiz: choose the correct card

  const area = $("emirates-game-area");
  // # Game area container

  if (!area) return;

  const random = emiratesData[Math.floor(Math.random() * emiratesData.length)];
  // # Pick random emirate as the question

  speak("وين إمارة " + random.emirate + "؟");
  // # Speak question

  const options = [...emiratesData].sort(() => Math.random() - 0.5).slice(0, 4);
  // # Pick 4 random options

  if (!options.find(o => o.emirate === random.emirate)) {
    options[0] = random;
  }
  // # Make sure the correct option is included

  options.sort(() => Math.random() - 0.5);
  // # Shuffle again

  let html = `
    <div class="kids-card" style="max-width:780px;margin:0 auto;">
      <p style="font-size:20px;font-weight:900;">وين إمارة ${random.emirate}؟ اضغط على البطاقة الصحيحة</p>
      <button class="kids-small-btn" type="button" onclick="speak('وين إمارة ${random.emirate}؟ اضغط على البطاقة الصحيحة')">🔊 اسمع السؤال</button>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:12px;">
  `;
  // # Build HTML for quiz question + options grid

  options.forEach(o => {
    html += `
      <div class="kids-card" style="cursor:pointer;" onclick="checkEmiratesQuiz('${o.emirate}','${random.emirate}')">
        <img src="${o.img}" width="160" alt="${o.emirate}">
        <p style="font-weight:900;">${o.emirate}</p>
        <button class="kids-small-btn" type="button" onclick="event.stopPropagation(); speak('إمارة ${o.emirate}')">🔊 اسمع</button>
      </div>
    `;
  });
  // # Add each option card (clickable)

  html += `</div></div>`;
  // # Close HTML tags

  area.innerHTML = html;
  // # Put quiz HTML inside the game area
}

function checkEmiratesQuiz(chosen, correctName) {
  // # Check emirates quiz answer

  if (chosen === correctName) {
    emiratesCorrect++;
    // # Increase correct
    speak("كفو صحيح");
    // # Positive feedback
  } else {
    emiratesWrong++;
    // # Increase wrong
    speak("جرب مرة ثانية");
    // # Try again
  }

  updateEmiratesScoreboard();
  // # Update scoreboard
}



/* =========================================================
   COLORING (safe drawing)
   ========================================================= */
// # This section allows kids to color inside a canvas

let ctx, canvasImage = null;
// # ctx = drawing context
// # canvasImage = the chosen background image

function loadColoringCanvas(imgPath) {
  // # Load a coloring image into the canvas

  const canvas = $("drawingCanvas");
  // # Get canvas element

  if (!canvas) return;

  ctx = canvas.getContext("2d");
  // # Create 2D drawing context

  const img = new Image();
  // # Create image object

  img.src = imgPath;
  // # Set image source path

  img.onload = () => {
    // # When image is ready

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // # Clear canvas

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    // # Draw background image inside canvas

    canvasImage = img;
    // # Save image so we can redraw it after clearing
  };

  enableDrawing(canvas);
  // # Turn on drawing with mouse
}

function enableDrawing(canvas) {
  // # Enable drawing by mouse

  let painting = false;
  // # Track if mouse is pressed

  canvas.onmousedown = () => { painting = true; };
  // # Start drawing when mouse down

  canvas.onmouseup = () => { painting = false; ctx.beginPath(); };
  // # Stop drawing when mouse up and reset line path

  canvas.onmousemove = draw;
  // # Draw when mouse moves

  function draw(event) {
    // # Draw function

    if (!painting || !ctx) return;
    // # Stop if not drawing

    ctx.lineWidth = 6;
    // # Brush size

    ctx.lineCap = "round";
    // # Make line edges smooth

    const picker = $("colorPicker");
    // # Get color picker input

    ctx.strokeStyle = picker ? picker.value : "#ff0000";
    // # Use chosen color or red as default

    ctx.lineTo(event.offsetX, event.offsetY);
    // # Draw line to mouse position

    ctx.stroke();
    // # Paint the line

    ctx.beginPath();
    // # Start new line

    ctx.moveTo(event.offsetX, event.offsetY);
    // # Move start point to mouse position
  }
}

function clearCanvas() {
  // # Clear drawing but keep background image

  const canvas = $("drawingCanvas");
  if (!canvas || !ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // # Clear canvas area

  if (canvasImage) {
    ctx.drawImage(canvasImage, 0, 0, canvas.width, canvas.height);
    // # Redraw the background image
  }
}

function saveCanvas() {
  // # Save canvas as PNG image

  const canvas = $("drawingCanvas");
  if (!canvas) return;

  const link = document.createElement("a");
  // # Create a download link

  link.download = "my_coloring.png";
  // # File name for saved image

  link.href = canvas.toDataURL();
  // # Convert canvas to image URL

  link.click();
  // # Trigger download
}



/* ===== Sound effects ===== */
function playSfx(type){
  // # Play correct or wrong sound effect

  const file = (type === "correct") ? "assets/correct.mp3" : "assets/wrong.mp3";
  // # Choose correct file based on type

  const a = new Audio(file);
  // # Create audio object

  a.volume = 0.9;
  // # Set sound volume

  a.play().catch(()=>{});
  // # Play sound (ignore error if blocked)
}



function sayStart() {
  // # Speak "يلا نبدأ" then go to home screen

  const u = new SpeechSynthesisUtterance("يلا نبدأ");
  // # Create speech object

  u.lang = "ar-AE";
  // # Set Arabic UAE language

  u.rate = 0.9;      
  // # Slightly slower for clarity

  u.pitch = 1.05;    
  // # Slightly friendly pitch

  u.volume = 1;      
  // # Loud volume

  u.onend = () => {
    loadScreen("home"); 
    // # After speaking finishes, open home screen
  };

  window.speechSynthesis.cancel();
  // # Stop any old speech

  window.speechSynthesis.speak(u);
  // # Speak the text
}
 