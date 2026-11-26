package com.producthub.controller;

import com.producthub.dto.ProductRequestDTO;
import com.producthub.dto.ProductResponseDTO;
import com.producthub.entity.ProductStatus;
import com.producthub.exception.DuplicateSkuException;
import com.producthub.exception.GlobalExceptionHandler;
import com.producthub.exception.ResourceNotFoundException;
import com.producthub.service.ProductService;
import com.producthub.security.ProductHubUserDetails;
import com.producthub.security.ProductHubUserDetailsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;

import java.math.BigDecimal;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductController.class)
@Import(GlobalExceptionHandler.class)
class ProductControllerTest {
    @Autowired
    private MockMvc mockMvc;
    @MockitoBean
    private ProductService productService;
    @MockitoBean
    private ProductHubUserDetailsService userDetailsService;

    @Test
    void createReturns201AndLocation() throws Exception {
        ProductResponseDTO response = response();
        when(productService.createProduct(any(), eq(7L))).thenReturn(response);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validJson())
                        .with(authenticated())
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/products/1"))
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void deleteReturns204() throws Exception {
        mockMvc.perform(delete("/api/products/1").with(authenticated()).with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    void validationReturns400() throws Exception {
        ProductRequestDTO invalid = new ProductRequestDTO();
        invalid.setName("");
        invalid.setSku("");
        invalid.setPrice(BigDecimal.ZERO);
        invalid.setQuantity(-1);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidJson())
                        .with(authenticated())
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void notFoundReturns404() throws Exception {
        when(productService.getProductById(99L, 7L))
                .thenThrow(new ResourceNotFoundException("Product not found"));

        mockMvc.perform(get("/api/products/99").with(authenticated()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void duplicateSkuReturns409() throws Exception {
        when(productService.createProduct(any(), eq(7L)))
                .thenThrow(new DuplicateSkuException("LAP-1"));

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validJson())
                        .with(authenticated())
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    private ProductRequestDTO request() {
        ProductRequestDTO request = new ProductRequestDTO();
        request.setName("Laptop");
        request.setSku("LAP-1");
        request.setPrice(new BigDecimal("999.99"));
        request.setQuantity(5);
        request.setStatus(ProductStatus.ACTIVE);
        return request;
    }

    private ProductResponseDTO response() {
        ProductResponseDTO response = new ProductResponseDTO();
        response.setId(1L);
        response.setName("Laptop");
        response.setSku("LAP-1");
        response.setPrice(new BigDecimal("999.99"));
        response.setQuantity(5);
        response.setStatus(ProductStatus.ACTIVE);
        return response;
    }

    private RequestPostProcessor authenticated() {
        return SecurityMockMvcRequestPostProcessors.user(
                new ProductHubUserDetails(7L, "Test User", "test@example.com", "password"));
    }

    private String validJson() {
        return """
                {"name":"Laptop","sku":"LAP-1","description":"Work laptop","category":"Electronics",
                 "price":999.99,"quantity":5,"manufacturer":"Acme","status":"ACTIVE"}
                """;
    }

    private String invalidJson() {
        return """
                {"name":"","sku":"","price":0,"quantity":-1}
                """;
    }
}
