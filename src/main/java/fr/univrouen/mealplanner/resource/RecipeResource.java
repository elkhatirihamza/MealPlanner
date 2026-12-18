package fr.univrouen.mealplanner.resource;

import fr.univrouen.mealplanner.model.ErrorMessage;
import fr.univrouen.mealplanner.model.MealSlot;
import fr.univrouen.mealplanner.model.MenuRepository;
import fr.univrouen.mealplanner.model.Recipe;
import fr.univrouen.mealplanner.model.RecipePatch;
import fr.univrouen.mealplanner.model.RecipeRepository;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.FormParam;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

import java.net.URI;
import java.util.List;

@Path("recipes")
@RequestScoped
public class RecipeResource {
    @Inject
    private RecipeRepository repository;

    @Inject
    private MenuRepository menuRepository;

    @Context
    private UriInfo uriInfo;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response getRecipes(@QueryParam("q") String keyword,
                               @QueryParam("tag") String tag,
                               @QueryParam("maxTime") Integer maxTime) {
        if (maxTime != null && maxTime <= 0) {
            return errorResponse(400, "maxTime must be greater than zero");
        }

        List<Recipe> recipes = repository.search(keyword, tag, maxTime);
        return Response.ok(recipes).build();
    }

    @GET
    @Path("{id}")
    @Produces({MediaType.APPLICATION_JSON, MediaType.APPLICATION_XML})
    public Response getRecipe(@PathParam("id") int id,
                              @QueryParam("servings") Integer servings) {
        if (servings != null && servings <= 0) {
            return errorResponse(400, "servings must be greater than zero");
        }

        Recipe recipe = repository.findById(id);
        if (recipe == null) {
            return errorResponse(404, "Recipe " + id + " not found");
        }

        if (servings != null) {
            recipe = recipe.copyForServings(servings);
        }

        return Response.ok(recipe).build();
    }

    @PUT
    @Path("{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response replaceRecipe(@PathParam("id") int id, Recipe recipe) {
        if (repository.findById(id) == null) {
            return errorResponse(404, "Recipe " + id + " not found");
        }

        if (recipe == null) {
            return errorResponse(400, "Request body is required");
        }

        String error = recipe.validate();
        if (error != null) {
            return errorResponse(400, error);
        }

        Recipe updated = repository.replace(id, recipe);
        return Response.ok(updated).build();
    }

    @PATCH
    @Path("{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response patchRecipe(@PathParam("id") int id, RecipePatch patch) {
        Recipe recipe = repository.findById(id);
        if (recipe == null) {
            return errorResponse(404, "Recipe " + id + " not found");
        }

        if (patch == null) {
            return errorResponse(400, "Request body is required");
        }

        String error = patch.validate();
        if (error != null) {
            return errorResponse(400, error);
        }

        recipe.applyPatch(patch);
        return Response.ok(recipe).build();
    }

    @DELETE
    @Path("{id}")
    public Response deleteRecipe(@PathParam("id") int id) {
        if (repository.findById(id) == null) {
            return errorResponse(404, "Recipe " + id + " not found");
        }

        MealSlot slot = menuRepository.findSlotByRecipe(id);
        if (slot != null) {
            String message = "Recipe " + id + " is used in this week's menu ("
                    + slot.getDay() + ", " + slot.getMeal() + ")";
            return errorResponse(409, message);
        }

        repository.delete(id);
        return Response.status(204).build();
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response createRecipeJson(Recipe recipe) {
        if (recipe == null) {
            return errorResponse(400, "Request body is required");
        }

        String error = recipe.validate();
        if (error != null) {
            return errorResponse(400, error);
        }

        repository.add(recipe);
        URI uri = uriInfo.getAbsolutePathBuilder()
            .path(String.valueOf(recipe.getId()))
            .build();
        return Response.created(uri).entity(recipe).build();
    }

    @POST
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public Response createRecipeForm(@FormParam("title") String title,
                                     @FormParam("duration") Integer duration,
                                     @FormParam("servings") Integer servings,
                                     @FormParam("tags") String tags) {
        Recipe recipe = new Recipe();
        recipe.setTitle(title);
        if (duration != null) {
            recipe.setDuration(duration);
        }
        if (servings != null) {
            recipe.setServings(servings);
        }

        if (tags != null) {
            String[] values = tags.split(",");
            for (String value : values) {
                String tag = value.trim();
                if (!tag.isEmpty()) {
                    recipe.getTags().add(tag);
                }
            }
        }

        String error = recipe.validate();
        if (error != null) {
            return errorResponse(400, error);
        }

        repository.add(recipe);
        URI uri = uriInfo.getBaseUri().resolve("../recipe.html?id=" + recipe.getId());
        return Response.seeOther(uri).build();
    }

    private Response errorResponse(int status, String message) {
        return Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(new ErrorMessage(status, message))
                .build();
    }
}
