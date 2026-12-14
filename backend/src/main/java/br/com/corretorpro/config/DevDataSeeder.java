package br.com.corretorpro.config;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Deal;
import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.Visit;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.BrokerRole;
import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.entity.enums.DealType;
import br.com.corretorpro.entity.enums.LeadSource;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.entity.enums.VisitStatus;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.DealRepository;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyPhotoRepository;
import br.com.corretorpro.repository.PropertyRepository;
import br.com.corretorpro.repository.VisitRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Idempotent local seeder: creates sample ESSENTIAL and PRO brokers and ensures
 * Admin, Essential, and Pro each have at least 3 realistic properties with photos.
 */
@Slf4j
@Component
@Profile("!prod")
@Order(2)
@RequiredArgsConstructor
public class DevDataSeeder implements ApplicationRunner {

    private final BrokerRepository brokerRepository;
    private final PropertyRepository propertyRepository;
    private final PropertyPhotoRepository photoRepository;
    private final LeadRepository leadRepository;
    private final VisitRepository visitRepository;
    private final DealRepository dealRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // 1. Admin
        brokerRepository.findByEmail("admin@corretorpro.local").ifPresent(admin -> {
            if (admin.getCity() == null) {
                admin.setCity("Birigui");
                admin.setState("SP");
                admin.setBusinessHours("Seg. a Sex.: 08:30 às 17:30 • Sáb.: 09:00 às 11:00");
                brokerRepository.save(admin);
            }
            if (propertyRepository.countByBrokerId(admin.getId()) < 3) {
                seedPropertiesForAdmin(admin);
                log.info("Seeded sample properties for ADMIN");
            }
            backfillCoordinates(admin.getId());
        });

        // 2. Corretor Essencial
        Broker essential = brokerRepository.findByEmail("essencial@kaza.local").orElseGet(() -> {
            Broker b = new Broker();
            b.setName("Mariana Souza");
            b.setEmail("essencial@kaza.local");
            b.setPasswordHash(passwordEncoder.encode("essencial123"));
            b.setPhone("(18) 99711-2233");
            b.setCreci("194520-F");
            b.setRole(BrokerRole.BROKER);
            b.setPlan(BrokerPlan.ESSENTIAL);
            b.setActive(true);
            b.setMustChangePassword(false);
            b.setBio("Corretora especialista em imóveis residenciais em Araçatuba e região.");
            return brokerRepository.saveAndFlush(b);
        });
        if (propertyRepository.countByBrokerId(essential.getId()) < 3) {
            seedPropertiesForEssential(essential);
            seedLead(essential, "Fernanda Lima", "(18) 99123-4567", "fernanda@email.com",
                    LeadStage.NEW, PropertyPurpose.RENT, PropertyType.APARTMENT, new BigDecimal("2800"),
                    "Procura apartamento de 2 quartos próximo ao centro.");
            log.info("Seeded sample properties for ESSENTIAL broker");
        }

        // 3. Corretor Profissional (White-label)
        Broker pro = brokerRepository.findByEmail("pro@kaza.local").orElseGet(() -> {
            Broker b = new Broker();
            b.setName("Carlos Mendes Imóveis");
            b.setEmail("pro@kaza.local");
            b.setPasswordHash(passwordEncoder.encode("pro12345"));
            b.setPhone("(18) 99888-7766");
            b.setCreci("248901-F");
            b.setRole(BrokerRole.BROKER);
            b.setPlan(BrokerPlan.PRO);
            b.setActive(true);
            b.setMustChangePassword(false);
            b.setSlug("carlos-imoveis");
            b.setPrimaryColor("#0F766E");
            b.setBannerUrl("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85");
            b.setInstagram("@carlosmendesimoveis");
            b.setBio("Especialista em alto padrão e condomínios fechados.\n\nAtendimento consultivo do primeiro contato à entrega das chaves.");
            return brokerRepository.saveAndFlush(b);
        });
        if (propertyRepository.countByBrokerId(pro.getId()) < 3) {
            seedPropertiesForPro(pro);
            seedLead(pro, "Roberto Alves", "(18) 99654-3210", "roberto@email.com",
                    LeadStage.VISIT, PropertyPurpose.SALE, PropertyType.CONDO_HOUSE, new BigDecimal("1400000"),
                    "Quer casa em condomínio com piscina e área gourmet.");
            seedLead(pro, "Juliana Costa", "(18) 99222-8899", "juliana@email.com",
                    LeadStage.PROPOSAL, PropertyPurpose.SALE, PropertyType.APARTMENT, new BigDecimal("720000"),
                    "Interessada em cobertura ou apartamento amplo.");
            log.info("Seeded sample properties for PRO broker");
        }
        if (pro.getCity() == null) {
            pro.setCity("Araçatuba");
            pro.setState("SP");
            brokerRepository.save(pro);
        }

        // 4. Imobiliária (ENTERPRISE) + equipe de corretores
        Broker agency = brokerRepository.findByEmail("imobiliaria@kaza.local").orElseGet(() -> {
            Broker b = new Broker();
            b.setName("Prime Imobiliária");
            b.setEmail("imobiliaria@kaza.local");
            b.setPasswordHash(passwordEncoder.encode("imob12345"));
            b.setPhone("(18) 99555-4433");
            b.setCreci("42190-J");
            b.setRole(BrokerRole.BROKER);
            b.setPlan(BrokerPlan.ENTERPRISE);
            b.setActive(true);
            b.setMustChangePassword(false);
            b.setSlug("prime-imobiliaria");
            b.setPrimaryColor("#CFA041");
            b.setCity("Birigui");
            b.setState("SP");
            b.setBusinessHours("Seg. a Sex.: 08:30 às 18:00 • Sáb.: 09:00 às 12:00");
            b.setBio("Imobiliária completa com equipe especializada em vendas, locações e lançamentos.");
            return brokerRepository.saveAndFlush(b);
        });
        if (brokerRepository.findAllByAgencyIdOrderByCreatedAtDesc(agency.getId()).isEmpty()) {
            Broker m1 = new Broker();
            m1.setName("João Pedro (Equipe)");
            m1.setEmail("joao.equipe@kaza.local");
            m1.setPasswordHash(passwordEncoder.encode("equipe123"));
            m1.setPhone("(18) 99111-2233");
            m1.setCreci("261100-F");
            m1.setRole(BrokerRole.BROKER);
            m1.setPlan(BrokerPlan.ENTERPRISE);
            m1.setAgencyId(agency.getId());
            m1.setActive(true);
            m1.setMustChangePassword(false);
            m1.setCity("Birigui");
            m1.setState("SP");
            brokerRepository.save(m1);

            Broker m2 = new Broker();
            m2.setName("Ana Beatriz (Equipe)");
            m2.setEmail("ana.equipe@kaza.local");
            m2.setPasswordHash(passwordEncoder.encode("equipe123"));
            m2.setPhone("(18) 99222-3344");
            m2.setCreci("261205-F");
            m2.setRole(BrokerRole.BROKER);
            m2.setPlan(BrokerPlan.ENTERPRISE);
            m2.setAgencyId(agency.getId());
            m2.setActive(true);
            m2.setMustChangePassword(false);
            m2.setCity("Birigui");
            m2.setState("SP");
            brokerRepository.save(m2);
            log.info("Seeded ENTERPRISE agency and team members");
        }
        if (essential.getCity() == null) {
            essential.setCity("Araçatuba");
            essential.setState("SP");
            essential.setBusinessHours("Seg. a Sex.: 09:00 às 18:00");
            brokerRepository.save(essential);
        }
        if (pro.getStartedYear() == null) {
            pro.setStartedYear(2016);
            pro.setAboutPhotoUrl("https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=80");
            brokerRepository.save(pro);
        }
        if (essential.getStartedYear() == null) {
            essential.setStartedYear(2020);
            essential.setAboutPhotoUrl("https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80");
            brokerRepository.save(essential);
        }
        backfillCoordinates(essential.getId());
        backfillCoordinates(pro.getId());

        // Seed rich data (properties, leads, visits, deals) for agency, team members, Pro & Essential
        seedAgencyAndFinanceExtras(essential, pro, agency);
    }

    private void seedAgencyAndFinanceExtras(Broker essential, Broker pro, Broker agency) {
        if (pro.getMonthlyCommissionGoal() == null) {
            pro.setMonthlyCommissionGoal(new BigDecimal("35000.00"));
            brokerRepository.save(pro);
        }
        if (agency.getMonthlyCommissionGoal() == null) {
            agency.setMonthlyCommissionGoal(new BigDecimal("80000.00"));
            brokerRepository.save(agency);
        }

        if (dealRepository.findAllByBrokerIdOrderByClosedAtDescCreatedAtDesc(pro.getId()).isEmpty()) {
            seedDeal(pro, "Casa em Condomínio Fechado - Alto Padrão", DealType.SALE, "Marcos Vinícius",
                    new BigDecimal("920000"), new BigDecimal("5.00"), false, DealStatus.RECEIVED, java.time.LocalDate.now().minusDays(6));
            seedDeal(pro, "Apartamento 3 Dormitórios - Nova Yorque", DealType.SALE, "Patrícia Gomes",
                    new BigDecimal("540000"), new BigDecimal("6.00"), true, DealStatus.PENDING, java.time.LocalDate.now().minusDays(2));
        }

        if (visitRepository.findAllByBrokerIdOrderByScheduledAtAsc(essential.getId()).isEmpty()) {
            propertyRepository.findAllByBrokerId(essential.getId()).stream().findFirst().ifPresent(p ->
                    seedVisit(essential, p, "Fernanda Lima", "(18) 99123-4567", java.time.OffsetDateTime.now().plusDays(1).withHour(10).withMinute(0)));
        }
        if (visitRepository.findAllByBrokerIdOrderByScheduledAtAsc(pro.getId()).isEmpty()) {
            propertyRepository.findAllByBrokerId(pro.getId()).stream().findFirst().ifPresent(p ->
                    seedVisit(pro, p, "Roberto Alves", "(18) 99654-3210", java.time.OffsetDateTime.now().plusDays(2).withHour(15).withMinute(30)));
        }

        // Seed Agency own properties + team members properties, leads, visits & deals
        if (propertyRepository.countByBrokerId(agency.getId()) == 0) {
            createIfAbsent(agency, "PRM-001", "Sobrado de Luxo com Piscina Aquecida", PropertyType.CONDO_HOUSE,
                    PropertyPurpose.SALE, new BigDecimal("1450000"), null, new BigDecimal("650"), new BigDecimal("2800"),
                    4, 4, 5, 4, new BigDecimal("420"), new BigDecimal("310"), false, true,
                    "Residencial Monte Carlo", "Birigui", "SP",
                    "Projeto arquitetônico moderno com 4 suítes, área gourmet completa e energia fotovoltaica.",
                    "Piscina|Área Gourmet|Churrasqueira|Portaria 24h", "Escola|Supermercado|Parque / Praça",
                    List.of("https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85"));
            seedDeal(agency, "Sobrado Residencial Monte Carlo", DealType.SALE, "Eduardo Ferreira",
                    new BigDecimal("1100000"), new BigDecimal("5.00"), false, DealStatus.RECEIVED, java.time.LocalDate.now().minusDays(8));
        }

        brokerRepository.findByEmail("joao.equipe@kaza.local").ifPresent(joao -> {
            if (propertyRepository.countByBrokerId(joao.getId()) == 0) {
                createIfAbsent(joao, "JP-101", "Casa 3 Quartos com Área Gourmet", PropertyType.HOUSE,
                        PropertyPurpose.SALE, new BigDecimal("490000"), null, null, new BigDecimal("1200"),
                        3, 1, 2, 2, new BigDecimal("250"), new BigDecimal("165"), false, true,
                        "Jardim Pérola", "Birigui", "SP",
                        "Excelente casa térrea com churrasqueira, quintal amplo e 2 vagas cobertas.",
                        "Churrasqueira|Área Gourmet|Quintal", "Supermercado|Farmácia|Escola",
                        List.of("https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=85"));
                seedLead(joao, "Lucas Oliveira", "(18) 99333-1122", "lucas@email.com",
                        LeadStage.VISIT, PropertyPurpose.SALE, PropertyType.HOUSE, new BigDecimal("520000"),
                        "Busca casa 3 quartos no Jardim Pérola para financiamento.");
                propertyRepository.findAllByBrokerId(joao.getId()).stream().findFirst().ifPresent(p ->
                        seedVisit(joao, p, "Lucas Oliveira", "(18) 99333-1122", java.time.OffsetDateTime.now().plusDays(1).withHour(14).withMinute(0)));
                seedDeal(joao, "Casa Jardim Pérola", DealType.SALE, "Camila Rocha",
                        new BigDecimal("460000"), new BigDecimal("5.00"), false, DealStatus.RECEIVED, java.time.LocalDate.now().minusDays(4));
            }
        });

        brokerRepository.findByEmail("ana.equipe@kaza.local").ifPresent(ana -> {
            if (propertyRepository.countByBrokerId(ana.getId()) == 0) {
                createIfAbsent(ana, "AB-201", "Apartamento Moderno 2 Suítes - Centro", PropertyType.APARTMENT,
                        PropertyPurpose.SALE_AND_RENT, new BigDecimal("420000"), new BigDecimal("2400"), new BigDecimal("480"), new BigDecimal("950"),
                        2, 2, 3, 2, new BigDecimal("92"), new BigDecimal("92"), true, true,
                        "Centro", "Birigui", "SP",
                        "Apartamento reformado com sacada gourmet, planejados e portaria 24h.",
                        "Varanda|Elevador|Portaria 24h|Academia", "Restaurantes|Supermercado|Farmácia",
                        List.of("https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85"));
                seedLead(ana, "Beatriz Santos", "(18) 99444-5566", "beatriz@email.com",
                        LeadStage.NEW, PropertyPurpose.RENT, PropertyType.APARTMENT, new BigDecimal("2500"),
                        "Quer alugar apartamento no centro próximo ao comércio.");
                propertyRepository.findAllByBrokerId(ana.getId()).stream().findFirst().ifPresent(p ->
                        seedVisit(ana, p, "Beatriz Santos", "(18) 99444-5566", java.time.OffsetDateTime.now().plusDays(3).withHour(16).withMinute(0)));
            }
        });
    }

    private void seedVisit(Broker broker, Property property, String visitorName, String visitorPhone, java.time.OffsetDateTime when) {
        Visit v = new Visit();
        v.setBroker(broker);
        v.setProperty(property);
        v.setVisitorName(visitorName);
        v.setVisitorPhone(visitorPhone);
        v.setScheduledAt(when);
        v.setStatus(VisitStatus.SCHEDULED);
        v.setNotes("Visita agendada para apresentação do imóvel.");
        visitRepository.save(v);
    }

    private void seedDeal(Broker broker, String title, DealType type, String clientName,
                          BigDecimal value, BigDecimal rate, boolean partnerSplit, DealStatus status, java.time.LocalDate closedAt) {
        BigDecimal comm = value.multiply(rate).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
        if (partnerSplit) comm = comm.divide(BigDecimal.valueOf(2), 2, java.math.RoundingMode.HALF_UP);
        Deal d = new Deal();
        d.setBroker(broker);
        d.setTitle(title);
        d.setDealType(type);
        d.setClientName(clientName);
        d.setDealValue(value);
        d.setCommissionRate(rate);
        d.setCommissionValue(comm);
        d.setPartnerSplit(partnerSplit);
        d.setStatus(status);
        d.setClosedAt(closedAt);
        d.setReceivedAt(status == DealStatus.RECEIVED ? closedAt : null);
        dealRepository.save(d);
    }

    private void backfillCoordinates(java.util.UUID brokerId) {
        double[][] coords = {
                {-21.2089, -50.4328}, // Araçatuba Centro
                {-21.2195, -50.4480}, // Jd Nova Yorque
                {-21.2886, -50.3400}, // Birigui Centro
                {-21.2010, -50.4215}, // Jd América
                {-21.2310, -50.4190}, // Habiana
        };
        List<Property> list = propertyRepository.findAllByBrokerId(brokerId, org.springframework.data.domain.Pageable.unpaged()).getContent();
        for (int i = 0; i < list.size(); i++) {
            Property p = list.get(i);
            if (p.getLatitude() == null || p.getLongitude() == null) {
                double[] pt = coords[i % coords.length];
                p.setLatitude(BigDecimal.valueOf(pt[0]));
                p.setLongitude(BigDecimal.valueOf(pt[1]));
                propertyRepository.save(p);
            }
        }
    }

    private void seedPropertiesForAdmin(Broker broker) {
        createIfAbsent(broker, "KZ-ADM1", "Sobrado Alto Padrão com Piscina", PropertyType.CONDO_HOUSE,
                PropertyPurpose.SALE, new BigDecimal("1250000"), null, new BigDecimal("680"), new BigDecimal("2900"),
                4, 3, 5, 4, new BigDecimal("360"), new BigDecimal("280"), false, true,
                "Jardim Nova Yorque", "Araçatuba", "SP",
                "Sobrado contemporâneo com pé-direito duplo, área gourmet integrada à piscina aquecida e acabamento premium.",
                "Piscina|Churrasqueira|Área Gourmet|Portaria 24h|Energia Solar|Ar Condicionado",
                "Supermercado|Escola|Academia|Shopping",
                List.of(
                        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80",
                        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80"
                ));

        createIfAbsent(broker, "KZ-ADM2", "Apartamento 3 Dormitórios com Varanda Gourmet", PropertyType.APARTMENT,
                PropertyPurpose.SALE_AND_RENT, new BigDecimal("680000"), new BigDecimal("3400"), new BigDecimal("520"), new BigDecimal("1400"),
                3, 1, 3, 2, new BigDecimal("118"), new BigDecimal("118"), true, true,
                "Centro", "Araçatuba", "SP",
                "Apartamento andar alto, mobiliado, sol da manhã e lazer completo no condomínio.",
                "Varanda|Churrasqueira|Academia|Salão de Festas|Elevador|Portaria 24h",
                "Farmácia|Padaria|Restaurantes|Banco",
                List.of(
                        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80",
                        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80"
                ));

        createIfAbsent(broker, "KZ-ADM3", "Sala Comercial Pronta no Centro", PropertyType.COMMERCIAL,
                PropertyPurpose.RENT, null, new BigDecimal("2200"), new BigDecimal("310"), new BigDecimal("950"),
                0, 0, 2, 1, new BigDecimal("65"), new BigDecimal("65"), false, false,
                "Centro", "Birigui", "SP",
                "Sala comercial com recepção, ar-condicionado instalado e ótima localização para clínicas ou escritórios.",
                "Ar Condicionado|Elevador|Portaria 24h",
                "Banco|Restaurantes|Ponto de Ônibus|Farmácia",
                List.of(
                        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80"
                ));
    }

    private void seedPropertiesForEssential(Broker broker) {
        createIfAbsent(broker, "ESS-001", "Casa Térrea 3 Quartos no Jardim Brasília", PropertyType.HOUSE,
                PropertyPurpose.SALE, new BigDecimal("460000"), null, null, new BigDecimal("1100"),
                3, 1, 2, 2, new BigDecimal("250"), new BigDecimal("155"), false, true,
                "Jardim Brasília", "Araçatuba", "SP",
                "Casa térrea espaçosa, cozinha planejada, quintal amplo com churrasqueira coberta e cerca elétrica.",
                "Churrasqueira|Quintal|Área Gourmet|Jardim",
                "Supermercado|Escola|Padaria|Farmácia",
                List.of(
                        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1400&q=80",
                        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1400&q=80"
                ));

        createIfAbsent(broker, "ESS-002", "Apartamento 2 Dormitórios Próximo à Faculdade", PropertyType.APARTMENT,
                PropertyPurpose.RENT, null, new BigDecimal("1950"), new BigDecimal("380"), new BigDecimal("620"),
                2, 0, 1, 1, new BigDecimal("68"), new BigDecimal("68"), false, true,
                "Vila Mendonça", "Araçatuba", "SP",
                "Ótimo apartamento para estudantes ou casais, com armários na cozinha e 1 vaga coberta.",
                "Elevador|Playground|Portaria 24h|Bicicletário",
                "Faculdade|Supermercado|Ponto de Ônibus|Academia",
                List.of(
                        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80"
                ));

        createIfAbsent(broker, "ESS-003", "Terreno Plano 300m² em Bairro Valorizado", PropertyType.LAND,
                PropertyPurpose.SALE, new BigDecimal("215000"), null, null, new BigDecimal("480"),
                0, 0, 0, 0, new BigDecimal("300"), null, false, false,
                "Jardim Sumaré", "Araçatuba", "SP",
                "Terreno 12x25 totalmente plano, murado nas laterais, pronto para construir.",
                null,
                "Supermercado|Escola|Parque / Praça",
                List.of(
                        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80"
                ));
    }

    private void seedPropertiesForPro(Broker broker) {
        createIfAbsent(broker, "PRO-001", "Residência Contemporânea Condomínio Habiana", PropertyType.CONDO_HOUSE,
                PropertyPurpose.SALE, new BigDecimal("1490000"), null, new BigDecimal("790"), new BigDecimal("3400"),
                4, 4, 6, 4, new BigDecimal("450"), new BigDecimal("320"), false, true,
                "Condomínio Habiana", "Araçatuba", "SP",
                "Projeto arquitetônico exclusivo com 4 suítes plenas, piscina com borda infinita, automação e energia fotovoltaica.",
                "Piscina|Área Gourmet|Churrasqueira|Energia Solar|Portaria 24h|Quadra|Playground",
                "Shopping|Escola|Academia|Supermercado",
                List.of(
                        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80",
                        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
                        "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80"
                ));

        createIfAbsent(broker, "PRO-002", "Cobertura Duplex Mobiliada com Vista Panorâmica", PropertyType.APARTMENT,
                PropertyPurpose.SALE_AND_RENT, new BigDecimal("980000"), new BigDecimal("5200"), new BigDecimal("850"), new BigDecimal("2100"),
                3, 2, 4, 3, new BigDecimal("210"), new BigDecimal("210"), true, true,
                "Jardim Bandeirantes", "Araçatuba", "SP",
                "Cobertura duplex finamente decorada com terraço privativo, spa e 3 vagas paralelas.",
                "Piscina|Varanda|Churrasqueira|Academia|Elevador|Pet Place|Portaria 24h",
                "Restaurantes|Supermercado|Academia|Hospital",
                List.of(
                        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
                        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80"
                ));

        createIfAbsent(broker, "PRO-003", "Casa de Condomínio Térrea com Escritório", PropertyType.CONDO_HOUSE,
                PropertyPurpose.SALE, new BigDecimal("890000"), null, new BigDecimal("540"), new BigDecimal("1900"),
                3, 3, 4, 2, new BigDecimal("300"), new BigDecimal("205"), false, true,
                "Jardim São Conrado", "Birigui", "SP",
                "Casa térrea moderna com 3 suítes, escritório privativo para home office e varanda gourmet.",
                "Área Gourmet|Churrasqueira|Escritório|Ar Condicionado|Portaria 24h|Quadra",
                "Escola|Supermercado|Parque / Praça|Farmácia",
                List.of(
                        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80"
                ));
    }

    private void createIfAbsent(Broker broker, String code, String title, PropertyType type, PropertyPurpose purpose,
                                BigDecimal salePrice, BigDecimal rentPrice, BigDecimal condoFee, BigDecimal tax,
                                Integer bedrooms, Integer suites, Integer bathrooms, Integer parking,
                                BigDecimal totalArea, BigDecimal builtArea, boolean furnished, boolean pets,
                                String neighborhood, String city, String state, String description,
                                String amenities, String nearby, List<String> photoUrls) {
        if (propertyRepository.existsByBrokerIdAndCode(broker.getId(), code)) {
            return;
        }
        Property p = new Property();
        p.setBroker(broker);
        p.setCode(code);
        p.setTitle(title);
        p.setType(type);
        p.setPurpose(purpose);
        p.setStatus(PropertyStatus.AVAILABLE);
        p.setSalePrice(salePrice);
        p.setRentPrice(rentPrice);
        p.setCondoFee(condoFee);
        p.setPropertyTax(tax);
        p.setBedrooms(bedrooms);
        p.setSuites(suites);
        p.setBathrooms(bathrooms);
        p.setParkingSpaces(parking);
        p.setTotalArea(totalArea);
        p.setBuiltArea(builtArea);
        p.setFurnished(furnished);
        p.setAcceptsPets(pets);
        p.setNeighborhood(neighborhood);
        p.setCity(city);
        p.setState(state);
        p.setDescription(description);
        p.setAmenities(amenities);
        p.setNearbyPlaces(nearby);
        Property saved = propertyRepository.saveAndFlush(p);

        for (int i = 0; i < photoUrls.size(); i++) {
            PropertyPhoto photo = new PropertyPhoto();
            photo.setProperty(saved);
            photo.setUrl(photoUrls.get(i));
            photo.setPosition(i);
            photo.setCover(i == 0);
            photoRepository.save(photo);
        }
    }

    private void seedLead(Broker broker, String name, String phone, String email, LeadStage stage,
                          PropertyPurpose purpose, PropertyType type, BigDecimal budget, String notes) {
        Lead lead = new Lead();
        lead.setBroker(broker);
        lead.setName(name);
        lead.setPhone(phone);
        lead.setEmail(email);
        lead.setStage(stage);
        lead.setSource(LeadSource.MANUAL);
        lead.setDesiredPurpose(purpose);
        lead.setDesiredType(type);
        lead.setMaxBudget(budget);
        lead.setNotes(notes);
        leadRepository.save(lead);
    }
}
