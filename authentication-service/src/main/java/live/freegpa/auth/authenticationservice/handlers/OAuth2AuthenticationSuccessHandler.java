package live.freegpa.auth.authenticationservice.handlers;

import live.freegpa.auth.authenticationservice.exceptions.BadRequestException;
import live.freegpa.auth.authenticationservice.utils.JwtUtils;
import live.freegpa.auth.authenticationservice.utils.CookieUtils;
import live.freegpa.auth.authenticationservice.repositories.HttpCookieOAuth2AuthorizationRequestRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.DefaultRedirectStrategy;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.security.web.util.UrlUtils;
import org.springframework.stereotype.Component;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.util.Assert;

import java.io.IOException;
import java.net.URI;
import java.util.List;
import java.util.Optional;

import static live.freegpa.auth.authenticationservice.configs.security.SecurityConstants.*;

@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {
   private static final Logger logger = LoggerFactory.getLogger(OAuth2AuthenticationSuccessHandler.class);

    private final JwtUtils tokenProvider;
    private final HttpCookieOAuth2AuthorizationRequestRepository httpCookieOAuth2AuthorizationRequestRepository;

    @Value("${app.oauth2.authorized-redirect-uris}")
    private List<String> authorizedRedirectUri;

    @Autowired
    public OAuth2AuthenticationSuccessHandler(JwtUtils tokenProvider,
                                              HttpCookieOAuth2AuthorizationRequestRepository httpCookieOAuth2AuthorizationRequestRepository) {
        this.tokenProvider = tokenProvider;
        this.httpCookieOAuth2AuthorizationRequestRepository = httpCookieOAuth2AuthorizationRequestRepository;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {

        try {
            logger.debug("[SuccessHandler] Entering onAuthenticationSuccess");
            String targetUrl = determineTargetUrl(request, response, authentication);
            logger.debug("[SuccessHandler] TargetUrl: " + targetUrl);

            if (response.isCommitted()) {
                logger.debug("Response has already been committed. Unable to redirect to " + targetUrl);
                return;
            }

            clearAuthenticationAttributes(request, response);

            logger.debug("[SuccessHandler] Context Path: " + request.getContextPath());

            String redirectUrl = calculateRedirectUrl(request.getContextPath(), targetUrl);
            redirectUrl = response.encodeRedirectURL(redirectUrl);

            logger.debug("[SuccessHandler] Redirect URI: " + redirectUrl);

            getRedirectStrategy().sendRedirect(request, response, targetUrl);
            SecurityContextHolder.getContext().setAuthentication(authentication);
            logger.debug("[SuccessHandler] Exiting onAuthenticationSuccess");
        } catch (Exception ex) {
            logger.error("Error handling OAuth2 authentication success", ex);
            throw new BadRequestException("Failed to process authentication success");
        }
    }

    protected String calculateRedirectUrl(String contextPath, String url) {
        if (!UrlUtils.isAbsoluteUrl(url)) {
            return this.isContextRelative() ? url : contextPath + url;
        } else if (!this.isContextRelative()) {
            return url;
        } else {
            Assert.isTrue(url.contains(contextPath), "The fully qualified URL does not include context path.");
            url = url.substring(url.lastIndexOf("://") + 3);
            url = url.substring(url.indexOf(contextPath) + contextPath.length());
            if (url.length() > 1 && url.charAt(0) == '/') {
                url = url.substring(1);
            }

            return url;
        }
    }

    protected boolean isContextRelative() {
        return true;
    }

    @Override
    protected String determineTargetUrl(HttpServletRequest request, HttpServletResponse response, Authentication authentication) {
        logger.debug("[SuccessHandler] Entering determineTargetUrl");

        Optional<String> redirectUri = CookieUtils.getCookie(request, REDIRECT_URI_PARAM_COOKIE_NAME).map(Cookie::getValue);
        logger.debug("RedirectURI: " + redirectUri);  // TODO: Add redirect_uri from frontend to prevent Optional.empty()
        logger.debug("DefaultTargetURL: " + getDefaultTargetUrl());

        if(redirectUri.isPresent() && !isAuthorizedRedirectUri(redirectUri.get())) {  // TODO: Add token blacklisting for logout.
            throw new BadRequestException("Sorry! We've got an Unauthorized Redirect URI and can't proceed with the authentication");
        }

        String targetUrl = redirectUri.orElse(getDefaultTargetUrl());
//        String targetUrl = "/index";

        String token;
        try {
            token = tokenProvider.createToken(authentication);

            logger.debug("[SuccessHandler] Exiting determineTargetUrl");
            CookieUtils.addCookie(response, AUTH_COOKIE_NAME, token, 24 * 60 * 60);
        } catch (Exception ex) {
            logger.error(ex.toString());
        }

        return targetUrl;
    }

    protected void clearAuthenticationAttributes(HttpServletRequest request, HttpServletResponse response) {
        logger.debug("[SuccessHandler] Entering clearAuthenticationAttributes");

        super.clearAuthenticationAttributes(request);
        httpCookieOAuth2AuthorizationRequestRepository.removeAuthorizationRequestCookies(request, response);

        logger.debug("[SuccessHandler] Exiting clearAuthenticationAttributes");
    }

    private boolean isAuthorizedRedirectUri(String uri) {
        logger.debug("Redirect URI: " + authorizedRedirectUri);
        logger.debug("[SuccessHandler] Entering isAuthorizedRedirectUri");

        URI clientRedirectUri = URI.create(uri);

        logger.debug("[SuccessHandler] Exiting isAuthorizedRedirectUri");

        return authorizedRedirectUri.stream().anyMatch(authorizedRedirectUri -> {
            // Only validate host and port. Let the clients use different paths if they want to
            URI authorizedURI = URI.create(authorizedRedirectUri);
            return authorizedURI.getHost().equalsIgnoreCase(clientRedirectUri.getHost()) && authorizedURI.getPort() == clientRedirectUri.getPort();
        });
    }
}
