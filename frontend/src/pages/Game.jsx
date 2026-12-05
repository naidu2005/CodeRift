
import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";
import Leaderboard from "../components/Leaderboard";
import "./game.css";
import RoundTransition from "../components/RoundTransition";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";
import { API_URL, SOCKET_URL } from "../config.js";

function Game() {
  const { roomCode } = useParams();

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("java");
  const [submitting, setSubmitting] = useState(false);
  const [rift, setRift] = useState(null);
  const roundDurationRef = useRef(180);
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [output, setOutput] = useState("No output yet.");
  const [running, setRunning] = useState(false);
  const [riftFinished, setRiftFinished] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
const [nextRound, setNextRound] = useState(1);
const [roundCountdown, setRoundCountdown] = useState(null);
  const outputRef = useRef(null);
const [previousRoundResults, setPreviousRoundResults] = useState([]);
  const languageIds = {
    cpp: 54,
    python: 71,
    java: 62,
    javascript: 63,
  };


  // SOCKET AND TIMER
  useEffect(() => {
    if (!rift) return;

    const token = localStorage.getItem("token");

const socket = io(`${SOCKET_URL}`, {
  auth: {
    token,
  },
});

    socket.emit("join-rift", roomCode);

    socket.on("rift-finished", () => {
      setRiftFinished(true);
      setTimeLeft(0);
        setIsTransitioning(false);
  setRoundCountdown(null);
    });

    let startTime = null;

    if (rift.status === "playing" && rift.started_at) {
      startTime = new Date(rift.started_at).getTime();
    }

    const updateTimer = () => {
      if (!startTime) return;

      const elapsed = Math.floor(
        (Date.now() - startTime) / 1000
      );

const remaining = Math.max(
  roundDurationRef.current - elapsed,
  0
);

      setTimeLeft(remaining);
    };
socket.on("round-ended", ({ round, results }) => {
    console.log("ROUND ENDED:", round);
  console.log("ROUND RESULTS:", results);
  setIsTransitioning(true);
  setNextRound(round + 1);
  setRoundCountdown(null);
  setPreviousRoundResults(results || []);
});

socket.on("countdown-tick", ({ countdown, round }) => {
  setIsTransitioning(true);
  setNextRound(round);
  setRoundCountdown(countdown);
});

socket.on("rift-playing", ({ startedAt, round, question, roundDurationSeconds }) => {
  roundDurationRef.current = roundDurationSeconds || 180;
  console.log(`Round ${round} started:`, question.title);

  startTime = new Date(startedAt).getTime();

  setQuestion(question);
  setOutput("No output yet.");
    setIsTransitioning(false);
  setRoundCountdown(null);

  updateTimer();
});

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => {
      clearInterval(timer);
      socket.disconnect();
    };
  }, [roomCode, rift]);

  // LANGUAGE CHANGE
  const handleLanguageChange = (e) => {
    setLanguage(e.target.value);
  };

const runCode = async () => {
  if (!code.trim()) {
    setOutput("Please write some code first.");
    return;
  }

  try {
    setRunning(true);
    setOutput("Running...");

    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/code/run`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sourceCode: code,
          languageId: languageIds[language],
          questionId: question.id,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setOutput(data.message || "Code execution failed");
      return;
    }

    if (data.status === "Success") {
      const formattedResults = data.results
        .map((test) => {
          return `TEST CASE ${test.testCase}
Input: ${test.input}
Expected: ${test.expected}
Output: ${test.output}
Status: ${test.passed ? "PASSED" : "FAILED"}`;
        })
        .join("\n\n");

      setOutput(formattedResults);
    } else if (data.status === "Compilation Error") {
      setOutput(`COMPILATION ERROR\n\n${data.message}`);
    } else if (data.status === "Runtime Error") {
      setOutput(`RUNTIME ERROR\n\n${data.message}`);
    } else {
      setOutput(data.message || "Execution failed");
    }

  } catch (error) {
    console.error("Run Code error:", error);
    setOutput("Unable to execute code.");
  } finally {
    setRunning(false);
  }
};

const submitSolution = async () => {
  if (!code.trim()) {
    setOutput("Please write some code first.");
    return;
  }

  try {
    setSubmitting(true);
    setOutput("SUBMITTING...");

    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/code/submit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sourceCode: code,
          languageId: languageIds[language],
          questionId: question.id,
          roomCode: roomCode,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setOutput(data.message || "Submission failed");
      return;
    }

    if (data.status === "Accepted") {
      setOutput("ACCEPTED\n\n" + (data.message || ""));
    } else if (data.status === "Wrong Answer") {
      setOutput(
        `WRONG ANSWER\n\nExpected: ${data.expected}\nActual: ${data.actual}`
      );
    } else if (data.status === "Compilation Error") {
      setOutput(`COMPILATION ERROR\n\n${data.message}`);
    } else if (data.status === "Runtime Error") {
      setOutput(`RUNTIME ERROR\n\n${data.message}`);
    } else {
      setOutput(data.message || "Submission failed");
    }

  } catch (error) {
    console.error("Submit error:", error);
    setOutput("Unable to submit solution.");
  } finally {
    setSubmitting(false);
  }
};

  // FETCH INITIAL RIFT AND QUESTION
useEffect(() => {
  const fetchGame = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/rift/get-rift/${roomCode}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        setLoading(false);
        return;
      }

      setRift(data.rift);
      roundDurationRef.current = data.rift.round_duration_seconds || 180;
      setQuestion(data.question);

      console.log("Question:", data.question);

      setLoading(false);
    } catch (error) {
      console.error("Game error:", error);
      setLoading(false);
    }
  };

  fetchGame();
}, [roomCode]);


useEffect(() => {
  if (!question) return;

  const storageKey = `coderift-${roomCode}-round-${rift?.current_round}-question-${question.id}-${language}`;

  const savedCode = localStorage.getItem(storageKey);

  if (savedCode !== null) {
    setCode(savedCode);
  } else {
    setCode(question.starter_codes?.[language] || "");
  }
}, [question, language, roomCode, rift?.current_round]);

  // CLEAR PREVIOUS OUTPUT WHEN A NEW QUESTION LOADS
  useEffect(() => {
    if (question) {
      setOutput("No output yet.");
    }
  }, [question?.id]);

// AUTO-SCROLL ONLY WHEN EXECUTION RESULTS ARE READY
useEffect(() => {
  if (
    !output ||
    output === "No output yet." ||
    output === "Running..." ||
    output === "SUBMITTING..."
  ) {
    return;
  }

  if (outputRef.current) {
    outputRef.current.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }
}, [output]);

  if (loading) {
    return <div className="game-page">LOADING GAME...</div>;
  }

  if (riftFinished || rift?.status === "finished") {
    return (
      <div className="game-page">
        <div className="rift-finished">
          <Leaderboard roomCode={roomCode} />
        </div>
      </div>
    );
  }

  if (!question) {
    return <div className="game-page">QUESTION NOT AVAILABLE</div>;
  }

if (isTransitioning) {
  return (
    <div className="game-page">
      <RoundTransition
        nextRound={nextRound}
        roundCountdown={roundCountdown}
        previousRoundResults={previousRoundResults}
      />
    </div>
  );
}



  return (
    <div className="game-page">

{/* GAME HEADER */}
<div className="game-topbar">
  <div className="game-brand">
    <img src={coderiftLogo} alt="CodeRift" />
  </div>

  <div className="game-timer">
    TIME LEFT: {Math.floor(timeLeft / 60)}:
    {String(timeLeft % 60).padStart(2, "0")}
  </div>
</div>

      {/* PROBLEM PANEL */}
      <div className="problem-panel">

        <h1>{question.title}</h1>

        <p>{question.description}</p>

        <h3>Difficulty: {question.difficulty}</h3>

        <h3>Constraints</h3>

        <pre>{question.constraints}</pre>

        <h3>Examples</h3>

        {question.examples.map((example, index) => (
          <div key={index}>
            <p>Input: {example.input}</p>
            <p>Output: {example.output}</p>
          </div>
        ))}

      </div>

      {/* CODE EDITOR */}
      <div className="code-panel">

        {/* STICKY EDITOR HEADER WITH ACTION BUTTONS */}
        <div className="editor-header">

          <select
            value={language}
            onChange={handleLanguageChange}
          >
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="javascript">JavaScript</option>
          </select>

          <div className="editor-actions">

            <button
              onClick={runCode}
              disabled={running || submitting || riftFinished || timeLeft === 0}
            >
              {running ? "RUNNING..." : "RUN"}
            </button>

            <button
              onClick={submitSolution}
              disabled={submitting || running || riftFinished || timeLeft === 0}
            >
              {submitting ? "SUBMITTING..." : "SUBMIT"}
            </button>

          </div>
        </div>

        {/* MONACO EDITOR */}
        <Editor
          height="600px"
          language={language}
          value={code}

onChange={(value) => {
  const newCode = value || "";
  setCode(newCode);

  if (question) {
    const storageKey = `coderift-${roomCode}-round-${rift?.current_round}-question-${question.id}-${language}`;

    localStorage.setItem(storageKey, newCode);
  }
}}

          theme="vs-dark"
          options={{
            minimap: {
              enabled: false,
            },
            fontSize: 14,
            automaticLayout: true,
          }}
        />

        {/* OUTPUT PANEL */}
        <div className="output-panel" ref={outputRef}>

          <h3>OUTPUT</h3>

          <pre>{output}</pre>

        </div>

      </div>

    </div>
  );
}

export default Game;
