package br.com.corretorpro.exception;

import org.springframework.http.HttpStatus;

/** 400 - business rule violation on client input. */
public class BadRequestException extends BusinessException {

    public BadRequestException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}
