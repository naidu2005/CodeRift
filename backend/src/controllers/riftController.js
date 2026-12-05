const { pool } = require("../config/database");
const { getIO } = require("../socket");
const { generateStarterCode } = require("../services/starterCodeService");

const createRift = async (req, res) => {
  try {
    const { maxPlayers, difficulty } = req.body;

    // Get host ID from verified JWT
    const hostId = req.user.id;

    // 1. Validate required data
    if (!maxPlayers || !difficulty) {
      return res.status(400).json({
        message: "maxPlayers and difficulty are required",
      });
    }

    // 2. Validate number of players
    if (![2, 3, 4].includes(Number(maxPlayers))) {
      return res.status(400).json({
        message: "Maximum players must be 2, 3 or 4",
      });
    }

    // 3. Validate difficulty
    const allowedDifficulties = ["EASY", "MEDIUM", "HARD"];

    if (!allowedDifficulties.includes(difficulty)) {
      return res.status(400).json({
        message: "Invalid difficulty",
      });
    }

    // 4. Generate room code
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let roomCode = "";

    for (let i = 0; i < 6; i++) {
      roomCode += characters.charAt(
        Math.floor(Math.random() * characters.length)
      );
    }

    // 5. Insert Rift into database
    const result = await pool.query(
      `INSERT INTO rifts
        (room_code, host_id, max_players, difficulty)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [roomCode, hostId, Number(maxPlayers), difficulty]
    );

    const rift = result.rows[0];

    // 6. Add host as a player
    await pool.query(
      `INSERT INTO rift_players
        (rift_id, user_id, score, is_ready)
       VALUES ($1, $2, 0, false)`,
      [rift.id, hostId]
    );

    // 7. Send created Rift back
    res.status(201).json({
      message: "Rift created successfully",
      rift,
    });

  } catch (error) {
    console.error("Create Rift error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};




const joinRift = async (req, res) => {
  try {
    const { roomCode } = req.body;
    const userId = req.user.id;

    if (!roomCode) {
      return res.status(400).json({
        message: "roomCode is required",
      });
    }

    // Find the Rift
    const riftResult = await pool.query(
      `SELECT *
       FROM rifts
       WHERE room_code = $1`,
      [roomCode.toUpperCase()]
    );

    if (riftResult.rows.length === 0) {
      return res.status(404).json({
        message: "Rift not found",
      });
    }

    const rift = riftResult.rows[0];

    // Check if user is already a member
    const existingPlayer = await pool.query(
      `SELECT *
       FROM rift_players
       WHERE rift_id = $1 AND user_id = $2`,
      [rift.id, userId]
    );

    // Existing players can reconnect to an active Rift
    if (existingPlayer.rows.length > 0) {
      if (rift.status === "finished") {
        return res.status(400).json({
          message: "This Rift has already finished",
        });
      }

      return res.status(200).json({
        message: "Reconnected to Rift successfully",
        player: existingPlayer.rows[0],
        rift,
      });
    }

    // New players cannot join after Rift starts
    if (rift.status !== "waiting") {
      return res.status(400).json({
        message: "This Rift has already started",
      });
    }

    // Check player count
    const playerCountResult = await pool.query(
      `SELECT COUNT(*)
       FROM rift_players
       WHERE rift_id = $1`,
      [rift.id]
    );

    const playerCount = Number(playerCountResult.rows[0].count);

    if (playerCount >= rift.max_players) {
      return res.status(400).json({
        message: "Rift is full",
      });
    }

    // Add new player
    const result = await pool.query(
      `INSERT INTO rift_players
        (rift_id, user_id, score, is_ready)
       VALUES ($1, $2, 0, false)
       RETURNING *`,
      [rift.id, userId]
    );

    const io = getIO();

    io.to(roomCode.toUpperCase()).emit("player-joined", {
      userId,
    });

    res.status(201).json({
      message: "Joined Rift successfully",
      player: result.rows[0],
      rift,
    });

  } catch (error) {
    console.error("Join Rift error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};



const getRift = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const userId = req.user.id;

    // 1. Find the Rift
    const riftResult = await pool.query(
      `SELECT *
       FROM rifts
       WHERE room_code = $1`,
      [roomCode.toUpperCase()]
    );

    if (riftResult.rows.length === 0) {
      return res.status(404).json({
        message: "Rift not found",
      });
    }

    const rift = riftResult.rows[0];

    // 2. Verify that the user is a Rift member
    const membershipResult = await pool.query(
      `SELECT *
       FROM rift_players
       WHERE rift_id = $1 AND user_id = $2`,
      [rift.id, userId]
    );

    if (membershipResult.rows.length === 0) {
      return res.status(403).json({
        message: "You are not a member of this Rift",
      });
    }

    // 3. Fetch current question
    let question = null;

    if (rift.question_id) {
      const questionResult = await pool.query(
        `SELECT *
         FROM questions
         WHERE id = $1`,
        [rift.question_id]
      );

      question = questionResult.rows[0] || null;

if (question?.judge_config) {
    question.starter_codes = generateStarterCode(question.judge_config);
}
    }

    // 4. Fetch players
    const playersResult = await pool.query(
      `SELECT rp.user_id, p.username
       FROM rift_players rp
       JOIN profiles p ON rp.user_id = p.id
       WHERE rp.rift_id = $1
       ORDER BY rp.joined_at ASC`,
      [rift.id]
    );

    // 5. Return Rift details
    res.json({
      rift,
      players: playersResult.rows,
      question,
    });

  } catch (error) {
    console.error("Get Rift error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};


const startRound = async (riftId, roomCode, roundNumber) => {
  try {
    const io = getIO();

    // Get Rift details
    const riftResult = await pool.query(
      `SELECT difficulty, round_duration_seconds
       FROM rifts
       WHERE id = $1`,
      [riftId]
    );

    if (riftResult.rows.length === 0) {
      console.error("Rift not found while starting round");
      return;
    }

    const rift = riftResult.rows[0];

    // Get the question already assigned to this round
    const questionResult = await pool.query(
      `SELECT question_id
       FROM rift_questions
       WHERE rift_id = $1
         AND round_number = $2`,
      [riftId, roundNumber]
    );

if (questionResult.rows.length === 0) {
  console.error(`No question assigned for round ${roundNumber}`);
  return;
}

const questionId = questionResult.rows[0].question_id;

const fullQuestionResult = await pool.query(
  `SELECT *
   FROM questions
   WHERE id = $1`,
  [questionId]
);

const question = fullQuestionResult.rows[0];

if (!question) {
  console.error(`Question ${questionId} not found`);
  return;
}

const durationMap = {
  easy: 180,
  medium: 300,
  hard: 480
};

const roundDurationSeconds =
  durationMap[String(question.difficulty).toLowerCase()] || 180;

if (question.judge_config) {
  question.starter_codes = generateStarterCode(question.judge_config);
}

const question = fullQuestionResult.rows[0];

if (question?.judge_config) {
    question.starter_codes = generateStarterCode(question.judge_config);
}

    if (questionResult.rows.length === 0) {
      console.error(
        `No question assigned for round ${roundNumber}`
      );
      return;
    }

    const questionId = questionResult.rows[0].question_id;

    const roundResult = await pool.query(
      `INSERT INTO rounds
    (rift_id, round_number, question_id, status, starts_at, ends_at)
   VALUES ($1, $2, $3, 'countdown', NULL, NULL)
   ON CONFLICT (rift_id, round_number)
   DO UPDATE SET
     question_id = EXCLUDED.question_id,
     status = 'countdown',
     starts_at = NULL,
     ends_at = NULL
   RETURNING id`,
      [riftId, roundNumber, questionId]
    );

    const roundId = roundResult.rows[0].id;

    // Set current question and enter countdown
    await pool.query(
      `UPDATE rifts
       SET status = 'countdown',
           current_round = $1,
           question_id = $2,
           started_at = NULL
       WHERE id = $3`,
      [roundNumber, questionId, riftId]
    );

    // 3-second countdown
    let countdown = 3;

    io.to(roomCode).emit("countdown-tick", {
      countdown,
      round: roundNumber
    });

    const countdownInterval = setInterval(async () => {
      countdown--;

      if (countdown > 0) {
        io.to(roomCode).emit("countdown-tick", {
          countdown,
          round: roundNumber
        });
      }

      if (countdown === 0) {
        clearInterval(countdownInterval);

        // Start the round
const result = await pool.query(
  `UPDATE rifts
   SET status = 'playing',
       started_at = NOW(),
       round_duration_seconds = $2
   WHERE id = $1
   RETURNING started_at`,
  [riftId, roundDurationSeconds]
);

        const startedAt = result.rows[0].started_at;

await pool.query(
  `UPDATE rounds
   SET status = 'playing',
       starts_at = $1::timestamptz,
       ends_at = $1::timestamptz + ($2::int * INTERVAL '1 second')
   WHERE id = $3`,
[startedAt, roundDurationSeconds, roundId]
);

io.to(roomCode).emit("rift-playing", {
  startedAt,
  round: roundNumber,
  question,
  roundDurationSeconds
});
        // Round timer
        setTimeout(async () => {
          try {
            const roundEndResult = await pool.query(
              `UPDATE rifts
               SET status = 'round_results'
               WHERE id = $1
                 AND status = 'playing'
               RETURNING current_round`,
              [riftId]
            );

            if (roundEndResult.rows.length === 0) {
              return;
            }
            await pool.query(
    `UPDATE rounds
     SET status = 'finished'
     WHERE id = $1`,
    [roundId]
);
// Fetch results for this completed round
const resultsResult = await pool.query(
  `SELECT
      p.id AS user_id,
      p.username,
      COALESCE(rr.score, 0) AS score,
      COALESCE(rr.verdict, 'Not solved') AS verdict
   FROM rift_players rp
   JOIN profiles p ON p.id = rp.user_id
   LEFT JOIN round_results rr
     ON rr.user_id = rp.user_id
     AND rr.round_id = $2
   WHERE rp.rift_id = $1
   ORDER BY score DESC`,
  [riftId, roundId]
);

io.to(roomCode).emit("round-ended", {
  round: roundNumber,
  results: resultsResult.rows
});

            console.log(
              `Rift ${roomCode} Round ${roundNumber} ended`
            );

            // Start next round
            if (roundNumber < 3) {
              setTimeout(() => {
                startRound(
                  riftId,
                  roomCode,
                  roundNumber + 1
                );
              }, 3000);

            } else {
              // Round 3 finished
              await pool.query(
                `UPDATE rifts
                 SET status = 'finished',
                     finished_at = NOW()
                 WHERE id = $1`,
                [riftId]
              );

              io.to(roomCode).emit("rift-finished");

              console.log(
                `Rift ${roomCode} finished`
              );
            }

          } catch (error) {
            console.error(
              "Round end error:",
              error
            );
          }

        }, roundDurationSeconds * 1000);
      }

    }, 1000);

  } catch (error) {
    console.error(
      "Start round error:",
      error
    );
  }
};



const startRift = async (req, res) => {
  try {
    const { roomCode } = req.body;
    const hostId = req.user.id;

    if (!roomCode) {
      return res.status(400).json({
        message: "roomCode is required",
      });
    }

    const riftResult = await pool.query(
      `SELECT *
       FROM rifts
       WHERE room_code = $1`,
      [roomCode.toUpperCase()]
    );

    if (riftResult.rows.length === 0) {
      return res.status(404).json({
        message: "Rift not found",
      });
    }

    const rift = riftResult.rows[0];

    // Verify authenticated user is the host
    if (Number(rift.host_id) !== Number(hostId)) {
      return res.status(403).json({
        message: "Only the host can start the Rift",
      });
    }

    if (rift.status !== "waiting") {
      return res.status(400).json({
        message: "Rift has already started",
      });
    }

    // Check minimum players
    const playersResult = await pool.query(
      `SELECT COUNT(*)::int AS player_count
       FROM rift_players
       WHERE rift_id = $1`,
      [rift.id]
    );

    if (playersResult.rows[0].player_count < 2) {
      return res.status(400).json({
        message: "At least 2 players are required to start a Rift",
      });
    }

    // Select 3 different questions
    const questionsResult = await pool.query(
      `SELECT id
       FROM questions
       WHERE difficulty = $1
         AND is_active = true
       ORDER BY RANDOM()
       LIMIT 3`,
      [rift.difficulty.toLowerCase()]
    );

    if (questionsResult.rows.length < 3) {
      return res.status(400).json({
        message: "Not enough questions available for this difficulty",
      });
    }

    // Assign questions to the 3 rounds
    for (let i = 0; i < questionsResult.rows.length; i++) {
      await pool.query(
        `INSERT INTO rift_questions
          (rift_id, question_id, round_number)
         VALUES ($1, $2, $3)`,
        [rift.id, questionsResult.rows[i].id, i + 1]
      );
    }

    // Start Round 1
    await startRound(
      rift.id,
      roomCode.toUpperCase(),
      1
    );

    res.json({
      message: "Rift started successfully",
    });

  } catch (error) {
    console.error("Start Rift error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};


async function getLeaderboard(req, res) {
  try {
    const { roomCode } = req.params;
    const userId = req.user.id;

    // 1. Find the Rift
    const riftResult = await pool.query(
      `SELECT id
       FROM rifts
       WHERE room_code = $1`,
      [roomCode.toUpperCase()]
    );

    if (riftResult.rows.length === 0) {
      return res.status(404).json({
        message: "Rift not found",
      });
    }

    const riftId = riftResult.rows[0].id;

    // 2. Verify membership
    const membershipResult = await pool.query(
      `SELECT 1
       FROM rift_players
       WHERE rift_id = $1 AND user_id = $2`,
      [riftId, userId]
    );

    if (membershipResult.rows.length === 0) {
      return res.status(403).json({
        message: "You are not a member of this Rift",
      });
    }

    // 3. Fetch leaderboard
    const result = await pool.query(
      `SELECT
          p.id AS user_id,
          p.username,
          rp.score AS total_score,

          COALESCE(SUM(
            CASE WHEN r.round_number = 1
            THEN rr.score ELSE 0 END
          ), 0) AS round_1_score,

          COALESCE(SUM(
            CASE WHEN r.round_number = 2
            THEN rr.score ELSE 0 END
          ), 0) AS round_2_score,

          COALESCE(SUM(
            CASE WHEN r.round_number = 3
            THEN rr.score ELSE 0 END
          ), 0) AS round_3_score

       FROM rift_players rp

       JOIN profiles p
         ON p.id = rp.user_id

       LEFT JOIN rounds r
         ON r.rift_id = rp.rift_id

       LEFT JOIN round_results rr
         ON rr.round_id = r.id
         AND rr.user_id = rp.user_id

       JOIN rifts rf
         ON rf.id = rp.rift_id

       WHERE rf.room_code = $1

       GROUP BY p.id, p.username, rp.score

       ORDER BY rp.score DESC`,
      [roomCode.toUpperCase()]
    );

    return res.json({
      leaderboard: result.rows,
    });

  } catch (error) {
    console.error("Leaderboard error:", error);

    return res.status(500).json({
      message: "Failed to fetch leaderboard",
    });
  }
}





const getDashboardStats = async (req, res) => {
  try {
    // Get authenticated user ID from JWT
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT
          r.id AS rift_id,
          r.room_code,
          r.finished_at,
          me.score,
          (me.score >= COALESCE(
            (
              SELECT MAX(rp.score)
              FROM rift_players rp
              WHERE rp.rift_id = r.id
            ), 0
          )) AS won,

          (
            SELECT STRING_AGG(p2.username, ', ')
            FROM rift_players opponents
            JOIN profiles p2
              ON p2.id = opponents.user_id
            WHERE opponents.rift_id = r.id
              AND opponents.user_id <> me.user_id
          ) AS opponents

       FROM rifts r
       JOIN rift_players me
         ON me.rift_id = r.id

       WHERE me.user_id = $1
         AND r.status = 'finished'

       ORDER BY r.finished_at DESC`,
      [userId]
    );

    const matches = result.rows;

    const totalRifts = matches.length;
    const wins = matches.filter(match => match.won).length;

    const winRate = totalRifts > 0
      ? Number(((wins / totalRifts) * 100).toFixed(1))
      : 0;

    // Current consecutive wins
    let currentStreak = 0;

    for (const match of matches) {
      if (match.won) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Best consecutive wins
    let bestStreak = 0;
    let streak = 0;

    for (const match of [...matches].reverse()) {
      if (match.won) {
        streak++;
        bestStreak = Math.max(bestStreak, streak);
      } else {
        streak = 0;
      }
    }

    const lastResult = totalRifts === 0
      ? "No matches"
      : matches[0].won
        ? "Victory"
        : "Defeat";

    res.json({
      stats: {
        winRate,
        riftsWon: wins,
        currentStreak,
        bestStreak,
        lastResult,
        totalRifts
      },
      matchHistory: matches.slice(0, 50)
    });

  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics"
    });
  }
};


module.exports = {
  createRift,
  joinRift,
  getRift,
  startRift,
  getLeaderboard,
  getDashboardStats
};
