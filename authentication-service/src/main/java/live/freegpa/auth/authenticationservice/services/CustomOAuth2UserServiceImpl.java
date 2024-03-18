package live.freegpa.auth.authenticationservice.services;

import live.freegpa.auth.authenticationservice.dtos.UserDto;
import live.freegpa.auth.authenticationservice.dtos.UserPrincipal;
import live.freegpa.auth.authenticationservice.exceptions.OAuth2AuthenticationProcessingException;
import live.freegpa.auth.authenticationservice.models.User;
import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfo;
import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfoFactory;

import org.apache.catalina.UserDatabase;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomOAuth2UserServiceImpl extends DefaultOAuth2UserService implements CustomOAuth2UserService {
    private final UserServiceImpl userService;
    private static final Logger logger = LoggerFactory.getLogger(CustomOAuth2UserService.class);

    @Autowired
    public CustomOAuth2UserServiceImpl(UserServiceImpl userService) {
        this.userService = userService;
    }

    /*
     * Returns an OAuth2User after obtaining the user attributes of the end-user from the UserInfo endpoint.
     * @param oAuth2UserRequest The user request.
     * @return An OAuth2User
     */
    @Override
    public OAuth2User loadUser(OAuth2UserRequest oAuth2UserRequest) throws OAuth2AuthenticationException {
        logger.debug("[OAuth2UserService] Entering loadUser");
        OAuth2User oAuth2User = super.loadUser(oAuth2UserRequest);  // Call the default loadUser method from DefaultOAuth2UserService.
        logger.debug("Custom OAuth 2.0 User Service");
        logger.debug(oAuth2UserRequest.getClientRegistration().getRegistrationId());
        logger.debug(oAuth2User.getAttributes().toString());

        try {
            logger.debug("[OAuth2UserService] Exiting loadUser");
            return processOAuth2User(oAuth2UserRequest, oAuth2User);
        } catch (AuthenticationException ex) {
            logger.debug("[OAuth2UserService] Exiting loadUser");
            throw ex;
        } catch (Exception ex) {
            // Throwing an instance of AuthenticationException will trigger the
            // OAuth2AuthenticationFailureHandler
            logger.debug("[OAuth2UserService] Exiting loadUser");
            throw new InternalAuthenticationServiceException(ex.getMessage(), ex.getCause());
        }
    }

    public OAuth2User processOAuth2User(OAuth2UserRequest oAuth2UserRequest, OAuth2User oAuth2User) {
        logger.debug("[OAuth2UserService] Entering processOAuth2User");

        OAuth2UserInfo oAuth2UserInfo = OAuth2UserInfoFactory.getOAuth2UserInfo(
                oAuth2UserRequest.getClientRegistration().getRegistrationId(), oAuth2User.getAttributes());

        Optional<User> userOptional = userService.findByEmail(oAuth2UserInfo.getEmail());
        User user;

        if (userOptional.isPresent()) {
            user = userOptional.get();
            if (!user.getProviderId().equals(oAuth2UserRequest.getClientRegistration().getRegistrationId())) {
                throw new OAuth2AuthenticationProcessingException("Looks like you're signed up with " +
                        user.getProviderId() + " account. Please use your " + user.getProviderId() +
                        " account to login.");
            }

            // Check if user needs updating
        } else {
            if (oAuth2UserInfo.getEmail().isEmpty()) {
                logger.debug("[OAuth2UserService] Exiting processOidcUser");
                throw new OAuth2AuthenticationException("Email not found from OIDC provider");
            }

            user = userService.registerNewUser(oAuth2UserRequest.getClientRegistration().getRegistrationId(),
                    oAuth2UserInfo);
        }

        logger.debug("[OAuth2UserService] Exiting processOidcUser");
        return UserDto.create(user.getId(), oAuth2UserInfo);
    }
}
