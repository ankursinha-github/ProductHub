package com.producthub.controller;

import com.producthub.entity.Product;
import com.producthub.repository.ProductRepository;
import com.producthub.repository.UserAccountRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthIntegrationTest {
    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private UserAccountRepository userAccountRepository;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void signupHashesPasswordClaimsLegacyCatalogAndLoginCreatesSession() throws Exception {
        Product legacyProduct = new Product();
        legacyProduct.setName("Legacy item");
        legacyProduct.setSku("LEGACY-" + System.nanoTime());
        legacyProduct.setPrice(new BigDecimal("10.00"));
        legacyProduct.setQuantity(3);
        legacyProduct = productRepository.saveAndFlush(legacyProduct);

        MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        String csrfToken = extractToken(csrfResult.getResponse().getContentAsString());
        MockHttpSession session = (MockHttpSession) csrfResult.getRequest().getSession(false);
        String email = "owner-" + System.nanoTime() + "@example.com";
        String signupJson = """
                {"name":"Inventory Owner","email":"%s","password":"correct-horse-42"}
                """.formatted(email);

        MvcResult signupResult = mockMvc.perform(post("/api/auth/signup")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(signupJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(email))
                .andReturn();

        Long accountId = userAccountRepository.findByEmailIgnoreCase(email).orElseThrow().getId();
        String storedHash = userAccountRepository.findByEmailIgnoreCase(email).orElseThrow().getPasswordHash();
        assertNotEquals("correct-horse-42", storedHash);
        assertTrue(passwordEncoder.matches("correct-horse-42", storedHash));
        assertTrue(productRepository.findByIdAndOwner_Id(legacyProduct.getId(), accountId).isPresent());

        MockHttpSession signedOutSession = (MockHttpSession) signupResult.getRequest().getSession(false);
        mockMvc.perform(get("/api/products").session(signedOutSession))
                .andExpect(status().isUnauthorized());

        String loginJson = """
                {"email":"%s","password":"correct-horse-42"}
                """.formatted(email);
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .session(signedOutSession)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(accountId))
                .andReturn();

        MockHttpSession authenticatedSession = (MockHttpSession) loginResult.getRequest().getSession(false);
        mockMvc.perform(get("/api/auth/me").session(authenticatedSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
        mockMvc.perform(get("/api/products").session(authenticatedSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void duplicateEmailReturnsConflictAndInvalidCredentialsReturnUnauthorized() throws Exception {
        String email = "duplicate-" + System.nanoTime() + "@example.com";
        MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        String csrfToken = extractToken(csrfResult.getResponse().getContentAsString());
        String signupJson = """
                {"name":"Account Owner","email":"%s","password":"correct-horse-42"}
                """.formatted(email);
        MockHttpSession session = (MockHttpSession) csrfResult.getRequest().getSession(false);

        mockMvc.perform(post("/api/auth/signup")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(signupJson))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/signup")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(signupJson))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/auth/login")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"incorrect-password"}
                                """.formatted(email)))
                .andExpect(status().isUnauthorized());
    }

    private String extractToken(String responseBody) {
        Matcher matcher = Pattern.compile("\"token\":\"([^\"]+)\"").matcher(responseBody);
        assertTrue(matcher.find(), "CSRF token should be returned by the API");
        return matcher.group(1);
    }
}
