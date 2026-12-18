const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const meals = ["lunch", "dinner"];
const menuGrid = document.getElementById("menu-grid");
const weekId = document.getElementById("week-id");
const mealCount = document.getElementById("meal-count");
const clearWeekButton = document.getElementById("clear-week");
let recipes = [];
let slots = [];

function findSlot(day, meal) {
    for (let i = 0; i < slots.length; i++) {
        if (slots[i].day === day && slots[i].meal === meal) {
            return slots[i];
        }
    }
    return null;
}

function createSlotCell(day, meal) {
    const cell = document.createElement("td");
    cell.className = "align-top";

    const recipeLabel = document.createElement("label");
    recipeLabel.className = "visually-hidden";
    recipeLabel.textContent = day + " " + meal + " recipe";

    const recipeSelect = document.createElement("select");
    recipeSelect.className = "form-select form-select-sm";
    recipeSelect.id = "recipe-" + day + "-" + meal;
    recipeLabel.htmlFor = recipeSelect.id;

    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "—";
    recipeSelect.appendChild(emptyOption);

    for (let i = 0; i < recipes.length; i++) {
        const option = document.createElement("option");
        option.value = recipes[i].id;
        option.textContent = recipes[i].title;
        recipeSelect.appendChild(option);
    }

    const slot = findSlot(day, meal);
    if (slot !== null) {
        recipeSelect.value = slot.recipeId;
    }

    cell.appendChild(recipeLabel);
    cell.appendChild(recipeSelect);

    if (slot !== null) {
        const servingsLabel = document.createElement("label");
        servingsLabel.className = "visually-hidden";
        servingsLabel.textContent = day + " " + meal + " servings";

        const servingsInput = document.createElement("input");
        servingsInput.className = "form-control form-control-sm mt-2";
        servingsInput.type = "number";
        servingsInput.min = "1";
        servingsInput.value = slot.servings;
        servingsInput.id = "servings-" + day + "-" + meal;
        servingsLabel.htmlFor = servingsInput.id;
        cell.appendChild(servingsLabel);
        cell.appendChild(servingsInput);

        servingsInput.addEventListener("change", async function () {
            await saveSlot(day, meal, slot.recipeId, servingsInput.valueAsNumber);
        });
    }

    recipeSelect.addEventListener("change", async function () {
        if (recipeSelect.value === "") {
            await removeSlot(day, meal);
            return;
        }

        const recipeIndex = recipeSelect.selectedIndex - 1;
        if (recipeIndex >= 0 && recipeIndex < recipes.length) {
            const selectedRecipe = recipes[recipeIndex];
            await saveSlot(day, meal, selectedRecipe.id, selectedRecipe.servings);
        }
    });

    return cell;
}

function renderMenu() {
    menuGrid.textContent = "";

    for (let mealIndex = 0; mealIndex < meals.length; mealIndex++) {
        const row = document.createElement("tr");
        const mealHeading = document.createElement("th");
        mealHeading.scope = "row";
        mealHeading.className = "table-light fw-semibold text-start";
        if (meals[mealIndex] === "lunch") {
            mealHeading.textContent = "Lunch";
        } else {
            mealHeading.textContent = "Dinner";
        }
        row.appendChild(mealHeading);

        for (let dayIndex = 0; dayIndex < days.length; dayIndex++) {
            row.appendChild(createSlotCell(days[dayIndex], meals[mealIndex]));
        }

        menuGrid.appendChild(row);
    }
}

async function loadMenu(clearMessage) {
    try {
        const response = await fetch("api/menu");
        const menu = await response.json();
        if (!response.ok) {
            throw new Error(menu.message || "Unable to load weekly menu");
        }

        slots = menu.slots;
        weekId.textContent = menu.week;
        mealCount.textContent = slots.length;
        renderMenu();
        if (clearMessage) {
            showError("");
        }
    } catch (error) {
        showError(error.message);
    }
}

async function loadData() {
    try {
        const response = await fetch("api/recipes");
        const recipeData = await response.json();
        if (!response.ok) {
            throw new Error(recipeData.message || "Unable to load recipes");
        }

        recipes = recipeData;
        await loadMenu(true);
    } catch (error) {
        showError(error.message);
    }
}

async function saveSlot(day, meal, recipeId, servings) {
    try {
        const response = await fetch("api/menu/" + day + "/" + meal, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ recipeId: recipeId, servings: servings })
        });

        if (!response.ok) {
            const error = await response.json();
            await loadMenu(false);
            showError(error.message || "Unable to update menu slot");
            return;
        }

        await loadMenu(true);
    } catch (error) {
        await loadMenu(false);
        showError(error.message);
    }
}

async function removeSlot(day, meal) {
    try {
        const response = await fetch("api/menu/" + day + "/" + meal, {
            method: "DELETE"
        });

        if (!response.ok) {
            const error = await response.json();
            await loadMenu(false);
            showError(error.message || "Unable to clear menu slot");
            return;
        }

        await loadMenu(true);
    } catch (error) {
        await loadMenu(false);
        showError(error.message);
    }
}

async function clearMenu() {
    try {
        const response = await fetch("api/menu", {
            method: "DELETE"
        });

        if (!response.ok) {
            const error = await response.json();
            await loadMenu(false);
            showError(error.message || "Unable to clear weekly menu");
            return;
        }

        await loadMenu(true);
    } catch (error) {
        await loadMenu(false);
        showError(error.message);
    }
}

clearWeekButton.addEventListener("click", async function () {
    await clearMenu();
});

loadData();
