package live.freegpa.auth.authenticationservice.utils;

import live.freegpa.auth.authenticationservice.exceptions.OAuth2AuthenticationProcessingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;

public class OAuth2UserInfoFactory {
    private static final Logger logger = LoggerFactory.getLogger(OAuth2UserInfoFactory.class);

    private OAuth2UserInfoFactory() {}

    public static OAuth2UserInfo getOAuth2UserInfo(String registrationId, Map<String, Object> attributes) {
        attributes.forEach((key, value) -> {
            logger.debug(key + ": " + value);
        });
        if (registrationId.equalsIgnoreCase("google")) {
            return new GoogleOAuth2UserInfo(attributes);
        } else {
            throw new OAuth2AuthenticationProcessingException(
                    "Sorry! Login with " + registrationId + " is not supported yet.");
        }
    }
}
