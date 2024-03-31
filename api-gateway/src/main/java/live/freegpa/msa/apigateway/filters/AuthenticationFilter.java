//package live.freegpa.msa.apigateway.filters;
//
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import org.springframework.cloud.gateway.filter.GatewayFilterChain;
//import org.springframework.cloud.gateway.filter.GlobalFilter;
//import org.springframework.core.annotation.Order;
//import org.springframework.http.HttpCookie;
//import org.springframework.http.HttpHeaders;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.server.reactive.ServerHttpRequest;
//import org.springframework.stereotype.Component;
//import org.springframework.web.server.ServerWebExchange;
//import reactor.core.publisher.Mono;
//
//import java.net.URI;
//
//@Component
//@Order(1)
//public class AuthenticationFilter implements GlobalFilter {
//    final Logger logger = LoggerFactory.getLogger(AuthenticationFilter.class);
//
//    @Override
//    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
//        // Implement authentication logic here
//        URI location = exchange.getRequest().getURI();
//        logger.info("Custom Pre Filter executed: " + location);
//        // chain.filter(exchange);
//        HttpCookie cookie = exchange.getRequest().getCookies().getFirst("sub");
//
//        if (cookie == null || cookie.getValue().isEmpty()) {
//            exchange.getResponse().setStatusCode(HttpStatus.BAD_REQUEST);
//            return exchange.getResponse().setComplete();
//        } else {
//            ServerHttpRequest request = exchange.getRequest()
//                    .mutate()
//                    .header(HttpHeaders.AUTHORIZATION, cookie.getValue())
//                    .build();
//            return chain.filter(exchange.mutate().request(request).build());
//        }
//    }
//}
