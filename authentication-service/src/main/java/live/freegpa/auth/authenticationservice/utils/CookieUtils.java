package live.freegpa.auth.authenticationservice.utils;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.util.Base64;
import java.util.Optional;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;

public class CookieUtils {

    public static Optional<Cookie> getCookie(HttpServletRequest request, String name) {
        // Cookies may be limited to 4kb.
        Cookie[] cookies = request.getCookies();  // Returns all cookies from the request object.

        if (cookies != null) {
            for (Cookie cookie : cookies) {  // Fancy for loop?
                if (cookie.getName().equals(name)) {  // Locate cookie name.
                    return Optional.of(cookie);  // Return a container holding cookie. Use isPresent method to check for existence of object in container.
                }
            }
        }

        return Optional.empty();  // Return an empty container. Use isPresent method to check for existence of object in container.
    }

    public static void addCookie(HttpServletResponse response, String name, String value, int maxAge) {
        Cookie cookie = new Cookie(name, value);
        cookie.setPath("/");  // A path for the cookie to which the client should return the cookie.
        cookie.setHttpOnly(true);  // Mark the cookie as HTTP only. This makes the cookie inaccessible to the JavaScript Document.cookie API.
        cookie.setSecure(true);  // Cookie should only be sent using a secure protocol, such as HTTPS or SSL.
        cookie.setMaxAge(maxAge);  // Set the maximum age in seconds for this cookie.
        response.addCookie(cookie);  // Add the cookie to the response.
    }

    public static void deleteCookie(HttpServletRequest request, HttpServletResponse response, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie: cookies) {
                if (cookie.getName().equals(name)) {
                    cookie.setValue("");  // Assigns a new value (empty string in this case) to the cookie.
                    cookie.setPath("/");  // A path for the cookie to which the client should return the cookie.
                    cookie.setMaxAge(0);  // Set the maximum age in seconds for this cookie.
                    response.addCookie(cookie);  // Add the cookie to the response.
                }
            }
        }
    }

    public static String serialize(OAuth2AuthorizationRequest object) throws IOException {
        // Serialize the given object to a byte array, then encode the byte array into a string using Base64 encoding scheme.
        ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
        ObjectOutputStream objectOutputStream = new ObjectOutputStream(
                byteArrayOutputStream
        );
        objectOutputStream.writeObject(object);
        objectOutputStream.close();
        return Base64
                .getUrlEncoder()
                .encodeToString(byteArrayOutputStream.toByteArray());
    }

    public static <T> T deserialize(Cookie cookie, Class<T> cls) throws IOException, ClassNotFoundException {
        byte[] bytes = Base64.getUrlDecoder().decode(cookie.getValue());
        ByteArrayInputStream byteArrayInputStream = new ByteArrayInputStream(bytes);
        ObjectInputStream objectInputStream = new ObjectInputStream(
            byteArrayInputStream
        );
        Object deserializedObject = objectInputStream.readObject();
        objectInputStream.close();
        return cls.cast(deserializedObject);
    }
}
