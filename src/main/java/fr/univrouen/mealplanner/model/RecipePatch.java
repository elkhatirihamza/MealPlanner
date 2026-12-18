package fr.univrouen.mealplanner.model;

public class RecipePatch {
    private Integer rating;
    private Boolean favorite;

    public RecipePatch() {
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public Boolean getFavorite() {
        return favorite;
    }

    public void setFavorite(Boolean favorite) {
        this.favorite = favorite;
    }

    public String validate() {
        if (rating == null && favorite == null) {
            return "At least one field must be present";
        }
        if (rating != null && (rating < 1 || rating > 5)) {
            return "Rating must be between 1 and 5";
        }
        return null;
    }
}
