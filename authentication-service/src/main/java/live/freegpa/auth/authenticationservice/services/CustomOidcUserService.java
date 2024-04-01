package live.freegpa.auth.authenticationservice.services;

import live.freegpa.auth.authenticationservice.dtos.UserDto;
import live.freegpa.auth.authenticationservice.exceptions.OAuth2AuthenticationProcessingException;
import live.freegpa.auth.authenticationservice.dtos.UserPrincipal;
import live.freegpa.auth.authenticationservice.models.User;
import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfo;
import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfoFactory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomOidcUserService extends OidcUserService {
    private final UserServiceImpl userService;

    private static final Logger logger = LoggerFactory.getLogger(CustomOidcUserService.class);

    @Autowired
    public CustomOidcUserService(UserServiceImpl userService) {
        this.userService = userService;
    }
    /*
     * Returns an OAuth2User after obtaining the user attributes of the end-user from the UserInfo endpoint.
     * @param oAuth2UserRequest The user request.
     * @return An OAuth2User
     */
    @Override
    public OidcUser loadUser(OidcUserRequest oidcUserRequest) throws OAuth2AuthenticationException {
        logger.debug("[OidcUserService] Entering loadUser");
        OidcUser oidcUser = super.loadUser(oidcUserRequest);  // Call the default loadUser method from DefaultOAuth2UserService.
        logger.debug("[OidcUserService] Custom OAuth 2.0 User Service");
        logger.debug(oidcUserRequest.getClientRegistration().getRegistrationId());
        logger.debug(oidcUser.getAttributes().toString());

        try {
            OidcUser user = processOidcUser(oidcUserRequest, oidcUser);
            logger.debug("[OidcUserService] Exiting loadUser");
            return user;
        } catch (AuthenticationException ex) {
            logger.debug("[OidcUserService] Exiting loadUser");
            throw ex;
        } catch (Exception ex) {
            // Throwing an instance of AuthenticationException will trigger the
            // OAuth2AuthenticationFailureHandler
            logger.debug("[OidcUserService] Exiting loadUser");
            throw new InternalAuthenticationServiceException(ex.getMessage(), ex.getCause());
        }
    }

    public OidcUser processOidcUser(OidcUserRequest oidcUserRequest, OidcUser oidcUser) {
        logger.debug("[OidcUserService] Entering processOidcUser");

        OAuth2UserInfo oAuth2UserInfo = OAuth2UserInfoFactory.getOAuth2UserInfo(
                oidcUserRequest.getClientRegistration().getRegistrationId(), oidcUser.getAttributes());

        logger.debug(oAuth2UserInfo.getEmail());
        logger.debug(oAuth2UserInfo.getName());
        logger.debug(oAuth2UserInfo.getImageUrl());
        logger.debug(oAuth2UserInfo.getId());

        Optional<User> userOptional = userService.findByEmail(oAuth2UserInfo.getEmail());
        User user;

        if (userOptional.isPresent()) {
            user = userOptional.get();
            if (!user.getProviderId().equals(oidcUserRequest.getClientRegistration().getRegistrationId())) {
                throw new OAuth2AuthenticationProcessingException("Looks like you're signed up with " +
                        user.getProviderId() + " account. Please use your " + user.getProviderId() +
                        " account to login.");
            }

            // Check if user needs updating
        } else {
            if (oidcUser.getEmail().isEmpty()) {
                logger.debug("[OidcUserService] Exiting processOidcUser");
                throw new OAuth2AuthenticationException("Email not found from OIDC provider");
            }

            user = userService.registerNewUser(oidcUserRequest.getClientRegistration().getRegistrationId(),
                    oAuth2UserInfo);
        }

        logger.debug("[OidcUserService] Exiting processOidcUser");
        return UserDto.create(user.getId(), oAuth2UserInfo);
    }
}
