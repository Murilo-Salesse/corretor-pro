package br.com.corretorpro.exception;

import org.springframework.http.HttpStatus;

/** 409 - e.g. e-mail already registered. */
public class ConflictException extends BusinessException {

    public ConflictException(String message) {
        super(HttpStatus.CONFLICT, message);
    }
}
