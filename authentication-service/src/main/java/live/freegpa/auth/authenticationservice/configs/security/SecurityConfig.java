package live.freegpa.auth.authenticationservice.configs.security;

import live.freegpa.auth.authenticationservice.configs.RsaKeyProperties;
import live.freegpa.auth.authenticationservice.handlers.*;
import live.freegpa.auth.authenticationservice.repositories.HttpCookieOAuth2AuthorizationRequestRepository;
import live.freegpa.auth.authenticationservice.handlers.OAuth2AuthenticationSuccessHandler;
import live.freegpa.auth.authenticationservice.filters.TokenAuthenticationFilter;

import live.freegpa.auth.authenticationservice.services.CustomOAuth2UserServiceImpl;
import live.freegpa.auth.authenticationservice.services.CustomOidcUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(
    securedEnabled = true,
    jsr250Enabled = true
)
@EnableConfigurationProperties(value = { RsaKeyProperties.class })
public class SecurityConfig {
    private final CustomOAuth2UserServiceImpl customOAuth2UserService;
    private final CustomOidcUserService customOidcUserService;
    private final OAuth2AuthenticationSuccessHandler oAuth2AuthenticationSuccessHandler;
    private final OAuth2AuthenticationFailureHandler oAuth2AuthenticationFailureHandler;
    private final CustomLogoutHandler customLogoutHandler;
    private final CustomLogoutSuccessHandler customLogoutSuccessHandler;
    @Autowired
    public SecurityConfig(CustomOAuth2UserServiceImpl customOAuth2UserService,
                          CustomOidcUserService customOidcUserService,
                          OAuth2AuthenticationSuccessHandler oAuth2AuthenticationSuccessHandler,
                          OAuth2AuthenticationFailureHandler oAuth2AuthenticationFailureHandler,
                          CustomLogoutHandler customLogoutHandler,
                          CustomLogoutSuccessHandler customLogoutSuccessHandler) {
        this.customOAuth2UserService = customOAuth2UserService;
        this.customOidcUserService = customOidcUserService;
        this.oAuth2AuthenticationSuccessHandler = oAuth2AuthenticationSuccessHandler;
        this.oAuth2AuthenticationFailureHandler = oAuth2AuthenticationFailureHandler;
        this.customLogoutHandler = customLogoutHandler;
        this.customLogoutSuccessHandler = customLogoutSuccessHandler;
    }

    @Bean
    protected TokenAuthenticationFilter tokenAuthenticationFilter() {
        return new TokenAuthenticationFilter();
    }

    @Bean
    protected HttpCookieOAuth2AuthorizationRequestRepository cookieAuthorizationRequestRepository() {
        return new HttpCookieOAuth2AuthorizationRequestRepository();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors
                    .configurationSource(CorsConfig.corsConfigurationSource())
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
//            .exceptionHandling((exception) -> exception
//                .authenticationEntryPoint(
//                    new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)
//                )
//            )
            .authorizeHttpRequests(authorizeHttpRequests -> authorizeHttpRequests
                .requestMatchers("/login/**").permitAll()  // Public endpoint for account log in. (Update to allow only users with "ANONYMOUS" role).
                .requestMatchers("/oauth2/**").permitAll()
                .requestMatchers("/auth/**").permitAll()
                .requestMatchers("/api/v1/user/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/verify").permitAll()
                .anyRequest().authenticated()  // All other requests need to be authenticated.
            ).oauth2Login(oauth2Login -> oauth2Login
                .authorizationEndpoint(endpoint -> endpoint  // Configure options for the authorization server's authorization endpoint.
                    .baseUri(SecurityConstants.BASE_OAUTH2_URI)  // Sets the base URI used for authorization request.
                    .authorizationRequestRepository(cookieAuthorizationRequestRepository())  // Sets the repository for storing OAuth2AuthorizationRequests.
                )
                .redirectionEndpoint(redirect -> redirect  // Configure options for the client's redirection endpoint.
                    .baseUri(SecurityConstants.REDIRECT_URI_PATTERN)  // Sets the URI where the authorization response will be processed.
                )
                .userInfoEndpoint(user -> user  // Configure options for the authorization server's token endpoint.
                    .userService(customOAuth2UserService)  // Sets the OAuth 2.0 service used for obtaining the user attributes of the end user.
                    .oidcUserService(customOidcUserService)
                )
                .successHandler(oAuth2AuthenticationSuccessHandler)  // Specifies the AuthenticationSuccessHandler to be used.
                .failureHandler(oAuth2AuthenticationFailureHandler)  // Specifies the AuthenticationFailureHandler to be used.
            ).addFilterBefore(
                tokenAuthenticationFilter(),
                UsernamePasswordAuthenticationFilter.class
            ).logout(logout -> logout
                .logoutUrl("/logout")
                .addLogoutHandler(customLogoutHandler)
                .logoutSuccessHandler(customLogoutSuccessHandler)
            );
        return http.build();
    }
}
