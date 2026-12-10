package br.com.corretorpro.exception;

import org.springframework.http.HttpStatus;

/** 404 - resource does not exist (or belongs to another broker). */
public class ResourceNotFoundException extends BusinessException {

    public ResourceNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }
}
