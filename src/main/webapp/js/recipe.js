const recipeId = new URLSearchParams(window.location.search).get("id");
const recipeContent = document.getElementById("recipe-content");
const ingredientList = document.getElementById("ingredient-list");
const recipeSteps = document.getElementById("recipe-steps");
const recipeTags = document.getElementById("recipe-tags");
const ratingContainer = document.getElementById("recipe-rating");
const favoriteButton = document.getElementById("favorite-button");
const servingsCount = document.getElementById("servings-count");
const exportLink = document.getElementById("export-link");
const editLink = document.getElementById("edit-link");
let currentRecipe = null;
let currentServings = 1;

async function loadRecipe(servings) {
    let url = "api/recipes/" + recipeId;
    if (servings !== null && servings !== undefined) {
        const parameters = new URLSearchParams();
        parameters.append("servings", servings);
        url += "?" + parameters.toString();
    }

    try {
        const response = await fetch(url);
        const recipe = await response.json();
        if (!response.ok) {
            throw new Error(recipe.message || "Unable to load recipe");
        }

        showError("");
        currentRecipe = recipe;
        currentServings = recipe.servings;
        renderRecipe(recipe);
    } catch (error) {
        recipeContent.hidden = true;
        showError(error.message);
    }
}

function renderRecipe(recipe) {
    recipeContent.hidden = false;
    document.getElementById("recipe-title").textContent = recipe.title || "Recipe";
    document.getElementById("recipe-duration").textContent = recipe.duration + " min";
    servingsCount.textContent = currentServings;
    document.getElementById("recipe-servings").textContent = currentServings + " servings";

    const description = document.getElementById("recipe-description");
    description.textContent = recipe.description || "";
    description.hidden = !recipe.description;

    recipeTags.textContent = "";
    if (recipe.tags !== null && recipe.tags !== undefined) {
        for (let i = 0; i < recipe.tags.length; i++) {
            const tag = document.createElement("span");
            tag.className = "badge text-bg-primary";
            tag.textContent = recipe.tags[i];
            recipeTags.appendChild(tag);
        }
    }

    ratingContainer.textContent = "";
    ratingContainer.appendChild(createRatingStars(recipe.rating, async function (rating) {
        await updateRecipe({ rating: rating });
    }));

    favoriteButton.className = "btn btn-link p-0 text-decoration-none favorite-button fs-3";
    if (recipe.favorite) {
        favoriteButton.className += " is-favorite";
        favoriteButton.textContent = "♥";
        favoriteButton.setAttribute("aria-label", "Remove from favorites");
    } else {
        favoriteButton.textContent = "♡";
        favoriteButton.setAttribute("aria-label", "Add to favorites");
    }

    ingredientList.textContent = "";
    if (recipe.ingredients !== null && recipe.ingredients !== undefined && recipe.ingredients.length > 0) {
        for (let i = 0; i < recipe.ingredients.length; i++) {
            const ingredient = recipe.ingredients[i];
            const row = document.createElement("tr");
            const nameCell = document.createElement("td");
            const quantityCell = document.createElement("td");
            const unitCell = document.createElement("td");
            const categoryCell = document.createElement("td");

            nameCell.textContent = ingredient.name || "";
            quantityCell.textContent = ingredient.quantity;
            unitCell.textContent = ingredient.unit || "";
            categoryCell.textContent = ingredient.category || "";

            row.appendChild(nameCell);
            row.appendChild(quantityCell);
            row.appendChild(unitCell);
            row.appendChild(categoryCell);
            ingredientList.appendChild(row);
        }
    } else {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 4;
        cell.textContent = "No ingredients listed.";
        row.appendChild(cell);
        ingredientList.appendChild(row);
    }

    recipeSteps.textContent = "";
    if (recipe.steps !== null && recipe.steps !== undefined && recipe.steps.length > 0) {
        for (let i = 0; i < recipe.steps.length; i++) {
            const step = document.createElement("li");
            step.className = "list-group-item";
            step.textContent = recipe.steps[i];
            recipeSteps.appendChild(step);
        }
    } else {
        const step = document.createElement("li");
        step.className = "list-group-item";
        step.textContent = "No steps available.";
        recipeSteps.appendChild(step);
    }

    const parameters = new URLSearchParams();
    parameters.append("servings", currentServings);
    exportLink.href = "api/recipes/" + recipeId + "?" + parameters.toString();
    editLink.href = "form.html?id=" + recipeId;
}

async function updateRecipe(changes) {
    try {
        const response = await fetch("api/recipes/" + recipeId, {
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

        await loadRecipe(currentServings);
    } catch (error) {
        showError(error.message);
    }
}

async function deleteRecipe(id) {
    const response = await fetch(`api/recipes/${id}`, { method: "DELETE" });
    if (response.status === 204) {
        window.location.href = "index.html";
    } else {
        const error = await response.json();
        if (response.status === 409) {
            showError("This recipe cannot be deleted: " + error.message);
        } else {
            showError(error.message);
        }
    }
}

favoriteButton.addEventListener("click", async function () {
    if (currentRecipe !== null) {
        await updateRecipe({ favorite: !currentRecipe.favorite });
    }
});

document.getElementById("servings-minus").addEventListener("click", async function () {
    if (currentServings > 1) {
        await loadRecipe(currentServings - 1);
    }
});

document.getElementById("servings-plus").addEventListener("click", async function () {
    await loadRecipe(currentServings + 1);
});

document.getElementById("delete-button").addEventListener("click", async function () {
    await deleteRecipe(recipeId);
});

loadRecipe(null);
