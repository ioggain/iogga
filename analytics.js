/* ===================================================================
   MEDICION DEL SITIO — Cuuplan — www.cuuplan.com
   ===================================================================

   AQUI ABAJO van los cuatro identificadores. Pega cada uno entre las
   comillas y guarda. El que dejes vacio simplemente no se carga: el
   sitio sigue funcionando igual y no instala esa cookie.

   Ninguno de estos cuatro es secreto. Son identificadores publicos
   que cualquier visitante puede ver en el navegador. No son
   contrasenas y no dan acceso a ninguna cuenta.
   =================================================================== */

var MEDICION = {

  /* Google Analytics 4 — se ve como G-XXXXXXXXXX
     analytics.google.com > Administrar > Flujos de datos > tu sitio */
  ga4: "G-KHPF9VBP5S",

  /* Microsoft Clarity — 10 caracteres, se ve como abc123xyz0
     clarity.microsoft.com > tu proyecto > Settings > Overview */
  clarity: "100f3ex7x6t",

  /* Meta Pixel (Facebook e Instagram) — 15 o 16 digitos
     business.facebook.com > Administrador de eventos > Conjuntos de datos */
  metaPixel: "",

  /* LinkedIn Insight Tag — 7 u 8 digitos
     linkedin.com/campaignmanager > Activos > Insight Tag */
  linkedin: ""
};

/* ===================================================================
   DE AQUI PARA ABAJO NO HAY NADA QUE CAMBIAR
   =================================================================== */
(function () {
  "use strict";

  var M = window.MEDICION || MEDICION;
  var hayGA4      = /^G-[A-Z0-9]{6,}$/i.test(M.ga4 || "");
  var hayClarity  = /^[a-z0-9]{6,15}$/i.test(M.clarity || "");
  var hayMeta     = /^[0-9]{10,20}$/.test(M.metaPixel || "");
  var hayLinkedIn = /^[0-9]{5,12}$/.test(M.linkedin || "");

  function cargarScript(src) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    (document.head || document.documentElement).appendChild(s);
    return s;
  }

  /* ---------- Google Analytics 4 ----------
     Si la pagina ya trae Analytics puesto por otro lado, no se vuelve
     a poner: se aprovecha el que ya esta. Asi nunca se cuentan dos
     veces las visitas.                                              */
  var yaPuesto = false;
  try {
    (window.dataLayer || []).forEach(function (a) {
      if (a && a[0] === "config" && a[1] === M.ga4) yaPuesto = true;
    });
  } catch (e) {}
  if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) yaPuesto = true;

  if (hayGA4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    if (!yaPuesto) {
      gtag("js", new Date());
      gtag("config", M.ga4, { anonymize_ip: true });
      cargarScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(M.ga4));
    }
  }

  /* ---------- Microsoft Clarity ---------- */
  if (hayClarity) {
    (function (c, l, a, r, i) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      var t = l.createElement(r); t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      var y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", M.clarity);
  }

  /* ---------- Meta Pixel ---------- */
  if (hayMeta) {
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", M.metaPixel);
    fbq("track", "PageView");
  }

  /* ---------- LinkedIn Insight Tag ---------- */
  if (hayLinkedIn) {
    window._linkedin_partner_id = M.linkedin;
    window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
    window._linkedin_data_partner_ids.push(M.linkedin);
    window.lintrk = window.lintrk || function (a, b) { (window.lintrk.q = window.lintrk.q || []).push([a, b]); };
    cargarScript("https://snap.licdn.com/li/js/insight.min.js");
  }

  /* ===================================================================
     REGISTRAR UN EVENTO — se puede llamar desde cualquier pagina:
        evento("lo_que_sea", { detalle: "x" })
     =================================================================== */
  var aMeta = { whatsapp: "Contact", clic_correo: "Contact", clic_telefono: "Contact",
                formulario_enviado: "Lead", registro_lista_espera: "Lead" };

  function evento(nombre, datos) {
    datos = datos || {};
    if (hayGA4 && typeof window.gtag === "function") window.gtag("event", nombre, datos);
    if (hayMeta && typeof window.fbq === "function" && aMeta[nombre]) {
      window.fbq("track", aMeta[nombre], { content_name: nombre });
    }
    if (hayLinkedIn && typeof window.lintrk === "function" && aMeta[nombre]) {
      window.lintrk("track", {});
    }
  }
  window.evento = evento;
  window.edwEvento = evento;   /* nombre anterior, se conserva */

  /* ---------- Clics ---------- */
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest("a[href], button");
    if (!a) return;
    var href = (a.getAttribute && a.getAttribute("href")) || "";
    var desde = location.pathname + location.hash;

    if (/wa\.me|api\.whatsapp\.com|whatsapp:/i.test(href)) {
      evento("whatsapp", { desde: desde });
    } else if (href.indexOf("mailto:") === 0) {
      evento("clic_correo", { desde: desde });
    } else if (href.indexOf("tel:") === 0) {
      evento("clic_telefono", { desde: desde });
    } else if (/\.(pdf|docx?|xlsx?|pptx?|zip)(\?|$)/i.test(href)) {
      evento("descarga", { archivo: href.split("/").pop().split("?")[0] });
    } else if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl/i.test(href)) {
      evento("como_llegar", { desde: desde });
    } else if (/instagram\.com|facebook\.com|linkedin\.com|youtube\.com|tiktok\.com|x\.com|twitter\.com/i.test(href)) {
      evento("red_social", { red: href.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] });
    } else if (/catalogo\.html/i.test(href)) {
      evento("ver_catalogo", { desde: desde });
    } else if (/diagnostico\.html/i.test(href)) {
      evento("abrir_diagnostico", { desde: desde });
    } else if (/^https?:\/\//i.test(href) && href.indexOf(location.hostname) === -1) {
      evento("salida_externa", { destino: href.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] });
    }

    /* Boton principal: cualquier elemento con clase btn o con data-cta */
    var cta = ev.target.closest && ev.target.closest("[data-cta], .btn, .boton, .cta");
    if (cta) {
      var txt = (cta.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (txt) evento("cta_principal", { boton: txt, desde: desde });
    }
  }, true);

  /* ---------- Envio de formularios ----------
     Solo cuenta como prospecto el formulario que pide correo o telefono;
     asi un cuestionario interno no infla las conversiones.              */
  document.addEventListener("submit", function (ev) {
    var f = ev.target;
    if (!f || f.tagName !== "FORM") return;
    var esProspecto = !!f.querySelector('input[type="email"], input[type="tel"], input[name*="correo" i], input[name*="mail" i], input[name*="tel" i]');
    evento(esProspecto ? "formulario_enviado" : "formulario_interno",
           { formulario: f.id || f.name || "sin_nombre", desde: location.pathname + location.hash });
  }, true);

  /* ---------- Cuanto alcanzan a leer ---------- */
  var vistos = {};
  addEventListener("scroll", function () {
    var alto = document.documentElement.scrollHeight - innerHeight;
    if (alto <= 0) return;
    var pct = Math.round((scrollY / alto) * 100);
    [25, 50, 75, 100].forEach(function (u) {
      if (pct >= u && !vistos[u]) { vistos[u] = true; evento("scroll_" + u, { pagina: location.pathname }); }
    });
  }, { passive: true });

  /* ---------- Sitios de una sola pagina con rutas #/ ----------
     Sin esto, Analytics veria una sola visita aunque el usuario
     recorra todas las secciones.                                   */
  if (location.hash.indexOf("#/") === 0 || document.querySelector("[data-route]")) {
    addEventListener("hashchange", function () {
      vistos = {};
      if (hayGA4 && typeof window.gtag === "function") {
        window.gtag("event", "page_view", {
          page_location: location.href,
          page_path: location.pathname + location.hash,
          page_title: document.title
        });
      }
      if (hayMeta && typeof window.fbq === "function") window.fbq("track", "PageView");
    });
  }
})();
