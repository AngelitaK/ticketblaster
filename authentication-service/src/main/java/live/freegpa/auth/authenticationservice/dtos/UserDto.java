package live.freegpa.auth.authenticationservice.dtos;

import live.freegpa.auth.authenticationservice.utils.OAuth2UserInfo;
import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

public class UserDto implements OAuth2User, OidcUser {
    @Getter
    private int id;
    private String name;
    @Getter
    private String email;
    @Getter
    private String imageUrl;
    @Getter
    private String provider;
    private Collection<? extends GrantedAuthority> authorities;
    @Getter
    private String role;
    @Setter
    @Getter
    private boolean isExpired;
    @Setter
    @Getter
    private boolean isLocked;
    @Setter
    @Getter
    private boolean isCredentialsExpired;
    @Setter
    @Getter
    private boolean isEnabled;

    private UserDto(int id, String name, String email, String imageUrl, String provider,
                    Collection<? extends GrantedAuthority> authorities, String role, boolean isExpired,
                    boolean isLocked, boolean isCredentialsExpired, boolean isEnabled) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.imageUrl = imageUrl;
        this.provider = provider;
        this.authorities = authorities;
        this.role = role;
        this.isExpired = isExpired;
        this.isLocked = isLocked;
        this.isCredentialsExpired = isCredentialsExpired;
        this.isEnabled = isEnabled;
    }

    public static UserDto create(int userId, OidcUser oidcUser) {
        return new UserDto(
            userId,
            oidcUser.getName(),
            oidcUser.getEmail(),
            oidcUser.getPicture(),
            "google",
            oidcUser.getAuthorities(),
            "USER",
            false,
            false,
            false,
            true
        );
    }

    public static UserDto create(int userId, OAuth2UserInfo oAuth2UserInfo) {
        return new UserDto(
            userId,
            oAuth2UserInfo.getName(),
            oAuth2UserInfo.getEmail(),
            oAuth2UserInfo.getImageUrl(),
            "google",
            null,
            "USER",
            false,
            false,
            false,
            true
        );
    }

    @Override
    public Map<String, Object> getAttributes() {
        Map<String, Object> attributes = new HashMap<>();
        attributes.put("id", id);
        attributes.put("name", name);
        attributes.put("email", email);
        attributes.put("imageUrl", imageUrl);
        attributes.put("provider", provider);
        attributes.put("authorities", authorities);
        attributes.put("role", role);
        attributes.put("isExpired", isExpired);
        attributes.put("isLocked", isLocked);
        attributes.put("isCredentialsExpired", isCredentialsExpired);
        attributes.put("isEnabled", isEnabled);
        return attributes;
    }

    @Override
    public Map<String, Object> getClaims() {
        return Collections.emptyMap();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return this.authorities;
    }

    @Override
    public OidcUserInfo getUserInfo() {
        return null;
    }

    @Override
    public OidcIdToken getIdToken() {
        return null;
    }

    @Override
    public String getName() {
        return this.name;
    }

    public int getId() {
        return this.id;
    }
}
