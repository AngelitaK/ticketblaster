package live.freegpa.auth.authenticationservice.config;


import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    // Configure UserDetailsService (implement this service to load user by username)
    @Bean
    protected SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(AbstractHttpConfigurer::disable).cors(AbstractHttpConfigurer::disable).authorizeHttpRequests((authorizeHttpRequests) ->
                        authorizeHttpRequests
                                .requestMatchers("/login").permitAll()  // Public endpoint for account log in. (Update to allow only users with "ANONYMOUS" role)
                                .anyRequest().authenticated()             // All other requests need to be authenticated
                ).oauth2Login((oauth2Login) -> {
                    oauth2Login.defaultSuccessUrl("/index", true)  // Endpoint to redirect the user to after successful login
                            .failureUrl("/login?failed");  // Endpoint to redirect to upon login failed.
                })
                .logout(Customizer.withDefaults());  // Use default configs
        return http.build();
    }
}
