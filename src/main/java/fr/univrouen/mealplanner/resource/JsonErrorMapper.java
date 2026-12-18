package fr.univrouen.mealplanner.resource;

import fr.univrouen.mealplanner.model.ErrorMessage;
import jakarta.json.bind.JsonbException;
import jakarta.ws.rs.ProcessingException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

@Provider
// Renvoie une erreur 400 si le JSON reçu est invalide
public class JsonErrorMapper implements ExceptionMapper<ProcessingException> {
    @Override
    public Response toResponse(ProcessingException exception) {
        if (exception.getCause() instanceof JsonbException) {
            return Response.status(400)
                    .type(MediaType.APPLICATION_JSON)
                    .entity(new ErrorMessage(400, "Invalid JSON in request body"))
                    .build();
        }

        return Response.status(500).build();
    }
}
