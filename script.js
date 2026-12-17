(function () {
  "use strict";

  var COUNTER_KEY = "namelesskull_hits";
  var GUESTBOOK_KEY = "namelesskull_guestbook_v1";

  function renderCounter(total) {
    var container = document.getElementById("counter");
    if (!container) return;
    var digits = String(total).padStart(6, "0").slice(-6);
    container.textContent = "";
    digits.split("").forEach(function (digit) {
      var span = document.createElement("span");
      span.textContent = digit;
      container.appendChild(span);
    });
    container.setAttribute("aria-label", "You are visitor number " + total);
  }

  function bumpCounter() {
    var hits = 19960;
    try {
      var stored = parseInt(localStorage.getItem(COUNTER_KEY) || "", 10);
      if (!isNaN(stored) && stored > 0) hits = stored;
      hits += 1;
      localStorage.setItem(COUNTER_KEY, String(hits));
    } catch (err) {
      hits += 1;
    }
    renderCounter(hits);
  }

  var seededEntries = [
    {
      name: "First Visitor",
      date: "Dec 17, 2026",
      message: "First!!! The page loaded without a segfault. Already better than expected."
    },
    {
      name: "Anonymous Coward",
      date: "Dec 17, 2026",
      message: "Genuinely cannot believe someone still builds pages like this. Bookmarked, against my better judgment."
    },
    {
      name: "Tux",
      date: "Dec 17, 2026",
      message: "Arch btw. Greetings from the terminal next door."
    }
  ];

  function loadEntries() {
    try {
      var raw = localStorage.getItem(GUESTBOOK_KEY);
      if (!raw) return seededEntries.slice();
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return seededEntries.slice();
      return parsed.filter(function (entry) {
        return (
          entry &&
          typeof entry.name === "string" &&
          typeof entry.message === "string"
        );
      });
    } catch (err) {
      return seededEntries.slice();
    }
  }

  function saveEntries(entries) {
    try {
      localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(entries));
    } catch (err) {
      /* storage blocked or full: show the entry without saving */
    }
  }

  function renderEntries(entries) {
    var list = document.getElementById("guestbook-list");
    if (!list) return;
    list.textContent = "";
    entries
      .slice()
      .reverse()
      .forEach(function (entry) {
        var item = document.createElement("li");

        var head = document.createElement("div");
        head.className = "gb-head";

        var name = document.createElement("span");
        name.textContent = entry.name;

        var date = document.createElement("span");
        date.className = "gb-date";
        date.textContent = entry.date || "";

        head.appendChild(name);
        head.appendChild(date);

        var msg = document.createElement("p");
        msg.className = "gb-msg";
        msg.textContent = entry.message;

        item.appendChild(head);
        item.appendChild(msg);
        list.appendChild(item);
      });
  }

  function formatDate() {
    try {
      return new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    } catch (err) {
      return new Date().toLocaleDateString();
    }
  }

  function initGuestbook() {
    var form = document.getElementById("guestbook-form");
    if (!form) return;

    var entries = loadEntries();
    renderEntries(entries);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameInput = document.getElementById("gb-name");
      var messageInput = document.getElementById("gb-message");
      var name = nameInput.value.trim();
      var message = messageInput.value.trim();
      if (!name || !message) return;

      entries.push({ name: name, message: message, date: formatDate() });
      saveEntries(entries);
      renderEntries(entries);
      form.reset();
      nameInput.focus();
    });
  }

  bumpCounter();
  initGuestbook();
})();
