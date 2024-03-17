package live.freegpa.auth.authenticationservice.utils;

import java.net.MalformedURLException;
import java.net.URI;
import java.net.URL;

import java.time.InstantSource;
import java.time.temporal.ChronoUnit;
import java.time.temporal.Temporal;
import java.time.temporal.TemporalUnit;
import java.util.Collection;
import java.time.Instant;
import java.util.Date;

import com.nimbusds.oauth2.sdk.OAuth2Error;
import io.jsonwebtoken.*;
import live.freegpa.auth.authenticationservice.dtos.UserDto;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import live.freegpa.auth.authenticationservice.configs.RsaKeyProperties;
import live.freegpa.auth.authenticationservice.dtos.UserPrincipal;
import live.freegpa.auth.authenticationservice.models.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.JwtValidationException;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

@Service
public class JwtUtils {
    private static final Logger logger = LoggerFactory.getLogger(JwtUtils.class);

    @Value("${app.auth.token-expiry-ms}")
    private long tokenExpirationMs;

    private final RsaKeyProperties rsaKeyProperties;

    @Autowired
    public JwtUtils(RsaKeyProperties rsaKeyProperties) {
        this.rsaKeyProperties = rsaKeyProperties;
    }

    public String createToken(Authentication authentication) {
        logger.debug("[JwtUtils] Create Token");
        logger.debug(String.valueOf(tokenExpirationMs));
        UserDto defaultOidcUser = (UserDto) authentication.getPrincipal();
        logger.debug(defaultOidcUser.getEmail());
        logger.debug(defaultOidcUser.getName());
        logger.debug(defaultOidcUser.getPicture());
        // logger.debug(String.valueOf(authentication.getPrincipal()));
        Instant instant = Instant.now();
        Instant instant2 = instant.plus(tokenExpirationMs, ChronoUnit.MILLIS);
        Date now = Date.from(instant);
        Date expiry = Date.from(instant2);

        logger.debug("[JwtUtils] BUILDING");

        logger.debug(authentication.getAuthorities().toString());  // Useless. Just set role to user
        logger.debug(authentication.getPrincipal().toString());
        logger.debug(defaultOidcUser.toString());
        logger.debug(String.valueOf(((UserDto) authentication.getPrincipal()).getId()));

        JwtBuilder jwtBuilder = Jwts.builder()  // A builder for constructing unprotected JWTs, signed JWTs, and encrypted JWTs.
                .subject("test")  // Sets the JWT sub (subject) claim.
                .issuer("localhost:8080")
                .claim("id", ((UserDto) authentication.getPrincipal()).getId())
                .claim("details", authentication.getDetails())
                // .claim("authorities", authentication.getAuthorities())
                // .claim("principal", authentication.getPrincipal())
                // .claim("credentials", authentication.getCredentials())  // empty. do not use for security reason
                .claim("role", "USER")
                .claim("email", defaultOidcUser.getEmail())
                .claim("full_name", defaultOidcUser.getName())
                .claim("image_url", defaultOidcUser.getPicture())
                .issuedAt(now)  // Sets the JWT iat (issued at) claim.
                .expiration(expiry)  // Sets the JWT exp (expiration) claim.
                .signWith(rsaKeyProperties.privateKey());  // Signs the JWT with private key.

        String jwt = jwtBuilder.compact();  // Actually builds the JWT and serializes it to a compact, URL-safe string according to the JWT Compact Serialization rules.

        logger.debug("[JwtUtils] Create Token Done");
        return jwt;
    }

    public int getUserIdFromToken(String token) {
        try {
            Claims body = Jwts.parser()
                    .verifyWith(rsaKeyProperties.publicKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            logger.debug("[JwtUtils] Claims payload retrieved");
            logger.debug(body.toString());
            logger.debug(body.get("id", Integer.class).toString());
            return body.get("id", Integer.class);
        } catch (JwtException ex) {
            logger.debug("[JwtUtils] Could not get user ID");
            return 0;
        }
    }

    public boolean validateToken(String token) throws MalformedURLException {
        try {
            Claims body = Jwts.parser()
                    .verifyWith(rsaKeyProperties.publicKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            logger.debug("[JwtUtils] Claims payload retrieved");
            validateClaims(body);
            logger.debug("[JwtUtils] Claims validated");

            return true;
        } catch (Exception e) {
            logger.error("Token validation failed for token : " + token);
            return false;
        }
    }

    private void validateClaims(Claims claims) throws JwtValidationException, MalformedURLException {
        // Issuer validation
        logger.debug(claims.getIssuer());
        String issuerUrl = "localhost:8080";
        if (!issuerUrl.equals(claims.getIssuer())) {
            logger.debug("[JwtUtils] Invalid issuer");
            throw new JwtValidationException("Invalid issuer.", null);
        }

        // Subject validation
        if (claims.getSubject() == null) {
            logger.debug("[JwtUtils] Invalid subject");
            throw new JwtValidationException("Invalid subject.", null);
        }

        // Expiration time validation
        if (claims.getExpiration() != null && claims.getExpiration().before(new Date())) {
            logger.debug("[JwtUtils] JWT is expired");
            throw new JwtValidationException("JWT is expired.", null);
        }

        // Not before time validation
        if (claims.getNotBefore() != null && claims.getNotBefore().after(new Date())) {
            logger.debug("[JwtUtils] JWT is not valid yet.");
            throw new JwtValidationException("JWT not valid yet.", null);
        }

        Instant instant = Instant.now();
        Instant instant2 = instant.minus(tokenExpirationMs, ChronoUnit.MILLIS);
        Date now = Date.from(instant2);

        // Issued at time validation
        if (claims.getIssuedAt() != null && claims.getIssuedAt().before(now)) {
            logger.debug("[JwtUtils] JWT iat is invalid");
            throw new JwtValidationException("JWT issued at time is invalid.", null);
        }

        logger.debug("[JwtUtils] Validation complete.");
    }
}
