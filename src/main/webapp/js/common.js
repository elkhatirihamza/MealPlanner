function showError(message) {
    const errorElement = document.getElementById("error-message");
    errorElement.textContent = message;
    errorElement.hidden = message === "";
}

function createRatingStars(rating, onRate) {
    const container = document.createElement("div");
    container.className = "d-flex align-items-center gap-1";
    container.setAttribute("role", "group");
    container.setAttribute("aria-label", "Recipe rating");

    let currentRating = rating;
    if (currentRating === null || currentRating === undefined) {
        currentRating = 0;
    }

    for (let value = 1; value <= 5; value++) {
        const star = document.createElement("button");
        star.type = "button";
        star.className = "btn btn-link p-0 text-decoration-none star-button";
        if (value <= currentRating) {
            star.textContent = "★";
        } else {
            star.textContent = "☆";
        }
        star.setAttribute("aria-label", "Rate " + value + " out of 5");
        star.addEventListener("click", function () {
            onRate(value);
        });
        container.appendChild(star);
    }

    return container;
}
