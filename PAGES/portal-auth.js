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
        role: teacher ? "teacher" : (student && student.role === "member" ? "member" : "student"),
        student: student,
        logout: logoutAll
    };
})();
