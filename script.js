// =============================
// CONFIG
// =============================
const API_BASE = "http://127.0.0.1:8000";

// =============================
// STATE
// =============================
let currentDocId = null;

// =============================
// ELEMENTS
// =============================
const form = document.getElementById("docForm");
const msg = document.getElementById("msg");
const resultado = document.getElementById("resultado");
const docIdText = document.getElementById("docIdText");
const pdfLink = document.getElementById("pdfLink");

// =============================
// UI HELPERS
// =============================
function showMsg(text, type) {
  msg.className = "msg " + (type === "error" ? "error" : "ok");
  msg.style.display = "block";
  msg.textContent = text;
}

function clearMsg() {
  msg.className = "msg";
  msg.style.display = "none";
  msg.textContent = "";
}

// =============================
// DATA HELPERS
// =============================
function onlyDigits(value) {
  return (value || "").toString().replace(/\D/g, "");
}

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function getChecked(id) {
  const el = document.getElementById(id);
  return !!(el && el.checked);
}

// =============================
// ENABLE HELPERS
// =============================

// habilita/desabilita 1 input baseado em 1 checkbox
function enableIfChecked(checkboxId, inputId) {
  const cb = document.getElementById(checkboxId);
  const inp = document.getElementById(inputId);
  if (!cb || !inp) return;

  function sync() {
    inp.disabled = !cb.checked;
    if (!cb.checked) inp.value = "";
  }

  cb.addEventListener("change", sync);
  sync();
}

// habilita/desabilita 2 inputs (linha e valor) baseado em 1 checkbox
function syncOnibus(checkboxId, linhaId, valorId) {
  const cb = document.getElementById(checkboxId);
  const linha = document.getElementById(linhaId);
  const valor = document.getElementById(valorId);

  if (!cb || !linha || !valor) {
    console.warn("syncOnibus: elemento não encontrado", {
      checkboxId,
      linhaId,
      valorId,
      found: { cb: !!cb, linha: !!linha, valor: !!valor },
    });
    return;
  }

  function apply() {
    const enabled = cb.checked;
    linha.disabled = !enabled;
    valor.disabled = !enabled;

    if (!enabled) {
      linha.value = "";
      valor.value = "";
    }
  }

  cb.addEventListener("change", apply);
  apply();
}

document.addEventListener("DOMContentLoaded", () => {
  // Ônibus outros municípios: habilita LINHA + VALOR
  syncOnibus(
    "rc_ida_onibus_outros",
    "rc_ida_onibus_outros_linha",
    "rc_ida_onibus_outros_valor"
  );

  syncOnibus(
    "rc_volta_onibus_outros",
    "rc_volta_onibus_outros_linha",
    "rc_volta_onibus_outros_valor"
  );

  // (Se você quiser usar enableIfChecked em outros campos futuramente,
  // deixe essa função disponível)
});

// =============================
// VALIDATION
// =============================
function validateArea1(data) {
  if (!data.nome) return "Informe o Nome.";
  if (!data.idNumero) return "Informe o ID.";
  if (!data.endereco) return "Informe o Endereço.";
  if (!data.bairro) return "Informe o Bairro.";
  if (!data.cep) return "Informe o CEP.";
  if (!data.municipio) return "Informe o Município.";
  if (!data.cpf) return "Informe o CPF.";
  if (!data.matricula) return "Informe a Matrícula.";

  // validações simples
  if (data.cpf.length !== 11) return "CPF deve ter 11 números.";
  if (data.cep.length !== 8) return "CEP deve ter 8 números.";

  return "";
}

// regra: se marcou ônibus, linha e valor são obrigatórios
function validateOnibus(rioCard) {
  const ida = rioCard?.ida?.onibusOutrosMunicipios;
  const volta = rioCard?.volta?.onibusOutrosMunicipios;

  if (ida?.marcado) {
    if (!ida?.linha) return "Informe a Linha do ônibus (ida) em 'Ônibus de outros municípios'.";
    if (!ida?.valor) return "Informe o Valor da passagem (ida) em 'Ônibus de outros municípios'.";
  }

  if (volta?.marcado) {
    if (!volta?.linha) return "Informe a Linha do ônibus (volta) em 'Ônibus de outros municípios'.";
    if (!volta?.valor) return "Informe o Valor da passagem (volta) em 'Ônibus de outros municípios'.";
  }

  return "";
}

// =============================
// SUBMIT
// =============================
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMsg();

    // ======= monta payload =======
    const payload = {
      meusDados: {
        nome: getValue("nome"),
        idNumero: onlyDigits(getValue("idNumero")),
        endereco: getValue("endereco"),
        bairro: getValue("bairro"),
        cep: onlyDigits(getValue("cep")),
        municipio: getValue("municipio"),
        dataNascimento: getValue("dataNascimento"),
        cpf: onlyDigits(getValue("cpf")),
        celular: onlyDigits(getValue("celular")),
        setor: getValue("setor"),
        matricula: onlyDigits(getValue("matricula")),
      },

      rioCard: {
        ida: {
          trem: getChecked("rc_ida_trem"),
          metro: getChecked("rc_ida_metro"),
          barcas: getChecked("rc_ida_barcas"),
          charitas: getChecked("rc_ida_charitas"),
          onibusOutrosMunicipios: {
            marcado: getChecked("rc_ida_onibus_outros"),
            linha: getValue("rc_ida_onibus_outros_linha"),
            valor: getValue("rc_ida_onibus_outros_valor"),
          },
        },
        volta: {
          trem: getChecked("rc_volta_trem"),
          metro: getChecked("rc_volta_metro"),
          barcas: getChecked("rc_volta_barcas"),
          charitas: getChecked("rc_volta_charitas"),
          onibusOutrosMunicipios: {
            marcado: getChecked("rc_volta_onibus_outros"),
            linha: getValue("rc_volta_onibus_outros_linha"),
            valor: getValue("rc_volta_onibus_outros_valor"),
          },
        },
        valores: {
          trem: "7,10",
          metro: "7,50",
          barcas: "4,70",
          charitas: "7,70",
        },
      },

      jae: {
        ida: {
          modalMunicipalRJ: getChecked("jae_ida_modal"),
          brt: getChecked("jae_ida_brt"),
          vlt: getChecked("jae_ida_vlt"),
        },
        volta: {
          modalMunicipalRJ: getChecked("jae_volta_modal"),
          brt: getChecked("jae_volta_brt"),
          vlt: getChecked("jae_volta_vlt"),
        },
        valores: {
          modalMunicipalRJ: "5,00",
          brt: "5,00",
          vlt: "5,00",
        },
      },
    };

    // ======= validações =======
    const errA1 = validateArea1(payload.meusDados);
    if (errA1) {
      showMsg(errA1, "error");
      return;
    }

    const errOnibus = validateOnibus(payload.rioCard);
    if (errOnibus) {
      showMsg(errOnibus, "error");
      return;
    }

    // ======= chama backend =======
    try {
      showMsg("Enviando dados e gerando PDF...", "ok");

      const resp = await fetch(`${API_BASE}/api/docs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(txt || "Erro ao gerar documento.");
      }

      const data = await resp.json();
      currentDocId = data.docId;

      docIdText.textContent = data.docId;
      pdfLink.href = `${API_BASE}${data.pdfUrl}`; // monta link completo
      resultado.classList.remove("hidden");

      showMsg("Documento gerado com sucesso!", "ok");
    } catch (error) {
      showMsg(error.message || "Falha ao conectar no back-end.", "error");
    }
  });
} else {
  console.warn("Form #docForm não encontrado. O script carregou em uma página diferente?");
}
