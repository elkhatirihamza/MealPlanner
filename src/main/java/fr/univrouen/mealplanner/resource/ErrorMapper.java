package fr.univrouen.mealplanner.resource;

import fr.univrouen.mealplanner.model.ErrorMessage;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

@Provider
// Renvoie les erreurs de Jakarta REST au format JSON
public class ErrorMapper implements ExceptionMapper<WebApplicationException> {
    @Override
    public Response toResponse(WebApplicationException exception) {
        int status = exception.getResponse().getStatus();
        String message;

        if (status == 404) {
            message = "Resource not found";
        } else {
            message = exception.getMessage();
            if (message == null) {
                message = "Bad request";
            }
        }

        return Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(new ErrorMessage(status, message))
                .build();
    }
}
