const pantalla = document.getElementById("pantalla");
const historial = document.getElementById("historial");
const OPERADORES = ["+", "-", "x", "÷", "%"];
function agregarValor(valor) {
    let expresion = pantalla.value;
    if (expresion === "Error") {
        expresion = "0";
    }
    const ultimoCaracter = expresion.slice(-1);
    if (OPERADORES.includes(valor)) {
        if (OPERADORES.includes(ultimoCaracter)) {
            pantalla.value = expresion.slice(0, -1) + valor;
            return;
        }
        if (ultimoCaracter === ".") {
            return;
        }
        pantalla.value = expresion + valor;
        return;
    }
    if (valor === ".") {
        const numeros = expresion.split(/[+\-x÷%]/);
        const ultimoNumero = numeros[numeros.length - 1];
        if (ultimoNumero.includes(".")) {
            return;
        }

        if (OPERADORES.includes(ultimoCaracter)) {
            pantalla.value = expresion + "0.";
            return;
        }
        pantalla.value = expresion + ".";
        return;
    }
    if (expresion === "0") {
        pantalla.value = valor === "0" || valor === "00" ? "0" : valor;
        return;
    }
    pantalla.value = expresion + valor;
}
function limpiarPantalla() {
    pantalla.value = "0";
    historial.innerHTML = "&nbsp;";
}
function borrarUltimo() {
    if (pantalla.value === "Error") {
        limpiarPantalla();
        return;
    }
    const nuevoValor = pantalla.value.slice(0, -1);
    pantalla.value = nuevoValor === "" || nuevoValor === "-" ? "0" : nuevoValor;
}
function prepararExpresion(texto) {
    return texto
        .replace(/x/g, "*")
        .replace(/÷/g, "/")
        .replace(/(\d+(?:\.\d+)?)%(?!\d)/g, "($1/100)");
}
function evaluarExpresion(expresion) {
    if (!/^[0-9+\-*/.%() ]+$/.test(expresion)) {
        return NaN;
    }
    try {
        const resultado = Function('"use strict"; return (' + expresion + ')')();
        return typeof resultado === "number" && isFinite(resultado)
            ? resultado
            : NaN;
    } catch (error) {
        return NaN;
    }
}
function obtenerNumeroActual() {
    if (pantalla.value === "Error") {
        return NaN;
    }
    return evaluarExpresion(prepararExpresion(pantalla.value));
}
function formatearNumero(numero) {
    return Number(numero.toFixed(10)).toString();
}
function calculaCientifica(funcion) {
    const numero = obtenerNumeroActual();
    if (isNaN(numero)) {
        pantalla.value = "Error";
        return;
    }
    let resultado;
    switch (funcion) {
        case "sin": {
            const radianes = (numero * Math.PI) / 180;
            resultado = Math.sin(radianes);
            historial.textContent = `sin(${numero}°)`;
            break;
        }
        case "cos": {
            const radianes = (numero * Math.PI) / 180;
            resultado = Math.cos(radianes);
            historial.textContent = `cos(${numero}°)`;
            break;
        }
        case "tan": {
            if (Math.abs(numero % 180) === 90) {
                historial.textContent = `tan(${numero}°)`;
                pantalla.value = "Error";
                return;
            }
            const radianes = (numero * Math.PI) / 180;
            resultado = Math.tan(radianes);
            historial.textContent = `tan(${numero}°)`;
            break;  
        }
        case "sqrt": {
            if (numero < 0) {
                historial.textContent = `√(${numero})`;
                pantalla.value = "Error";
                return;
            }
            resultado = Math.sqrt(numero);
            historial.textContent = `√(${numero})`;
            break;
        }
        case "pow2":
            resultado = Math.pow(numero, 2);
            historial.textContent = `(${numero})²`;
            break;
        case "log":
            if (numero <= 0) {
                historial.textContent = `log(${numero})`;
                pantalla.value = "Error";
                return;
            } 
            resultado = Math.log10(numero);
            historial.textContent = `log(${numero})`; 
            break;
        default:
            return;
    }
    pantalla.value = isFinite(resultado) && !isNaN(resultado)  
        ? formatearNumero(resultado)
        : "Error";
}
function insertarPi() {
    const pi = Math.PI.toFixed(6);
    const ultimoCaracter = pantalla.value.slice(-1);

    if (pantalla.value === "0" || pantalla.value === "Error") {
        pantalla.value = pi;
    } else if (OPERADORES.includes(ultimoCaracter)) {
        pantalla.value += pi;
    } else {
        pantalla.value = pi; 
    }
}
function cambiarSigno() {
    const numero = obtenerNumeroActual();
    if (isNaN(numero)) {
        pantalla.value = "Error";
        return;
    }
    pantalla.value = numero === 0 ? "0" : formatearNumero(numero * -1);
}
function calcularResultado() {
    const expresionOriginal = pantalla.value;

    if (expresionOriginal === "Error") {
        return;
    }
    const expresionJavaScript = prepararExpresion(expresionOriginal);
    const resultado = evaluarExpresion(expresionJavaScript);
    if (isNaN(resultado)) {
        pantalla.value = "Error";
        return;
    }
    historial.textContent = `${expresionOriginal} =`;
    pantalla.value = formatearNumero(resultado);
}