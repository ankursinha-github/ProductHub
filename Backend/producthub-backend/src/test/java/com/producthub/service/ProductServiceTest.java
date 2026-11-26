package com.producthub.service;

import com.producthub.dto.ProductRequestDTO;
import com.producthub.dto.ProductResponseDTO;
import com.producthub.entity.Product;
import com.producthub.entity.ProductStatus;
import com.producthub.exception.DuplicateSkuException;
import com.producthub.exception.ResourceNotFoundException;
import com.producthub.repository.ProductRepository;
import com.producthub.repository.UserAccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {
    @Mock
    private ProductRepository repository;
    @Mock
    private UserAccountRepository userAccountRepository;
    private ProductService service;

    @BeforeEach
    void setUp() {
        service = new ProductService(repository, userAccountRepository);
    }

    @Test
    void createsProduct() {
        ProductRequestDTO request = request();
        when(repository.existsBySku("LAP-1")).thenReturn(false);
        when(repository.saveAndFlush(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductResponseDTO response = service.createProduct(request, 7L);

        assertEquals("Laptop", response.getName());
        assertEquals(ProductStatus.ACTIVE, response.getStatus());
        verify(userAccountRepository).getReferenceById(7L);
    }

    @Test
    void rejectsDuplicateSku() {
        when(repository.existsBySku("LAP-1")).thenReturn(true);
        assertThrows(DuplicateSkuException.class, () -> service.createProduct(request(), 7L));
    }

    @Test
    void getsProductOrThrowsNotFound() {
        when(repository.findByIdAndOwner_Id(99L, 7L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getProductById(99L, 7L));
    }

    @Test
    void updatesProduct() {
        Product existing = product();
        when(repository.findByIdAndOwner_Id(1L, 7L)).thenReturn(Optional.of(existing));
        when(repository.existsBySkuAndIdNot("LAP-1", 1L)).thenReturn(false);
        when(repository.saveAndFlush(existing)).thenReturn(existing);

        ProductResponseDTO response = service.updateProduct(1L, request(), 7L);

        assertEquals("Laptop", response.getName());
    }

    @Test
    void deletesProduct() {
        Product existing = product();
        when(repository.findByIdAndOwner_Id(1L, 7L)).thenReturn(Optional.of(existing));
        service.deleteProduct(1L, 7L);
        verify(repository).delete(existing);
    }

    @Test
    void searchesAndPaginates() {
        when(repository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(product())));

        var page = service.searchProducts("lap", "Electronics", ProductStatus.ACTIVE, 7L,
                0, 10, "price", "asc");

        assertEquals(1, page.getContent().size());
        assertEquals(0, page.getPage());
    }

    private ProductRequestDTO request() {
        ProductRequestDTO request = new ProductRequestDTO();
        request.setName("Laptop");
        request.setSku("LAP-1");
        request.setDescription("Work laptop");
        request.setCategory("Electronics");
        request.setPrice(new BigDecimal("999.99"));
        request.setQuantity(5);
        request.setManufacturer("Acme");
        request.setStatus(ProductStatus.ACTIVE);
        return request;
    }

    private Product product() {
        Product product = new Product();
        product.setId(1L);
        product.setName("Laptop");
        product.setSku("LAP-1");
        product.setCategory("Electronics");
        product.setPrice(new BigDecimal("999.99"));
        product.setQuantity(5);
        product.setStatus(ProductStatus.ACTIVE);
        product.onCreate();
        return product;
    }
}
