package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

public class AccountStatusException extends BaseFoodChainException {
    public AccountStatusException(String message) {
        super(message, HttpStatus.FORBIDDEN);
    }
}