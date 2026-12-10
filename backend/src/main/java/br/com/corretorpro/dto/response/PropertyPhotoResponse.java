package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.PropertyPhoto;

import java.util.UUID;

public record PropertyPhotoResponse(
        UUID id,
        String url,
        String caption,
        int position,
        boolean cover
) {
    public static PropertyPhotoResponse from(PropertyPhoto photo) {
        return new PropertyPhotoResponse(
                photo.getId(),
                photo.getUrl(),
                photo.getCaption(),
                photo.getPosition(),
                photo.isCover()
        );
    }
}
