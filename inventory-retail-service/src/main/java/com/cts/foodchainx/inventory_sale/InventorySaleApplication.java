package com.cts.foodchainx.inventory_sale;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;


@SpringBootApplication(
        scanBasePackages = {
                "com.cts.foodchainx",
                "com.cts.foodchainx.inventory_sale"
        }
)
@EnableDiscoveryClient
@EnableFeignClients(basePackages = "com.cts.foodchainx")

@EnableJpaRepositories(basePackages = {
        "com.cts.foodchainx.repository",
        "com.cts.foodchainx.inventory_sale.repository"
})

@EntityScan(basePackages = {
        "com.cts.foodchainx.model",
        "com.cts.foodchainx.inventory_sale.model"
})

public class InventorySaleApplication {

    public static void main(String[] args) {
        SpringApplication.run(InventorySaleApplication.class, args);
    }
}