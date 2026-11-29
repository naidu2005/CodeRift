const axios = require("axios");

const JUDGE0_URL = "https://ce.judge0.com";

async function submitCode(sourceCode, languageId, stdin = "") {
    const response = await axios.post(
        `${JUDGE0_URL}/submissions`,
        {
            source_code: Buffer.from(sourceCode, "utf8").toString("base64"),
            language_id: Number(languageId),
            stdin: Buffer.from(stdin, "utf8").toString("base64")
        },
        {
            params: {
                base64_encoded: true,
                wait: true
            },
            headers: {
                "Content-Type": "application/json"
            }
        }
    );

    return decodeJudge0Result(response.data);
}


// Decode Judge0's output back into normal strings
function decodeJudge0Result(result) {
    const fields = [
        "stdout",
        "stderr",
        "compile_output",
        "message"
    ];

    for (const field of fields) {
        if (result[field]) {
            result[field] = Buffer
                .from(result[field], "base64")
                .toString("utf8");
        }
    }

    return result;
}


module.exports = {
    submitCode
};