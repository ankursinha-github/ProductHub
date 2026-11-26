package com.producthub.service;

import com.producthub.dto.AuthUserResponseDTO;
import com.producthub.dto.SignupRequestDTO;
import com.producthub.entity.UserAccount;
import com.producthub.exception.EmailAlreadyRegisteredException;
import com.producthub.repository.ProductRepository;
import com.producthub.repository.UserAccountRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AuthService {
    private final UserAccountRepository userAccountRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserAccountRepository userAccountRepository,
                       ProductRepository productRepository,
                       PasswordEncoder passwordEncoder) {
        this.userAccountRepository = userAccountRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthUserResponseDTO signup(SignupRequestDTO request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Password must be no more than 72 bytes when encoded as UTF-8");
        }
        if (userAccountRepository.existsByEmailIgnoreCase(email)) {
            throw new EmailAlreadyRegisteredException();
        }

        UserAccount user = new UserAccount();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        UserAccount savedUser;
        try {
            savedUser = userAccountRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyRegisteredException();
        }
        if (userAccountRepository.count() == 1) {
            productRepository.assignUnownedProductsTo(savedUser);
        }
        return new AuthUserResponseDTO(savedUser);
    }

    @Transactional(readOnly = true)
    public AuthUserResponseDTO getCurrentUser(Long userId) {
        UserAccount user = userAccountRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("Authenticated account no longer exists"));
        return new AuthUserResponseDTO(user);
    }
}
