package com.cts.foodchainx.api_gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * Main application class for the FoodChainX API Gateway.
 * <p>
 * This service acts as the entry point for the microservices architecture, 
 * providing centralized routing, load balancing via Eureka, and request filtering.
 * </p>
 * * @author Your Name/Team
 * @version 1.0
 */
@SpringBootApplication
@EnableDiscoveryClient
public class ApiGatewayApplication {

    /**
     * Bootstraps the API Gateway application.
     * * @param args Command line arguments
     */
    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}