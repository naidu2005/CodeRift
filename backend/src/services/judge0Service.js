
const axios = require("axios");

const ONLINECOMPILER_URL =
    "https://api.onlinecompiler.io/api/run-code-sync/";

const COMPILER_MAP = {
    54: "g++-15",
    71: "python-3.14",
    62: "openjdk-25",
    63: "nodejs-24"
};

async function submitCode(sourceCode, languageId, stdin = "") {
    const apiKey = process.env.ONLINECOMPILER_API_KEY;

    if (!apiKey) {
        throw new Error("OnlineCompiler API key is missing");
    }

    const compiler = COMPILER_MAP[Number(languageId)];

    if (!compiler) {
        throw new Error(`Unsupported language ID: ${languageId}`);
    }

    const response = await axios.post(
        ONLINECOMPILER_URL,
        {
            compiler,
            code: sourceCode,
            input: stdin
        },
        {
            headers: {
                Authorization: apiKey,
                "Content-Type": "application/json"
            },
            timeout: 45000
        }
    );

    const result = response.data;

    return {
        stdout: result.output || "",
        stderr: result.error || "",
        compile_output: null,
        message: result.error || "",
        exit_code: result.exit_code,
        status: result.status,
        signal: result.signal,
        truncated: result.truncated,
        time: result.time,
        memory: result.memory
    };
}

module.exports = {
    submitCode
};
