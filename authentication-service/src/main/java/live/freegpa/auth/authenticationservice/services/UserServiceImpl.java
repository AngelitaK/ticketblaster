package live.freegpa.auth.authenticationservice.services;

import live.freegpa.auth.authenticationservice.models.User;
import live.freegpa.auth.authenticationservice.repositories.UserRepository;
import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private static final Logger logger = LoggerFactory.getLogger(UserServiceImpl.class);

    @Autowired
    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Override
    public User registerNewUser(String provider, OAuth2UserInfo userOAuth2Dto) {
        logger.debug("[UserService] Registering new user");
        User mockUser = new User();
        mockUser.setProviderId(provider);
        mockUser.setName(userOAuth2Dto.getName());
        mockUser.setEmail(userOAuth2Dto.getEmail()); // Use the email passed to the method
        mockUser.setRoles(null);
        mockUser.setImageUrl(userOAuth2Dto.getImageUrl());
        logger.debug("[UserService] Set user attributes");

        userRepository.save(mockUser);
        logger.debug("[UserService] Registered new user");
        return mockUser;
    }
}
