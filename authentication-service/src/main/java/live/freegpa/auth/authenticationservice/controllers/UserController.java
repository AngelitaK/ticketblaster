package live.freegpa.auth.authenticationservice.controllers;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import live.freegpa.auth.authenticationservice.exceptions.ResourceNotFoundException;
import live.freegpa.auth.authenticationservice.models.User;
import live.freegpa.auth.authenticationservice.services.UserService;
import live.freegpa.auth.authenticationservice.utils.CookieUtils;
import live.freegpa.auth.authenticationservice.utils.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.MalformedURLException;
import java.util.Optional;

import static live.freegpa.auth.authenticationservice.configs.security.SecurityConstants.AUTH_COOKIE_NAME;

@RestController
public class UserController {
    private final JwtUtils jwtUtils;
    private final UserService userService;
    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    @Autowired
    public UserController(UserService userService, JwtUtils jwtUtils) {
        this.userService = userService;
        this.jwtUtils = jwtUtils;
    }

    @GetMapping("/api/v1/user/me")
    public User getCurrentUser(HttpServletRequest request) {
        Optional<Cookie> cookie = CookieUtils.getCookie(request, AUTH_COOKIE_NAME);

        logger.debug("getCurrentUser");

        if (cookie.isPresent()) {
            String token = cookie.get().getValue();

            try {
                if (!jwtUtils.validateToken(token))
                    return null;
            } catch (MalformedURLException ex) {
                return null;
            }

            int userId = jwtUtils.getUserIdFromToken(token);
            logger.debug(String.valueOf(userId));

            Optional<User> userOptional = userService.findById(userId);
            if (userOptional.isPresent()) {
                // If user exists.
                return userOptional.get();
            } else {
                // If user does not exist.
                throw new ResourceNotFoundException("User", "id", userId);
            }
        }

        return null;
    }
}
