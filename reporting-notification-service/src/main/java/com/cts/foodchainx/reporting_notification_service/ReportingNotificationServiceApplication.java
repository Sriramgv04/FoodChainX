package com.cts.foodchainx.reporting_notification_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication(scanBasePackages = {"com.cts.foodchainx"})
@ComponentScan(basePackages = {
    "com.cts.foodchainx.reporting_notification_service", 
    "com.cts.foodchainx.config", // Contains the Filter
    "com.cts.foodchainx.util"    // Contains the missing JwtUtils
})
@EnableDiscoveryClient
@EnableFeignClients
public class ReportingNotificationServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(ReportingNotificationServiceApplication.class, args);
	}

}
