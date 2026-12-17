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

    function isTeacherAuth() {
        return sessionStorage.getItem("teacherUnlocked") === "1" ||
               localStorage.getItem("teacherUnlockedPersistent") === "1";
    }

    function computeDefaultLoginUrl() {
        const path = window.location.pathname;
        // Detecta profundidade relativa à pasta PAGES/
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
        sessionStorage.removeItem("teacherUnlocked");
        localStorage.removeItem("teacherUnlockedPersistent");
        if (redirectToLogin !== false) {
            window.location.replace(customLoginUrl || computeDefaultLoginUrl());
        }
    }

    const teacher = isTeacherAuth();
    const student = getStudentAuth();

    if (!teacher && !student) {
        const loginUrl = customLoginUrl || computeDefaultLoginUrl();
        const nextPath = computeRelativeNext();
        const sep = loginUrl.includes("?") ? "&" : "?";
        const target = nextPath ? `${loginUrl}${sep}next=${encodeURIComponent(nextPath)}` : loginUrl;
        window.location.replace(target);
        return;
    }

    // Espelha no sessionStorage para compatibilidade total entre abas
    if (teacher) {
        sessionStorage.setItem("teacherUnlocked", "1");
    } else if (student) {
        sessionStorage.setItem("studentAuth", JSON.stringify(student));
    }

    window.PortalAuth = {
        role: teacher ? "teacher" : "student",
        student: student,
        logout: logoutAll
    };
})();
