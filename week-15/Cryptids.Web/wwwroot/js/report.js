// Week 14: file a report from the creature's own page, without a reload.
// Views/Cryptids/Details.cshtml loads this file.

const form = document.querySelector("#report-form");
const errors = document.querySelector("#report-errors");
const accounts = document.querySelector("#accounts");

// One account, drawn the same way the page draws it. Everything a person typed
// goes in with textContent, never innerHTML, so it shows as text and never runs.
const accountFor = (sighting) => {
    const item = document.createElement("div");
    item.className = "list-group-item";
    item.innerHTML = `
        <div class="d-flex justify-content-between">
            <strong class="witness"></strong>
            <span class="text-muted small seen-on"></span>
        </div>
        <div class="text-muted small mb-2 where"></div>
        <p class="mb-0 account"></p>`;
    item.querySelector(".witness").textContent = sighting.witness;
    item.querySelector(".seen-on").textContent = new Date(sighting.seenOn)
        .toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    item.querySelector(".where").textContent = sighting.location;
    item.querySelector(".account").textContent = sighting.account;
    return item;
};

// POST /api/sightings, with the form's values as JSON.
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errors.textContent = "";

    const values = new FormData(form);
    const response = await fetch("/api/sightings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            cryptidId: Number(values.get("cryptidId")),
            witness: values.get("witness"),
            location: values.get("location"),
            seenOn: values.get("seenOn") || null,     // an empty date box sends no date
            account: values.get("account"),
        }),
    });

    // Only a 400 has errors to list.
    if (response.status === 400) {
        const problem = await response.json();
        for (const messages of Object.values(problem.errors)) {
            for (const message of messages) {
                const item = document.createElement("li");
                item.textContent = message;
                errors.append(item);
            }
        }
        return;
    }

    if (response.status !== 201) {
        errors.textContent = `Not filed: the server answered ${response.status}.`;
        return;
    }

    // The Location header names the creature. Read it back, and redraw its accounts.
    const saved = await fetch(response.headers.get("Location"));
    const cryptid = await saved.json();
    accounts.textContent = "";
    for (const sighting of cryptid.sightings) {
        accounts.append(accountFor(sighting));
    }
    document.querySelector("#no-accounts")?.remove();
    form.reset();
});
