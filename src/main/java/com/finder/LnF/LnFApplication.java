package com.finder.LnF;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class LnFApplication {

	public static void main(String[] args) {
		SpringApplication.run(LnFApplication.class, args);
	}

}
