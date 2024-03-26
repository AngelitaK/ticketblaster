package live.freegpa.auth.authenticationservice.repositories;

import live.freegpa.auth.authenticationservice.utils.CookieUtils;

import com.nimbusds.oauth2.sdk.util.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

import static live.freegpa.auth.authenticationservice.configs.security.SecurityConstants.OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME;
import static live.freegpa.auth.authenticationservice.configs.security.SecurityConstants.REDIRECT_URI_PARAM_COOKIE_NAME;

@Component
public class HttpCookieOAuth2AuthorizationRequestRepository implements AuthorizationRequestRepository<OAuth2AuthorizationRequest> {
    private static final int cookieExpireSeconds = 180;  // Time to cookie expiry.
    private static final Logger logger = LoggerFactory.getLogger(HttpCookieOAuth2AuthorizationRequestRepository.class);


    @Override
    /*
     * Returns the OAuth2AuthorizationRequest associated to the provided HttpServletRequest or null if not available.
     * @param request The HttpServletRequest.
     * @return The OAuth2AuthorizationRequest or null if not available.
     */
    public OAuth2AuthorizationRequest loadAuthorizationRequest(HttpServletRequest request) {
        logger.debug("[AuthorizationRequestRepository] Entering loadAuthorizationRequest");

        return CookieUtils.getCookie(request, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME)
            .map(cookie -> {
                try {
                    logger.debug("[AuthorizationRequestRepository] Deserializing");
                    logger.debug("[AuthorizationRequestRepository] Exiting loadAuthorizationRequest");
                    return CookieUtils.deserialize(cookie, OAuth2AuthorizationRequest.class);
                } catch (IOException | ClassNotFoundException e) {
                    logger.warn(e.getMessage());
                }
                return null;
            })
            .orElse(null);
    }

    /*
     * Persists the OAuth2AuthorizationRequest by associating it with the provided HttpServletRequest and/or HttpServletResponse.
     * @param authorizationRequest The OAuth2AuthorizationRequest.
     * @param request The HttpServletRequest.
     * @param response The HttpServlet Response.
     */
    @Override
    public void saveAuthorizationRequest(OAuth2AuthorizationRequest authorizationRequest, HttpServletRequest request, HttpServletResponse response) {
        logger.debug("[AuthorizationRequestRepository] Entering saveAuthorizationRequest");
        logger.debug(OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME);
        logger.debug(REDIRECT_URI_PARAM_COOKIE_NAME);

        if (authorizationRequest == null) {
            logger.warn("[AuthorizationRequestRepository] Authorization Request is null!");
            CookieUtils.deleteCookie(request, response, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME);
            CookieUtils.deleteCookie(request, response, REDIRECT_URI_PARAM_COOKIE_NAME);
            return;
        }

        try {
            CookieUtils.addCookie(response, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME, CookieUtils.serialize(authorizationRequest), cookieExpireSeconds);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
        logger.info("[AuthorizationRequestRepository] Authentication cookie created and set!");
        String redirectUriAfterLogin = request.getParameter(REDIRECT_URI_PARAM_COOKIE_NAME);
        if (StringUtils.isNotBlank(redirectUriAfterLogin)) {
            logger.debug("[AuthorizationRequestRepository] redirect_uri is not blank.");
            CookieUtils.addCookie(response, REDIRECT_URI_PARAM_COOKIE_NAME, redirectUriAfterLogin, cookieExpireSeconds);
        }

        logger.debug("[AuthorizationRequestRepository] Exiting saveAuthorizationRequest");
    }

    @Override
    /*
     * Returns the OAuth2AuthorizationRequest associated to the provided HttpServletRequest and HttpServletResponse or null if the former is not available.
     * @param request The HttpServletRequest.
     * @param response The HttpServletResponse.
     * @return The OAuth2AuthorizationRequest or null if not available.
     */
    public OAuth2AuthorizationRequest removeAuthorizationRequest(HttpServletRequest request, HttpServletResponse response) {
        return this.loadAuthorizationRequest(request);
    }

    /*
     * Removes the OAuth2AuthorizationRequest associated to the provided HttpServletRequest and HttpServletResponse.
     * @param request The HttpServletRequest.
     * @param response The HttpServletResponse.
     */
    public void removeAuthorizationRequestCookies(HttpServletRequest request, HttpServletResponse response) {
        logger.debug("[AuthorizationRequestRepository] Entering removeAuthorizationRequestCookies");
        CookieUtils.deleteCookie(request, response, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME);
        CookieUtils.deleteCookie(request, response, REDIRECT_URI_PARAM_COOKIE_NAME);
        logger.debug("[AuthorizationRequestRepository] Exiting removeAuthorizationRequestCookies");
    }
}
