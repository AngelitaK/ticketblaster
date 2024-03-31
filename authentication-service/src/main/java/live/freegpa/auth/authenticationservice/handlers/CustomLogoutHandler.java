package live.freegpa.auth.authenticationservice.handlers;

import jakarta.servlet.http.Cookie;
import live.freegpa.auth.authenticationservice.configs.security.SecurityConstants;
import live.freegpa.auth.authenticationservice.utils.CookieUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.logout.LogoutHandler;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class CustomLogoutHandler implements LogoutHandler {
    private static final Logger logger = LoggerFactory.getLogger(CustomLogoutHandler.class);

    private String extractToken(HttpServletRequest request) {
        // TODO: Remove oauth2_auth_request cookie as well.
        Optional<Cookie> cookie =  CookieUtils.getCookie(request, SecurityConstants.AUTH_COOKIE_NAME);
        // null check
        return cookie.map(Cookie::getValue).orElse(null);
    }

    @Override
    public void logout(HttpServletRequest request, HttpServletResponse response, Authentication authentication) {
        String token = extractToken(request);
        if (token != null && !token.isEmpty()) {
            // tokenBlacklistService.blacklistToken(token);
        }

        // Delete the OAuth2 authorization request cookie
        CookieUtils.deleteCookie(request, response, SecurityConstants.AUTH_COOKIE_NAME);
        SecurityContextHolder.clearContext();
        logger.debug("Logged out");
    }
}
