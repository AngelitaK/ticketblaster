package live.freegpa.auth.authenticationservice.services;

import live.freegpa.auth.authenticationservice.dtos.UserOAuth2Dto;
import live.freegpa.auth.authenticationservice.models.User;
import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfo;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;

import java.util.Optional;

public interface UserService {
    Optional<User> findById(int userId);

    Optional<User> findByEmail(String email);

    User registerNewUser(String provider, OAuth2UserInfo userOAuth2Dto);
}
