package br.com.truthbet;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class TruthbetBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(TruthbetBackendApplication.class, args);
	}

}
