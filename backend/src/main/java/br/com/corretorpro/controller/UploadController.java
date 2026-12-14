package br.com.corretorpro.controller;

import br.com.corretorpro.exception.BadRequestException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Image upload endpoint.
 * Uses Cloudinary (unsigned upload preset) when CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET
 * are configured; otherwise stores files locally under ./uploads/ and returns a public URL.
 */
@Slf4j
@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private static final long MAX_FILE_SIZE_BYTES = 8L * 1024 * 1024; // 8 MB
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    @Value("${app.upload.cloudinary-cloud-name:}")
    private String cloudinaryCloudName;

    @Value("${app.upload.cloudinary-upload-preset:}")
    private String cloudinaryUploadPreset;

    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadImage(@RequestParam("file") MultipartFile file,
                                           HttpServletRequest request) throws IOException, InterruptedException {
        if (file.isEmpty()) {
            throw new BadRequestException("Selecione uma imagem para enviar");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("A imagem deve ter no máximo 8 MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Formato inválido. Envie JPG, PNG ou WEBP");
        }
        if (!hasValidImageMagicBytes(file.getBytes())) {
            throw new BadRequestException("Arquivo inválido. O conteúdo não corresponde a uma imagem real (JPG, PNG, WEBP ou GIF)");
        }

        if (StringUtils.hasText(cloudinaryCloudName) && StringUtils.hasText(cloudinaryUploadPreset)) {
            return Map.of("url", uploadToCloudinary(file, contentType));
        }

        return Map.of("url", saveLocally(file, contentType, request));
    }

    private String uploadToCloudinary(MultipartFile file, String contentType) throws IOException, InterruptedException {
        String base64 = "data:" + contentType + ";base64," + Base64.getEncoder().encodeToString(file.getBytes());
        String body = "file=" + java.net.URLEncoder.encode(base64, java.nio.charset.StandardCharsets.UTF_8)
                + "&upload_preset=" + java.net.URLEncoder.encode(cloudinaryUploadPreset, java.nio.charset.StandardCharsets.UTF_8);

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create("https://api.cloudinary.com/v1_1/" + cloudinaryCloudName + "/image/upload"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> response = HttpClient.newHttpClient().send(httpRequest, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 200 && response.statusCode() < 300) {
            String json = response.body();
            int idx = json.indexOf("\"secure_url\":\"");
            if (idx >= 0) {
                int start = idx + 14;
                int end = json.indexOf('"', start);
                if (end > start) {
                    return json.substring(start, end).replace("\\/", "/");
                }
            }
        }
        log.error("Cloudinary upload failed: {} {}", response.statusCode(), response.body());
        throw new BadRequestException("Não foi possível enviar a imagem para o Cloudinary");
    }

    private String saveLocally(MultipartFile file, String contentType, HttpServletRequest request) throws IOException {
        String ext = switch (contentType.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> ".jpg";
        };
        Path dir = Path.of("uploads");
        Files.createDirectories(dir);
        String filename = UUID.randomUUID() + ext;
        Files.write(dir.resolve(filename), file.getBytes());

        String baseUrl = request.getScheme() + "://" + request.getServerName()
                + ((request.getServerPort() == 80 || request.getServerPort() == 443) ? "" : ":" + request.getServerPort());
        return baseUrl + "/uploads/" + filename;
    }

    /** Verifies real file signature (magic bytes) to prevent spoofed Content-Type uploads (OWASP A03/A04). */
    private boolean hasValidImageMagicBytes(byte[] bytes) {
        if (bytes == null || bytes.length < 12) return false;
        // JPEG: FF D8 FF
        if ((bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) return true;
        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if ((bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47) return true;
        // GIF: GIF87a or GIF89a
        if (bytes[0] == 'G' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == '8') return true;
        // WEBP: RIFF....WEBP
        if (bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') return true;
        return false;
    }
}
