if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

const state = {
    apiKey: "",
    documentText: "",
    fileName: "",
    sourceLabel: "Sin cargar",
    analyzed: false,
    lastAnalysis: null
};

const el = {
    apiKeyInput: document.getElementById("apiKeyInput"),
    saveKeyBtn: document.getElementById("saveKeyBtn"),
    apiStatusBadge: document.getElementById("apiStatusBadge"),
    sourceType: document.getElementById("sourceType"),
    wordCount: document.getElementById("wordCount"),
    charCount: document.getElementById("charCount"),
    readTime: document.getElementById("readTime"),
    uploadDocBtn: document.getElementById("uploadDocBtn"),
    uploadImgBtn: document.getElementById("uploadImgBtn"),
    toggleTextBtn: document.getElementById("toggleTextBtn"),
    docFileInput: document.getElementById("docFileInput"),
    imgFileInput: document.getElementById("imgFileInput"),
    dropZone: document.getElementById("dropZone"),
    fileNameDisplay: document.getElementById("fileNameDisplay"),
    imagePreviewWrap: document.getElementById("imagePreviewWrap"),
    imagePreview: document.getElementById("imagePreview"),
    manualTextPanel: document.getElementById("manualTextPanel"),
    manualTextInput: document.getElementById("manualTextInput"),
    pasteClipboardBtn: document.getElementById("pasteClipboardBtn"),
    summarizeManualBtn: document.getElementById("summarizeManualBtn"),
    validationAlert: document.getElementById("validationAlert"),
    statusBar: document.getElementById("statusBar"),
    statusText: document.getElementById("statusText"),
    progressFill: document.getElementById("progressFill"),
    previewText: document.getElementById("previewText"),
    copyPreviewBtn: document.getElementById("copyPreviewBtn"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    clearBtn: document.getElementById("clearBtn"),
    summaryOutput: document.getElementById("summaryOutput"),
    copySummaryBtn: document.getElementById("copySummaryBtn"),
    mainIdeasList: document.getElementById("mainIdeasList"),
    keywordsContainer: document.getElementById("keywordsContainer"),
    datesContainer: document.getElementById("datesContainer"),
    entitiesContainer: document.getElementById("entitiesContainer"),
    qaMessages: document.getElementById("qaMessages"),
    qaForm: document.getElementById("qaForm"),
    questionInput: document.getElementById("questionInput"),
    askBtn: document.getElementById("askBtn")
};

const STOP_WORDS = new Set([
    "de", "la", "que", "el", "en", "y", "a", "los", "del", "se", "las", "por", "un",
    "para", "con", "no", "una", "su", "al", "lo", "como", "mas", "pero", "sus", "le",
    "ya", "o", "este", "si", "porque", "esta", "entre", "cuando", "muy", "sin", "sobre",
    "tambien", "me", "hasta", "hay", "donde", "quien", "desde", "todo", "toda", "nos",
    "durante", "todos", "todas", "uno", "unos", "unas", "les", "ni", "contra", "otros",
    "otras", "otro", "otra", "ese", "esa", "esos", "esas", "eso", "ante", "ellos", "ellas",
    "esto", "estos", "estas", "mi", "antes", "despues", "luego", "entonces", "mientras",
    "aunque", "algunos", "algunas", "algun", "alguna", "ningun", "ninguna", "yo", "ella",
    "tanto", "mucho", "mucha", "muchos", "muchas", "quienes", "nada", "cual", "cuales",
    "poco", "poca", "pocos", "pocas", "es", "son", "fue", "fueron", "ser", "estan", "esta",
    "puede", "pueden", "podia", "podian", "debe", "deben", "debia", "debian", "era", "eran",
    "estaba", "estaban", "habia", "habian", "hubo", "hizo", "hicieron", "hacer", "tuvo",
    "tuvieron", "tenia", "tenian", "dijo", "dijeron", "pregunto", "respondio", "contesto",
    "solo", "cada", "aqui", "alli", "alla", "nunca", "siempre", "juntos", "juntas", "ahora",
    "todavia", "hacia", "bajo", "tras", "mediante", "segun", "pequeno", "pequena", "pequenos",
    "pequenas", "grande", "grandes", "nuevo", "nueva", "mismo", "misma", "propio", "propia",
    "queria", "querian", "sabia", "sabian", "llego", "llegaron", "paso", "pasaron", "empezo",
    "comenzo", "termino", "finalmente", "casi", "pues", "sino", "vez", "veces", "asi", "algo",
    "alguien", "nadie", "aquel", "aquella", "aquellos", "aquellas", "aquello", "tener", "estar",
    "poder", "deber", "decir", "hablar", "ver", "dar", "cualquier", "varios", "varias",
    "the", "and", "for", "with", "that", "this", "from", "are", "was", "were", "have", "has"
]);

const QUERY_NOISE_WORDS = new Set([
    "documento", "texto", "archivo", "imagen", "cuento", "historia", "relato", "lectura",
    "menciona", "mencionan", "dice", "dicen", "explica", "habla", "trata", "trato", "acerca",
    "informacion", "contenido", "respuesta", "dime", "indica", "muestra", "puedes", "quiero",
    "saber", "cual", "cuales", "como", "paso", "pasa", "ocurrio", "ocurre", "sucedio", "sucede",
    "quien", "quienes", "donde", "cuando", "cuanto", "cuantos", "cuanta", "cuantas", "porque"
]);

const NON_NAME_CAPS = new Set([
    "el", "la", "los", "las", "un", "una", "unos", "unas", "del", "al", "en", "de",
    "pero", "sin", "con", "para", "por", "desde", "hasta", "sobre", "entre", "hacia",
    "cuando", "entonces", "despues", "luego", "mientras", "aunque", "porque", "como",
    "donde", "quien", "quienes", "cual", "cuales", "que", "todo", "toda", "todos", "todas",
    "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas", "aquel", "aquella",
    "habia", "era", "eran", "fue", "fueron", "dijo", "respondio", "pregunto", "finalmente",
    "asi", "ademas", "tambien", "embargo", "aqui", "alli", "ahora", "antes", "nunca",
    "siempre", "hoy", "ayer", "manana", "capitulo", "parte", "articulo", "seccion",
    "resumen", "introduccion", "conclusion", "objetivo", "fecha", "titulo", "tema",
    "lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo",
    "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
    "septiembre", "octubre", "noviembre", "diciembre", "si", "no", "su", "sus", "mi", "tu",
    "soy", "eres", "somos", "cada", "solo", "juntos", "muy", "mas", "poco", "mucho",
    "cuento", "historia", "ensenanza", "moraleja", "final", "inicio", "principio",
    "durante", "algunos", "varios", "otro", "otra", "otros", "otras", "alguien", "nadie"
]);

const GENERIC_NOUNS = new Set([
    "tiempo", "vida", "dia", "noche", "lugar", "casa", "momento", "forma", "caso",
    "parte", "mundo", "ano", "anos", "documento", "texto", "archivo", "historia",
    "cuento", "libro", "pagina", "problema", "solucion", "manera", "vez", "veces",
    "cosa", "cosas", "hecho", "final", "inicio", "principio", "fin", "lado", "camino",
    "puerta", "bosque", "ciudad", "pueblo", "pais", "agua", "fuego", "tierra", "cielo",
    "sistema", "proceso", "proyecto", "datos", "informacion", "trabajo", "estudio",
    "montana", "cima", "cueva", "entrada", "ayuda", "equipo", "amistad", "ambiente"
]);

const NUMBER_WORDS_REGEX = /\b(\d+|cero|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|veinte|treinta|cien|mil|primero|primera|segundo|tercero|mitad|doble|triple)\b/i;

el.saveKeyBtn.addEventListener("click", () => {
    const key = el.apiKeyInput.value.trim();
    state.apiKey = key;
    if (key) {
        el.apiStatusBadge.textContent = "IA Conectada";
        el.apiStatusBadge.className = "status-pill connected";
        el.apiKeyInput.value = "";
        el.apiKeyInput.placeholder = "API Key activa en sesion";
    } else {
        el.apiStatusBadge.textContent = "Modo Local";
        el.apiStatusBadge.className = "status-pill local";
        el.apiKeyInput.placeholder = "Gemini API Key (opcional)";
    }
});

el.uploadDocBtn.addEventListener("click", () => {
    hideAlert();
    el.docFileInput.click();
});

el.uploadImgBtn.addEventListener("click", () => {
    hideAlert();
    el.imgFileInput.click();
});

el.toggleTextBtn.addEventListener("click", () => {
    hideAlert();
    const isHidden = el.manualTextPanel.classList.toggle("hidden");
    if (!isHidden) {
        el.manualTextInput.focus();
    }
});

el.pasteClipboardBtn.addEventListener("click", async () => {
    hideAlert();
    try {
        const clip = await navigator.clipboard.readText();
        if (!clip.trim()) {
            showAlert("El portapapeles esta vacio.");
            return;
        }
        el.manualTextInput.value = clip;
        el.manualTextInput.focus();
    } catch (err) {
        showAlert("El navegador bloqueo el acceso automatico. Usa Ctrl + V dentro del cuadro de texto.");
    }
});

el.dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.dropZone.classList.add("dragover");
});

el.dropZone.addEventListener("dragleave", () => {
    el.dropZone.classList.remove("dragover");
});

el.dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    el.dropZone.classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file) {
        handleFile(file);
    }
});

el.docFileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
});

el.imgFileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
});

el.summarizeManualBtn.addEventListener("click", async () => {
    hideAlert();
    const rawText = el.manualTextInput.value.trim();
    if (rawText.length < 20) {
        showAlert("Ingresa o pega al menos 20 caracteres para analizar el texto.");
        return;
    }
    state.fileName = "Texto manual";
    state.sourceLabel = "Texto pegado";
    state.documentText = rawText;
    state.lastAnalysis = null;
    el.fileNameDisplay.textContent = "Fuente: Texto ingresado manualmente";
    el.fileNameDisplay.classList.remove("hidden");
    el.imagePreviewWrap.classList.add("hidden");
    el.previewText.value = rawText;
    updateMetrics(rawText);
    el.manualTextPanel.classList.add("hidden");
    await runAnalysis();
});

el.previewText.addEventListener("input", () => {
    state.documentText = el.previewText.value.trim();
    state.lastAnalysis = null;
    if (state.documentText && state.sourceLabel === "Sin cargar") {
        state.sourceLabel = "Edicion manual";
    }
    updateMetrics(el.previewText.value);
});

el.copyPreviewBtn.addEventListener("click", () => {
    copyToClipboard(el.previewText.value.trim(), el.copyPreviewBtn, "Copiar Texto");
});

el.copySummaryBtn.addEventListener("click", () => {
    const text = el.summaryOutput.classList.contains("empty-state") ? "" : el.summaryOutput.textContent.trim();
    copyToClipboard(text, el.copySummaryBtn, "Copiar Resumen");
});

el.analyzeBtn.addEventListener("click", () => {
    runAnalysis();
});

el.clearBtn.addEventListener("click", () => {
    clearAll();
});

el.qaForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const question = el.questionInput.value.trim();
    if (!question) {
        return;
    }
    const text = el.previewText.value.trim() || state.documentText.trim();
    if (text.length < 20) {
        appendMessage("bot", "Primero carga un documento, imagen o texto valido antes de consultar.");
        return;
    }
    state.documentText = text;
    appendMessage("user", question);
    el.questionInput.value = "";
    el.askBtn.disabled = true;

    const loadingBubble = appendMessage("bot", "Procesando respuesta sobre el documento...");
    try {
        const answer = state.apiKey
            ? await askGemini(text, question)
            : answerLocally(text, question);
        loadingBubble.textContent = answer;
    } catch (err) {
        loadingBubble.textContent = answerLocally(text, question);
    } finally {
        el.askBtn.disabled = false;
        el.qaMessages.scrollTop = el.qaMessages.scrollHeight;
    }
});

async function copyToClipboard(text, button, defaultLabel) {
    if (!text) {
        showAlert("No hay contenido disponible para copiar.");
        return;
    }
    try {
        await navigator.clipboard.writeText(text);
        button.textContent = "Copiado";
        setTimeout(() => {
            button.textContent = defaultLabel;
        }, 1600);
    } catch (err) {
        showAlert("No se pudo copiar automaticamente al portapapeles.");
    }
}

function showAlert(message) {
    el.validationAlert.textContent = message;
    el.validationAlert.classList.remove("hidden");
}

function hideAlert() {
    el.validationAlert.textContent = "";
    el.validationAlert.classList.add("hidden");
}

function showStatus(message, percent) {
    el.statusBar.classList.remove("hidden");
    el.statusText.textContent = message;
    el.progressFill.style.width = percent + "%";
}

function hideStatus() {
    el.statusBar.classList.add("hidden");
    el.progressFill.style.width = "0%";
}

function updateMetrics(text) {
    const clean = text.trim();
    const words = clean ? clean.split(/\s+/).length : 0;
    const minutes = words ? Math.max(1, Math.ceil(words / 200)) : 0;
    el.sourceType.textContent = state.sourceLabel;
    el.wordCount.textContent = String(words);
    el.charCount.textContent = String(clean.length);
    el.readTime.textContent = minutes + " min";
}

async function handleFile(file) {
    hideAlert();
    const ext = file.name.split(".").pop().toLowerCase();
    const isPdf = file.type === "application/pdf" || ext === "pdf";
    const isTxt = file.type === "text/plain" || ext === "txt";
    const isImage = file.type.startsWith("image/") || ["png", "jpg", "jpeg", "webp"].includes(ext);

    if (!isPdf && !isTxt && !isImage) {
        showAlert("Formato no admitido. Usa archivos PDF, TXT o imagenes PNG, JPG y WEBP.");
        return;
    }

    state.fileName = file.name;
    state.lastAnalysis = null;
    el.fileNameDisplay.textContent = "Archivo seleccionado: " + file.name;
    el.fileNameDisplay.classList.remove("hidden");

    if (isImage) {
        state.sourceLabel = "Imagen OCR";
        el.imagePreview.src = URL.createObjectURL(file);
        el.imagePreviewWrap.classList.remove("hidden");
    } else {
        state.sourceLabel = isPdf ? "Documento PDF" : "Archivo TXT";
        el.imagePreviewWrap.classList.add("hidden");
    }

    setBusy(true);

    try {
        let extracted = "";
        if (isTxt) {
            showStatus("Leyendo archivo TXT...", 50);
            extracted = await readTxtFile(file);
            showStatus("Texto extraido del archivo TXT.", 100);
        } else if (isPdf) {
            showStatus("Extrayendo contenido del PDF...", 20);
            extracted = await extractPdfText(file);
            showStatus("Documento PDF procesado.", 100);
        } else if (isImage) {
            showStatus("Analizando imagen con OCR...", 10);
            extracted = await extractImageText(file);
            showStatus("Texto extraido de la imagen.", 100);
        }

        const cleaned = extracted.replace(/\s+\n/g, "\n").trim();
        state.documentText = cleaned;
        el.previewText.value = cleaned;
        updateMetrics(cleaned);

        if (cleaned.length < 20) {
            showAlert("El archivo no contiene suficiente texto procesable. Verifica que no sea un PDF escaneado vacio o una imagen borrosa.");
        }
    } catch (err) {
        showAlert("Ocurrio un error al leer el archivo seleccionado.");
        hideStatus();
    } finally {
        setBusy(false);
    }
}

function readTxtFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Error leyendo TXT"));
        reader.readAsText(file, "UTF-8");
    });
}

async function extractPdfText(file) {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const line = content.items.map((item) => item.str).join(" ");
        pages.push(line);
        const pct = Math.round((i / pdf.numPages) * 100);
        showStatus("Leyendo pagina " + i + " de " + pdf.numPages + "...", pct);
    }
    return pages.join("\n\n");
}

async function extractImageText(file) {
    const result = await Tesseract.recognize(file, "spa+eng", {
        logger: (info) => {
            if (info.status === "recognizing text" && typeof info.progress === "number") {
                const pct = Math.max(15, Math.round(info.progress * 100));
                showStatus("Reconociendo texto en imagen (" + pct + "%)...", pct);
            }
        }
    });
    return result.data.text || "";
}

async function runAnalysis() {
    hideAlert();
    const text = el.previewText.value.trim();
    if (text.length < 20) {
        showAlert("Carga un documento, sube una imagen con texto o pega contenido de al menos 20 caracteres.");
        return;
    }

    state.documentText = text;
    updateMetrics(text);
    setBusy(true);
    showStatus(state.apiKey ? "Generando analisis con IA..." : "Procesando analisis en modo local...", 55);

    try {
        const analysis = state.apiKey
            ? await analyzeWithGemini(text)
            : analyzeLocally(text);

        state.lastAnalysis = analysis;
        renderAnalysis(analysis);
        state.analyzed = true;
        showStatus("Analisis completado con exito.", 100);
        el.qaMessages.innerHTML = "";
        appendMessage("bot", "Analisis listo. Puedes escribir cualquier pregunta sobre el contenido del documento.");
    } catch (err) {
        const fallback = analyzeLocally(text);
        state.lastAnalysis = fallback;
        renderAnalysis(fallback);
        state.analyzed = true;
        showStatus("API externa no disponible. Se aplico el analisis local.", 100);
    } finally {
        setBusy(false);
    }
}

async function analyzeWithGemini(text) {
    const clipped = text.slice(0, 28000);
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(state.apiKey);
    const prompt = "Analiza el siguiente documento y responde UNICAMENTE con un JSON valido sin markdown usando estas claves exactas: summary (string con un resumen ejecutivo profesional, claro, fluido y equilibrado de entre 90 y 160 palabras dividido en 1 o 2 parrafos, sin copiar titulos ni dialogos sueltos), mainIdeas (array de 4 a 5 strings con ideas principales bien redactadas y concisas), keywords (array de 8 a 10 strings con conceptos clave relevantes), dates (array de fechas mencionadas), entities (array de nombres propios, personajes, organizaciones o lugares relevantes). Documento:\n\n" + clipped;

    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
        })
    });

    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }

    const data = await response.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
}

async function askGemini(text, question) {
    const clipped = text.slice(0, 28000);
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(state.apiKey);
    const prompt = "Eres un asistente experto en comprension lectora y analisis de documentos. Responde la pregunta del usuario basandote unicamente en el documento proporcionado, con precision, claridad y en espanol. Si el dato exacto no figura en el texto, indicalo brevemente y aporta lo mas cercano que si aparezca.\n\nDocumento:\n" + clipped + "\n\nPregunta: " + question;

    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
        })
    });

    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "No se obtuvo respuesta.";
}

function normalizeText(value) {
    return value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function normalizeToken(word) {
    return normalizeText(word).replace(/[^a-z0-9]/g, "");
}

function stemSpanish(token) {
    if (token.length <= 4) return token;
    return token
        .replace(/(aciones|iciones|amiento|imiento|idades|adores|adoras|mente)$/, "")
        .replace(/(acion|icion|ando|iendo|aron|ieron|aban|ian|ado|ada|ido|ida|oso|osa|ivo|iva|ble|les|res|nes|ces|ses)$/, "")
        .replace(/(es|s|a|o|e)$/, "")
        .slice(0, Math.max(4, token.length - 2));
}

function levenshtein(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 1) return 2;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => i);
    for (let j = 1; j <= b.length; j++) {
        let prev = dp[0];
        dp[0] = j;
        for (let i = 1; i <= a.length; i++) {
            const temp = dp[i];
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i] = Math.min(dp[i] + 1, dp[i - 1] + 1, prev + cost);
            prev = temp;
        }
    }
    return dp[a.length];
}

function hasIntent(qTokens, qNorm, phrases, keywords) {
    for (const phrase of phrases) {
        if (qNorm.includes(phrase)) return true;
    }
    for (const token of qTokens) {
        for (const kw of keywords) {
            if (token === kw) return true;
            if (token.length >= 4 && kw.length >= 4 && levenshtein(token, kw) <= 1) {
                return true;
            }
        }
    }
    return false;
}

function splitSentences(text) {
    const parts = text
        .replace(/\r/g, "")
        .split(/(?<=[.!?])\s+|\n+/)
        .map((s) => s.replace(/\s+/g, " ").trim())
        .filter((s) => s.length > 6);

    if (parts.length) {
        return parts;
    }
    const clean = text.trim();
    return clean ? [clean] : [];
}

function isHeadingOrFragment(sentence) {
    const clean = sentence.trim();
    const words = clean.split(/\s+/);
    const hasLetters = /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(clean);
    if (!hasLetters) return true;
    const isAllCaps = clean === clean.toUpperCase() && !/[.!?]$/.test(clean);
    if (isAllCaps && words.length <= 12) return true;
    if (clean.endsWith(":")) return true;
    if (words.length < 7 || clean.length < 36) return true;
    const dialogueTag = /^[—\-–"«]?\s*(pregunto|dijo|respondio|exclamo|contesto|murmuro|grito|susurro|anadio|agrego)\b/i;
    if (dialogueTag.test(normalizeText(clean)) && words.length < 11) return true;
    return false;
}

function getContentTokenSet(sentence) {
    const set = new Set();
    for (const raw of sentence.split(/\s+/)) {
        const clean = normalizeToken(raw);
        if (clean.length > 3 && !STOP_WORDS.has(clean)) {
            set.add(stemSpanish(clean));
        }
    }
    return set;
}

function jaccardSimilarity(setA, setB) {
    if (!setA.size || !setB.size) return 0;
    let intersection = 0;
    for (const item of setA) {
        if (setB.has(item)) intersection++;
    }
    const union = setA.size + setB.size - intersection;
    return union ? intersection / union : 0;
}

function buildWordFrequencies(text) {
    const freq = {};
    const tokens = text.split(/\s+/);
    for (const token of tokens) {
        const clean = normalizeToken(token);
        if (clean.length > 3 && !STOP_WORDS.has(clean) && !/^\d+$/.test(clean)) {
            freq[clean] = (freq[clean] || 0) + 1;
        }
    }
    return freq;
}

function extractCharacters(text) {
    const scores = {};
    const displayNames = {};
    const regex = /(?:^|[^\p{L}])([A-ZÁÉÍÓÚÑÜ][a-záéíóúñü]{2,}(?:\s+(?:de|del|la|las|los)?\s*[A-ZÁÉÍÓÚÑÜ][a-záéíóúñü]{2,}){0,2})(?=[^\p{L}]|$)/gu;
    let match;

    while ((match = regex.exec(text)) !== null) {
        const raw = match[1].replace(/\s+/g, " ").trim();
        let words = raw.split(" ");

        while (words.length > 1 && NON_NAME_CAPS.has(normalizeToken(words[0]))) {
            words.shift();
        }
        const candidate = words.join(" ").trim();
        if (!candidate) continue;

        const firstNorm = normalizeToken(words[0]);
        if (words.length === 1 && (NON_NAME_CAPS.has(firstNorm) || STOP_WORDS.has(firstNorm) || GENERIC_NOUNS.has(firstNorm))) {
            continue;
        }

        const startPos = match.index + (match[0].length - match[1].length);
        const before = text.slice(Math.max(0, startPos - 4), startPos);
        const atSentenceStart = startPos === 0 || /[.!?\n¡¿"«—:]\s*$/.test(before);
        const weight = candidate.includes(" ") ? 4 : (atSentenceStart ? 1 : 3);
        const key = normalizeText(candidate);
        scores[key] = (scores[key] || 0) + weight;
        if (!displayNames[key] || candidate.length > displayNames[key].length) {
            displayNames[key] = candidate;
        }
    }

    const properNames = Object.entries(scores)
        .filter(([, score]) => score >= 2)
        .sort((a, b) => b[1] - a[1])
        .map(([key]) => displayNames[key])
        .slice(0, 8);

    const fallbackCounts = {};
    const fallbackLabels = {};
    const nounRegex = /\b(?:el|la|un|una|su|don|dona|senor|senora)\s+([a-záéíóúñü]{3,})\b/gi;
    while ((match = nounRegex.exec(text)) !== null) {
        const noun = match[1].toLowerCase();
        const norm = normalizeToken(noun);
        if (!STOP_WORDS.has(norm) && !GENERIC_NOUNS.has(norm) && !NON_NAME_CAPS.has(norm)) {
            fallbackCounts[norm] = (fallbackCounts[norm] || 0) + 1;
            if (!fallbackLabels[norm]) {
                fallbackLabels[norm] = match[0].trim();
            }
        }
    }

    const recurringRoles = Object.entries(fallbackCounts)
        .filter(([, count]) => count >= 2)
        .sort((a, b) => b[1] - a[1])
        .map(([norm]) => fallbackLabels[norm])
        .slice(0, 6);

    const combined = [...properNames];
    if (combined.length < 3) {
        for (const role of recurringRoles) {
            const nounPart = normalizeText(role.split(" ").pop());
            if (!combined.some((item) => normalizeText(item).includes(nounPart))) {
                combined.push(role);
            }
        }
    }

    if (!combined.length) {
        return Object.entries(scores)
            .sort((a, b) => b[1] - a[1])
            .map(([key]) => displayNames[key])
            .slice(0, 6);
    }

    return combined.slice(0, 8);
}

function buildBalancedSummary(sentences, freq, totalWords) {
    const cleanPool = sentences
        .map((sentence, index) => ({ sentence, index }))
        .filter((item) => !isHeadingOrFragment(item.sentence));

    const pool = cleanPool.length >= 2
        ? cleanPool
        : sentences.map((sentence, index) => ({ sentence, index }));

    const totalPool = pool.length;
    const scored = pool.map((item, pos) => {
        const words = item.sentence.split(/\s+/);
        const tokenSet = getContentTokenSet(item.sentence);
        let rawScore = 0;
        const seen = new Set();

        for (const w of words) {
            const clean = normalizeToken(w);
            if (freq[clean] && !seen.has(clean)) {
                seen.add(clean);
                rawScore += freq[clean];
            }
        }

        const lengthNorm = Math.pow(Math.max(words.length, 10), 0.65);
        let score = rawScore / lengthNorm;

        if (words.length >= 11 && words.length <= 34) {
            score *= 1.18;
        }
        if (/^[—\-–"«]/.test(item.sentence)) {
            score *= 0.68;
        }
        if (pos === 0 || pos === totalPool - 1) {
            score *= 1.15;
        }
        if (/\b(ensena|demuestra|conclusion|finalmente|objetivo|importante|permite|lograron|consiguieron|resultado)\b/i.test(normalizeText(item.sentence))) {
            score *= 1.15;
        }

        return {
            sentence: item.sentence,
            index: item.index,
            pos,
            wordsCount: words.length,
            tokenSet,
            score
        };
    });

    const minWords = totalWords < 120 ? Math.max(35, Math.round(totalWords * 0.45)) : 85;
    const maxWords = totalWords < 160 ? Math.round(totalWords * 0.65) : 155;
    const maxSentences = totalWords < 160 ? 4 : 6;

    const selected = [];
    let currentWords = 0;

    const tryAdd = (candidate, threshold) => {
        if (!candidate) return false;
        if (selected.some((s) => s.index === candidate.index)) return false;
        if (selected.some((s) => jaccardSimilarity(s.tokenSet, candidate.tokenSet) >= threshold)) return false;
        if (selected.length >= maxSentences) return false;
        if (currentWords > 0 && currentWords + candidate.wordsCount > maxWords + 20 && currentWords >= minWords) return false;
        selected.push(candidate);
        currentWords += candidate.wordsCount;
        return true;
    };

    const introEnd = Math.max(1, Math.ceil(totalPool * 0.25));
    const outroStart = Math.max(introEnd, Math.floor(totalPool * 0.72));

    const bestIntro = [...scored.slice(0, introEnd)].sort((a, b) => b.score - a.score)[0];
    const bestOutro = [...scored.slice(outroStart)].sort((a, b) => b.score - a.score)[0];

    tryAdd(bestIntro, 0.55);
    if (bestOutro && (!bestIntro || bestOutro.index !== bestIntro.index)) {
        tryAdd(bestOutro, 0.55);
    }

    const byScore = [...scored].sort((a, b) => b.score - a.score);
    for (const item of byScore) {
        if (currentWords >= maxWords || selected.length >= maxSentences) {
            break;
        }
        tryAdd(item, 0.5);
    }

    if (currentWords < minWords) {
        for (const item of byScore) {
            if (currentWords >= minWords || selected.length >= maxSentences) {
                break;
            }
            tryAdd(item, 0.75);
        }
    }

    const ordered = selected.sort((a, b) => a.index - b.index);
    const formatSentence = (s) => /[.!?]$/.test(s) ? s : s + ".";

    let summary = "";
    if (ordered.length >= 5) {
        const splitAt = Math.ceil(ordered.length / 2);
        const p1 = ordered.slice(0, splitAt).map((item) => formatSentence(item.sentence)).join(" ");
        const p2 = ordered.slice(splitAt).map((item) => formatSentence(item.sentence)).join(" ");
        summary = p1 + "\n\n" + p2;
    } else {
        summary = ordered.map((item) => formatSentence(item.sentence)).join(" ");
    }

    const mainIdeas = [];
    for (const item of byScore) {
        if (mainIdeas.length >= 4) break;
        const redundant = mainIdeas.some((chosen) => jaccardSimilarity(chosen.tokenSet, item.tokenSet) >= 0.45);
        if (!redundant) {
            mainIdeas.push(item);
        }
    }

    const orderedIdeas = mainIdeas
        .sort((a, b) => a.index - b.index)
        .map((item) => formatSentence(item.sentence));

    return {
        summary: summary || sentences.slice(0, 3).join(" "),
        mainIdeas: orderedIdeas.length ? orderedIdeas : [summary]
    };
}

function analyzeLocally(text) {
    const sentences = splitSentences(text);
    const freq = buildWordFrequencies(text);
    const totalWords = text.trim() ? text.trim().split(/\s+/).length : 0;

    const { summary, mainIdeas } = buildBalancedSummary(sentences, freq, totalWords);

    const keywords = Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([word]) => word);

    const dateRegex = /\b(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}|\d{1,2}\s+de\s+[a-zA-Z]+\s+de\s+\d{4}|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\s+\d{4}|(?:19|20)\d{2})\b/gi;
    const dates = uniqueMatches(text, dateRegex, 8);

    const entities = extractCharacters(text);

    return {
        summary,
        mainIdeas,
        keywords,
        dates,
        entities
    };
}

function uniqueMatches(text, regex, limit) {
    const matches = text.match(regex) || [];
    const seen = new Set();
    const list = [];
    for (const item of matches) {
        const clean = item.trim();
        const key = clean.toLowerCase();
        if (clean && !seen.has(key)) {
            seen.add(key);
            list.push(clean);
        }
        if (list.length >= limit) {
            break;
        }
    }
    return list;
}

function scoreSentenceMatch(sentence, searchTokens, idfMap, questionType) {
    const sNorm = normalizeText(sentence);
    const sTokens = sentence.split(/\s+/).map(normalizeToken).filter(Boolean);
    const sStems = sTokens.map(stemSpanish);
    let score = 0;
    let matchedCount = 0;

    for (const qToken of searchTokens) {
        const qStem = stemSpanish(qToken);
        const weight = idfMap[qToken] || 1.8;
        let best = 0;

        for (let i = 0; i < sTokens.length; i++) {
            const sToken = sTokens[i];
            const sStem = sStems[i];
            if (sToken === qToken) {
                best = 3.5;
                break;
            }
            if (qStem.length >= 4 && sStem === qStem) {
                best = Math.max(best, 2.7);
            } else if (qToken.length >= 4 && sToken.length >= 4) {
                if (sToken.startsWith(qStem) || qToken.startsWith(sStem) || sToken.includes(qToken) || qToken.includes(sToken)) {
                    best = Math.max(best, 2.0);
                } else if (levenshtein(qToken, sToken) <= 1) {
                    best = Math.max(best, 2.2);
                }
            }
        }

        if (best > 0) {
            matchedCount++;
            score += best * weight;
        }
    }

    if (matchedCount === 0) {
        return { score: 0, matchedCount: 0 };
    }

    if (searchTokens.length > 1) {
        const coverage = matchedCount / searchTokens.length;
        score *= 1 + coverage * 1.4;
    }

    if (questionType.why && /\b(porque|para|debido|ya que|pues|recordo|necesitaban|motivo|razon|causa|pero|sin embargo)\b/.test(sNorm)) {
        score += 2.2;
    }
    if (questionType.who && /[A-ZÁÉÍÓÚÑÜ][a-záéíóúñü]{2,}/.test(sentence)) {
        score += 1.6;
    }
    if (questionType.where && /\b(en el|en la|en un|en una|hacia|cerca|lejos|dentro|fuera|cima|cueva|montana|bosque|ciudad|pueblo|casa|lugar)\b/.test(sNorm)) {
        score += 1.6;
    }
    if (questionType.when && /\b(cuando|finalmente|despues|luego|antes|mientras|entonces|dia|noche|ano|\d{4}|\d{1,2}\/\d{1,2})\b/.test(sNorm)) {
        score += 1.6;
    }
    if (questionType.howMany && NUMBER_WORDS_REGEX.test(sNorm)) {
        score += 2.4;
    }
    if (questionType.how && /\b(mediante|usando|con|juntos|lentamente|rapidamente|dificil|facil|lleno|forma|manera|lograron|consiguieron)\b/.test(sNorm)) {
        score += 1.2;
    }

    return { score, matchedCount };
}

function answerLocally(text, question) {
    const analysis = state.lastAnalysis || analyzeLocally(text);
    const qNorm = normalizeText(question);
    const qTokens = qNorm.split(/\s+/).map(normalizeToken).filter(Boolean);
    const sentences = splitSentences(text);

    const searchTokens = qTokens.filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !QUERY_NOISE_WORDS.has(w));

    const df = {};
    for (const s of sentences) {
        const unique = new Set(s.split(/\s+/).map(normalizeToken).filter(Boolean));
        for (const tok of unique) {
            df[tok] = (df[tok] || 0) + 1;
        }
    }
    const idfMap = {};
    for (const qToken of searchTokens) {
        const count = df[qToken] || 0;
        idfMap[qToken] = Math.log((sentences.length + 1) / (count + 1)) + 1;
    }

    const questionType = {
        why: /\b(por que|porque|motivo|razon|causa)\b/.test(qNorm),
        who: /\b(quien|quienes)\b/.test(qNorm),
        where: /\b(donde|en que lugar)\b/.test(qNorm),
        when: /\b(cuando|en que fecha|en que momento)\b/.test(qNorm),
        howMany: /\b(cuanto|cuantos|cuanta|cuantas|numero de|cantidad)\b/.test(qNorm),
        how: /\b(como)\b/.test(qNorm)
    };

    const hasSpecificSubject = searchTokens.some((tok) => {
        const structural = new Set([
            "final", "desenlace", "termina", "termino", "acaba", "acabo", "cierre", "ultimo", "ultima",
            "inicio", "inicia", "comienzo", "comienza", "principio", "empieza", "empezo", "introduccion",
            "personaje", "personajes", "protagonista", "protagonistas", "principal", "principales",
            "resumen", "resume", "resumir", "idea", "ideas", "punto", "puntos", "clave", "claves",
            "conclusion", "conclusiones", "importante", "importantes", "fecha", "fechas", "nombre",
            "nombres", "entidad", "entidades", "palabra", "palabras", "ensenanza", "moraleja",
            "leccion", "mensaje", "objetivo", "proposito", "titulo", "tema"
        ]);
        return !structural.has(tok);
    });

    const asksTitle = hasIntent(qTokens, qNorm, ["cual es el titulo", "como se llama"], ["titulo"]);
    const asksEnding = hasIntent(
        qTokens,
        qNorm,
        ["al final", "como termina", "como acaba", "ultima parte", "ultimo parrafo", "en que termina", "el final"],
        ["final", "desenlace", "termina", "termino", "acaba", "acabo", "cierre", "concluye"]
    );
    const asksBeginning = hasIntent(
        qTokens,
        qNorm,
        ["al principio", "como empieza", "como comienza", "como inicia", "primera parte", "primer parrafo"],
        ["inicio", "inicia", "comienzo", "comienza", "principio", "empieza", "empezo", "introduccion"]
    );
    const asksCharactersGlobal = !hasSpecificSubject && hasIntent(
        qTokens,
        qNorm,
        ["personajes principales", "personaje principal", "quienes participan", "quienes aparecen", "quien es el protagonista", "quienes son los personajes"],
        ["personaje", "personajes", "protagonista", "protagonistas", "actores"]
    );
    const asksPurposeGlobal = !hasSpecificSubject && hasIntent(
        qTokens,
        qNorm,
        ["cual es el objetivo", "cual es la moraleja", "que ensena", "cual es la ensenanza", "que demuestra"],
        ["objetivo", "proposito", "finalidad", "moraleja", "ensenanza", "leccion", "mensaje"]
    );
    const asksDatesGlobal = !hasSpecificSubject && hasIntent(qTokens, qNorm, [], ["fecha", "fechas", "plazo", "plazos"]);
    const asksEntitiesGlobal = !hasSpecificSubject && hasIntent(qTokens, qNorm, ["nombres propios", "que nombres"], ["nombres", "entidad", "entidades", "empresas", "organizaciones"]);
    const asksKeywordsGlobal = !hasSpecificSubject && hasIntent(qTokens, qNorm, ["palabras clave"], ["conceptos", "terminos"]);
    const asksIdeasGlobal = !hasSpecificSubject && hasIntent(qTokens, qNorm, ["puntos clave", "ideas principales", "idea principal", "aspectos importantes"], ["conclusiones", "conclusion"]);
    const asksSummaryGlobal = !hasSpecificSubject && hasIntent(qTokens, qNorm, ["de que trata", "tema principal", "idea general", "sobre que trata"], ["resumen", "resume", "resumir"]);

    if (asksTitle && !hasSpecificSubject) {
        const firstLine = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)[0] || sentences[0];
        return "Referencia principal / titulo detectado:\n" + firstLine;
    }

    if (asksEnding && !hasSpecificSubject) {
        const substantive = sentences.filter((s) => !isHeadingOrFragment(s));
        const src = substantive.length >= 2 ? substantive : sentences;
        const count = src.length <= 2 ? 1 : Math.min(3, Math.ceil(src.length * 0.25));
        return "Final / cierre del documento:\n" + src.slice(-count).join(" ");
    }

    if (asksBeginning && !hasSpecificSubject) {
        const substantive = sentences.filter((s) => !isHeadingOrFragment(s));
        const src = substantive.length >= 2 ? substantive : sentences;
        const count = Math.min(3, Math.max(1, Math.ceil(src.length * 0.25)));
        return "Inicio del documento:\n" + src.slice(0, count).join(" ");
    }

    if (asksCharactersGlobal) {
        const characters = extractCharacters(text);
        if (characters.length) {
            return "Personajes o figuras principales detectados:\n" + characters.join(", ");
        }
        return "No se identificaron nombres propios claros. Inicio del texto:\n" + sentences.slice(0, 2).join(" ");
    }

    if (asksPurposeGlobal) {
        const purposeRegex = /\b(objetivo|proposito|finalidad|moraleja|ensena|ensenanza|leccion|demuestra|busca|permitir|lograr|meta|conclusion)\b/i;
        const found = sentences.filter((s) => !isHeadingOrFragment(s) && purposeRegex.test(normalizeText(s))).slice(0, 3);
        if (found.length) {
            return found.join(" ");
        }
        return analysis.summary;
    }

    if (asksDatesGlobal || asksEntitiesGlobal || asksKeywordsGlobal) {
        const blocks = [];
        if (asksDatesGlobal) {
            blocks.push("Fechas detectadas: " + (analysis.dates.length ? analysis.dates.join(", ") : "No se identificaron fechas especificas."));
        }
        if (asksEntitiesGlobal) {
            blocks.push("Nombres y entidades: " + (analysis.entities.length ? analysis.entities.join(", ") : "No se identificaron nombres propios o entidades."));
        }
        if (asksKeywordsGlobal) {
            blocks.push("Palabras clave: " + (analysis.keywords.length ? analysis.keywords.join(", ") : "No se identificaron palabras clave."));
        }
        return blocks.join("\n\n");
    }

    if (asksIdeasGlobal) {
        const list = analysis.mainIdeas.length ? analysis.mainIdeas : [analysis.summary];
        return "Ideas principales:\n- " + list.join("\n- ");
    }

    if (asksSummaryGlobal) {
        return analysis.summary;
    }

    const candidates = [];
    for (let i = 0; i < sentences.length; i++) {
        const single = scoreSentenceMatch(sentences[i], searchTokens, idfMap, questionType);
        if (single.score > 0) {
            candidates.push({
                index: i,
                endIndex: i,
                text: sentences[i],
                score: single.score
            });
        }
        if (i + 1 < sentences.length) {
            const pairText = sentences[i] + " " + sentences[i + 1];
            const pair = scoreSentenceMatch(pairText, searchTokens, idfMap, questionType);
            if (pair.matchedCount > single.matchedCount && pair.score > single.score) {
                candidates.push({
                    index: i,
                    endIndex: i + 1,
                    text: pairText,
                    score: pair.score * 0.95
                });
            }
        }
    }

    candidates.sort((a, b) => b.score - a.score);

    if (candidates.length) {
        const best = candidates[0];
        const chosenIndices = new Set();
        for (let idx = best.index; idx <= best.endIndex; idx++) {
            chosenIndices.add(idx);
        }

        const startsWithRef = /^(el|ella|ellos|ellas|lo|la|los|las|eso|esto|alli|entonces|finalmente|tambien|pero|sin embargo|por eso)\b/i.test(normalizeText(sentences[best.index]));
        if (startsWithRef && best.index > 0) {
            chosenIndices.add(best.index - 1);
        }

        if (chosenIndices.size === 1 && best.index + 1 < sentences.length && candidates.length > 1) {
            const second = candidates.find((c) => c.index > best.endIndex || c.endIndex < best.index);
            if (second && second.score >= best.score * 0.65) {
                for (let idx = second.index; idx <= second.endIndex; idx++) {
                    chosenIndices.add(idx);
                }
            }
        }

        const ordered = [...chosenIndices].sort((a, b) => a - b).slice(0, 3);
        return ordered.map((idx) => sentences[idx]).join(" ");
    }

    if (asksEnding) {
        return sentences.slice(-2).join(" ");
    }
    if (asksBeginning) {
        return sentences.slice(0, 2).join(" ");
    }

    return "Esa informacion exacta no aparece de forma directa en el texto. Lo mas relevante del documento es:\n" + analysis.summary;
}

function renderAnalysis(data) {
    el.summaryOutput.textContent = data.summary || "No se pudo generar el resumen.";
    el.summaryOutput.classList.remove("empty-state");

    el.mainIdeasList.innerHTML = "";
    const ideas = Array.isArray(data.mainIdeas) && data.mainIdeas.length ? data.mainIdeas : ["Sin ideas principales identificadas."];
    ideas.forEach((idea) => {
        const li = document.createElement("li");
        li.textContent = idea;
        el.mainIdeasList.appendChild(li);
    });

    renderTags(el.keywordsContainer, data.keywords, "tag-red");
    renderTags(el.datesContainer, data.dates, "tag-cyan");
    renderTags(el.entitiesContainer, data.entities, "tag-purple");
}

function renderTags(container, items, colorClass) {
    container.innerHTML = "";
    if (!Array.isArray(items) || items.length === 0) {
        const empty = document.createElement("span");
        empty.className = "empty-tag";
        empty.textContent = "No detectado";
        container.appendChild(empty);
        return;
    }
    items.forEach((item) => {
        const span = document.createElement("span");
        span.className = "tag " + colorClass;
        span.textContent = item;
        container.appendChild(span);
    });
}

function appendMessage(role, text) {
    const bubble = document.createElement("div");
    bubble.className = "qa-bubble " + role;
    bubble.textContent = text;
    el.qaMessages.appendChild(bubble);
    el.qaMessages.scrollTop = el.qaMessages.scrollHeight;
    return bubble;
}

function setBusy(busy) {
    el.analyzeBtn.disabled = busy;
    el.summarizeManualBtn.disabled = busy;
    el.uploadDocBtn.disabled = busy;
    el.uploadImgBtn.disabled = busy;
}

function clearAll() {
    state.documentText = "";
    state.fileName = "";
    state.sourceLabel = "Sin cargar";
    state.analyzed = false;
    state.lastAnalysis = null;
    el.docFileInput.value = "";
    el.imgFileInput.value = "";
    el.manualTextInput.value = "";
    el.previewText.value = "";
    el.fileNameDisplay.textContent = "";
    el.fileNameDisplay.classList.add("hidden");
    el.imagePreview.src = "";
    el.imagePreviewWrap.classList.add("hidden");
    el.manualTextPanel.classList.add("hidden");
    hideAlert();
    hideStatus();
    updateMetrics("");

    el.summaryOutput.textContent = "Carga un documento, sube una imagen o pega un texto y presiona Analizar Documento para generar un resumen profesional.";
    el.summaryOutput.classList.add("empty-state");

    el.mainIdeasList.innerHTML = '<li class="empty-item">Aun no hay ideas extraidas.</li>';
    renderTags(el.keywordsContainer, [], "tag-red");
    renderTags(el.datesContainer, [], "tag-cyan");
    renderTags(el.entitiesContainer, [], "tag-purple");

    el.qaMessages.innerHTML = '<div class="qa-bubble bot">Carga o analiza un documento y haz cualquier pregunta sobre su contenido.</div>';
    el.questionInput.value = "";
}