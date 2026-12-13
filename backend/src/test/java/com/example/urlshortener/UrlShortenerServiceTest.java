package com.example.urlshortener;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class UrlShortenerServiceTest {
    @Mock ShortUrlRepository repository;
    @Mock CodeGenerator codeGenerator;

    @Test
    void createsAndPersistsUrlWithGeneratedCode() {
        UrlShortenerService service = new UrlShortenerService(repository, codeGenerator, "https://api.example.com/");
        when(codeGenerator.nextCode()).thenReturn("Ab12xYz");
        when(repository.existsByCode("Ab12xYz")).thenReturn(false);
        when(repository.save(org.mockito.ArgumentMatchers.any(ShortUrl.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ShortUrl result = service.create("https://example.com/path");

        assertEquals("Ab12xYz", result.getCode());
        assertEquals("https://api.example.com/Ab12xYz", service.toShortUrl(result.getCode()));
        verify(repository).save(org.mockito.ArgumentMatchers.any(ShortUrl.class));
    }
}
