package com.foodchainx.farm; // Changed to lowercase

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan; // Fixed import path
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"com.foodchainx", "com.cts.foodchainx"})
@EnableDiscoveryClient
@EnableFeignClients(basePackages = {
    "com.foodchainx.farm.client", 
    "com.cts.foodchainx.client"   // <--- CRITICAL: This tells Spring to find the shared client
})
@EnableJpaRepositories(basePackages = {"com.foodchainx", "com.cts.foodchainx"})
@EntityScan(basePackages = {"com.foodchainx", "com.cts.foodchainx"})
public class FarmApplication {
    public static void main(String[] args) {
        SpringApplication.run(FarmApplication.class, args);
    }
}
