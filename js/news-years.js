(function () {
  const rows = Array.from(document.querySelectorAll("[data-news-year]"));
  const buttons = Array.from(document.querySelectorAll("[data-news-filter]"));
  const lead = document.querySelector("[data-news-lead]");
  if (!rows.length) return;

  function updateYearParam(url, year) {
    if (year === "all") url.searchParams.delete("year");
    else url.searchParams.set("year", year);
  }
  function selectedYear() {
    const value = new URLSearchParams(location.search).get("year");
    return buttons.some((button) => button.dataset.newsFilter === value) ? value : "all";
  }
  function show(year) {
    const matches = rows.filter((row) => year === "all" || row.dataset.newsYear === year);
    const featured = lead && matches[0];
    if (featured) {
      const date = featured.querySelector(".dateline").firstChild.textContent.trim();
      lead.querySelector("[data-lead-date]").textContent = date;
      lead.querySelector("[data-lead-title]").replaceChildren(featured.querySelector("h3 span").cloneNode(true));
      lead
        .querySelector(".lead-copy>p")
        .replaceChildren(featured.querySelector("p span").cloneNode(true));
      const source = featured.querySelector(".source-link");
      const current = lead.querySelector(".source-link");
      if (source) {
        const link = source.cloneNode(true);
        if (current) current.replaceWith(link);
        else lead.querySelector(".lead-copy").append(link);
      } else if (current) {
        current.remove();
      }
    }
    rows.forEach((row) => {
      row.hidden = row === featured || !matches.includes(row);
    });
    buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.newsFilter === year))
    );
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const url = new URL(location.href);
      const year = button.dataset.newsFilter;
      updateYearParam(url, year);
      url.hash = button.closest("section[id]").id;
      history.pushState(null, "", url);
      show(year);
    });
  }
  window.addEventListener("popstate", () => show(selectedYear()));
  show(selectedYear());
})();
