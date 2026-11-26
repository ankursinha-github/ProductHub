package com.producthub.repository;

import com.producthub.entity.Product;
import com.producthub.entity.ProductStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class ProductRepositoryTest {
    @Autowired
    private ProductRepository repository;

    @Test
    void skuIsUnique() {
        repository.saveAndFlush(product("LAP-1", "Electronics"));

        Product duplicate = product("LAP-1", "Electronics");
        assertThrows(org.springframework.dao.DataIntegrityViolationException.class,
                () -> repository.saveAndFlush(duplicate));
    }

    @Test
    void filtersAndSortsWithPagination() {
        repository.saveAndFlush(product("LAP-1", "Electronics"));
        repository.saveAndFlush(product("PHONE-1", "Electronics"));
        repository.saveAndFlush(product("CHAIR-1", "Furniture"));

        Specification<Product> specification = (root, query, builder) ->
                builder.equal(root.get("status"), ProductStatus.ACTIVE);
        Page<Product> page = repository.findAll(specification,
                PageRequest.of(0, 2, Sort.by(Sort.Direction.ASC, "name")));

        assertEquals(3, page.getTotalElements());
        assertEquals(2, page.getContent().size());
        assertEquals("CHAIR-1", page.getContent().get(0).getSku());
    }

    private Product product(String sku, String category) {
        Product product = new Product();
        product.setName(sku);
        product.setSku(sku);
        product.setCategory(category);
        product.setPrice(new BigDecimal("100.00"));
        product.setQuantity(1);
        product.setStatus(ProductStatus.ACTIVE);
        return product;
    }
}
