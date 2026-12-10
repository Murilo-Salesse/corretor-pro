package br.com.corretorpro.exception;

import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;

/**
 * Builds ProblemDetail responses with titles/messages in Portuguese.
 */
public final class ProblemDetailFactory {

    private ProblemDetailFactory() {
    }

    public static ProblemDetail of(HttpStatusCode status, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setTitle(titleFor(status));
        return problem;
    }

    /** Generic message, used for framework errors (malformed JSON, unknown route...). */
    public static ProblemDetail of(HttpStatusCode status) {
        return of(status, defaultDetailFor(status));
    }

    public static String titleFor(HttpStatusCode status) {
        return switch (status.value()) {
            case 400 -> "Requisição inválida";
            case 401 -> "Não autorizado";
            case 403 -> "Acesso negado";
            case 404 -> "Não encontrado";
            case 405 -> "Método não permitido";
            case 409 -> "Conflito";
            case 413 -> "Conteúdo muito grande";
            case 415 -> "Tipo de conteúdo não suportado";
            case 422 -> "Não foi possível processar";
            case 429 -> "Muitas requisições";
            default -> status.is5xxServerError() ? "Erro interno" : "Erro";
        };
    }

    public static String defaultDetailFor(HttpStatusCode status) {
        return switch (status.value()) {
            case 400 -> "Requisição malformada ou com parâmetros inválidos";
            case 401 -> "Autenticação necessária";
            case 403 -> "Você não tem permissão para acessar este recurso";
            case 404 -> "Recurso não encontrado";
            case 405 -> "Método HTTP não suportado para esta rota";
            case 413 -> "O conteúdo enviado excede o tamanho máximo permitido";
            case 415 -> "Tipo de conteúdo não suportado";
            default -> status.is5xxServerError()
                    ? "Ocorreu um erro inesperado. Tente novamente mais tarde"
                    : "Não foi possível processar a requisição";
        };
    }
}
