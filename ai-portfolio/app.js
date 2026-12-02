const list = document.querySelector("#project-list");
const filterButtons = document.querySelectorAll("[data-filter]");
const projectCount = document.querySelector("#project-count");

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function renderProject(project) {
  const card = element("article", "", "project-card");
  card.dataset.kind = project.kind;
  card.id = project.id;

  const body = element("div", "", "card-inner");
  body.append(
    element("p", project.status, "card-meta"),
    element("h3", project.title),
    element("p", project.summary, "card-description"),
  );
  const tools = element("ul", "", "card-tools");
  for (const tool of project.stack) tools.append(element("li", tool));
  body.append(tools);

  const details = element("details");
  const descriptions = element("dl", "", "card-details");
  descriptions.append(
    element("dt", "Мой вклад"),
    element("dd", project.role),
    element("dt", "Результат"),
    element("dd", project.result),
  );
  details.append(element("summary", "Что я сделала"), descriptions);
  card.append(body, details);

  if (project.links?.length) {
    const links = element("div", "", "card-links");
    for (const [label, path] of project.links) {
      const link = element("a", label);
      link.href = path;
      links.append(link);
    }
    card.append(links);
  }
  return card;
}

const cards = projects.map(renderProject);
list.append(...cards);
projectCount.textContent = "Показано проектов — " + cards.length;

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    for (const item of filterButtons) {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    }
    for (const card of cards) {
      card.hidden = filter !== "all" && card.dataset.kind !== filter;
    }
    projectCount.textContent = "Показано проектов — " + cards.filter(card => !card.hidden).length;
  });
}

const demoSource = [
  { id: "1С-01", amount: 1250000, code: "101", date: "02.11" },
  { id: "1С-02", amount: 820000, code: "202", date: "05.11" },
  { id: "1С-03", amount: 460000, code: "303", date: "08.11" },
];
const baseline = [
  { id: "П-11", amount: 1250000, code: "101", date: "02.11" },
  { id: "П-12", amount: 820000, code: "202", date: "06.11" },
];
const scenarios = {
  base: baseline,
  duplicates: [...baseline, { ...baseline[0], id: "П-13" }],
  "wrong-code": [{ ...baseline[0], code: "404" }, baseline[1]],
};
const rubles = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
const scenarioSelect = document.querySelector("#scenario");
const demoSummary = document.querySelector("#demo-summary");
const resultWrap = document.querySelector("#result-wrap");

function tableRow(values, className) {
  const row = element("tr");
  for (const value of values) row.append(element("td", value));
  if (className) row.lastElementChild.className = className;
  return row;
}

function buildRows(records) {
  return records.map(record => tableRow([record.id, rubles.format(record.amount / 100), record.code, record.date]));
}

function updateDemo() {
  document.querySelector("#source-table").replaceChildren(...buildRows(demoSource));
  document.querySelector("#registry-table").replaceChildren(...buildRows(scenarios[scenarioSelect.value]));
  demoSummary.textContent = "Выберите сценарий и запустите проверку.";
  resultWrap.hidden = true;
}

function matchStatus(record, registry) {
  const candidates = registry.filter(row => row.code === record.code && row.amount === record.amount);
  const exact = candidates.filter(row => row.date === record.date);
  if (exact.length === 1) return { candidates: exact, state: "good", label: "Совпадение" };
  if (candidates.length) return { candidates, state: "review", label: "Проверить вручную" };
  return { candidates: [], state: "missing", label: "Нет пары" };
}

document.querySelector("#run-demo").addEventListener("click", () => {
  const counts = { good: 0, review: 0, missing: 0 };
  const registry = scenarios[scenarioSelect.value];
  const rows = demoSource.map(record => {
    const { candidates, state, label } = matchStatus(record, registry);
    counts[state]++;
    const matches = candidates.map(candidate => candidate.id).join(", ");
    return tableRow([record.id, matches || "—", label], state);
  });
  document.querySelector("#result-table").replaceChildren(...rows);
  demoSummary.textContent = "Совпадения — " + counts.good + ". На проверку — " + counts.review + ". Без пары — " + counts.missing + ".";
  resultWrap.hidden = false;
});

scenarioSelect.addEventListener("change", updateDemo);
updateDemo();
