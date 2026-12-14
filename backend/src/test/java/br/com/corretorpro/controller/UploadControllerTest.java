package br.com.corretorpro.controller;

import br.com.corretorpro.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockMultipartFile;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UploadControllerTest {

    private final UploadController controller = new UploadController();

    @Test
    void shouldRejectSpoofedImageWithInvalidMagicBytes() {
        MockMultipartFile fakeJpg = new MockMultipartFile(
                "file",
                "malicious.jpg",
                "image/jpeg",
                "<script>alert('xss')</script>".getBytes()
        );

        assertThatThrownBy(() -> controller.uploadImage(fakeJpg, new MockHttpServletRequest()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Arquivo inválido");
    }

    @Test
    void shouldRejectFileLargerThan8MB() {
        byte[] oversized = new byte[9 * 1024 * 1024];
        oversized[0] = (byte) 0xFF;
        oversized[1] = (byte) 0xD8;
        oversized[2] = (byte) 0xFF;

        MockMultipartFile bigFile = new MockMultipartFile("file", "big.jpg", "image/jpeg", oversized);

        assertThatThrownBy(() -> controller.uploadImage(bigFile, new MockHttpServletRequest()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("8 MB");
    }
}
