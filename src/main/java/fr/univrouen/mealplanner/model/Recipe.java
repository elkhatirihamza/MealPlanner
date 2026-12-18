package fr.univrouen.mealplanner.model;

import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlElementWrapper;
import jakarta.xml.bind.annotation.XmlRootElement;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement
public class Recipe {
    private int id;
    private String title;
    private String description;
    private int duration;
    private int servings;
    private List<String> tags = new ArrayList<>();
    private Integer rating;
    private boolean favorite;
    private List<Ingredient> ingredients = new ArrayList<>();
    private List<String> steps = new ArrayList<>();

    public Recipe() {
    }

    @XmlElement
    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    @XmlElement
    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    @XmlElement
    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    @XmlElement
    public int getDuration() {
        return duration;
    }

    public void setDuration(int duration) {
        this.duration = duration;
    }

    @XmlElement
    public int getServings() {
        return servings;
    }

    public void setServings(int servings) {
        this.servings = servings;
    }

    @XmlElementWrapper(name = "tags")
    @XmlElement(name = "tag")
    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        if (tags == null) {
            this.tags = new ArrayList<>();
        } else {
            this.tags = tags;
        }
    }

    @XmlElement
    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    @XmlElement
    public boolean isFavorite() {
        return favorite;
    }

    public void setFavorite(boolean favorite) {
        this.favorite = favorite;
    }

    @XmlElementWrapper(name = "ingredients")
    @XmlElement(name = "ingredient")
    public List<Ingredient> getIngredients() {
        return ingredients;
    }

    public void setIngredients(List<Ingredient> ingredients) {
        if (ingredients == null) {
            this.ingredients = new ArrayList<>();
        } else {
            this.ingredients = ingredients;
        }
    }

    @XmlElementWrapper(name = "steps")
    @XmlElement(name = "step")
    public List<String> getSteps() {
        return steps;
    }

    public void setSteps(List<String> steps) {
        if (steps == null) {
            this.steps = new ArrayList<>();
        } else {
            this.steps = steps;
        }
    }

    public String validate() {
        if (title == null || title.trim().isEmpty()) {
            return "Title is required";
        }
        if (duration <= 0) {
            return "Duration must be greater than zero";
        }
        if (servings <= 0) {
            return "Servings must be greater than zero";
        }
        if (rating != null && (rating < 1 || rating > 5)) {
            return "Rating must be between 1 and 5";
        }
        if (ingredients != null) {
            for (Ingredient ingredient : ingredients) {
                if (ingredient == null) {
                    return "Ingredient is required";
                }
                String name = ingredient.getName();
                if (name == null || name.trim().isEmpty()) {
                    return "Ingredient name is required";
                }
                if (ingredient.getQuantity() <= 0) {
                    return "Ingredient quantity must be greater than zero";
                }
            }
        }
        return null;
    }

    public void applyPatch(RecipePatch patch) {
        if (patch.getRating() != null) {
            rating = patch.getRating();
        }
        if (patch.getFavorite() != null) {
            favorite = patch.getFavorite();
        }
    }

    public Recipe copyForServings(int newServings) {
        Recipe copy = new Recipe();
        copy.setId(id);
        copy.setTitle(title);
        copy.setDescription(description);
        copy.setDuration(duration);
        copy.setServings(newServings);
        copy.setRating(rating);
        copy.setFavorite(favorite);

        for (String tag : tags) {
            copy.getTags().add(tag);
        }

        for (Ingredient ingredient : ingredients) {
            Ingredient newIngredient = new Ingredient();
            newIngredient.setName(ingredient.getName());
            double quantity = ingredient.getQuantity() * newServings / servings;
            quantity = Math.round(quantity * 100.0) / 100.0;
            newIngredient.setQuantity(quantity);
            newIngredient.setUnit(ingredient.getUnit());
            newIngredient.setCategory(ingredient.getCategory());
            copy.getIngredients().add(newIngredient);
        }

        for (String step : steps) {
            copy.getSteps().add(step);
        }

        return copy;
    }
}
