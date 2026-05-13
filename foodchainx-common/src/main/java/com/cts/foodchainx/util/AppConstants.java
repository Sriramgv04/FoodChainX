package com.cts.foodchainx.util;

public class AppConstants {

    private AppConstants() {
        throw new UnsupportedOperationException("This is a constant class and cannot be instantiated");
    }
    
    public static final String DEFAULT_PAGE_NUMBER = "0";
    public static final String DEFAULT_PAGE_SIZE = "10";
    public static final String DATE_FORMAT = "yyyy-MM-dd HH:mm:ss";
    
    // Custom Headers for your Correlation IDs
    public static final String CORRELATION_ID_HEADER = "X-Correlation-ID";
}