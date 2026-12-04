function generateCppWrapper(sourceCode, judgeConfig, testCaseInput) {
    const {
        function_name,
        return_type,
        parameters,
        output_mode,
        output_parameter
    } = judgeConfig;

    if (!function_name || !return_type || !parameters) {
        throw new Error("Invalid judge configuration");
    }

    const values = parseTestCaseInput(testCaseInput);

    if (values.length !== parameters.length) {
        throw new Error(
            `Expected ${parameters.length} parameters, got ${values.length}`
        );
    }

    const parameterDeclarations = parameters
        .map((parameter, index) => {
            const cppValue = convertToCppValue(
                values[index],
                parameter.type
            );

            return `${parameter.type} ${parameter.name} = ${cppValue};`;
        })
        .join("\n    ");

    const functionArguments = parameters
        .map(parameter => parameter.name)
        .join(", ");

    let functionCall;
    let outputCode;

    if (output_mode === "mutated_parameter") {

        if (!output_parameter) {
            throw new Error(
                "output_parameter required for mutated_parameter mode"
            );
        }
if (output_mode === "mutated_parameter")

        outputCode = generateCppOutputCode(
            parameters,
            output_parameter
        );

    } else {

        functionCall = `
    ${return_type} result =
        solution.${function_name}(${functionArguments});
`;

        outputCode = generateOutputCode(return_type);
    }

    return `
#include <bits/stdc++.h>
using namespace std;

${sourceCode}

int main() {

    ${parameterDeclarations}

    Solution solution;

    ${functionCall}

    ${outputCode}

    return 0;
}
`;
}


// ========================================
// Convert test value to C++ value
// ========================================

function convertToCppValue(value, type) {

    value = value.trim();

    switch (type) {

        case "int":
            return value;

        case "long long":
            return value;

        case "double":
            return value;

        case "float":
            return value;

        case "bool":
            return value === "true"
                ? "true"
                : "false";

        case "string":
            return `"${value}"`;

        case "vector<int>":
            return value
                .replace("[", "{")
                .replace("]", "}");
        case "vector<char>":
    return convertCharVector(value);

        case "vector<string>":
            return convertStringVector(value);

        default:
            throw new Error(
                `Unsupported C++ parameter type: ${type}`
            );
    }
}


// ========================================
// Convert vector<string>
// ========================================

function convertStringVector(value) {

    const inside = value
        .replace(/^\[/, "")
        .replace(/\]$/, "")
        .trim();

    if (!inside) {
        return "{}";
    }

    const items = inside
        .split(",")
        .map(item => {
            item = item.trim();

            if (
                item.startsWith('"') &&
                item.endsWith('"')
            ) {
                return item;
            }

            return `"${item}"`;
        });

    return `{${items.join(",")}}`;
}

function convertCharVector(value) {
    const inside = value
        .replace(/^\[/, "")
        .replace(/\]$/, "")
        .trim();

    if (!inside) {
        return "{}";
    }

    const items = inside
        .split(",")
        .map(item => {
            item = item.trim();

            if (
                item.startsWith('"') &&
                item.endsWith('"')
            ) {
                return `'${item[1]}'`;
            }

            return `'${item}'`;
        });

    return `{${items.join(",")}}`;
}


// ========================================
// Generate output code
// ========================================

function generateOutputCode(returnType) {

    switch (returnType) {

        case "int":
        case "long long":
        case "double":
        case "float":
        case "string":

            return `
    cout << result;
`;

        case "bool":

            return `
    cout << (result ? "true" : "false");
`;

        case "vector<int>":

            return `
    cout << "[";

    for (int i = 0; i < result.size(); i++) {

        if (i > 0) {
            cout << ",";
        }

        cout << result[i];
    }

    cout << "]";
`;

        case "vector<string>":

            return `
    cout << "[";

    for (int i = 0; i < result.size(); i++) {

        if (i > 0) {
            cout << ",";
        }

        cout << "\\"" << result[i] << "\\"";
    }

    cout << "]";
`;

        default:
            throw new Error(
                `Unsupported C++ return type: ${returnType}`
            );
    }
}


function generateCppOutputCode(parameters, outputParameter) {

    const parameter = parameters.find(
        parameter => parameter.name === outputParameter
    );

    if (!parameter) {
        throw new Error(
            `Output parameter '${outputParameter}' not found`
        );
    }

    switch (parameter.type) {

        case "vector<char>":
            return `
    cout << "[";

    for (int i = 0; i < ${outputParameter}.size(); i++) {
        if (i > 0) {
            cout << ",";
        }

        cout << "\\"" << ${outputParameter}[i] << "\\"";
    }

    cout << "]";
`;

        case "vector<int>":
            return `
    cout << "[";

    for (int i = 0; i < ${outputParameter}.size(); i++) {
        if (i > 0) {
            cout << ",";
        }

        cout << ${outputParameter}[i];
    }

    cout << "]";
`;

        default:
            throw new Error(
                `Unsupported mutated parameter type: ${parameter.type}`
            );
    }
}

// ========================================
// Parse test case input
// ========================================

function parseTestCaseInput(input) {

    const values = [];

    const parts = input.split(
        /,\s*(?=\w+\s*=)/
    );

    for (const part of parts) {

        const equalIndex = part.indexOf("=");

        if (equalIndex === -1) {
            throw new Error(
                "Invalid test case parameter"
            );
        }

        const value = part
            .substring(equalIndex + 1)
            .trim();

        values.push(value);
    }

    return values;
}


function generatePythonWrapper(sourceCode, judgeConfig, testCaseInput) {
    const {
        function_name,
        parameters,
        return_type,
        output_mode,
        output_parameter
    } = judgeConfig;

    if (!function_name || !parameters || !return_type) {
        throw new Error("Invalid judge configuration");
    }

    const values = parseTestCaseInput(testCaseInput);

    if (values.length !== parameters.length) {
        throw new Error(
            `Expected ${parameters.length} parameters, got ${values.length}`
        );
    }

    const parameterDeclarations = parameters
        .map((parameter, index) => {
            const pythonValue = convertToPythonValue(
                values[index],
                parameter.type
            );

            return `${parameter.name} = ${pythonValue}`;
        })
        .join("\n");

    const functionArguments = parameters
        .map(parameter => parameter.name)
        .join(", ");

    let functionCall;
    let outputCode;

    if (output_mode === "mutated_parameter") {

        if (!output_parameter) {
            throw new Error(
                "output_parameter required for mutated_parameter mode"
            );
        }

        functionCall = `
    solution.${function_name}(${functionArguments})
`;

        outputCode = generatePythonMutatedOutput(
            parameters,
            output_parameter
        );

    } else {

        functionCall = `
    result = solution.${function_name}(${functionArguments})
`;

        outputCode = generatePythonOutputCode(return_type);
    }

    return `${sourceCode}

if __name__ == "__main__":
    ${parameterDeclarations
        .split("\n")
        .join("\n    ")}

    solution = Solution()

    ${functionCall}

    ${outputCode}
`;
}
function convertToPythonValue(value, type) {

    value = value.trim();

    switch (type) {

        case "int":
        case "long long":
        case "double":
        case "float":
            return value;

        case "bool":
            return value.toLowerCase() === "true"
                ? "True"
                : "False";

        case "string":
            return value;

        case "vector<int>":
            return value;

        case "vector<char>":
    return value;

        case "vector<string>":
            return value;

        default:
            throw new Error(
                `Unsupported Python parameter type: ${type}`
            );
    }
}


function generatePythonOutputCode(returnType) {

    switch (returnType) {

        case "int":
        case "long long":
        case "double":
        case "float":
        case "string":
        case "vector<int>":
        case "vector<string>":
        case "bool":
            return `print(result)`;

        default:
            throw new Error(
                `Unsupported Python return type: ${returnType}`
            );
    }
}

function generatePythonMutatedOutput(parameters, outputParameter) {

    const parameter = parameters.find(
        parameter => parameter.name === outputParameter
    );

    if (!parameter) {
        throw new Error(
            `Output parameter '${outputParameter}' not found`
        );
    }

    switch (parameter.type) {

        case "vector<char>":
        case "vector<int>":
        case "vector<string>":
            return `print(${outputParameter})`;

        default:
            throw new Error(
                `Unsupported mutated parameter type: ${parameter.type}`
            );
    }
}

function generateJavaWrapper(sourceCode, judgeConfig, testCaseInput) {
    const {
        function_name,
        return_type,
        parameters,
        output_mode,
        output_parameter
    } = judgeConfig;

    if (!function_name || !return_type || !parameters) {
        throw new Error("Invalid judge configuration");
    }

    const values = parseTestCaseInput(testCaseInput);

    if (values.length !== parameters.length) {
        throw new Error(
            `Expected ${parameters.length} parameters, got ${values.length}`
        );
    }

    const parameterDeclarations = parameters
        .map((parameter, index) => {
            const javaValue = convertToJavaValue(
                values[index],
                parameter.type
            );

            return `${getJavaType(parameter.type)} ${parameter.name} = ${javaValue};`;
        })
        .join("\n        ");

    const functionArguments = parameters
        .map(parameter => parameter.name)
        .join(", ");

    let functionCall;
    let outputCode;

    if (output_mode === "mutated_parameter") {

        if (!output_parameter) {
            throw new Error(
                "output_parameter required for mutated_parameter mode"
            );
        }

        functionCall = `
        solution.${function_name}(${functionArguments});
`;

        outputCode = generateJavaMutatedOutput(
            parameters,
            output_parameter
        );

    } else {

        functionCall = `
        ${getJavaType(return_type)} result =
            solution.${function_name}(${functionArguments});
`;

        outputCode = generateJavaOutputCode(return_type);
    }

    return `
import java.util.*;

${sourceCode}

public class Main {
    public static void main(String[] args) {

        ${parameterDeclarations}

        Solution solution = new Solution();

        ${functionCall}

        ${outputCode}
    }
}
`;
}

function getJavaType(type) {
    switch (type) {
        case "int":
            return "int";

        case "long long":
            return "long";

        case "double":
            return "double";

        case "float":
            return "float";

        case "bool":
            return "boolean";

        case "string":
            return "String";

        case "vector<int>":
            return "int[]";

        case "vector<char>":
    return "char[]";

        case "vector<string>":
            return "String[]";

        default:
            throw new Error(`Unsupported Java type: ${type}`);
    }
}

function convertToJavaValue(value, type) {
    value = value.trim();

    switch (type) {
        case "int":
        case "long long":
        case "double":
        case "float":
            return value;

        case "bool":
            return value.toLowerCase() === "true"
                ? "true"
                : "false";

        case "string":
            return `"${value}"`;

        case "vector<int>":
            return value
                .replace(/^\[/, "{")
                .replace(/\]$/, "}");

        case "vector<char>":
            return convertJavaCharArray(value);

        case "vector<string>":
            return convertJavaStringArray(value);

        default:
            throw new Error(`Unsupported Java parameter type: ${type}`);
    }
}

function convertJavaCharArray(value) {

    const inside = value
        .replace(/^\[/, "")
        .replace(/\]$/, "")
        .trim();

    if (!inside) {
        return "new char[]{}";
    }

    const items = inside
        .split(",")
        .map(item => {
            item = item.trim();

            if (
                item.startsWith('"') &&
                item.endsWith('"')
            ) {
                return `'${item[1]}'`;
            }

            return `'${item}'`;
        });

    return `new char[]{${items.join(",")}}`;
}





function convertJavaStringArray(value) {
    const inside = value
        .replace(/^\[/, "")
        .replace(/\]$/, "")
        .trim();

    if (!inside) {
        return "new String[]{}";
    }

    const items = inside.split(",").map(item => {
        item = item.trim();

        if (item.startsWith('"') && item.endsWith('"')) {
            return item;
        }

        return `"${item}"`;
    });

    return `new String[]{${items.join(",")}}`;
}

function generateJavaMutatedOutput(parameters, outputParameter) {

    const parameter = parameters.find(
        parameter => parameter.name === outputParameter
    );

    if (!parameter) {
        throw new Error(
            `Output parameter '${outputParameter}' not found`
        );
    }

    switch (parameter.type) {

        case "vector<char>":
            return `
        System.out.print("[");

        for (int i = 0; i < ${outputParameter}.length; i++) {
            if (i > 0) {
                System.out.print(",");
            }

            System.out.print("\\\"" + ${outputParameter}[i] + "\\\"");
        }

        System.out.print("]");
`;

        case "vector<int>":
            return `
        System.out.print(Arrays.toString(${outputParameter}));
`;

        case "vector<string>":
            return `
        System.out.print(Arrays.toString(${outputParameter}));
`;

        default:
            throw new Error(
                `Unsupported mutated parameter type: ${parameter.type}`
            );
    }
}



function generateJavaOutputCode(returnType) {
    switch (returnType) {
        case "int":
        case "long long":
        case "double":
        case "float":
        case "bool":
        case "string":
            return `System.out.print(result);`;

        case "vector<int>":
            return `
        System.out.print(Arrays.toString(result));
`;

        case "vector<string>":
            return `
        System.out.print(Arrays.toString(result));
`;

        default:
            throw new Error(
                `Unsupported Java return type: ${returnType}`
            );
    }
}

function generateJavaScriptWrapper(sourceCode, judgeConfig, testCaseInput) {

    const {
        function_name,
        parameters,
        return_type,
        output_mode,
        output_parameter
    } = judgeConfig;

    if (!function_name || !parameters || !return_type) {
        throw new Error("Invalid judge configuration");
    }

    const values = parseTestCaseInput(testCaseInput);

    if (values.length !== parameters.length) {
        throw new Error(
            `Expected ${parameters.length} parameters, got ${values.length}`
        );
    }

    const parameterDeclarations = parameters
        .map((parameter, index) => {

            const value = convertToJavaScriptValue(
                values[index],
                parameter.type
            );

            return `let ${parameter.name} = ${value};`;
        })
        .join("\n    ");

    const functionArguments = parameters
        .map(parameter => parameter.name)
        .join(", ");

    let functionCall;
    let outputCode;

    if (output_mode === "mutated_parameter") {

        if (!output_parameter) {
            throw new Error(
                "output_parameter required for mutated_parameter mode"
            );
        }
functionCall = `
const solution = new Solution();
solution.${function_name}(${functionArguments});
`;
        outputCode = generateJavaScriptMutatedOutput(
            parameters,
            output_parameter
        );

    } else {

functionCall = `
const solution = new Solution();
const result = solution.${function_name}(${functionArguments});
`;

        outputCode = `
console.log(JSON.stringify(result));
`;
    }

    return `
${sourceCode}

${parameterDeclarations}

${functionCall}

${outputCode}
`;
}

function convertToJavaScriptValue(value, type) {
    value = value.trim();

    switch (type) {
        case "int":
        case "long long":
        case "double":
        case "float":
            return value;

        case "bool":
            return value.toLowerCase() === "true"
                ? "true"
                : "false";

        case "string":
            return `"${value}"`;
        case "vector<char>":
    return value;

        case "vector<int>":
        case "vector<string>":
            return value;

        default:
            throw new Error(
                `Unsupported JavaScript parameter type: ${type}`
            );
    }
}

function generateJavaScriptMutatedOutput(parameters, outputParameter) {

    const parameter = parameters.find(
        parameter => parameter.name === outputParameter
    );

    if (!parameter) {
        throw new Error(
            `Output parameter '${outputParameter}' not found`
        );
    }

    switch (parameter.type) {

        case "vector<char>":
        case "vector<int>":
        case "vector<string>":
            return `
console.log(JSON.stringify(${outputParameter}));
`;

        default:
            throw new Error(
                `Unsupported mutated parameter type: ${parameter.type}`
            );
    }
}

module.exports = {
    generateCppWrapper,
    generatePythonWrapper,
    generateJavaWrapper,
    generateJavaScriptWrapper
};