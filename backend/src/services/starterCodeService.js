
const TYPE_MAP = {
    cpp: {
        int: "int",
        "long long": "long long",
        double: "double",
        float: "float",
        bool: "bool",
        string: "string",
"vector<int>": "vector<int>&",
"vector<char>": "vector<char>&",
"vector<string>": "vector<string>&"
    },
    python: {
        int: "int",
        "long long": "int",
        double: "float",
        float: "float",
        bool: "bool",
        string: "str",
        "vector<int>": "List[int]",
        "vector<char>": "List[str]",
        "vector<string>": "List[str]"
    },
    java: {
        int: "int",
        "long long": "long",
        double: "double",
        float: "float",
        bool: "boolean",
        string: "String",
        "vector<int>": "int[]",
        "vector<char>": "char[]",
        "vector<string>": "String[]"
    },
    javascript: {
        int: "number",
        "long long": "number",
        double: "number",
        float: "number",
        bool: "boolean",
        string: "string",
        "vector<int>": "number[]",
        "vector<char>": "string[]",
        "vector<string>": "string[]"
    }
};

function generateStarterCode(judgeConfig) {
    if (
        !judgeConfig ||
        !judgeConfig.function_name ||
        !Array.isArray(judgeConfig.parameters)
    ) {
        throw new Error("Invalid judge configuration");
    }

    const { function_name, parameters, return_type } = judgeConfig;

const makeParameters = (language) =>
    parameters.map((parameter) => {
        const type = TYPE_MAP[language][parameter.type];

        if (!type) {
            throw new Error(
                `Unsupported ${language} parameter type: ${parameter.type}`
            );
        }

        if (language === "python") {
            return `${parameter.name}: ${type}`;
        }

        if (language === "javascript") {
            return parameter.name;
        }

        return `${type} ${parameter.name}`;
    }).join(", ");

    const cppReturn = TYPE_MAP.cpp[return_type];
    const javaReturn = TYPE_MAP.java[return_type];
    const pythonReturn = TYPE_MAP.python[return_type];
    const jsReturn = TYPE_MAP.javascript[return_type];

    if (
        return_type !== "void" &&
        (!cppReturn || !javaReturn || !pythonReturn || !jsReturn)
    ) {
        throw new Error(`Unsupported return type: ${return_type}`);
    }

    return {
        cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    ${return_type === "void" ? "void" : cppReturn} ${function_name}(${makeParameters("cpp")}) {
        
    }
};`,

        python: `from typing import List

class Solution:
    def ${function_name}(self, ${makeParameters("python")})${return_type === "void" ? "" : ` -> ${pythonReturn}`}:
        pass`,

        java: `import java.util.*;

class Solution {
    public ${return_type === "void" ? "void" : javaReturn} ${function_name}(${makeParameters("java")}) {
        
    }
}`,

        javascript: `class Solution {
    ${function_name}(${parameters.map(p => p.name).join(", ")}) {
        
    }
}`
    };
}

module.exports = { generateStarterCode };
