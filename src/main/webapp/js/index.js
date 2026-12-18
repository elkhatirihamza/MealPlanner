const recipeList = document.getElementById("recipe-list");
const recipeCount = document.getElementById("recipe-count");
const tagFilter = document.getElementById("tag-filter");
const filterForm = document.getElementById("filter-form");

async function loadTags() {
    try {
        const response = await fetch("api/tags");
        const tags = await response.json();
        if (!response.ok) {
            throw new Error("Unable to load recipe tags");
        }

        tagFilter.textContent = "";
        const anyTag = document.createElement("option");
        anyTag.value = "";
        anyTag.textContent = "Any tag";
        tagFilter.appendChild(anyTag);

        for (let i = 0; i < tags.length; i++) {
            const option = document.createElement("option");
            option.value = tags[i].name;
            option.textContent = tags[i].name + " (" + tags[i].count + ")";
            tagFilter.appendChild(option);
        }
    } catch (error) {
        showError(error.message);
    }
}

async function loadRecipes() {
    const parameters = new URLSearchParams();
    const keyword = document.getElementById("keyword").value.trim();
    const tag = tagFilter.value;
    const maxTime = document.getElementById("duration-filter").value;

    if (keyword !== "") {
        parameters.append("q", keyword);
    }
    if (tag !== "") {
        parameters.append("tag", tag);
    }
    if (maxTime !== "") {
        parameters.append("maxTime", maxTime);
    }

    let url = "api/recipes";
    if (parameters.toString() !== "") {
        url += "?" + parameters.toString();
    }

    try {
        const response = await fetch(url);
        const recipes = await response.json();
        if (!response.ok) {
            throw new Error(recipes.message || "Unable to load recipes");
        }

        showError("");
        renderRecipes(recipes);
    } catch (error) {
        showError(error.message);
    }
}

function renderRecipes(recipes) {
    recipeList.textContent = "";
    recipeCount.textContent = recipes.length;

    for (let i = 0; i < recipes.length; i++) {
        const recipe = recipes[i];
        const column = document.createElement("div");
        column.className = "col-12 col-md-6 col-xl-4";

        const card = document.createElement("article");
        card.className = "card h-100 p-3";

        const topLine = document.createElement("div");
        topLine.className = "d-flex justify-content-between align-items-start gap-3";

        const title = document.createElement("h2");
        title.className = "h5 card-title";
        const titleLink = document.createElement("a");
        titleLink.href = "recipe.html?id=" + encodeURIComponent(recipe.id);
        titleLink.textContent = recipe.title;
        title.appendChild(titleLink);
        topLine.appendChild(title);

        const favoriteButton = document.createElement("button");
        favoriteButton.type = "button";
        favoriteButton.className = "btn btn-link p-0 text-decoration-none favorite-button fs-4";
        if (recipe.favorite) {
            favoriteButton.className += " is-favorite";
            favoriteButton.textContent = "♥";
            favoriteButton.setAttribute("aria-label", "Remove from favorites");
        } else {
            favoriteButton.textContent = "♡";
            favoriteButton.setAttribute("aria-label", "Add to favorites");
        }
        favoriteButton.addEventListener("click", async function () {
            await updateRecipe(recipe.id, { favorite: !recipe.favorite });
        });
        topLine.appendChild(favoriteButton);
        card.appendChild(topLine);

        const details = document.createElement("p");
        details.className = "text-secondary small mb-2";
        details.textContent = recipe.duration + " min · " + recipe.servings + " servings";
        card.appendChild(details);

        const tagList = document.createElement("div");
        tagList.className = "d-flex flex-wrap gap-2";
        for (let j = 0; j < recipe.tags.length; j++) {
            const tag = document.createElement("span");
            tag.className = "badge text-bg-primary";
            tag.textContent = recipe.tags[j];
            tagList.appendChild(tag);
        }
        card.appendChild(tagList);

        const ratingRow = document.createElement("div");
        ratingRow.className = "mt-auto pt-3 border-top";
        ratingRow.appendChild(createRatingStars(recipe.rating, async function (rating) {
            await updateRecipe(recipe.id, { rating: rating });
        }));
        card.appendChild(ratingRow);

        column.appendChild(card);
        recipeList.appendChild(column);
    }
}

async function updateRecipe(id, changes) {
    try {
        const response = await fetch("api/recipes/" + id, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(changes)
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || "Unable to update recipe");
        }

        showError("");
        await loadRecipes();
    } catch (error) {
        showError(error.message);
    }
}

filterForm.addEventListener("submit", function (event) {
    event.preventDefault();
    loadRecipes();
});

loadTags();
loadRecipes();
