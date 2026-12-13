package com.example.urlshortener;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.Map;
import org.hibernate.validator.constraints.URL;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UrlController {
    private final UrlShortenerService service;

    public UrlController(UrlShortenerService service) { this.service = service; }

    @PostMapping("/api/urls")
    public ResponseEntity<CreateUrlResponse> create(@Valid @RequestBody CreateUrlRequest request) {
        ShortUrl saved = service.create(request.url().trim());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new CreateUrlResponse(saved.getCode(), service.toShortUrl(saved.getCode())));
    }

    @GetMapping("/{code:[a-zA-Z0-9]{7}}")
    public ResponseEntity<Void> redirect(@PathVariable String code) {
        return service.findByCode(code)
                .map(shortUrl -> ResponseEntity.status(HttpStatus.FOUND)
                        .header(HttpHeaders.LOCATION, shortUrl.getOriginalUrl()).<Void>build())
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @org.springframework.web.bind.annotation.ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> invalidRequest() {
        return ResponseEntity.badRequest().body(Map.of("message", "Enter a valid http or https URL (up to 2048 characters)."));
    }

    public record CreateUrlRequest(
            @NotBlank @Size(max = 2048) @URL(protocol = {"http", "https"}) String url) {}

    public record CreateUrlResponse(String code, String shortUrl) {}
}
