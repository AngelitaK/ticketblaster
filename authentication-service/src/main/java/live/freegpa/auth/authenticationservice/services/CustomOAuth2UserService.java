package live.freegpa.auth.authenticationservice.services;

import java.util.Optional;
import java.util.Set;

import live.freegpa.auth.authenticationservice.dtos.UserOAuth2Dto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Primary;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfoFactory;
//import com.ITSA.AdminProxy.exception.OAuth2AuthenticationProcessingException;
import live.freegpa.auth.authenticationservice.models.User;
import live.freegpa.auth.authenticationservice.dtos.UserPrincipal;
import live.freegpa.auth.authenticationservice.repositories.UserRepository;

import lombok.RequiredArgsConstructor;

public interface CustomOAuth2UserService extends OAuth2UserService<OAuth2UserRequest, OAuth2User> {
    OAuth2User loadUser(OAuth2UserRequest oAuth2UserRequest) throws OAuth2AuthenticationException;

}
