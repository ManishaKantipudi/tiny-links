package com.example.urlshortener;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShortUrlRepository extends JpaRepository<ShortUrl, Long> {
    boolean existsByCode(String code);
    Optional<ShortUrl> findByCode(String code);
}
