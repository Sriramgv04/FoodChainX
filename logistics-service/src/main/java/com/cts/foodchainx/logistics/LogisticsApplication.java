package com.cts.foodchainx.logistics;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients(basePackages = "com.cts.foodchainx")
// Scans for @Component, @Service, @Aspect in both projects
@ComponentScan(basePackages = "com.cts.foodchainx") 
// Scans for Repository interfaces in both projects
@EnableJpaRepositories(basePackages = "com.cts.foodchainx")
// Scans for @Entity classes (Fixes "Not a managed type")
@EntityScan(basePackages = "com.cts.foodchainx")
public class LogisticsApplication {
    public static void main(String[] args) {
        SpringApplication.run(LogisticsApplication.class, args);
    }
}