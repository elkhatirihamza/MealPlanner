package fr.univrouen.mealplanner.resource;

import fr.univrouen.mealplanner.model.ErrorMessage;
import fr.univrouen.mealplanner.model.Recipe;
import fr.univrouen.mealplanner.model.RecipeRepository;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("tags")
@RequestScoped
public class TagResource {
    @Inject
    private RecipeRepository repository;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response getTags() {
        return Response.ok(repository.countTags()).build();
    }

    @GET
    @Path("{tag}/recipes")
    @Produces(MediaType.APPLICATION_JSON)
    public Response getRecipesByTag(@PathParam("tag") String tag) {
        List<Recipe> recipes = repository.search(null, tag, null);
        if (recipes.isEmpty()) {
            return Response.status(404)
                    .type(MediaType.APPLICATION_JSON)
                    .entity(new ErrorMessage(404, "Tag " + tag + " not found"))
                    .build();
        }

        return Response.ok(recipes).build();
    }
}
