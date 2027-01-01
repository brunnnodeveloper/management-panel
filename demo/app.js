"use strict";

const demoRecords = (() => {
  const lang = document.documentElement.lang;
  const pt = lang === "pt-BR";
  const storageKey = "management-panel.records.v2";
  const terms = {
    "Minha empresa": "My business", Matriz: "Main store", Administrador: "Admin",
    Pendente: "Pending", Pago: "Paid", Cancelado: "Cancelled",
    Entrada: "Entry", "Saída": "Exit", Livre: "None",
    "Operações": "Operations", Unidades: "Locations", Categorias: "Categories",
    Produtos: "Products", "Residências": "Residences", Pedidos: "Orders",
    Acessos: "Access", "Minha conta": "My account", "Bloqueio 18+": "Age check failed"
  };
  const words = new Map(Object.entries(terms).map(([br, en]) => pt ? [en, br] : [br, en]));
  const local = value => words.get(value) ?? value;

  function activity(text) {
    const [prefix, ...parts] = text.split(" · ");
    if (/^(Order|Pedido) \d+$/.test(prefix)) {
      return (pt ? "Pedido " : "Order ") + prefix.split(" ")[1] + " · " + local(parts[0]);
    }
    if (prefix === "Orders" || prefix === "Pedidos") {
      parts.push(local(parts.pop()));
    }
    if (prefix === "Products" || prefix === "Produtos") {
      parts.push(parts.pop().replace(/^(stock|saldo) (\d+)$/, pt ? "saldo $2" : "stock $2"));
    }
    return [local(prefix), ...parts].join(" · ");
  }

  function date(value) {
    if (!/^\d{4}-\d{2}-\d{2}T/.test(value)) return escapeText(value);
    return new Date(value).toLocaleString(lang);
  }

  function adapt(rows) {
    const defaults = [[1, 1, 1], [2, 2, 1], [12, 3, 1], [12, 3, 2]];
    for (const [group, id, column] of defaults) {
      const record = rows[group].find(row => row[0] === id);
      if (!record) continue;
      const defaultsForField = group === 2 ? ["Matriz", "Main store"] :
        column === 2 ? ["Administrador", "Admin"] : ["Minha empresa", "My business"];
      if (defaultsForField.includes(record[column])) record[column] = local(record[column]);
    }
    for (const row of rows[4]) row[7] = local(row[7]);
    for (const row of rows[8]) row[4] = local(row[4]);
    for (const row of rows[10]) row[2] = local(row[2]);
    for (const row of rows[11]) {
      row[1] = activity(row[1]);
      if (["Admin", "Administrador"].includes(row[3])) row[3] = local(row[3]);
    }
    return rows;
  }

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved) return saved.lang === lang ? saved.rows : adapt(saved.rows);
      const previous = JSON.parse(localStorage.getItem("rf1") || localStorage.getItem("mp-demo-en-v1"));
      return previous && previous.length === 13 ? adapt(previous) : [];
    } catch { return []; }
  }

  function write(rows) {
    localStorage.setItem(storageKey, JSON.stringify({ lang, rows }));
  }

  const match = /^#tab-([0-9]|1[0-2])$/.exec(location.hash);
  if (match) history.replaceState(null, "", location.pathname + location.search);
  return { read, write, date, tab: match ? Number(match[1]) : 0 };
})();

const form = document.querySelector("form");
form.noValidate = true;
form.addEventListener("submit", event => {
  const invalid = form.querySelector(":invalid");
  if (!invalid) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const pt = document.documentElement.lang === "pt-BR";
  form.querySelector('[role="alert"]').textContent = invalid.validity.valueMissing
    ? (pt ? "Preencha todos os campos." : "Complete all fields.")
    : (pt ? "Informe um número inteiro dentro dos limites." : "Enter a whole number within the allowed range.");
  invalid.focus();
}, true);

const panelScript = document.createElement("script");
panelScript.src = document.documentElement.lang === "pt-BR" ? "pt-BR.js" : "en.js";
document.head.append(panelScript);
