package com.producthub.dto;

import com.producthub.entity.UserAccount;

public class AuthUserResponseDTO {
    private final Long id;
    private final String name;
    private final String email;

    public AuthUserResponseDTO(UserAccount user) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
}
