const { pool } = require("../config/database");
const { submitCode } = require("../services/judge0Service");

const {
    generateCppWrapper,
    generatePythonWrapper,
    generateJavaWrapper,
    generateJavaScriptWrapper
} = require("../services/wrapperService");

function normalizeOutput(output) {
    return output
        .trim()
        .replace(/\s+/g, "")
        .replace(/'/g, '"');
}

function validateOutput(output, testCaseInput, validator) {

    if (validator === "indices_sum") {

        const match = testCaseInput.match(
            /nums\s*=\s*(\[[^\]]*\])\s*,\s*target\s*=\s*(-?\d+)/
        );

        if (!match) {
            throw new Error("Unable to parse Two Sum test case");
        }

        const nums = JSON.parse(match[1]);
        const target = Number(match[2]);

        let actual;

        try {
            actual = JSON.parse(
                output.trim().replace(/'/g, '"')
            );
        } catch {
            return false;
        }

        if (
            !Array.isArray(actual) ||
            actual.length !== 2
        ) {
            return false;
        }

        const [i, j] = actual;

        if (
            !Number.isInteger(i) ||
            !Number.isInteger(j)
        ) {
            return false;
        }

        if (
            i < 0 ||
            j < 0 ||
            i >= nums.length ||
            j >= nums.length
        ) {
            return false;
        }

        if (i === j) {
            return false;
        }

        return nums[i] + nums[j] === target;
    }

    throw new Error(
        `Unknown validator: ${validator}`
    );
}
// ========================================
// RUN CODE
// ========================================

async function runCode(req, res) {
    try {
        const {
            sourceCode,
            languageId,
            questionId
        } = req.body;

        if (!sourceCode || !languageId || !questionId) {
            return res.status(400).json({
                message: "sourceCode, languageId and questionId are required"
            });
        }

        // Get question configuration
        const questionResult = await pool.query(
            `SELECT judge_config
             FROM questions
             WHERE id = $1`,
            [questionId]
        );

        if (questionResult.rows.length === 0) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        const judgeConfig = questionResult.rows[0].judge_config;

        if (!judgeConfig) {
            return res.status(500).json({
                message: "Question judge configuration is missing"
            });
        }

        // Get public test cases
        const testCasesResult = await pool.query(
            `SELECT input, expected_output
             FROM question_test_cases
             WHERE question_id = $1
             AND is_hidden = false
             ORDER BY created_at ASC`,
            [questionId]
        );

        if (testCasesResult.rows.length === 0) {
            return res.status(404).json({
                message: "No public test cases found"
            });
        }

        const results = [];

        // Run every public test case
        for (let i = 0; i < testCasesResult.rows.length; i++) {

            const testCase = testCasesResult.rows[i];

            let wrappedCode;

            // Generate wrapper based on language
            if (Number(languageId) === 54) {

                wrappedCode = generateCppWrapper(
                    sourceCode,
                    judgeConfig,
                    testCase.input
                );

            } else if (Number(languageId) === 71) {

                wrappedCode = generatePythonWrapper(
                    sourceCode,
                    judgeConfig,
                    testCase.input
                );

} else if (Number(languageId) === 62) {
    wrappedCode = generateJavaWrapper(
        sourceCode,
        judgeConfig,
        testCase.input
    );
}
else if (Number(languageId) === 63) {
    wrappedCode = generateJavaScriptWrapper(
        sourceCode,
        judgeConfig,
        testCase.input
    );
}
else {
    return res.status(400).json({
        message: "Unsupported language"
    });
}

            // Send to Judge0
            const result = await submitCode(
                wrappedCode,
                Number(languageId),
                ""
            );

            // Compilation error
            if (result.compile_output) {
                return res.json({
                    status: "Compilation Error",
                    message: result.compile_output
                });
            }

            // Runtime error
            if (result.stderr) {
                return res.json({
                    status: "Runtime Error",
                    message: result.stderr
                });
            }

const actualOutput = (result.stdout || "").trim();

const expectedOutput = testCase.expected_output.trim();

let passed;

if (judgeConfig.output_mode === "validated") {
    passed = validateOutput(
        result.stdout,
        testCase.input,
        judgeConfig.validator
    );
} else {
    passed =
        normalizeOutput(result.stdout) ===
        normalizeOutput(testCase.expected_output);
}

results.push({
    testCase: i + 1,
    input: testCase.input,
    expected: expectedOutput,
    output: actualOutput,
    passed
});
        }

        return res.json({
            status: "Success",
            results
        });

    } catch (error) {

        console.error(
            "Code execution error:",
            error.response?.data || error.message
        );

        return res.status(500).json({
            message: "Code execution failed"
        });
    }
}


// ========================================
// SUBMIT SOLUTION
// ========================================

const submitSolution = async (req, res) => {
  try {
    const {
      sourceCode,
      languageId,
      questionId,
      roomCode
    } = req.body;

    const userId = req.user.id;

    if (
      typeof sourceCode !== "string" ||
      !sourceCode.trim() ||
      !languageId ||
      !questionId ||
      !roomCode
    ) {
      return res.status(400).json({
        message: "All fields are required."
      });
    }


const riftResult = await pool.query(
    `SELECT id, status, current_round
     FROM rifts
     WHERE room_code = $1`,
    [roomCode.toUpperCase()]
);

if (riftResult.rows.length === 0) {
    return res.status(404).json({
        message: "Rift not found"
    });
}

const rift = riftResult.rows[0];

if (rift.status !== "playing") {
    return res.status(400).json({
        message: "The round has ended. Submissions are closed."
    });
}

const roundResult = await pool.query(
    `SELECT id, question_id
     FROM rounds
     WHERE rift_id = $1
       AND round_number = $2
       AND status = 'playing'`,
    [rift.id, rift.current_round]
);

if (roundResult.rows.length === 0) {
    return res.status(400).json({
        message: "No active round found"
    });
}

const round = roundResult.rows[0];

if (round.question_id !== questionId) {
    return res.status(400).json({
        message: "Question does not belong to the active round"
    });
}

const playerResult = await pool.query(
    `SELECT user_id
     FROM rift_players
     WHERE rift_id = $1 AND user_id = $2`,
    [rift.id, userId]
);

if (playerResult.rows.length === 0) {
    return res.status(403).json({
        message: "You are not a player in this Rift"
    });
}

const questionResult = await pool.query(
    `SELECT judge_config
     FROM questions
     WHERE id = $1`,
    [questionId]
);

if (questionResult.rows.length === 0) {
    return res.status(404).json({
        message: "Question not found"
    });
}
        const judgeConfig = questionResult.rows[0].judge_config;

        if (!judgeConfig) {
            return res.status(500).json({
                message: "Question judge configuration is missing"
            });
        }

        // Get hidden test cases
        const testCasesResult = await pool.query(
            `SELECT input, expected_output
             FROM question_test_cases
             WHERE question_id = $1
             AND is_hidden = true
             ORDER BY created_at ASC`,
            [questionId]
        );

        if (testCasesResult.rows.length === 0) {
            return res.status(404).json({
                message: "No hidden test cases found"
            });
        }
        let verdict = "Accepted";
let testCasesPassed = 0;
let failedTestCase = null;
let expectedOutput = null;
let actualOutput = null;

const totalTestCases = testCasesResult.rows.length;

const languageMap = {
    54: "cpp",
    71: "python",
    62: "java",
    63: "javascript"
};

const language = languageMap[Number(languageId)];

        // Run every hidden test case
        for (let i = 0; i < testCasesResult.rows.length; i++) {

            const testCase = testCasesResult.rows[i];

            let wrappedCode;

            // Generate wrapper based on language
            if (Number(languageId) === 54) {

                wrappedCode = generateCppWrapper(
                    sourceCode,
                    judgeConfig,
                    testCase.input
                );

            } else if (Number(languageId) === 71) {

                wrappedCode = generatePythonWrapper(
                    sourceCode,
                    judgeConfig,
                    testCase.input
                );

            } else if (Number(languageId) === 62) {

                wrappedCode = generateJavaWrapper(
                    sourceCode,
                    judgeConfig,
                    testCase.input
                );
         }
            else if (Number(languageId) === 63) {
    wrappedCode = generateJavaScriptWrapper(
        sourceCode,
        judgeConfig,
        testCase.input
    );
}
          else {

                return res.status(400).json({
                    message: "Unsupported language"
                });
            }

            // Send to Judge0
            const result = await submitCode(
                wrappedCode,
                Number(languageId),
                ""
            );

            // Compilation error
if (result.compile_output) {
    verdict = "Compilation Error";
    actualOutput = result.compile_output;
    failedTestCase = i + 1;
    break;
}

// Runtime error
if (result.stderr) {
    verdict = "Runtime Error";
    actualOutput = result.stderr;
    failedTestCase = i + 1;
    break;
}
actualOutput = (result.stdout || "").trim();

expectedOutput = testCase.expected_output.trim();

let passed;

if (judgeConfig.output_mode === "validated") {

    passed = validateOutput(
        actualOutput,
        testCase.input,
        judgeConfig.validator
    );

} else {

    passed =
        normalizeOutput(actualOutput) ===
        normalizeOutput(expectedOutput);
}

if (!passed) {
    verdict = "Wrong Answer";
    failedTestCase = i + 1;
    break;
}

testCasesPassed++;
        }

        // Save submission in database
const submissionResult = await pool.query(
    `INSERT INTO submissions (
        round_id,
        user_id,
        code,
        language,
        status,
        test_cases_passed,
        total_test_cases
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id`,
    [
        round.id,
        userId,
        sourceCode,
        language,
        verdict.toLowerCase().replace(/ /g, "_"),
        testCasesPassed,
        totalTestCases
    ]
);

const submissionId = submissionResult.rows[0].id;

// Award points only for the first Accepted submission
if (verdict === "Accepted") {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const scoreResult = await client.query(
            `INSERT INTO round_results (
                round_id,
                user_id,
                score,
                verdict,
                first_accepted_at
            )
            VALUES ($1, $2, 100, 'accepted', NOW())

            ON CONFLICT (round_id, user_id)
            DO UPDATE SET
                score = 100,
                verdict = 'accepted',
                first_accepted_at = NOW()

            WHERE round_results.first_accepted_at IS NULL

            RETURNING id`,
            [round.id, userId]
        );

        // Only update cumulative score if points were awarded
        if (scoreResult.rows.length > 0) {
            await client.query(
                `UPDATE rift_players
                 SET score = score + 100
                 WHERE rift_id = $1
                   AND user_id = $2`,
                [rift.id, userId]
            );
        }

        await client.query("COMMIT");

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
}

        // All hidden tests passed
return res.json({
    status: verdict,
    message:
        verdict === "Accepted"
            ? "All test cases passed"
            : `${verdict} on test case ${failedTestCase}`,
    testCasesPassed,
    totalTestCases,
    failedTestCase,
    expected: expectedOutput,
    actual: actualOutput
});

    } catch (error) {

        console.error(
            "Submit error:",
            error.response?.data || error.message
        );

        return res.status(500).json({
            message: "Submission failed"
        });
    }
}


// ========================================
// EXPORT
// ========================================
async function testJudge0(req, res) {
    try {
        const axios = require("axios");

        const response = await axios.post(
            "https://ce.judge0.com/submissions",
            {
                source_code: Buffer.from(
                    'public class Main { public static void main(String[] args) { System.out.println("CodeRift Judge0 OK"); } }'
                ).toString("base64"),
                language_id: 62,
                stdin: ""
            },
            {
                params: {
                    base64_encoded: true,
                    wait: false
                },
                headers: {
                    "Content-Type": "application/json"
                },
                timeout: 20000
            }
        );

        return res.json({
            success: true,
            status: response.status,
            token: response.data.token
        });

    } catch (error) {
        console.error(
            "Judge0 submission creation test:",
            error.response?.data || error.message
        );

        return res.status(502).json({
            success: false,
            status: error.response?.status || null,
            error: error.response?.data || error.message
        });
    }
}
module.exports = {
    runCode,
    testJudge0,

    submitSolution
};