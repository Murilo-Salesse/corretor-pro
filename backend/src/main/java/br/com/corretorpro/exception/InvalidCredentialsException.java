package br.com.corretorpro.exception;

import org.springframework.http.HttpStatus;

/** 401 - wrong e-mail/password or inactive broker. Message is intentionally generic. */
public class InvalidCredentialsException extends BusinessException {

    public InvalidCredentialsException() {
        super(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos");
    }
}
