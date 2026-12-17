/*
 * portal-auth.js — Guarda de sessão unificada para o Portal Teacher Vinícius Piratelli
 *
 * Como usar em qualquer página dentro de PAGES/ (ex.: ingles-biblico.html, teologia-em-ingles.html):
 *   <script src="./portal-auth.js"></script>
 *
 * Como usar em aulas dentro de PAGES/TEOLOGIA/ ou PAGES/BIBLICO/:
 *   <script src="../portal-auth.js" data-login-url="../../index.html"></script>
 */
(function () {
    "use strict";

    const currentScript = document.currentScript;
    const customLoginUrl = currentScript && currentScript.getAttribute("data-login-url");

    function getStudentAuth() {
        try {
            const raw = sessionStorage.getItem("studentAuth") || localStorage.getItem("studentAuthPersistent");
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && parsed.slug && parsed.pass) return parsed;
        } catch (e) {}
        return null;
    }

    function getTeacherAuth() {
        try {
            const raw = sessionStorage.getItem("teacherAuth") || localStorage.getItem("teacherAuthPersistent");
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && parsed.token && (!parsed.expiresAt || parsed.expiresAt > Date.now())) {
                return parsed;
            }
        } catch (e) {}
        return null;
    }

    function computeDefaultLoginUrl() {
        const path = window.location.pathname;
        if (/\/PAGES\/(TEOLOGIA|BIBLICO)\//i.test(path)) {
            return "../../index.html";
        }
        if (/\/PAGES\//i.test(path)) {
            return "../index.html";
        }
        return "./index.html";
    }

    function computeRelativeNext() {
        const path = window.location.pathname;
        const idx = path.toUpperCase().indexOf("/PAGES/");
        if (idx !== -1) {
            return "./" + path.slice(idx + 1) + window.location.search + window.location.hash;
        }
        return "";
    }

    function logoutAll(redirectToLogin) {
        sessionStorage.removeItem("studentAuth");
        localStorage.removeItem("studentAuthPersistent");
        sessionStorage.removeItem("teacherAuth");
        localStorage.removeItem("teacherAuthPersistent");
        sessionStorage.removeItem("teacherUnlocked");
        localStorage.removeItem("teacherUnlockedPersistent");
        if (redirectToLogin !== false) {
            window.location.replace(customLoginUrl || computeDefaultLoginUrl());
        }
    }

    const teacher = getTeacherAuth();
    const student = getStudentAuth();

    if (!teacher && !student) {
        const loginUrl = customLoginUrl || computeDefaultLoginUrl();
        const nextPath = computeRelativeNext();
        const sep = loginUrl.includes("?") ? "&" : "?";
        const target = nextPath ? `${loginUrl}${sep}next=${encodeURIComponent(nextPath)}` : loginUrl;
        window.location.replace(target);
        return;
    }

    if (teacher) {
        sessionStorage.setItem("teacherAuth", JSON.stringify(teacher));
    } else if (student) {
        sessionStorage.setItem("studentAuth", JSON.stringify(student));
    }

    window.PortalAuth = {
        role: teacher ? "teacher" : "student",
        student: student,
        logout: logoutAll
    };
})();

apps-script-senha-segura
// ============================================================================
// BLOCO DE SEGURANÇA PARA O GOOGLE APPS SCRIPT (SENHA NA ABA "Config" + TOKENS)
// ============================================================================
// PASSO A — NA PLANILHA GOOGLE:
//   1) Garanta que Compartilhar -> Acesso geral está como "Restrito".
//   2) Crie uma aba chamada exatamente: Config
//   3) Preencha:
//        A1: chave             | B1: valor
//        A2: senha_professor   | B2: SuaSenhaForteAqui!2026
//
// PASSO B — NO SEU APPS SCRIPT:
//   1) Cole as funções auxiliares abaixo no final do seu arquivo Code.gs.
//   2) Remova qualquer "const PROFESSOR_PIN = '1090';" do seu Code.gs.
//   3) No seu doPost(e), logo após fazer JSON.parse(e.postData.contents),
//      adicione os 3 blocos de ação (login_prof, check_prof, logout_prof) abaixo.
//   4) Onde o seu código antigo checava:
//        prof === PROFESSOR_PIN   (no doGet e no doPost)
//      troque por:
//        isValidProfToken_(prof)
//   5) Na sua ação list_all, se ela percorrer as abas da planilha, pule a aba "Config":
//        if (sheetName === "Config") continue;
//   6) Clique em Implantar -> Gerenciar implantações -> Lápis -> Nova versão -> Implantar.
// ============================================================================

// --- 1) COLE ESTES 3 BLOCOS DENTRO DO SEU doPost(e) ---
/*
  if (body.action === "login_prof") {
    const savedPass = getProfessorPassword_();
    if (!savedPass) {
      return jsonOut_({ ok: false, authError: true, error: "Senha não configurada na aba Config." });
    }
    if (String(body.pass || "").trim() !== savedPass) {
      return jsonOut_({ ok: false, authError: true, error: "Senha incorreta." });
    }
    const session = createProfToken_(Boolean(body.remember));
    return jsonOut_({ ok: true, token: session.token, expiresAt: session.expiresAt });
  }

  if (body.action === "check_prof") {
    const valid = isValidProfToken_(body.token);
    return jsonOut_(valid ? { ok: true } : { ok: false, authError: true });
  }

  if (body.action === "logout_prof") {
    revokeProfToken_(body.token);
    return jsonOut_({ ok: true });
  }
*/

// --- 2) COLE ESTAS FUNÇÕES AUXILIARES NO FINAL DO SEU Code.gs ---

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getProfessorPassword_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Config");
  if (!sheet) return "";

  const values = sheet.getDataRange().getValues();
  for (let i = 0; i < values.length; i++) {
    const key = String(values[i][0] || "").trim().toLowerCase();
    if (key === "senha_professor") {
      return String(values[i][1] || "").trim();
    }
  }
  // Fallback para célula B2 caso a chave tenha sido renomeada
  return String(sheet.getRange("B2").
