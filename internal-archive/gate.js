/* zkSnowD Research — Internal Archive : asymptotic verification gate (static, no network calls) */
(function () {
  "use strict";

  var TARGET = 10000;
  /* Attempt 1..6 — early curve shown in the brief: 1,200 → 5,400 → 8,100 → 9,340 → 9,680 → 9,810 */
  var EARLY = [0, 1200, 5400, 8100, 9340, 9680, 9810];

  var RULES = [
    "Nonce parity — even digits must sum to a multiple of 7.",
    "Sequence gate — previous code + 3 must be prime.",
    "Position rule — digit 7 is required at an even position.",
    "Key-share order — shares must be applied in ascending index order.",
    "Digest rule — SHA-256 prefix weight must exceed 0.75.",
    "Timing rule — the response must arrive inside the active window (4 s).",
    "Digit sum — the digit sum of the nonce must equal 10."
  ];

  var state = { attempt: 0, score: 0, busy: false };

  function byId(id) { return document.getElementById(id); }

  function scoreFor(n) {
    if (n <= 0) { return 0; }
    if (n < EARLY.length) { return EARLY[n]; }
    /* Asymptote toward 10,000. Deficit = 190 * 0.82^(n-6); floored so 10,000 is never reached. */
    var deficit = 190 * Math.pow(0.82, n - 6);
    var s = Math.floor(TARGET - deficit);
    if (s >= TARGET) { s = TARGET - 1; }
    if (s < EARLY[6]) { s = EARLY[6]; }
    return s;
  }

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function render(delta) {
    var s = state.score;
    byId("score").textContent = fmt(s);
    var left = TARGET - s;
    byId("remaining").textContent = "remaining " + fmt(left) + (left === 1 ? " point" : " points");
    byId("bar").style.width = ((s / TARGET) * 100).toFixed(2) + "%";
    byId("attempts").textContent = String(state.attempt);
    var rule = RULES[(Math.max(state.attempt, 1) - 1) % RULES.length];
    byId("rule").textContent = "[" + (Math.max(state.attempt, 1)) + "/" + RULES.length + "] " + rule;
    byId("nextrule").textContent = RULES[state.attempt % RULES.length];
    byId("finalize").disabled = !(s >= 9900);
    if (typeof delta === "number") {
      var msg = "Attempt #" + state.attempt + " accepted — rule applied: " + RULES[(state.attempt - 1) % RULES.length] +
        " (+" + fmt(delta) + " pts). Session score " + fmt(s) + " / " + fmt(TARGET) +
        " — " + fmt(TARGET - s) + (TARGET - s === 1 ? " point remaining." : " points remaining.");
      if (TARGET - s === 1) {
        msg += " One point short: the next rule must be satisfied exactly.";
      }
      byId("status").textContent = msg;
      addLog("attempt #" + state.attempt + " → +" + delta + " pts → " + fmt(s) + " / " + fmt(TARGET) +
        " · rule: " + RULES[(state.attempt - 1) % RULES.length]);
    }
  }

  function addLog(line) {
    var log = byId("log");
    if (!log) { return; }
    var li = document.createElement("li");
    li.textContent = line;
    log.appendChild(li);
    while (log.children.length > 40) { log.removeChild(log.firstChild); }
    log.scrollTop = log.scrollHeight;
  }

  byId("verify").addEventListener("click", function () {
    if (state.busy) { return; }
    state.busy = true;
    var btn = byId("verify");
    var fin = byId("finalize");
    btn.disabled = true;
    fin.disabled = true;
    byId("status").textContent = "Running verification step #" + (state.attempt + 1) +
      " — applying rule: " + RULES[state.attempt % RULES.length] + " …";
    var delay = 380;
    window.setTimeout(function () {
      state.attempt += 1;
      var next = scoreFor(state.attempt);
      var delta = next - state.score;
      state.score = next;
      state.busy = false;
      btn.disabled = false;
      render(delta);
    }, delay);
  });

  byId("finalize").addEventListener("click", function () {
    if (state.busy) { return; }
    if (state.score < TARGET) {
      byId("status").textContent = "Finalization rejected — an exact score of " + fmt(TARGET) +
        " is required (current " + fmt(state.score) + "). Run another verification step.";
      addLog("finalize rejected · score " + fmt(state.score) + " / " + fmt(TARGET));
    }
  });

  byId("reset").addEventListener("click", function () {
    if (state.busy) { return; }
    state.attempt = 0;
    state.score = 0;
    byId("log").innerHTML = "";
    byId("status").textContent = "Session reset. Press “Run verification step” to start a new sequence.";
    byId("finalize").disabled = true;
    render();
  });

  render();
})();
