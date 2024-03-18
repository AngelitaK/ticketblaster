package live.freegpa.auth.authenticationservice.configs.security;

public class SecurityConstants {
    public static final String BASE_OAUTH2_URI = "/oauth2/authorize";  // Base URI of authorization server.
    public static final String REDIRECT_URI_PATTERN = "/oauth2/callback/*";  // URL for this app to process authentication at.
    public static final String OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME = "oauth2_auth_request";  // Arbitrary name for OAuth2 cookie.
    public static final String REDIRECT_URI_PARAM_COOKIE_NAME = "redirect_uri";  // Name needs to match parameter in OAuth2 response.
    public static final String AUTH_COOKIE_NAME = "auth_token";
}
