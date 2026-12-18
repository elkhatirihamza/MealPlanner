package fr.univrouen.mealplanner.model;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.json.bind.Jsonb;
import jakarta.json.bind.JsonbBuilder;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class RecipeRepository {
    private final List<Recipe> recipes = new ArrayList<>();

    public RecipeRepository() {
        InputStream input = getClass().getResourceAsStream("/recipes.json");
        if (input == null) {
            throw new RuntimeException("recipes.json not found");
        }

        Jsonb jsonb = JsonbBuilder.create();
        try {
            Recipe[] loadedRecipes = jsonb.fromJson(input, Recipe[].class);
            for (Recipe recipe : loadedRecipes) {
                recipes.add(recipe);
            }
        } catch (Exception exception) {
            throw new RuntimeException("Unable to load recipes.json", exception);
        } finally {
            try {
                jsonb.close();
            } catch (Exception exception) {
                throw new RuntimeException("Unable to close Jsonb", exception);
            }
        }
    }

    public void add(Recipe recipe) {
        int newId = 1;
        for (Recipe existing : recipes) {
            if (existing.getId() >= newId) {
                newId = existing.getId() + 1;
            }
        }
        recipe.setId(newId);
        recipes.add(recipe);
    }

    public Recipe findById(int id) {
        for (Recipe recipe : recipes) {
            if (recipe.getId() == id) {
                return recipe;
            }
        }
        return null;
    }

    public Recipe replace(int id, Recipe recipe) {
        for (int i = 0; i < recipes.size(); i++) {
            if (recipes.get(i).getId() == id) {
                recipe.setId(id);
                recipes.set(i, recipe);
                return recipe;
            }
        }
        return null;
    }

    public boolean delete(int id) {
        for (int i = 0; i < recipes.size(); i++) {
            if (recipes.get(i).getId() == id) {
                recipes.remove(i);
                return true;
            }
        }
        return false;
    }

    public List<TagCount> countTags() {
        List<TagCount> counts = new ArrayList<>();

        for (Recipe recipe : recipes) {
            List<String> tags = recipe.getTags();
            if (tags == null) {
                continue;
            }

            List<String> tagsInRecipe = new ArrayList<>();
            for (String tagName : tags) {
                if (tagName == null) {
                    continue;
                }

                String name = tagName.trim();
                if (name.isEmpty()) {
                    continue;
                }

                boolean alreadyCounted = false;
                for (String countedTag : tagsInRecipe) {
                    if (countedTag.equalsIgnoreCase(name)) {
                        alreadyCounted = true;
                        break;
                    }
                }
                if (alreadyCounted) {
                    continue;
                }
                tagsInRecipe.add(name);

                TagCount found = null;
                for (TagCount tagCount : counts) {
                    if (tagCount.getName().equalsIgnoreCase(name)) {
                        found = tagCount;
                    }
                }

                if (found == null) {
                    counts.add(new TagCount(name, 1));
                } else {
                    found.setCount(found.getCount() + 1);
                }
            }
        }

        return counts;
    }

    public List<Recipe> search(String keyword, String tag, Integer maxTime) {
        List<Recipe> result = new ArrayList<>();

        String keywordValue = null;
        if (keyword != null && !keyword.trim().isEmpty()) {
            keywordValue = keyword.trim().toLowerCase();
        }

        String tagValue = null;
        if (tag != null && !tag.trim().isEmpty()) {
            tagValue = tag.trim().toLowerCase();
        }

        for (Recipe recipe : recipes) {
            boolean matches = true;

            if (keywordValue != null) {
                if (recipe.getTitle() == null
                        || !recipe.getTitle().toLowerCase().contains(keywordValue)) {
                    matches = false;
                }
            }

            if (tagValue != null) {
                boolean hasTag = false;
                List<String> recipeTags = recipe.getTags();
                if (recipeTags != null) {
                    for (String recipeTag : recipeTags) {
                        if (recipeTag != null && recipeTag.toLowerCase().equals(tagValue)) {
                            hasTag = true;
                            break;
                        }
                    }
                }
                if (!hasTag) {
                    matches = false;
                }
            }

            if (maxTime != null && recipe.getDuration() > maxTime) {
                matches = false;
            }

            if (matches) {
                result.add(recipe);
            }
        }

        return result;
    }
}
