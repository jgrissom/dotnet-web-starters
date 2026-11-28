// Week 14: the archive asks the API for data, and changes part of itself
// without a reload. Views/Cryptids/Index.cshtml loads this file.

const archive = document.querySelector("#archive");

// GET /api/cryptids/1, then list that creature's reports under its card.
const quickLook = async (card) => {
    const reports = card.querySelector(".reports");
    reports.textContent = "Loading…";

    const response = await fetch(`/api/cryptids/${card.dataset.id}`);
    if (response.status !== 200) {
        reports.textContent = "This file has been closed.";
        return;
    }

    const cryptid = await response.json();
    reports.textContent = cryptid.sightings.length === 0 ? "Nothing on file yet." : "";
    for (const sighting of cryptid.sightings) {
        const item = document.createElement("li");
        item.textContent = `${sighting.witness}, ${sighting.location}`;
        reports.append(item);
    }
};

// One listener for every card. closest() finds the card the click landed in.
archive.addEventListener("click", (event) => {
    const card = event.target.closest("[data-id]");
    if (event.target.matches(".quick-look")) {
        quickLook(card);
    }
    if (event.target.matches(".close-file")) {
        closeFile(card);
    }
});

// DELETE /api/cryptids/1. A 204 has no body, so read the creature back
// instead: once its address answers 404, take the card off the page.
const closeFile = async (card) => {
    const name = card.querySelector(".card-title").textContent;
    if (!confirm(`Close the file on ${name}? Its reports go with it.`)) {
        return;
    }

    const response = await fetch(`/api/cryptids/${card.dataset.id}`, { method: "DELETE" });
    if (response.status === 401 || response.status === 403) {
        alert("Only a signed-in curator can close a file. Sign in again.");
        return;
    }

    const check = await fetch(`/api/cryptids/${card.dataset.id}`);
    if (check.status === 404) {
        card.remove();
    }
};
