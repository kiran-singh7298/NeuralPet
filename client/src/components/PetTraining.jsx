import { useState, useEffect, useRef } from "react";

import {
  Brain,
  GraduationCap,
  Cookie,
  Heart,
  Play,
  Square,
  Trophy,
  Target,
  TrendingUp,
  CheckCircle,
  XCircle,
  Mic,
} from "lucide-react";

import {
  getTrainingCommands,
  startTraining,
  performTrainingAttempt,
  submitTrainingFeedback,
  finishTraining,
  getTrainingProgress,
  getActiveTrainingSession,
} from "../services/trainingService";

import {
  recognizeVoiceCommand,
} from "../services/voiceService";


const COMMAND_ICONS = {
  sit: "🐕",
  stay: "✋",
  come: "🐾",
  lie_down: "🛏️",
  shake: "🤝",
  fetch: "🎾",
  roll_over: "🔄",
  spin: "🌀",
  jump: "⬆️",
  bark: "🐶",
};


function PetTraining({
  petId,
  petName,
  onTrainingAction,
  onTrainingCompleted,
}) {

  const [commands, setCommands] = useState([]);

  const [selectedCommand, setSelectedCommand] =
    useState("");

  const [session, setSession] = useState(null);

  const [attempt, setAttempt] = useState(null);

  const [animationCompleted, setAnimationCompleted] =
    useState(false);

  const [feedbackResult, setFeedbackResult] =
    useState(null);

  const [progress, setProgress] = useState(null);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [listening, setListening] = useState(false);

  const [voiceText, setVoiceText] = useState("");

  const busyRef = useRef(false);


  function updateBusy(value) {
    busyRef.current = value;
    setBusy(value);
  }


  function getError(error) {

    const detail = error.response?.data?.detail;

    return typeof detail === "string"
      ? detail
      : "Something went wrong. Please try again.";
  }


  // ==========================================
  // LOAD COMMANDS AND LEARNING PROGRESS
  // ==========================================

  useEffect(() => {

    let active = true;

    async function loadTraining() {

      if (!petId) return;

      setLoading(true);
      setError("");

      try {

        const [
          commandData,
          progressData,
          recoveryData
        ] = await Promise.all([
          getTrainingCommands(petId),
          getTrainingProgress(petId),
          getActiveTrainingSession(petId),
        ]);

        if (!active) return;

        setCommands(commandData);
        setProgress(progressData);

        setSession(recoveryData.session ?? null);

        setAttempt(
          recoveryData.pending_attempt ?? null
        );

        setAnimationCompleted(false);
        setFeedbackResult(null);
        setVoiceText("");

        if (recoveryData.session) {

          setSelectedCommand(
            String(recoveryData.session.command_id)
          );

          setMessage(
            recoveryData.pending_attempt
              ? "Training recovered! Replay the unfinished action before providing feedback."
              : "Previous training session recovered. You can continue training."
          );

        } else {

          setMessage("");

          if (commandData.length > 0) {

            setSelectedCommand(
              String(commandData[0].command_id)
            );

          }
        }

      } catch (error) {

        if (active) {
          setError(getError(error));
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    }

    loadTraining();

    return () => {
      active = false;
    };

  }, [petId]);


  // ==========================================
  // REFRESH LEARNING PROGRESS
  // ==========================================

  async function refreshProgress() {

    const data = await getTrainingProgress(petId);

    setProgress(data);

  }


  // ==========================================
  // FORMAT ACTION NAME
  // ==========================================

  function formatAction(action) {

    return String(action || "")
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );

  }


  // ==========================================
  // START TRAINING SESSION
  // ==========================================

  async function handleStartTraining() {

    if (
      !selectedCommand ||
      busyRef.current ||
      session ||
      !progress
    ) {
      return;
    }

    updateBusy(true);
    setError("");
    setFeedbackResult(null);
    setVoiceText("");

    try {

      const data = await startTraining(
        petId,
        selectedCommand
      );

      setSession(data);
      setAttempt(null);
      setAnimationCompleted(false);

      setMessage(
        `Training started! Teach ${petName} the selected command.`
      );

    } catch (error) {

      setError(getError(error));

    } finally {

      updateBusy(false);

    }
  }


  // ==========================================
  // SHARED AI ACTION EXECUTION
  // ==========================================

  async function executeTrainingAction(
    sessionId,
    spokenCommand = ""
  ) {

    const data = await performTrainingAttempt(
      sessionId
    );

    setAttempt(data);
    setAnimationCompleted(false);

    if (spokenCommand) {

      setMessage(
        `${petName} heard "${spokenCommand}" and is performing ${formatAction(data.selected_action)}.`
      );

    } else {

      setMessage(
        `${petName} is performing ${formatAction(data.selected_action)}. Please wait...`
      );

    }

    const completed = await onTrainingAction?.(
      data.selected_action
    );

    if (completed !== true) {

      setAnimationCompleted(false);
      setMessage("");

      setError(
        "The animation could not finish. Please replay the action or finish training."
      );

      return;
    }

    setAnimationCompleted(true);

    setMessage(
      `${petName} has completed the action. You can now provide feedback.`
    );

  }


  // ==========================================
  // MANUAL TRAINING COMMAND
  // ==========================================

  async function handleGiveCommand() {

    if (
      !session ||
      attempt ||
      busyRef.current
    ) {
      return;
    }

    updateBusy(true);
    setError("");
    setFeedbackResult(null);
    setVoiceText("");

    try {

      await executeTrainingAction(
        session.session_id
      );

    } catch (error) {

      setError(getError(error));

    } finally {

      updateBusy(false);

    }
  }


  // ==========================================
  // VOICE COMMAND RECOGNITION
  // ==========================================

  async function handleVoiceCommand() {

    if (
      busyRef.current ||
      attempt ||
      loading ||
      !progress ||
      commands.length === 0
    ) {
      return;
    }

    updateBusy(true);
    setListening(true);
    setError("");
    setMessage("");
    setVoiceText("");

    try {

      const result = await recognizeVoiceCommand();

      setListening(false);

      if (!result.success) {

        setError(
          result.message ||
          "No valid command recognized. Please try again."
        );

        return;
      }

      setVoiceText(result.recognized_text);

      const matchedCommand = commands.find(
        (command) =>
          command.animation_name === result.command
      );

      if (!matchedCommand) {

        setError(
          "This voice command is not available."
        );

        return;
      }

      // Prevent switching commands during an active session.

      if (
        session &&
        Number(session.command_id) !==
          Number(matchedCommand.command_id)
      ) {

        setError(
          "Finish your current training session before giving a different command."
        );

        return;
      }

      setSelectedCommand(
        String(matchedCommand.command_id)
      );

      setFeedbackResult(null);

      let activeSession = session;

      // Automatically start a session when needed.

      if (!activeSession) {

        activeSession = await startTraining(
          petId,
          matchedCommand.command_id
        );

        setSession(activeSession);
        setAttempt(null);
        setAnimationCompleted(false);

      }

      // Use the existing Q-Learning action system.

      await executeTrainingAction(
        activeSession.session_id,
        result.recognized_text
      );

    } catch (error) {

      setError(getError(error));

    } finally {

      setListening(false);
      updateBusy(false);

    }
  }


  // ==========================================
  // REPLAY UNFINISHED ANIMATION
  // ==========================================

  async function handleReplayAction() {

    if (
      !session ||
      !attempt ||
      animationCompleted ||
      busyRef.current
    ) {
      return;
    }

    updateBusy(true);
    setError("");
    setAnimationCompleted(false);

    setMessage(
      `${petName} is replaying ${formatAction(attempt.selected_action)}.`
    );

    try {

      const completed = await onTrainingAction?.(
        attempt.selected_action
      );

      if (completed !== true) {

        setMessage("");

        setError(
          "Animation could not finish. Replay the action again or finish training."
        );

        return;
      }

      setAnimationCompleted(true);

      setMessage(
        `${petName} has completed the action. You can now provide feedback.`
      );

    } catch (error) {

      setError(getError(error));

    } finally {

      updateBusy(false);

    }
  }


  // ==========================================
  // REWARD OR CORRECT AI ACTION
  // ==========================================

  async function handleFeedback(feedback) {

    if (
      !session ||
      !attempt ||
      !animationCompleted ||
      busyRef.current
    ) {
      return;
    }

    if (
      !attempt.is_correct &&
      feedback !== "none"
    ) {

      setError(
        "Do not reward an incorrect action."
      );

      return;
    }

    updateBusy(true);
    setError("");

    try {

      const data = await submitTrainingFeedback(
        session.session_id,
        attempt.attempt_id,
        feedback
      );

      setFeedbackResult(data);
      setAttempt(null);
      setAnimationCompleted(false);

      setMessage(data.message);

      await Promise.all([
        refreshProgress(),
        onTrainingCompleted?.(),
      ]);

    } catch (error) {

      setError(getError(error));

    } finally {

      updateBusy(false);

    }
  }


  // ==========================================
  // FINISH TRAINING SESSION
  // ==========================================

  async function handleFinishTraining() {

    if (!session || busyRef.current) {
      return;
    }

    updateBusy(true);
    setError("");

    try {

      const data = await finishTraining(
        session.session_id
      );

      setSession(null);
      setAttempt(null);
      setAnimationCompleted(false);
      setVoiceText("");

      setMessage(
        `Training completed! ${petName} finished ${data.total_attempts} attempts in this session.`
      );

      await Promise.all([
        refreshProgress(),
        onTrainingCompleted?.(),
      ]);

    } catch (error) {

      setError(getError(error));

    } finally {

      updateBusy(false);

    }
  }


  // ==========================================
  // CURRENT COMMAND AND PROGRESS
  // ==========================================

  const currentCommand = commands.find(
    (command) =>
      String(command.command_id) ===
      selectedCommand
  );

  const currentProgress = progress?.commands?.find(
    (command) =>
      String(command.command_id) ===
      selectedCommand
  );


  // ==========================================
  // TRAINING ACADEMY INTERFACE
  // ==========================================

  return (

    <section className="training-panel">

      {/* Training Header */}

      <div className="training-header">

        <div className="training-heading">

          <Brain size={32} />

          <div>

            <h2>AI Training Academy</h2>

            <p>
              Teach {petName} new commands through
              positive reinforcement.
            </p>

          </div>

        </div>

        <span className="training-ai-badge">
          Q-Learning
        </span>

      </div>


      {loading ? (

        <p>Loading training academy...</p>

      ) : (

        <>

          {/* Learning Overview */}

          <div className="training-overview">

            <div className="training-stat">

              <GraduationCap size={24} />

              <strong>
                {progress?.total_commands ?? 0}
              </strong>

              <span>Available Commands</span>

            </div>


            <div className="training-stat">

              <Trophy size={24} />

              <strong>
                {progress?.mastered_commands ?? 0}
              </strong>

              <span>Mastered Commands</span>

            </div>


            <div className="training-stat">

              <Target size={24} />

              <strong>
                {progress?.total_attempts ?? 0}
              </strong>

              <span>Total Attempts</span>

            </div>


            <div className="training-stat">

              <TrendingUp size={24} />

              <strong>
                {Number(
                  progress?.overall_mastery ?? 0
                ).toFixed(1)}%
              </strong>

              <span>Overall Mastery</span>

            </div>

          </div>


          {/* Command Selection */}

          <div className="training-section">

            <h3>Choose a Command</h3>


            {/* Voice Recognition */}

            <div
              className="voice-command-panel"
              style={{
                display: import.meta.env.VITE_VOICE_ENABLED === "false"
                 ? "none"
                 : undefined
              }}
            >

              <button
                type="button"
                className={`voice-command-button ${
                  listening ? "listening" : ""
                }`}
                disabled={
                  busy ||
                  Boolean(attempt) ||
                  !progress ||
                  commands.length === 0
                }
                onClick={handleVoiceCommand}
              >

                <Mic size={22} />

                {listening
                  ? "Listening... Speak now"
                  : "Speak a Command"}

              </button>

              <p className="voice-command-hint">

                Use your voice to train {petName}.
                Try saying Sit, Stay or Fetch.

              </p>

              {voiceText && (

                <div
                  className="voice-transcript"
                  aria-live="polite"
                >

                  Heard: <strong>{voiceText}</strong>

                </div>

              )}

              {attempt && (

                <p className="voice-command-hint">

                  Complete the current action and
                  feedback before speaking another command.

                </p>

              )}

            </div>


            {/* Manual Command Buttons */}

            <div className="training-command-grid">

              {commands.map((command) => (

                <button

                  key={command.command_id}

                  disabled={
                    busy || Boolean(session)
                  }

                  className={`training-command ${
                    selectedCommand ===
                    String(command.command_id)
                      ? "selected"
                      : ""
                  }`}

                  onClick={() => {

                    setSelectedCommand(
                      String(command.command_id)
                    );

                    setVoiceText("");

                  }}

                >

                  <span className="command-icon">

                    {COMMAND_ICONS[
                      command.animation_name
                    ] || "🐾"}

                  </span>

                  <strong>

                    {command.command_name}

                  </strong>

                  <small>

                    Difficulty:{" "}
                    {command.difficulty_level}/5

                  </small>

                </button>

              ))}

            </div>


            {currentCommand && (

              <p className="training-description">

                {currentCommand.description}

              </p>

            )}

          </div>


          {/* Selected Command Progress */}

          {currentProgress && (

            <div className="training-section">

              <h3>

                {currentCommand?.command_name}
                {" "}Learning Progress

              </h3>


              <div className="training-progress-label">

                <span>Command Mastery</span>

                <strong>

                  {currentProgress.mastery_percentage}%

                </strong>

              </div>


              <div className="training-progress-track">

                <div

                  className="training-progress-fill"

                  style={{

                    width: `${Math.min(
                      100,
                      currentProgress.mastery_percentage
                    )}%`,

                  }}

                />

              </div>


              <div className="training-progress-details">

                <span>

                  Attempts:{" "}
                  {currentProgress.total_attempts}

                </span>

                <span>

                  Successful:{" "}
                  {currentProgress.successful_attempts}

                </span>

                <span>

                  Success Rate:{" "}
                  {currentProgress.success_rate}%

                </span>

              </div>

            </div>

          )}


          {/* Training Session Controls */}

          <div className="training-section">

            <h3>Training Session</h3>

            {!session ? (

              <button

                className="training-primary-button"

                disabled={
                  busy ||
                  !selectedCommand ||
                  !progress
                }

                onClick={handleStartTraining}

              >

                <Play size={18} />

                Start Training

              </button>

            ) : (

              <div className="training-actions">

                <button

                  className="training-primary-button"

                  disabled={
                    busy || Boolean(attempt)
                  }

                  onClick={handleGiveCommand}

                >

                  <Play size={18} />

                  Give Command:{" "}
                  {currentCommand?.command_name}

                </button>


                <button

                  className="training-stop-button"

                  disabled={busy}

                  onClick={handleFinishTraining}

                >

                  <Square size={18} />

                  Finish Training

                </button>

              </div>

            )}

          </div>


          {/* AI Response and Feedback */}

          {attempt && (

            <div className="training-section">

              <h3>{petName}'s Response</h3>


              <div className="training-response">

                <div className="training-response-icon">

                  {COMMAND_ICONS[
                    attempt.selected_action
                  ] || "🐾"}

                </div>


                <h3>

                  {formatAction(
                    attempt.selected_action
                  )}

                </h3>


                <div

                  className={
                    attempt.is_correct
                      ? "training-correct"
                      : "training-incorrect"
                  }

                >

                  {attempt.is_correct ? (

                    <>

                      <CheckCircle size={20} />

                      Correct Action

                    </>

                  ) : (

                    <>

                      <XCircle size={20} />

                      Incorrect Action

                    </>

                  )}

                </div>


                <p>

                  AI Strategy:{" "}

                  <strong>

                    {formatAction(attempt.strategy)}

                  </strong>

                </p>


                <p>

                  Exploration Probability:{" "}

                  {(
                    Number(attempt.epsilon) * 100
                  ).toFixed(1)}%

                </p>

              </div>


              {/* Replay Animation */}

              {!animationCompleted && !busy && (

                <button

                  type="button"

                  className="training-primary-button"

                  onClick={handleReplayAction}

                >

                  <Play size={18} />

                  Replay Action

                </button>

              )}


              {/* Feedback Controls */}

              <h3>Provide Feedback</h3>


              {!animationCompleted && (

                <p className="training-description">

                  {busy
                    ? "Please wait until the animation finishes."
                    : "Replay the action or finish training to continue."}

                </p>

              )}


              <div className="training-actions">

                <button

                  className="training-treat-button"

                  disabled={
                    busy ||
                    !animationCompleted ||
                    !attempt.is_correct
                  }

                  onClick={() =>
                    handleFeedback("treat")
                  }

                >

                  <Cookie size={20} />

                  Give Treat

                </button>


                <button

                  className="training-praise-button"

                  disabled={
                    busy ||
                    !animationCompleted ||
                    !attempt.is_correct
                  }

                  onClick={() =>
                    handleFeedback("praise")
                  }

                >

                  <Heart size={20} />

                  Praise

                </button>


                <button

                  className="training-neutral-button"

                  disabled={
                    busy ||
                    !animationCompleted
                  }

                  onClick={() =>
                    handleFeedback("none")
                  }

                >

                  No Reward

                </button>

              </div>

            </div>

          )}


          {/* Reinforcement Learning Result */}

          {feedbackResult && (

            <div className="training-section">

              <h3>

                <Brain size={20} />

                AI Learning Result

              </h3>


              <div className="training-result-grid">

                <div>

                  <span>Reward</span>

                  <strong>

                    {feedbackResult.reward}

                  </strong>

                </div>


                <div>

                  <span>Previous Q-Value</span>

                  <strong>

                    {Number(
                      feedbackResult.q_value_before
                    ).toFixed(3)}

                  </strong>

                </div>


                <div>

                  <span>Updated Q-Value</span>

                  <strong>

                    {Number(
                      feedbackResult.q_value_after
                    ).toFixed(3)}

                  </strong>

                </div>


                <div>

                  <span>Experience Earned</span>

                  <strong>

                    +{feedbackResult.experience_earned} XP

                  </strong>

                </div>

              </div>


              <p className="training-description">

                {petName}'s AI has updated its learned
                behaviour based on your feedback.

              </p>

            </div>

          )}


          {/* Processing Status */}

          {busy && (

            <div
              className="training-message"
              role="status"
            >

              {listening
                ? "Microphone requested. Please speak a command..."
                : "Processing training activity..."}

            </div>

          )}


          {/* Success Message */}

          {message && (

            <div
              className="training-message"
              aria-live="polite"
            >

              {message}

            </div>

          )}

        </>

      )}


      {/* Error Message */}

      {error && (

        <div
          className="training-error"
          role="alert"
        >

          {error}

        </div>

      )}

    </section>

  );

}

export default PetTraining;