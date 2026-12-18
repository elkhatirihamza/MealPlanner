package fr.univrouen.mealplanner.resource;

import fr.univrouen.mealplanner.model.ErrorMessage;
import fr.univrouen.mealplanner.model.MealSlot;
import fr.univrouen.mealplanner.model.MenuRepository;
import fr.univrouen.mealplanner.model.WeeklyMenu;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("menu")
@RequestScoped
public class MenuResource {
    @Inject
    private MenuRepository menuRepository;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response getMenu() {
        WeeklyMenu menu = menuRepository.getMenu();
        return Response.ok(menu).build();
    }

    @PUT
    @Path("{day: monday|tuesday|wednesday|thursday|friday|saturday|sunday}/{meal: lunch|dinner}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response setSlot(@PathParam("day") String day,
                            @PathParam("meal") String meal,
                            MealSlot slot) {
        String error = menuRepository.validateSlot(slot);
        if (error != null) {
            return errorResponse(400, error);
        }

        boolean created = menuRepository.assignSlot(day, meal, slot);
        int status;
        if (created) {
            status = 201;
        } else {
            status = 200;
        }
        return Response.status(status).entity(slot).build();
    }

    @DELETE
    @Path("{day: monday|tuesday|wednesday|thursday|friday|saturday|sunday}/{meal: lunch|dinner}")
    public Response deleteSlot(@PathParam("day") String day,
                               @PathParam("meal") String meal) {
        if (!menuRepository.deleteSlot(day, meal)) {
            return errorResponse(404, "Menu slot " + day + "/" + meal + " not found");
        }

        return Response.status(204).build();
    }

    @DELETE
    public Response clearMenu() {
        menuRepository.clearAll();
        return Response.status(204).build();
    }

    private Response errorResponse(int status, String message) {
        return Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(new ErrorMessage(status, message))
                .build();
    }
}
