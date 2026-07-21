function appendValue(value) {
    document.getElementById("display").value += value;
}

function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    if (b === 0) {
        return "Cannot Divide by Zero";
    }
    return a / b;
}

function modulus(a, b) {
    return a % b;
}

function power(a, b) {
    return Math.pow(a, b);
}

function calculate() {

    let exp = document.getElementById("display").value;

    let operator = "";

    if (exp.includes("+"))
        operator = "+";
    else if (exp.includes("-"))
        operator = "-";
    else if (exp.includes("*"))
        operator = "*";
    else if (exp.includes("/"))
        operator = "/";
    else if (exp.includes("%"))
        operator = "%";
    else if (exp.includes("^"))
        operator = "^";

    let parts = exp.split(operator);

    let a = Number(parts[0]);
    let b = Number(parts[1]);

    let result;

    switch (operator) {

        case "+":
            result = add(a, b);
            break;

        case "-":
            result = subtract(a, b);
            break;

        case "*":
            result = multiply(a, b);
            break;

        case "/":
            result = divide(a, b);
            break;

        case "%":
            result = modulus(a, b);
            break;

        case "^":
            result = power(a, b);
            break;

        default:
            result = "Invalid";
    }

    document.getElementById("display").value = result;
}

function clearDisplay() {
    document.getElementById("display").value = "";
}