package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;
import lombok.Getter;

@Getter
public class BaseFoodChainException extends RuntimeException {
    private final HttpStatus status;

    public BaseFoodChainException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return this.status;
    }
}