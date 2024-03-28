package live.freegpa.auth.authenticationservice.filters;

import jakarta.servlet.http.Cookie;
import live.freegpa.auth.authenticationservice.configs.security.SecurityConstants;
import live.freegpa.auth.authenticationservice.services.CustomUserDetailsService;
import live.freegpa.auth.authenticationservice.utils.CookieUtils;
import live.freegpa.auth.authenticationservice.utils.JwtUtils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.DefaultRedirectStrategy;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;

import static live.freegpa.auth.authenticationservice.configs.security.SecurityConstants.*;

public class TokenAuthenticationFilter extends OncePerRequestFilter {
    @Autowired
    private JwtUtils tokenProvider;

    @Autowired
    private CustomUserDetailsService customUserDetailsService;

    private static final Logger logger = LoggerFactory.getLogger(TokenAuthenticationFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        logger.debug("[TokenAuthFilter] Starting");
        try {
            String jwt = getJwtFromRequest(request);
            Cookie[] cookies = request.getCookies();

            logger.debug("[TokenAuthFilter] Checking JWT");
            logger.debug("[TokenAuthFilter] JWT: " + jwt);
            logger.debug("[TokenAuthFilter] Has Text: " + StringUtils.hasText(jwt));
            logger.debug("[TokenAuthFilter] Valid token: " + tokenProvider.validateToken(jwt));
            if (StringUtils.hasText(jwt) && tokenProvider.validateToken(jwt)) {
                logger.debug("[TokenAuthFilter] Checking User ID");
                int userId = tokenProvider.getUserIdFromToken(jwt);

                logger.debug("[TokenAuthFilter] Extracting user details");
                UserDetails userDetails = customUserDetailsService.loadUserById(userId);
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                logger.debug("[TokenAuthFilter] Setting security context");
                SecurityContextHolder.getContext().setAuthentication(authentication);
                logger.debug("[TokenAuthFilter] Setting security context done");
            }
        } catch (Exception ex) {
            logger.error("Could not set user authentication in security context", ex);
        }

        logger.debug("[TokenAuthFilter] Ended");
        filterChain.doFilter(request, response);
    }

    private String getJwtFromRequest(HttpServletRequest request) {
        Optional<Cookie> cookie = CookieUtils.getCookie(request, SecurityConstants.AUTH_COOKIE_NAME);
        return cookie.map(Cookie::getValue).orElse(null);
    }
}
