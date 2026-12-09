package br.com.corretorpro.entity.enums;

public enum PropertyPurpose {
    SALE,
    RENT,
    SALE_AND_RENT;

    public boolean isForSale() {
        return this == SALE || this == SALE_AND_RENT;
    }

    public boolean isForRent() {
        return this == RENT || this == SALE_AND_RENT;
    }
}
