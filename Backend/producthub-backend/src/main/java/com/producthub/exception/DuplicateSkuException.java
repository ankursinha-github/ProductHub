package com.producthub.exception;

public class DuplicateSkuException extends RuntimeException {
    public DuplicateSkuException(String sku) {
        super("SKU '" + sku + "' is already assigned to another product");
    }
}
