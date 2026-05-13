package com.foodchainx.regulatory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"com.foodchainx", "com.cts.foodchainx"})
@EnableDiscoveryClient
@EnableFeignClients
@EnableJpaRepositories(basePackages = {"com.foodchainx", "com.cts.foodchainx"})
@EntityScan(basePackages = {"com.foodchainx", "com.cts.foodchainx"})
public class RegulatoryTransparencyServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(RegulatoryTransparencyServiceApplication.class, args);
	}

}
