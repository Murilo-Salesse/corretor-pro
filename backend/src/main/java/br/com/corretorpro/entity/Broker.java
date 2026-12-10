package br.com.corretorpro.entity;

import br.com.corretorpro.entity.enums.BrokerRole;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "broker")
public class Broker extends BaseEntity {

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(length = 20)
    private String phone;

    /** Brazilian broker registration number (CRECI). */
    @Column(length = 20)
    private String creci;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BrokerRole role = BrokerRole.BROKER;

    @Column(nullable = false)
    private boolean active = true;

    /** True when the password was set by an admin and must be changed on next login. */
    @Column(name = "must_change_password", nullable = false)
    private boolean mustChangePassword;
}
