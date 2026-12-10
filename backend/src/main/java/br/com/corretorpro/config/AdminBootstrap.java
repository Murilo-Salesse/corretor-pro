package br.com.corretorpro.config;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerRole;
import br.com.corretorpro.repository.BrokerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Locale;

/**
 * Creates the first ADMIN account on startup, only if no ADMIN exists yet.
 * Credentials come from ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD.
 * If ADMIN_EMAIL or ADMIN_PASSWORD is empty, nothing is created.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminBootstrap implements ApplicationRunner {

    private final BrokerRepository brokerRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap-admin.name}")
    private String name;

    @Value("${app.bootstrap-admin.email}")
    private String email;

    @Value("${app.bootstrap-admin.password}")
    private String password;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (brokerRepository.existsByRole(BrokerRole.ADMIN)) {
            return;
        }
        if (!StringUtils.hasText(email) || !StringUtils.hasText(password)) {
            log.warn("No ADMIN account exists and ADMIN_EMAIL/ADMIN_PASSWORD are not set - skipping admin creation");
            return;
        }

        Broker admin = new Broker();
        admin.setName(name);
        admin.setEmail(email.trim().toLowerCase(Locale.ROOT));
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(BrokerRole.ADMIN);
        admin.setMustChangePassword(true); // never keep the bootstrap password
        brokerRepository.save(admin);

        log.info("Initial ADMIN account created: {}", admin.getEmail());
    }
}
