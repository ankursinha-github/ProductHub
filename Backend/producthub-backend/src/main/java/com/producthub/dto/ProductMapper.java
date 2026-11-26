
package com.producthub.dto;

import com.producthub.entity.Product;
import com.producthub.entity.ProductStatus;

public class ProductMapper {

    // Convert Request DTO to Entity
    public static Product toEntity(ProductRequestDTO dto) {

        Product product = new Product();

        product.setName(dto.getName());
        product.setSku(dto.getSku());
        product.setDescription(dto.getDescription());
        product.setCategory(dto.getCategory());
        product.setPrice(dto.getPrice());
        product.setQuantity(dto.getQuantity());
        product.setManufacturer(dto.getManufacturer());
        product.setStatus(dto.getStatus() == null ? ProductStatus.ACTIVE : dto.getStatus());

        return product;
    }

    // Convert Entity to Response DTO
    public static ProductResponseDTO toResponseDTO(Product product) {

        ProductResponseDTO dto = new ProductResponseDTO();

        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setSku(product.getSku());
        dto.setDescription(product.getDescription());
        dto.setCategory(product.getCategory());
        dto.setPrice(product.getPrice());
        dto.setQuantity(product.getQuantity());
        dto.setManufacturer(product.getManufacturer());
        dto.setStatus(product.getStatus());
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());

        return dto;
    }
}
