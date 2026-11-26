package com.producthub.security;

import com.producthub.repository.UserAccountRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class ProductHubUserDetailsService implements UserDetailsService {
    private final UserAccountRepository userAccountRepository;

    public ProductHubUserDetailsService(UserAccountRepository userAccountRepository) {
        this.userAccountRepository = userAccountRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        return userAccountRepository.findByEmailIgnoreCase(email)
                .map(ProductHubUserDetails::new)
                .orElseThrow(() -> new UsernameNotFoundException("Account not found"));
    }
}
