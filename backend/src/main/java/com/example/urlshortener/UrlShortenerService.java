package com.example.urlshortener;

import java.net.URI;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class UrlShortenerService {
    private static final int MAX_ATTEMPTS = 5;
    private final ShortUrlRepository repository;
    private final CodeGenerator codeGenerator;
    private final String publicBaseUrl;

    public UrlShortenerService(ShortUrlRepository repository, CodeGenerator codeGenerator,
            @Value("${shortener.public-base-url:http://localhost:8080}") String publicBaseUrl) {
        this.repository = repository;
        this.codeGenerator = codeGenerator;
        this.publicBaseUrl = publicBaseUrl.replaceAll("/+$", "");
    }

    public ShortUrl create(String originalUrl) {
        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            String code = codeGenerator.nextCode();
            if (!repository.existsByCode(code)) return repository.save(new ShortUrl(code, originalUrl));
        }
        throw new IllegalStateException("Could not create a unique short code. Please try again.");
    }

    public Optional<ShortUrl> findByCode(String code) {
        return repository.findByCode(code);
    }

    public String toShortUrl(String code) {
        return URI.create(publicBaseUrl + "/" + code).toString();
    }
}
