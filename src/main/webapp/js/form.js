const recipeId = new URLSearchParams(window.location.search).get("id");
const recipeForm = document.getElementById("recipe-form");
const quickRecipeSection = document.getElementById("quick-recipe-section");
const ingredientContainer = document.getElementById("ingredient-rows");
const ingredientRows = [];

function addIngredientRow(ingredient) {
    const rowElement = document.createElement("div");
    rowElement.className = "row g-2 align-items-end mb-2";

    const nameCell = document.createElement("div");
    nameCell.className = "col-12 col-md-3";
    const nameLabel = document.createElement("label");
    nameLabel.className = "form-label";
    nameLabel.textContent = "Name";
    const nameInput = document.createElement("input");
    nameInput.className = "form-control";
    nameInput.type = "text";
    nameLabel.htmlFor = "ingredient-name-" + ingredientRows.length;
    nameInput.id = nameLabel.htmlFor;
    nameCell.appendChild(nameLabel);
    nameCell.appendChild(nameInput);

    const quantityCell = document.createElement("div");
    quantityCell.className = "col-6 col-md-2";
    const quantityLabel = document.createElement("label");
    quantityLabel.className = "form-label";
    quantityLabel.textContent = "Quantity";
    const quantityInput = document.createElement("input");
    quantityInput.className = "form-control";
    quantityInput.type = "number";
    quantityInput.step = "any";
    quantityLabel.htmlFor = "ingredient-quantity-" + ingredientRows.length;
    quantityInput.id = quantityLabel.htmlFor;
    quantityCell.appendChild(quantityLabel);
    quantityCell.appendChild(quantityInput);

    const unitCell = document.createElement("div");
    unitCell.className = "col-6 col-md-2";
    const unitLabel = document.createElement("label");
    unitLabel.className = "form-label";
    unitLabel.textContent = "Unit";
    const unitInput = document.createElement("input");
    unitInput.className = "form-control";
    unitInput.type = "text";
    unitLabel.htmlFor = "ingredient-unit-" + ingredientRows.length;
    unitInput.id = unitLabel.htmlFor;
    unitCell.appendChild(unitLabel);
    unitCell.appendChild(unitInput);

    const categoryCell = document.createElement("div");
    categoryCell.className = "col-8 col-md-3";
    const categoryLabel = document.createElement("label");
    categoryLabel.className = "form-label";
    categoryLabel.textContent = "Category";
    const categoryInput = document.createElement("input");
    categoryInput.className = "form-control";
    categoryInput.type = "text";
    categoryLabel.htmlFor = "ingredient-category-" + ingredientRows.length;
    categoryInput.id = categoryLabel.htmlFor;
    categoryCell.appendChild(categoryLabel);
    categoryCell.appendChild(categoryInput);

    const removeCell = document.createElement("div");
    removeCell.className = "col-4 col-md-2";
    const removeButton = document.createElement("button");
    removeButton.className = "btn btn-outline-danger w-100";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeCell.appendChild(removeButton);

    rowElement.appendChild(nameCell);
    rowElement.appendChild(quantityCell);
    rowElement.appendChild(unitCell);
    rowElement.appendChild(categoryCell);
    rowElement.appendChild(removeCell);
    ingredientContainer.appendChild(rowElement);

    const row = {
        element: rowElement,
        nameInput: nameInput,
        quantityInput: quantityInput,
        unitInput: unitInput,
        categoryInput: categoryInput,
        removed: false
    };
    ingredientRows.push(row);

    if (ingredient !== null) {
        nameInput.value = ingredient.name || "";
        quantityInput.value = ingredient.quantity;
        unitInput.value = ingredient.unit || "";
        categoryInput.value = ingredient.category || "";
    }

    removeButton.addEventListener("click", function () {
        row.removed = true;
        rowElement.hidden = true;
    });
}

function setFormValues(recipe) {
    document.getElementById("title").value = recipe.title || "";
    document.getElementById("description").value = recipe.description || "";
    document.getElementById("duration").value = recipe.duration;
    document.getElementById("servings").value = recipe.servings;
    document.getElementById("favorite").checked = recipe.favorite;

    const ratingInput = document.getElementById("rating");
    ratingInput.value = "";
    if (recipe.rating !== null && recipe.rating !== undefined) {
        ratingInput.value = recipe.rating;
    }

    let tagsText = "";
    if (recipe.tags !== null && recipe.tags !== undefined) {
        for (let i = 0; i < recipe.tags.length; i++) {
            if (i > 0) {
                tagsText += ", ";
            }
            tagsText += recipe.tags[i];
        }
    }
    document.getElementById("tags").value = tagsText;

    ingredientContainer.textContent = "";
    ingredientRows.length = 0;
    if (recipe.ingredients !== null && recipe.ingredients !== undefined && recipe.ingredients.length > 0) {
        for (let i = 0; i < recipe.ingredients.length; i++) {
            addIngredientRow(recipe.ingredients[i]);
        }
    } else {
        addIngredientRow(null);
    }

    let stepsText = "";
    if (recipe.steps !== null && recipe.steps !== undefined) {
        for (let i = 0; i < recipe.steps.length; i++) {
            if (i > 0) {
                stepsText += "\n";
            }
            stepsText += recipe.steps[i];
        }
    }
    document.getElementById("steps").value = stepsText;
}

async function loadRecipe() {
    try {
        const response = await fetch("api/recipes/" + recipeId);
        const recipe = await response.json();
        if (!response.ok) {
            showError(recipe.message || "Unable to load recipe");
            return;
        }

        setFormValues(recipe);
        document.getElementById("form-title").textContent = "Edit recipe";
        quickRecipeSection.hidden = true;
    } catch (error) {
        showError(error.message);
    }
}

function getRecipeData() {
    const recipe = {
        title: document.getElementById("title").value.trim(),
        description: document.getElementById("description").value.trim(),
        duration: document.getElementById("duration").valueAsNumber,
        servings: document.getElementById("servings").valueAsNumber,
        tags: [],
        rating: null,
        favorite: document.getElementById("favorite").checked,
        ingredients: [],
        steps: []
    };

    const ratingInput = document.getElementById("rating");
    if (ratingInput.value !== "") {
        recipe.rating = ratingInput.selectedIndex;
    }

    const tagValues = document.getElementById("tags").value.split(",");
    for (let i = 0; i < tagValues.length; i++) {
        const tag = tagValues[i].trim();
        if (tag !== "") {
            recipe.tags.push(tag);
        }
    }

    for (let i = 0; i < ingredientRows.length; i++) {
        const row = ingredientRows[i];
        if (!row.removed) {
            const name = row.nameInput.value.trim();
            const quantityText = row.quantityInput.value;
            const unit = row.unitInput.value.trim();
            const category = row.categoryInput.value.trim();

            if (name !== "" || quantityText !== "" || unit !== "" || category !== "") {
                const ingredient = {
                    name: name,
                    quantity: row.quantityInput.valueAsNumber,
                    unit: unit,
                    category: category
                };
                recipe.ingredients.push(ingredient);
            }
        }
    }

    const stepLines = document.getElementById("steps").value.split("\n");
    for (let i = 0; i < stepLines.length; i++) {
        const step = stepLines[i].trim();
        if (step !== "") {
            recipe.steps.push(step);
        }
    }

    return recipe;
}

async function saveRecipe(event) {
    event.preventDefault();
    const recipe = getRecipeData();
    let url = "api/recipes";
    let method = "POST";

    if (recipeId !== null) {
        url += "/" + recipeId;
        method = "PUT";
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(recipe)
        });
        const result = await response.json();
        if (!response.ok) {
            showError(result.message || "Unable to save recipe");
            return;
        }

        window.location.href = "recipe.html?id=" + result.id;
    } catch (error) {
        showError(error.message);
    }
}

document.getElementById("add-ingredient").addEventListener("click", function () {
    addIngredientRow(null);
});

recipeForm.addEventListener("submit", saveRecipe);

if (recipeId === null) {
    quickRecipeSection.hidden = false;
    addIngredientRow(null);
} else {
    loadRecipe();
}
