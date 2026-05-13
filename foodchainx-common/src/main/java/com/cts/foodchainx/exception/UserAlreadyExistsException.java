package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a user registration fails because the email or username is already taken.
 * Automatically handled as a 409 CONFLICT by the GlobalExceptionHandler.
 */
public class UserAlreadyExistsException extends BaseFoodChainException {

    public UserAlreadyExistsException(String message) {
        // Pass the message and the 409 status up to the Base class
        super(message, HttpStatus.CONFLICT);
    }
}