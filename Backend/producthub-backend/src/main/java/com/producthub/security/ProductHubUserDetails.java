package com.producthub.security;

import com.producthub.entity.UserAccount;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class ProductHubUserDetails implements UserDetails {
    private final Long id;
    private final String name;
    private final String email;
    private final String passwordHash;

    public ProductHubUserDetails(UserAccount user) {
        this(user.getId(), user.getName(), user.getEmail(), user.getPasswordHash());
    }

    public ProductHubUserDetails(Long id, String name, String email, String passwordHash) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_USER"));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public String getUsername() { return email; }
}
