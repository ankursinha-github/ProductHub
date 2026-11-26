
package com.producthub.service;

import com.producthub.dto.ProductMapper;
import com.producthub.dto.ProductRequestDTO;
import com.producthub.dto.ProductResponseDTO;
import com.producthub.dto.ProductPageResponseDTO;
import com.producthub.entity.Product;
import com.producthub.entity.ProductStatus;
import com.producthub.repository.ProductRepository;
import com.producthub.repository.UserAccountRepository;

import com.producthub.exception.DuplicateSkuException;
import com.producthub.exception.ResourceNotFoundException;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final UserAccountRepository userAccountRepository;
    private static final int MAX_PAGE_SIZE = 100;
    private static final Map<String, String> SORT_FIELDS = Map.of(
            "id", "id",
            "name", "name",
            "sku", "sku",
            "category", "category",
            "price", "price",
            "quantity", "quantity",
            "manufacturer", "manufacturer",
            "status", "status",
            "createdAt", "createdAt",
            "updatedAt", "updatedAt");

    public ProductService(ProductRepository productRepository, UserAccountRepository userAccountRepository) {
        this.productRepository = productRepository;
        this.userAccountRepository = userAccountRepository;
    }

    public ProductPageResponseDTO searchProducts(
            String search,
            String category,
            ProductStatus status,
            Long ownerId,
            int page,
            int size,
            String sortBy,
            String direction) {
        int safePage = Math.max(page, 0);
        int safeSize = size > 0 ? Math.min(size, MAX_PAGE_SIZE) : 10;

        String sortField = SORT_FIELDS.getOrDefault(sortBy == null ? "id" : sortBy, null);
        if (sortField == null) {
            throw new IllegalArgumentException("Invalid sortBy field: " + sortBy);
        }
        Sort.Direction sortDirection = "desc".equalsIgnoreCase(direction)
                ? Sort.Direction.DESC
                : "asc".equalsIgnoreCase(direction) || direction == null
                        ? Sort.Direction.ASC
                        : null;
        if (sortDirection == null) {
            throw new IllegalArgumentException("Invalid sort direction: " + direction);
        }

        Specification<Product> specification = (root, query, criteriaBuilder) -> {
            java.util.List<jakarta.persistence.criteria.Predicate> predicates = new java.util.ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("owner").get("id"), ownerId));
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("sku")), pattern)));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.lower(root.get("category")), category.trim().toLowerCase()));
            }
            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }
            return criteriaBuilder.and(predicates.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(sortDirection, sortField));
        Page<Product> result = productRepository.findAll(specification, pageable);
        List<ProductResponseDTO> content = result.getContent().stream()
                .map(ProductMapper::toResponseDTO)
                .toList();
        return new ProductPageResponseDTO(
                content,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isFirst(),
                result.isLast());
    }

    // Get product by ID
    public ProductResponseDTO getProductById(Long id, Long ownerId) {

        Product product = productRepository.findByIdAndOwner_Id(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with ID: " + id));

        return ProductMapper.toResponseDTO(product);
    }

    // Create product
    public ProductResponseDTO createProduct(ProductRequestDTO requestDTO, Long ownerId) {
        if (productRepository.existsBySku(requestDTO.getSku())) {
            throw new DuplicateSkuException(requestDTO.getSku());
        }
        Product product = ProductMapper.toEntity(requestDTO);
        product.setOwner(userAccountRepository.getReferenceById(ownerId));
        try {
            Product savedProduct = productRepository.saveAndFlush(product);
            return ProductMapper.toResponseDTO(savedProduct);
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateSkuException(requestDTO.getSku());
        }
    }

    // Update product
    public ProductResponseDTO updateProduct(
            Long id,
            ProductRequestDTO requestDTO,
            Long ownerId) {

        Product existingProduct = productRepository.findByIdAndOwner_Id(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with ID: " + id));

        if (productRepository.existsBySkuAndIdNot(requestDTO.getSku(), id)) {
            throw new DuplicateSkuException(requestDTO.getSku());
        }

        existingProduct.setName(requestDTO.getName());
        existingProduct.setSku(requestDTO.getSku());
        existingProduct.setDescription(requestDTO.getDescription());
        existingProduct.setCategory(requestDTO.getCategory());
        existingProduct.setPrice(requestDTO.getPrice());
        existingProduct.setQuantity(requestDTO.getQuantity());
        existingProduct.setManufacturer(requestDTO.getManufacturer());
        existingProduct.setStatus(requestDTO.getStatus() == null
                ? (existingProduct.getStatus() == null ? ProductStatus.ACTIVE : existingProduct.getStatus())
                : requestDTO.getStatus());
        try {
            Product updatedProduct = productRepository.saveAndFlush(existingProduct);
            return ProductMapper.toResponseDTO(updatedProduct);
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateSkuException(requestDTO.getSku());
        }
    }

    // Delete product
    public void deleteProduct(Long id, Long ownerId) {

        Product product = productRepository.findByIdAndOwner_Id(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with ID: " + id));

        productRepository.delete(product);
    }
}
