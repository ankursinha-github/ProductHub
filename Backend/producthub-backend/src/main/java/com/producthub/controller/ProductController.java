
package com.producthub.controller;

import com.producthub.dto.ProductRequestDTO;
import com.producthub.dto.ProductResponseDTO;
import com.producthub.dto.ProductPageResponseDTO;
import com.producthub.entity.ProductStatus;
import com.producthub.service.ProductService;
import com.producthub.security.ProductHubUserDetails;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<ProductPageResponseDTO> getProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @AuthenticationPrincipal ProductHubUserDetails currentUser) {
        return ResponseEntity.ok(productService.searchProducts(
                search, category, status, currentUser.getId(), page, size, sortBy, direction));
    }

    // Get product by ID
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> getProductById(
            @PathVariable Long id,
            @AuthenticationPrincipal ProductHubUserDetails currentUser) {
        return ResponseEntity.ok(productService.getProductById(id, currentUser.getId()));
    }

    // Create product
    @PostMapping
    public ResponseEntity<ProductResponseDTO> createProduct(
            @Valid @RequestBody ProductRequestDTO requestDTO,
            @AuthenticationPrincipal ProductHubUserDetails currentUser) {
        ProductResponseDTO created = productService.createProduct(requestDTO, currentUser.getId());
        URI location = URI.create("/api/products/" + created.getId());
        return ResponseEntity.created(location).body(created);
    }

    // Update product
    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequestDTO requestDTO,
            @AuthenticationPrincipal ProductHubUserDetails currentUser) {
        return ResponseEntity.ok(productService.updateProduct(id, requestDTO, currentUser.getId()));
    }

    // Delete product
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long id,
            @AuthenticationPrincipal ProductHubUserDetails currentUser) {
        productService.deleteProduct(id, currentUser.getId());
        return ResponseEntity.noContent().build();
    }
}
