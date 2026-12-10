package br.com.corretorpro.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.LocaleResolver;
import org.springframework.web.servlet.i18n.FixedLocaleResolver;

import java.util.Locale;

/**
 * Forces pt-BR for every request, so Bean Validation messages are always in
 * Portuguese regardless of the server's OS locale or the Accept-Language header.
 */
@Configuration
public class LocaleConfig {

    public static final Locale PT_BR = Locale.of("pt", "BR");

    @Bean
    public LocaleResolver localeResolver() {
        return new FixedLocaleResolver(PT_BR);
    }
}
