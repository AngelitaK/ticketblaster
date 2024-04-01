package live.freegpa.msa.apigateway.configs;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

@Configuration
@Order(0)
public class GatewayConfiguration {
    private static final Logger logger = LoggerFactory.getLogger(GatewayConfiguration.class);
    @Bean
    public RouteLocator myRoutes(RouteLocatorBuilder builder) {
        logger.debug("RouteLocator");
        return builder.routes()
                .route("authn1", route -> route
                        .path("/api/v1/oauth2/authorize/**")
                        .filters(filter -> filter
                            .rewritePath("/api/v1/(?<segment>.*)", "/${segment}")
                        ).uri("http://auth-service:8080/")
                ).route("authn2", route -> route
                        .path("/oauth2/**","/api/v1/user/**", "/login/**")
                        .uri("http://auth-service:8080/")
                ).route("authn3", route -> route
                        .path("/auth/logout/**")
                        .filters(filter -> filter
                                .rewritePath("/auth/(?<segment>.*)", "/${segment}")
                        )
                        .uri("http://auth-service:8080/")
                )
                .route("resale", route -> route
                        .path("/resale/**")
                        //.and().method("GET", "POST", "PATCH")
                        .filters(filter -> filter
                            .rewritePath("/resale/(?<segment>.*)", "/api/v1/resale/${segment}")
                        ).uri("lb://resale-service:5000/")
                ).build();
    }
}
