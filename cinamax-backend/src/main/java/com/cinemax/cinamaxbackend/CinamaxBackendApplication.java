package com.cinemax.cinamaxbackend;

import com.cinemax.cinamaxbackend.properties.VNPayProperties;
import com.cinemax.cinamaxbackend.properties.ZaloPayProperties;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@EnableConfigurationProperties({ZaloPayProperties.class, VNPayProperties.class})
public class CinamaxBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(CinamaxBackendApplication.class, args);
	}

}
