package br.com.corretorpro.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Base class for expected business errors. The handler turns it into an
 * HTTP response with the given status and message.
 */
@Getter
public abstract class BusinessException extends RuntimeException {

    private final HttpStatus status;

    protected BusinessException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }
}
