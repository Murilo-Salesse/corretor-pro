package br.com.corretorpro.dto.response;

import java.util.List;

public record ImportSummaryResponse(
        int imported,
        int updated,
        int skipped,
        int photosImported,
        List<String> errors
) {}
