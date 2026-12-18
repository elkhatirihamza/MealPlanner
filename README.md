-- Hamza El Khatiri --

Le projet est séparé en deux parties : un service web RESTful développé avec Jakarta REST, accessible sous /api, et un client web en HTML, CSS et JavaScript. 
Les classes ressources (RecipeResource, TagResource et MenuResource) reçoivent les requêtes HTTP grâce aux annotations @Path, @GET, @POST, @PUT, @PATCH et @DELETE. Les paramètres sont lus avec @PathParam, @QueryParam et @FormParam.
Les recettes sont gérées par RecipeRepository et le menu par MenuRepository, deux beans CDI injectés avec @Inject. Ils sont en @ApplicationScoped, donc tous les utilisateurs partagent les mêmes données. Il n'y a ni base de données ni session HTTP : les recettes sont lues dans recipes.json avec JSON-B, puis gardées en mémoire. Le menu est vide au départ.
Les données sont échangées en JSON, et le détail d'une recette est aussi disponible en XML grâce aux annotations JAXB. Les données reçues sont vérifiées par le serveur, et les erreurs 4xx sont renvoyées en JSON avec un code et un message. Une recette utilisée dans le menu ne peut pas être supprimée : le serveur renvoie une erreur 409.
Les quatre pages (index.html, recipe.html, form.html et menu.html) appellent l'API avec fetch et affichent les données reçues. La mise en forme utilise Bootstrap.
