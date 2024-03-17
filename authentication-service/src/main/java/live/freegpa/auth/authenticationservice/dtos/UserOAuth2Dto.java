package live.freegpa.auth.authenticationservice.dtos;

import live.freegpa.auth.authenticationservice.models.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@AllArgsConstructor
public class UserOAuth2Dto {
    private int id;
    private String providerId;
    private String name;
    private String email;
    private Set<Role> roles;
    private String imageUrl;

    public UserOAuth2Dto() {

    }

    public Map<String, Object> getAttributes() {
        Map<String, Object> attributes = new HashMap<>();
        attributes.put("userId", id);
        attributes.put("providerId", providerId);
        attributes.put("name", name);
        attributes.put("email", email);
        attributes.put("roles", roles);
        attributes.put("imageUrl", imageUrl);
        return attributes;
    }

    public int getId() {
        return this.id;
    }

    public String getProviderId() {
        return this.providerId;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public Set<Role> getRoles() {
        return roles;
    }

    public String getImageUrl() {
        return imageUrl;
    }
}
