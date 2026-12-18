package fr.univrouen.mealplanner.model;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.time.LocalDate;
import java.time.temporal.IsoFields;
import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class MenuRepository {
    private final List<MealSlot> slots = new ArrayList<>();
    private String menuWeek = currentWeek();

    @Inject
    private RecipeRepository recipeRepository;

    public static String currentWeek() {
        LocalDate today = LocalDate.now();
        return String.format("%d-W%02d", today.get(IsoFields.WEEK_BASED_YEAR), today.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR));
    }

    public WeeklyMenu getMenu() {
        updateWeek();
        return new WeeklyMenu(menuWeek, new ArrayList<>(slots));
    }

    public MealSlot findSlotByRecipe(int recipeId) {
        updateWeek();
        for (MealSlot slot : slots) {
            if (slot.getRecipeId() == recipeId) {
                return slot;
            }
        }
        return null;
    }

    public String validateSlot(MealSlot slot) {
        updateWeek();
        if (slot == null) {
            return "Request body is required";
        }
        if (recipeRepository.findById(slot.getRecipeId()) == null) {
            return "Recipe " + slot.getRecipeId() + " not found";
        }
        if (slot.getServings() <= 0) {
            return "Servings must be greater than zero";
        }
        return null;
    }

    public boolean assignSlot(String day, String meal, MealSlot slot) {
        updateWeek();
        slot.setDay(day);
        slot.setMeal(meal);

        for (int i = 0; i < slots.size(); i++) {
            MealSlot existing = slots.get(i);
            if (existing.getDay().equals(day) && existing.getMeal().equals(meal)) {
                slots.set(i, slot);
                return false;
            }
        }

        slots.add(slot);
        return true;
    }

    public boolean deleteSlot(String day, String meal) {
        updateWeek();
        for (int i = 0; i < slots.size(); i++) {
            MealSlot existing = slots.get(i);
            if (existing.getDay().equals(day) && existing.getMeal().equals(meal)) {
                slots.remove(i);
                return true;
            }
        }
        return false;
    }

    public void clearAll() {
        updateWeek();
        slots.clear();
    }

    private void updateWeek() {
        String current = currentWeek();
        if (!menuWeek.equals(current)) {
            slots.clear();
            menuWeek = current;
        }
    }
}
